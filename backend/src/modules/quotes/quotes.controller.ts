import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseIntPipe,
  Res,
  StreamableFile,
} from '@nestjs/common';
import type { Response } from 'express';
import { QuotesService } from './quotes.service';
import { CreateQuoteDto } from './dto/create-quote.dto';
import { UpdateQuoteDto } from './dto/update-quote.dto';
import { FilterQuoteDto } from './dto/filter-quote.dto';
import { DuplicateQuoteDto } from './dto/duplicate-quote.dto';
import { SendQuoteDto } from './dto/send-quote.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../../database/entities/user.entity';
import * as fs from 'fs';
import * as path from 'path';

@Controller('quotes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.SELLER, UserRole.EXECUTIVE)
  create(@Body() createQuoteDto: CreateQuoteDto, @CurrentUser() user: any) {
    return this.quotesService.create(createQuoteDto, user.userId);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.SELLER, UserRole.EXECUTIVE)
  findAll(@Query() filterDto: FilterQuoteDto, @CurrentUser() user: any) {
    return this.quotesService.findAll(filterDto, user.userId, user.role);
  }

  @Get('lead/:leadId/versions')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.SELLER, UserRole.EXECUTIVE)
  getVersions(
    @Param('leadId', ParseIntPipe) leadId: number,
    @CurrentUser() user: any,
  ) {
    return this.quotesService.getVersions(leadId, user.userId, user.role);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.SELLER, UserRole.EXECUTIVE)
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.quotesService.findOne(id, user.userId, user.role);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.SELLER, UserRole.EXECUTIVE)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateQuoteDto: UpdateQuoteDto,
    @CurrentUser() user: any,
  ) {
    return this.quotesService.update(
      id,
      updateQuoteDto,
      user.userId,
      user.role,
    );
  }

  @Post('duplicate')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.SELLER, UserRole.EXECUTIVE)
  duplicate(@Body() duplicateDto: DuplicateQuoteDto, @CurrentUser() user: any) {
    return this.quotesService.duplicate(duplicateDto, user.userId, user.role);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.quotesService.remove(id, user.userId, user.role);
  }

  @Post(':id/generate-pdf')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.SELLER, UserRole.EXECUTIVE)
  async generatePdf(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ) {
    const pdfPath = await this.quotesService.generatePdf(
      id,
      user.userId,
      user.role,
    );
    return { success: true, pdfPath };
  }

  @Get(':id/download-pdf')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.SELLER, UserRole.EXECUTIVE)
  async downloadPdf(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
    @Res() res: Response,
  ) {
    const pdfPath = await this.quotesService.getPdfPath(
      id,
      user.userId,
      user.role,
    );

    if (!fs.existsSync(pdfPath)) {
      return res.status(404).json({ message: 'PDF not found' });
    }

    const fileName = path.basename(pdfPath);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

    const fileStream = fs.createReadStream(pdfPath);
    fileStream.pipe(res);
  }

  @Post(':id/send')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.SELLER, UserRole.EXECUTIVE)
  async sendQuote(
    @Param('id', ParseIntPipe) id: number,
    @Body() sendDto: SendQuoteDto,
    @CurrentUser() user: any,
  ) {
    return this.quotesService.sendQuote(id, sendDto, user.userId, user.role);
  }

  @Get('track/:trackingId')
  async trackView(
    @Param('trackingId') trackingId: string,
    @Res() res: Response,
  ) {
    await this.quotesService.trackPdfView(trackingId);

    const pixel = Buffer.from(
      'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      'base64',
    );

    res.setHeader('Content-Type', 'image/gif');
    res.setHeader('Content-Length', pixel.length.toString());
    res.setHeader(
      'Cache-Control',
      'no-store, no-cache, must-revalidate, private',
    );
    res.send(pixel);
  }
}
