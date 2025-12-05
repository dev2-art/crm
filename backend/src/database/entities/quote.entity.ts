import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Lead } from './lead.entity';
import { User } from './user.entity';
import { QuoteItem } from './quote-item.entity';
import { QuoteHistory } from './quote-history.entity';

export enum QuoteStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  VIEWED = 'viewed',
  APPROVED = 'approved',
  CONVERTED = 'converted',
  CANCELLED = 'cancelled',
}

export enum DestinationType {
  DOMESTIC = 'domestic',
  INTERNATIONAL = 'international',
}

@Entity('quotes')
export class Quote {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'quote_number', type: 'varchar', length: 50, unique: true })
  quoteNumber: string;

  @Column({ type: 'integer', default: 1 })
  version: number;

  @Column({ name: 'lead_id', type: 'integer' })
  leadId: number;

  @ManyToOne(() => Lead, { nullable: false })
  @JoinColumn({ name: 'lead_id' })
  lead: Lead;

  @Column({ name: 'created_by', type: 'integer', nullable: true })
  createdBy: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @Column({
    type: 'enum',
    enum: QuoteStatus,
    default: QuoteStatus.DRAFT,
  })
  status: QuoteStatus;

  @Column({
    name: 'destination_type',
    type: 'varchar',
    length: 50,
    default: 'domestic',
  })
  destinationType: string;

  @Column({ name: 'customer_name', type: 'varchar', length: 255 })
  customerName: string;

  @Column({
    name: 'customer_email',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  customerEmail: string;

  @Column({
    name: 'customer_mobile',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  customerMobile: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  destination: string;

  @Column({ name: 'travel_start_date', type: 'date', nullable: true })
  travelStartDate: Date;

  @Column({ name: 'travel_end_date', type: 'date', nullable: true })
  travelEndDate: Date;

  @Column({ name: 'number_of_pax', type: 'integer', default: 1 })
  numberOfPax: number;

  @Column({ name: 'number_of_adults', type: 'integer', default: 0 })
  numberOfAdults: number;

  @Column({ name: 'number_of_children', type: 'integer', default: 0 })
  numberOfChildren: number;

  @Column({ type: 'varchar', length: 10, default: 'INR' })
  currency: string;

  @Column({
    name: 'total_cost_price',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0.0,
  })
  totalCostPrice: number;

  @Column({
    name: 'profit_percentage',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0.0,
  })
  profitPercentage: number;

  @Column({
    name: 'profit_amount',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0.0,
  })
  profitAmount: number;

  @Column({
    name: 'selling_price',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0.0,
  })
  sellingPrice: number;

  @Column({
    name: 'tax_percentage',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0.0,
  })
  taxPercentage: number;

  @Column({
    name: 'tax_amount',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0.0,
  })
  taxAmount: number;

  @Column({ name: 'tax_type', type: 'varchar', length: 50, nullable: true })
  taxType: string;

  @Column({
    name: 'final_amount',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0.0,
  })
  finalAmount: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'terms_and_conditions', type: 'text', nullable: true })
  termsAndConditions: string;

  @Column({
    name: 'payment_link',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  paymentLink: string;

  @Column({ name: 'sent_at', type: 'timestamp', nullable: true })
  sentAt: Date;

  @Column({ name: 'viewed_at', type: 'timestamp', nullable: true })
  viewedAt: Date;

  @Column({ name: 'approved_at', type: 'timestamp', nullable: true })
  approvedAt: Date;

  @Column({ name: 'converted_at', type: 'timestamp', nullable: true })
  convertedAt: Date;

  @Column({ name: 'cancelled_at', type: 'timestamp', nullable: true })
  cancelledAt: Date;

  @Column({ name: 'pdf_url', type: 'varchar', length: 500, nullable: true })
  pdfUrl: string;

  @Column({ name: 'parent_quote_id', type: 'integer', nullable: true })
  parentQuoteId: number;

  @ManyToOne(() => Quote, { nullable: true })
  @JoinColumn({ name: 'parent_quote_id' })
  parentQuote: Quote;

  @OneToMany(() => QuoteItem, (item) => item.quote, { cascade: true })
  items: QuoteItem[];

  @OneToMany(() => QuoteHistory, (history) => history.quote, { cascade: true })
  history: QuoteHistory[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
