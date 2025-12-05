import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, ILike } from 'typeorm';
import {
  Quote,
  QuoteStatus,
  DestinationType,
} from '../../database/entities/quote.entity';
import { QuoteItem } from '../../database/entities/quote-item.entity';
import {
  QuoteHistory,
  QuoteHistoryEventType,
} from '../../database/entities/quote-history.entity';
import { Lead } from '../../database/entities/lead.entity';
import { User, UserRole } from '../../database/entities/user.entity';
import { CreateQuoteDto } from './dto/create-quote.dto';
import { UpdateQuoteDto } from './dto/update-quote.dto';
import { FilterQuoteDto } from './dto/filter-quote.dto';
import { DuplicateQuoteDto } from './dto/duplicate-quote.dto';
import { SendQuoteDto } from './dto/send-quote.dto';
import { PdfService } from './pdf.service';
import { EmailService } from './email.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class QuotesService {
  constructor(
    @InjectRepository(Quote)
    private quoteRepository: Repository<Quote>,
    @InjectRepository(QuoteItem)
    private quoteItemRepository: Repository<QuoteItem>,
    @InjectRepository(QuoteHistory)
    private quoteHistoryRepository: Repository<QuoteHistory>,
    @InjectRepository(Lead)
    private leadRepository: Repository<Lead>,
    private pdfService: PdfService,
    private emailService: EmailService,
  ) {}

  /**
   * Generate unique quote number
   */
  private async generateQuoteNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.quoteRepository.count();
    const sequence = (count + 1).toString().padStart(5, '0');
    return `QT-${year}-${sequence}`;
  }

  /**
   * Calculate pricing based on items and profit percentage
   */
  private calculatePricing(
    items: QuoteItem[],
    profitPercentage: number,
    destinationType: DestinationType,
  ): {
    totalCostPrice: number;
    profitAmount: number;
    sellingPrice: number;
    taxPercentage: number;
    taxAmount: number;
    taxType: string;
    finalAmount: number;
  } {
    const totalCostPrice = items.reduce(
      (sum, item) => sum + Number(item.totalCostPrice),
      0,
    );

    const profitAmount = totalCostPrice * (profitPercentage / 100);

    const sellingPrice = totalCostPrice + profitAmount;

    const taxPercentage = 5.0; // Both GST and TCS are 5%
    const taxType =
      destinationType === DestinationType.DOMESTIC ? 'GST' : 'TCS';
    const taxAmount = sellingPrice * (taxPercentage / 100);

    const finalAmount = sellingPrice + taxAmount;

    return {
      totalCostPrice: Number(totalCostPrice.toFixed(2)),
      profitAmount: Number(profitAmount.toFixed(2)),
      sellingPrice: Number(sellingPrice.toFixed(2)),
      taxPercentage,
      taxAmount: Number(taxAmount.toFixed(2)),
      taxType,
      finalAmount: Number(finalAmount.toFixed(2)),
    };
  }

  /**
   * Log quote history event
   */
  private async logHistory(
    quoteId: number,
    eventType: QuoteHistoryEventType,
    userId: number,
    notes?: string,
    metadata?: Record<string, any>,
  ): Promise<void> {
    const history = this.quoteHistoryRepository.create({
      quoteId,
      eventType,
      userId,
      notes,
      metadata,
    });
    await this.quoteHistoryRepository.save(history);
  }

  /**
   * Create a new quote
   */
  async create(createQuoteDto: CreateQuoteDto, userId: number): Promise<Quote> {
    const lead = await this.leadRepository.findOne({
      where: { id: createQuoteDto.leadId },
    });

    if (!lead) {
      throw new NotFoundException(
        `Lead with ID ${createQuoteDto.leadId} not found`,
      );
    }

    const quoteNumber = await this.generateQuoteNumber();

    const latestQuote = await this.quoteRepository.findOne({
      where: { leadId: createQuoteDto.leadId },
      order: { version: 'DESC' },
    });
    const version = latestQuote ? latestQuote.version + 1 : 1;

    const items = createQuoteDto.items.map((itemDto) => {
      const item = this.quoteItemRepository.create({
        ...itemDto,
        totalCostPrice: itemDto.unitCostPrice * itemDto.quantity,
        totalSellingPrice: itemDto.unitSellingPrice * itemDto.quantity,
      });
      return item;
    });

    const pricing = this.calculatePricing(
      items,
      createQuoteDto.profitPercentage,
      createQuoteDto.destinationType,
    );

    const quote = this.quoteRepository.create({
      quoteNumber,
      version,
      leadId: createQuoteDto.leadId,
      createdBy: userId,
      status: QuoteStatus.DRAFT,
      destinationType: createQuoteDto.destinationType,
      customerName: createQuoteDto.customerName,
      customerEmail: createQuoteDto.customerEmail,
      customerMobile: createQuoteDto.customerMobile,
      destination: createQuoteDto.destination,
      travelStartDate: createQuoteDto.travelStartDate,
      travelEndDate: createQuoteDto.travelEndDate,
      numberOfPax: createQuoteDto.numberOfPax,
      numberOfAdults: createQuoteDto.numberOfAdults || 0,
      numberOfChildren: createQuoteDto.numberOfChildren || 0,
      currency: createQuoteDto.currency,
      profitPercentage: createQuoteDto.profitPercentage,
      notes: createQuoteDto.notes,
      termsAndConditions: createQuoteDto.termsAndConditions,
      paymentLink: createQuoteDto.paymentLink,
      ...pricing,
    });

    const savedQuote = await this.quoteRepository.save(quote);

    for (const item of items) {
      item.quoteId = savedQuote.id;
    }
    await this.quoteItemRepository.save(items);

    await this.logHistory(
      savedQuote.id,
      QuoteHistoryEventType.CREATED,
      userId,
      'Quote created',
    );

    return this.findOne(savedQuote.id, userId);
  }

  /**
   * Find all quotes with filters
   */
  async findAll(
    filterDto: FilterQuoteDto,
    userId: number,
    userRole: UserRole,
  ): Promise<{ data: Quote[]; total: number; page: number; limit: number }> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = filterDto;

    const where: FindOptionsWhere<Quote> = {};

    if (filterDto.leadId) {
      where.leadId = filterDto.leadId;
    }

    if (filterDto.status) {
      where.status = filterDto.status;
    }

    if (filterDto.createdBy) {
      where.createdBy = filterDto.createdBy;
    }

    if (filterDto.customerName) {
      where.customerName = ILike(`%${filterDto.customerName}%`);
    }

    if (filterDto.destination) {
      where.destination = ILike(`%${filterDto.destination}%`);
    }

    if (userRole !== UserRole.ADMIN && userRole !== UserRole.MANAGER) {
      where.createdBy = userId;
    }

    const [data, total] = await this.quoteRepository.findAndCount({
      where,
      relations: ['lead', 'creator', 'items'],
      order: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      total,
      page,
      limit,
    };
  }

  /**
   * Find one quote by ID
   */
  async findOne(
    id: number,
    userId: number,
    userRole?: UserRole,
  ): Promise<Quote> {
    const quote = await this.quoteRepository.findOne({
      where: { id },
      relations: [
        'lead',
        'creator',
        'items',
        'items.activity',
        'history',
        'history.user',
      ],
    });

    if (!quote) {
      throw new NotFoundException(`Quote with ID ${id} not found`);
    }

    if (
      userRole &&
      userRole !== UserRole.ADMIN &&
      userRole !== UserRole.MANAGER &&
      quote.createdBy !== userId
    ) {
      throw new ForbiddenException(
        'You do not have permission to view this quote',
      );
    }

    return quote;
  }

  /**
   * Update a quote
   */
  async update(
    id: number,
    updateQuoteDto: UpdateQuoteDto,
    userId: number,
    userRole: UserRole,
  ): Promise<Quote> {
    const quote = await this.findOne(id, userId, userRole);

    if (
      userRole !== UserRole.ADMIN &&
      userRole !== UserRole.MANAGER &&
      quote.createdBy !== userId
    ) {
      throw new ForbiddenException(
        'You do not have permission to update this quote',
      );
    }

    if (
      quote.status === QuoteStatus.CONVERTED ||
      quote.status === QuoteStatus.CANCELLED
    ) {
      throw new BadRequestException(
        `Cannot update quote with status ${quote.status}`,
      );
    }

    Object.assign(quote, {
      destinationType: updateQuoteDto.destinationType ?? quote.destinationType,
      customerName: updateQuoteDto.customerName ?? quote.customerName,
      customerEmail: updateQuoteDto.customerEmail ?? quote.customerEmail,
      customerMobile: updateQuoteDto.customerMobile ?? quote.customerMobile,
      destination: updateQuoteDto.destination ?? quote.destination,
      travelStartDate: updateQuoteDto.travelStartDate ?? quote.travelStartDate,
      travelEndDate: updateQuoteDto.travelEndDate ?? quote.travelEndDate,
      numberOfPax: updateQuoteDto.numberOfPax ?? quote.numberOfPax,
      numberOfAdults: updateQuoteDto.numberOfAdults ?? quote.numberOfAdults,
      numberOfChildren:
        updateQuoteDto.numberOfChildren ?? quote.numberOfChildren,
      currency: updateQuoteDto.currency ?? quote.currency,
      profitPercentage:
        updateQuoteDto.profitPercentage ?? quote.profitPercentage,
      notes: updateQuoteDto.notes ?? quote.notes,
      termsAndConditions:
        updateQuoteDto.termsAndConditions ?? quote.termsAndConditions,
      paymentLink: updateQuoteDto.paymentLink ?? quote.paymentLink,
    });

    if (updateQuoteDto.items) {
      await this.quoteItemRepository.delete({ quoteId: id });

      const items = updateQuoteDto.items.map((itemDto) => {
        const item = this.quoteItemRepository.create({
          ...itemDto,
          quoteId: id,
          totalCostPrice: itemDto.unitCostPrice * itemDto.quantity,
          totalSellingPrice: itemDto.unitSellingPrice * itemDto.quantity,
        });
        return item;
      });

      await this.quoteItemRepository.save(items);

      const pricing = this.calculatePricing(
        items,
        quote.profitPercentage,
        quote.destinationType as DestinationType,
      );
      Object.assign(quote, pricing);
    }

    if (updateQuoteDto.status && updateQuoteDto.status !== quote.status) {
      const oldStatus = quote.status;
      quote.status = updateQuoteDto.status;

      switch (updateQuoteDto.status) {
        case QuoteStatus.SENT:
          quote.sentAt = new Date();
          await this.logHistory(
            id,
            QuoteHistoryEventType.SENT,
            userId,
            'Quote sent to customer',
          );
          break;
        case QuoteStatus.VIEWED:
          quote.viewedAt = new Date();
          await this.logHistory(
            id,
            QuoteHistoryEventType.VIEWED,
            userId,
            'Quote viewed by customer',
          );
          break;
        case QuoteStatus.APPROVED:
          quote.approvedAt = new Date();
          await this.logHistory(
            id,
            QuoteHistoryEventType.APPROVED,
            userId,
            'Quote approved by customer',
          );
          break;
        case QuoteStatus.CONVERTED:
          quote.convertedAt = new Date();
          await this.logHistory(
            id,
            QuoteHistoryEventType.CONVERTED,
            userId,
            'Quote converted to booking',
          );
          break;
        case QuoteStatus.CANCELLED:
          quote.cancelledAt = new Date();
          await this.logHistory(
            id,
            QuoteHistoryEventType.CANCELLED,
            userId,
            'Quote cancelled',
          );
          break;
      }
    }

    const savedQuote = await this.quoteRepository.save(quote);

    await this.logHistory(
      id,
      QuoteHistoryEventType.UPDATED,
      userId,
      'Quote updated',
    );

    return this.findOne(savedQuote.id, userId);
  }

  /**
   * Duplicate a quote (create new version)
   */
  async duplicate(
    duplicateDto: DuplicateQuoteDto,
    userId: number,
    userRole: UserRole,
  ): Promise<Quote> {
    const sourceQuote = await this.findOne(
      duplicateDto.sourceQuoteId,
      userId,
      userRole,
    );

    const quoteNumber = await this.generateQuoteNumber();

    const latestQuote = await this.quoteRepository.findOne({
      where: { leadId: sourceQuote.leadId },
      order: { version: 'DESC' },
    });
    const version = latestQuote ? latestQuote.version + 1 : 1;

    const newQuote = this.quoteRepository.create({
      quoteNumber,
      version,
      leadId: sourceQuote.leadId,
      createdBy: userId,
      status: QuoteStatus.DRAFT,
      destinationType: sourceQuote.destinationType,
      customerName: sourceQuote.customerName,
      customerEmail: sourceQuote.customerEmail,
      customerMobile: sourceQuote.customerMobile,
      destination: sourceQuote.destination,
      travelStartDate: sourceQuote.travelStartDate,
      travelEndDate: sourceQuote.travelEndDate,
      numberOfPax: sourceQuote.numberOfPax,
      numberOfAdults: sourceQuote.numberOfAdults,
      numberOfChildren: sourceQuote.numberOfChildren,
      currency: sourceQuote.currency,
      totalCostPrice: sourceQuote.totalCostPrice,
      profitPercentage: sourceQuote.profitPercentage,
      profitAmount: sourceQuote.profitAmount,
      sellingPrice: sourceQuote.sellingPrice,
      taxPercentage: sourceQuote.taxPercentage,
      taxAmount: sourceQuote.taxAmount,
      taxType: sourceQuote.taxType,
      finalAmount: sourceQuote.finalAmount,
      notes: duplicateDto.notes || sourceQuote.notes,
      termsAndConditions: sourceQuote.termsAndConditions,
      paymentLink: sourceQuote.paymentLink,
      parentQuoteId: sourceQuote.id,
    });

    const savedQuote = await this.quoteRepository.save(newQuote);

    const items = sourceQuote.items.map((item) => {
      return this.quoteItemRepository.create({
        quoteId: savedQuote.id,
        dayNumber: item.dayNumber,
        itemType: item.itemType,
        activityId: item.activityId,
        itemName: item.itemName,
        description: item.description,
        location: item.location,
        startTime: item.startTime,
        endTime: item.endTime,
        quantity: item.quantity,
        currency: item.currency,
        unitCostPrice: item.unitCostPrice,
        totalCostPrice: item.totalCostPrice,
        unitSellingPrice: item.unitSellingPrice,
        totalSellingPrice: item.totalSellingPrice,
        cancellationPolicy: item.cancellationPolicy,
        photos: item.photos,
        customFields: item.customFields,
        notes: item.notes,
        sortOrder: item.sortOrder,
        isIncluded: item.isIncluded,
      });
    });

    await this.quoteItemRepository.save(items);

    await this.logHistory(
      savedQuote.id,
      QuoteHistoryEventType.DUPLICATED,
      userId,
      `Duplicated from quote ${sourceQuote.quoteNumber}`,
      { sourceQuoteId: sourceQuote.id },
    );

    return this.findOne(savedQuote.id, userId);
  }

  /**
   * Delete a quote
   */
  async remove(id: number, userId: number, userRole: UserRole): Promise<void> {
    const quote = await this.findOne(id, userId, userRole);

    if (userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('Only administrators can delete quotes');
    }

    if (quote.status === QuoteStatus.CONVERTED) {
      throw new BadRequestException('Cannot delete converted quotes');
    }

    await this.quoteRepository.remove(quote);
  }

  /**
   * Get quote versions for a lead
   */
  async getVersions(
    leadId: number,
    userId: number,
    userRole: UserRole,
  ): Promise<Quote[]> {
    const where: FindOptionsWhere<Quote> = { leadId };

    if (userRole !== UserRole.ADMIN && userRole !== UserRole.MANAGER) {
      where.createdBy = userId;
    }

    return this.quoteRepository.find({
      where,
      relations: ['creator'],
      order: { version: 'DESC' },
    });
  }

  /**
   * Generate PDF for a quote
   */
  async generatePdf(
    id: number,
    userId: number,
    userRole: UserRole,
  ): Promise<string> {
    const quote = await this.findOne(id, userId, userRole);

    const pdfPath = await this.pdfService.generateQuotePdf(quote);

    await this.logHistory(
      id,
      QuoteHistoryEventType.PDF_GENERATED,
      userId,
      'PDF generated',
      { pdfPath },
    );

    return pdfPath;
  }

  /**
   * Send quote via email or WhatsApp
   */
  async sendQuote(
    id: number,
    sendDto: SendQuoteDto,
    userId: number,
    userRole: UserRole,
  ): Promise<{ success: boolean; message: string; trackingId?: string }> {
    const quote = await this.findOne(id, userId, userRole);

    const pdfPath = await this.generatePdf(id, userId, userRole);

    const trackingId = uuidv4();

    if (sendDto.method === 'email' || sendDto.method === 'both') {
      const recipientEmail = sendDto.recipientEmail || quote.customerEmail;

      await this.emailService.sendQuoteEmail(
        quote,
        recipientEmail,
        pdfPath,
        sendDto.message,
        trackingId,
      );

      await this.logHistory(
        id,
        QuoteHistoryEventType.EMAIL_SENT,
        userId,
        `Quote sent via email to ${recipientEmail}`,
        { recipientEmail, trackingId },
      );
    }

    if (sendDto.method === 'whatsapp' || sendDto.method === 'both') {
      const recipientMobile = sendDto.recipientMobile || quote.customerMobile;
      const pdfUrl = this.pdfService.getPublicUrl(pdfPath);

      await this.logHistory(
        id,
        QuoteHistoryEventType.WHATSAPP_SENT,
        userId,
        `Quote sent via WhatsApp to ${recipientMobile}`,
        { recipientMobile, pdfUrl, trackingId },
      );
    }

    if (quote.status === QuoteStatus.DRAFT) {
      quote.status = QuoteStatus.SENT;
      quote.sentAt = new Date();
      await this.quoteRepository.save(quote);

      await this.logHistory(
        id,
        QuoteHistoryEventType.SENT,
        userId,
        'Quote status changed to Sent',
      );
    }

    return {
      success: true,
      message: 'Quote sent successfully',
      trackingId,
    };
  }

  /**
   * Track PDF view
   */
  async trackPdfView(trackingId: string): Promise<void> {
    const history = await this.quoteHistoryRepository.findOne({
      where: { metadata: { trackingId } as any },
      relations: ['quote'],
    });

    if (history && history.quote) {
      const quote = history.quote;

      if (quote.status === QuoteStatus.SENT && !quote.viewedAt) {
        quote.status = QuoteStatus.VIEWED;
        quote.viewedAt = new Date();
        await this.quoteRepository.save(quote);

        await this.logHistory(
          quote.id,
          QuoteHistoryEventType.VIEWED,
          history.userId,
          'Quote viewed by customer (tracked)',
          { trackingId },
        );
      }
    }
  }

  /**
   * Get PDF file path
   */
  async getPdfPath(
    id: number,
    userId: number,
    userRole: UserRole,
  ): Promise<string> {
    const quote = await this.findOne(id, userId, userRole);

    const history = await this.quoteHistoryRepository.findOne({
      where: {
        quoteId: id,
        eventType: QuoteHistoryEventType.PDF_GENERATED,
      },
      order: { createdAt: 'DESC' },
    });

    if (history && history.metadata && history.metadata.pdfPath) {
      return history.metadata.pdfPath;
    }

    return this.generatePdf(id, userId, userRole);
  }
}
