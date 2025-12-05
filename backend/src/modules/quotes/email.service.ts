import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';
import { Quote } from '../../database/entities/quote.entity';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST', 'smtp.gmail.com'),
      port: this.configService.get('SMTP_PORT', 587),
      secure: false,
      auth: {
        user: this.configService.get('SMTP_USER'),
        pass: this.configService.get('SMTP_PASS'),
      },
    });
  }

  async sendQuoteEmail(
    quote: Quote,
    recipientEmail: string,
    pdfPath: string,
    message?: string,
    trackingId?: string,
  ): Promise<void> {
    const trackingPixel = trackingId
      ? `<img src="${this.configService.get('APP_URL')}/api/quotes/track/${trackingId}" width="1" height="1" />`
      : '';

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #0066cc; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .quote-details { background-color: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          .button { display: inline-block; padding: 12px 24px; background-color: #0066cc; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Trip & Event</h1>
            <p>Celebrate the Journey</p>
          </div>
          <div class="content">
            <h2>Your Travel Quote is Ready!</h2>
            <p>Dear ${quote.customerName},</p>
            ${message ? `<p>${message}</p>` : '<p>Thank you for your interest in our travel packages. Please find attached your personalized travel quote.</p>'}
            
            <div class="quote-details">
              <h3>Quote Summary</h3>
              <p><strong>Quote Number:</strong> ${quote.quoteNumber}</p>
              <p><strong>Destination:</strong> ${quote.destination}</p>
              <p><strong>Travel Dates:</strong> ${this.formatDate(quote.travelStartDate)} to ${this.formatDate(quote.travelEndDate)}</p>
              <p><strong>Number of Travelers:</strong> ${quote.numberOfPax}</p>
              <p><strong>Total Amount:</strong> ${quote.currency} ${quote.finalAmount.toFixed(2)}</p>
            </div>

            ${quote.paymentLink ? `<a href="${quote.paymentLink}" class="button">Pay Now</a>` : ''}
            
            <p>Please review the attached PDF for complete details of your itinerary, pricing breakdown, and terms & conditions.</p>
            <p>If you have any questions or would like to make changes, please don't hesitate to contact us.</p>
          </div>
          <div class="footer">
            <p><strong>Trip & Event</strong></p>
            <p>+91 9007000777 | tripandevent.com</p>
            <p>Celebrate the Journey</p>
          </div>
        </div>
        ${trackingPixel}
      </body>
      </html>
    `;

    await this.transporter.sendMail({
      from: this.configService.get(
        'SMTP_FROM',
        '"Trip & Event" <noreply@tripandevent.com>',
      ),
      to: recipientEmail,
      subject: `Your Travel Quote - ${quote.destination} (${quote.quoteNumber})`,
      html: htmlContent,
      attachments: [
        {
          filename: `quote-${quote.quoteNumber}.pdf`,
          path: pdfPath,
        },
      ],
    });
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
}
