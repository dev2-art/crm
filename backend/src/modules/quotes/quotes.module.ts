import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuotesService } from './quotes.service';
import { QuotesController } from './quotes.controller';
import { Quote } from '../../database/entities/quote.entity';
import { QuoteItem } from '../../database/entities/quote-item.entity';
import { QuoteHistory } from '../../database/entities/quote-history.entity';
import { Lead } from '../../database/entities/lead.entity';
import { PdfService } from './pdf.service';
import { EmailService } from './email.service';

@Module({
  imports: [TypeOrmModule.forFeature([Quote, QuoteItem, QuoteHistory, Lead])],
  controllers: [QuotesController],
  providers: [QuotesService, PdfService, EmailService],
  exports: [QuotesService],
})
export class QuotesModule {}
