import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Quote } from './quote.entity';
import { Activity } from './activity.entity';

export enum QuoteItemType {
  HOTEL = 'hotel',
  FLIGHT = 'flight',
  ACTIVITY = 'activity',
  TRANSFER = 'transfer',
  MEAL = 'meal',
  VISA = 'visa',
  INSURANCE = 'insurance',
  ADDON = 'addon',
  OTHER = 'other',
}

@Entity('quote_items')
export class QuoteItem {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'quote_id', type: 'integer' })
  quoteId: number;

  @ManyToOne(() => Quote, (quote) => quote.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'quote_id' })
  quote: Quote;

  @Column({ name: 'day_number', type: 'integer', default: 1 })
  dayNumber: number;

  @Column({ name: 'item_type', type: 'varchar', length: 50, nullable: true })
  itemType: string;

  @Column({ name: 'activity_id', type: 'integer', nullable: true })
  activityId: number;

  @ManyToOne(() => Activity, { nullable: true })
  @JoinColumn({ name: 'activity_id' })
  activity: Activity;

  @Column({ name: 'item_name', type: 'varchar', length: 255 })
  itemName: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  location: string;

  @Column({ name: 'start_time', type: 'time', nullable: true })
  startTime: string;

  @Column({ name: 'end_time', type: 'time', nullable: true })
  endTime: string;

  @Column({ type: 'integer', default: 1 })
  quantity: number;

  @Column({ type: 'varchar', length: 10, default: 'INR' })
  currency: string;

  @Column({ name: 'unit_price', type: 'decimal', precision: 10, scale: 2 })
  unitPrice: number;

  @Column({ name: 'total_price', type: 'decimal', precision: 10, scale: 2 })
  totalPrice: number;

  @Column({
    name: 'unit_cost_price',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0.0,
  })
  unitCostPrice: number;

  @Column({
    name: 'total_cost_price',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0.0,
  })
  totalCostPrice: number;

  @Column({
    name: 'unit_selling_price',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0.0,
  })
  unitSellingPrice: number;

  @Column({
    name: 'total_selling_price',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0.0,
  })
  totalSellingPrice: number;

  @Column({ name: 'cancellation_policy', type: 'text', nullable: true })
  cancellationPolicy: string;

  @Column({ type: 'jsonb', nullable: true })
  photos: string[];

  @Column({ name: 'custom_fields', type: 'jsonb', nullable: true })
  customFields: Record<string, any>;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'sort_order', type: 'integer', default: 0 })
  sortOrder: number;

  @Column({ name: 'is_included', type: 'boolean', default: true })
  isIncluded: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
