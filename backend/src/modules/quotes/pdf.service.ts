import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { Quote } from '../../database/entities/quote.entity';
import { QuoteItem } from '../../database/entities/quote-item.entity';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PdfService {
  private readonly uploadsDir = path.join(process.cwd(), 'uploads', 'pdfs');

  constructor() {
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  async generateQuotePdf(quote: Quote): Promise<string> {
    const fileName = `quote-${quote.quoteNumber}-${Date.now()}.pdf`;
    const filePath = path.join(this.uploadsDir, fileName);

    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ size: 'A4', margin: 50 });
        const stream = fs.createWriteStream(filePath);

        doc.pipe(stream);

        this.addCoverPage(doc, quote);
        doc.addPage();
        this.addItinerary(doc, quote);
        doc.addPage();
        this.addPricingBreakdown(doc, quote);
        this.addTermsAndConditions(doc, quote);
        this.addFooter(doc);

        doc.end();

        stream.on('finish', () => {
          resolve(filePath);
        });

        stream.on('error', (error) => {
          reject(error);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  private addCoverPage(doc: PDFKit.PDFDocument, quote: Quote): void {
    doc
      .fontSize(32)
      .font('Helvetica-Bold')
      .text('Trip & Event', { align: 'center' });
    doc
      .fontSize(16)
      .font('Helvetica')
      .text('Celebrate the Journey', { align: 'center' });
    doc.moveDown(2);

    doc
      .fontSize(24)
      .font('Helvetica-Bold')
      .text(quote.destination, { align: 'center' });
    doc.moveDown(1);

    doc
      .fontSize(14)
      .font('Helvetica')
      .text(`Quote Number: ${quote.quoteNumber}`, { align: 'center' });
    doc.text(`Version: ${quote.version}`, { align: 'center' });
    doc.moveDown(2);

    doc
      .fontSize(12)
      .font('Helvetica-Bold')
      .text('Customer Details', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11).font('Helvetica');
    doc.text(`Name: ${quote.customerName}`);
    doc.text(`Email: ${quote.customerEmail}`);
    doc.text(`Mobile: ${quote.customerMobile}`);
    doc.moveDown(1);

    doc
      .fontSize(12)
      .font('Helvetica-Bold')
      .text('Travel Details', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11).font('Helvetica');
    doc.text(`Destination: ${quote.destination}`);
    doc.text(
      `Travel Dates: ${this.formatDate(quote.travelStartDate)} to ${this.formatDate(quote.travelEndDate)}`,
    );
    doc.text(
      `Number of Travelers: ${quote.numberOfPax} (Adults: ${quote.numberOfAdults}, Children: ${quote.numberOfChildren})`,
    );
    doc.text(`Trip Type: ${quote.destinationType}`);
    doc.moveDown(2);

    doc
      .fontSize(18)
      .font('Helvetica-Bold')
      .fillColor('#0066cc')
      .text(
        `Total: ${quote.currency} ${Number(quote.finalAmount).toFixed(2)}`,
        { align: 'center' },
      );
    doc.fillColor('#000000');
  }

  private addItinerary(doc: PDFKit.PDFDocument, quote: Quote): void {
    doc
      .fontSize(20)
      .font('Helvetica-Bold')
      .text('Day-by-Day Itinerary', { underline: true });
    doc.moveDown(1);

    const itemsByDay = this.groupItemsByDay(quote.items);

    Object.keys(itemsByDay)
      .sort((a, b) => parseInt(a) - parseInt(b))
      .forEach((day) => {
        const dayNumber = parseInt(day);
        const items = itemsByDay[day];

        doc
          .fontSize(14)
          .font('Helvetica-Bold')
          .fillColor('#0066cc')
          .text(`Day ${dayNumber}`, { underline: true });
        doc.fillColor('#000000');
        doc.moveDown(0.5);

        items.forEach((item) => {
          doc.fontSize(12).font('Helvetica-Bold').text(item.itemName);
          doc.fontSize(10).font('Helvetica');

          if (item.description) {
            doc.text(item.description, { width: 500 });
          }

          if (item.location) {
            doc.text(`Location: ${item.location}`);
          }

          if (item.startTime || item.endTime) {
            const timeStr =
              item.startTime && item.endTime
                ? `Time: ${item.startTime} - ${item.endTime}`
                : item.startTime
                  ? `Start Time: ${item.startTime}`
                  : `End Time: ${item.endTime}`;
            doc.text(timeStr);
          }

          doc.text(`Type: ${item.itemType}`);

          if (item.isIncluded) {
            doc
              .fillColor('#00aa00')
              .text('✓ Included in package', { continued: false });
            doc.fillColor('#000000');
          }

          if (item.cancellationPolicy) {
            doc
              .fontSize(9)
              .fillColor('#666666')
              .text(`Cancellation: ${item.cancellationPolicy}`);
            doc.fillColor('#000000');
          }

          doc.moveDown(0.8);
        });

        doc.moveDown(1);

        if (doc.y > 650) {
          doc.addPage();
        }
      });
  }

  private addPricingBreakdown(doc: PDFKit.PDFDocument, quote: Quote): void {
    doc
      .fontSize(18)
      .font('Helvetica-Bold')
      .text('Pricing Breakdown', { underline: true });
    doc.moveDown(1);

    const tableTop = doc.y;
    const col1X = 50;
    const col2X = 400;

    doc.fontSize(11).font('Helvetica');

    const rows = [
      {
        label: 'Total Cost Price',
        value: `${quote.currency} ${Number(quote.totalCostPrice).toFixed(2)}`,
      },
      {
        label: `Profit (${quote.profitPercentage}%)`,
        value: `${quote.currency} ${Number(quote.profitAmount).toFixed(2)}`,
      },
      {
        label: 'Selling Price',
        value: `${quote.currency} ${Number(quote.sellingPrice).toFixed(2)}`,
      },
      {
        label: `${quote.taxType} (${quote.taxPercentage}%)`,
        value: `${quote.currency} ${Number(quote.taxAmount).toFixed(2)}`,
      },
    ];

    let currentY = tableTop;
    rows.forEach((row) => {
      doc.text(row.label, col1X, currentY);
      doc.text(row.value, col2X, currentY, { align: 'right' });
      currentY += 20;
    });

    doc.moveDown(0.5);
    doc.moveTo(col1X, currentY).lineTo(550, currentY).stroke();
    currentY += 10;

    doc.fontSize(14).font('Helvetica-Bold');
    doc.text('Final Amount Payable', col1X, currentY);
    doc.text(
      `${quote.currency} ${Number(quote.finalAmount).toFixed(2)}`,
      col2X,
      currentY,
      { align: 'right' },
    );

    doc.moveDown(2);

    if (quote.paymentLink) {
      doc.fontSize(12).font('Helvetica-Bold').fillColor('#0066cc');
      doc.text('Pay Now', { link: quote.paymentLink, underline: true });
      doc.fillColor('#000000');
    }
  }

  private addTermsAndConditions(doc: PDFKit.PDFDocument, quote: Quote): void {
    if (doc.y > 600) {
      doc.addPage();
    }

    doc.moveDown(2);
    doc
      .fontSize(14)
      .font('Helvetica-Bold')
      .text('Terms & Conditions', { underline: true });
    doc.moveDown(0.5);

    doc.fontSize(10).font('Helvetica');

    if (quote.termsAndConditions) {
      doc.text(quote.termsAndConditions, { width: 500, align: 'justify' });
    } else {
      doc.text(
        '1. All prices are subject to availability at the time of booking.',
      );
      doc.text(
        '2. Cancellation charges apply as per the cancellation policy mentioned for each service.',
      );
      doc.text(
        '3. Payment terms: 50% advance at the time of booking, balance before travel.',
      );
      doc.text(
        '4. Travel insurance is recommended but not included unless specified.',
      );
      doc.text(
        '5. Prices are subject to change in case of currency fluctuations or tax changes.',
      );
    }

    if (quote.notes) {
      doc.moveDown(1);
      doc
        .fontSize(12)
        .font('Helvetica-Bold')
        .text('Additional Notes', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(10).font('Helvetica').text(quote.notes, { width: 500 });
    }
  }

  private addFooter(doc: PDFKit.PDFDocument): void {
    const range = doc.bufferedPageRange();

    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);

      doc.fontSize(9).font('Helvetica').fillColor('#666666');
      doc.text(
        'Trip & Event – Celebrate the Journey',
        50,
        doc.page.height - 50,
        { align: 'center', width: doc.page.width - 100 },
      );
      doc.text('+91 9007000777 | tripandevent.com', 50, doc.page.height - 35, {
        align: 'center',
        width: doc.page.width - 100,
      });
      doc.fillColor('#000000');
    }
  }

  private groupItemsByDay(items: QuoteItem[]): Record<number, QuoteItem[]> {
    const grouped: Record<number, QuoteItem[]> = {};

    items.forEach((item) => {
      if (!grouped[item.dayNumber]) {
        grouped[item.dayNumber] = [];
      }
      grouped[item.dayNumber].push(item);
    });

    Object.keys(grouped).forEach((day) => {
      grouped[day].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    });

    return grouped;
  }

  private formatDate(date: Date): string {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  async deletePdf(filePath: string): Promise<void> {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  getPublicUrl(filePath: string): string {
    const fileName = path.basename(filePath);
    return `/api/quotes/pdf/${fileName}`;
  }
}
