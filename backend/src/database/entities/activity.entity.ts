import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

export enum ActivityStatus {
  ACTIVE = 'Active',
  INACTIVE = 'Inactive',
}

export enum DayOfWeek {
  MONDAY = 'Monday',
  TUESDAY = 'Tuesday',
  WEDNESDAY = 'Wednesday',
  THURSDAY = 'Thursday',
  FRIDAY = 'Friday',
  SATURDAY = 'Saturday',
  SUNDAY = 'Sunday',
}

@Entity('enhanced_activities')
export class Activity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'vendor_name', type: 'varchar', length: 255 })
  vendorName: string;

  @Column({ type: 'varchar', length: 255 })
  destination: string;

  @Column({ name: 'city_name', type: 'varchar', length: 255, nullable: true })
  cityName: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string;

  @Column({
    name: 'hotel_category',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  hotelCategory: string;

  @Column({ name: 'activity_name', type: 'varchar', length: 255 })
  activityName: string;

  @Column({ name: 'activity_description', type: 'text', nullable: true })
  activityDescription: string;

  @Column({
    name: 'activity_close_day',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  activityCloseDay: string;

  @Column({
    name: 'activity_location',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  activityLocation: string;

  @Column({
    name: 'room_category',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  roomCategory: string;

  @Column({ type: 'varchar', length: 10, default: 'INR' })
  currency: string;

  @Column({ name: 'base_rate', type: 'decimal', precision: 10, scale: 2 })
  baseRate: number;

  @Column({
    name: 'markup_percentage',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 5.0,
  })
  markupPercentage: number;

  @Column({
    name: 'final_rate',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    insert: false,
    update: false,
    select: true,
  })
  finalRate: number;

  @Column({
    name: 'extra_bed_adult',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0.0,
  })
  extraBedAdult: number;

  @Column({
    name: 'extra_bed_child',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0.0,
  })
  extraBedChild: number;

  @Column({
    name: 'without_extra_bed_child',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0.0,
  })
  withoutExtraBedChild: number;

  @Column({
    name: 'transaction_fee',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0.0,
  })
  transactionFee: number;

  @Column({ name: 'cancellation_policy', type: 'text', nullable: true })
  cancellationPolicy: string;

  @Column({ name: 'cancellation_days', type: 'integer', default: 15 })
  cancellationDays: number;

  @Column({ name: 'rate_valid_from', type: 'date', nullable: true })
  rateValidFrom: Date;

  @Column({ name: 'rate_valid_till', type: 'date', nullable: true })
  rateValidTill: Date;

  @Column({ name: 'activity_tags', type: 'text', nullable: true })
  activityTags: string;

  @Column({
    name: 'activity_photo',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  activityPhoto: string;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0.0 })
  rating: number;

  @Column({
    type: 'enum',
    enum: ActivityStatus,
    default: ActivityStatus.ACTIVE,
  })
  status: ActivityStatus;

  @Column({ name: 'created_by', type: 'integer', nullable: true })
  createdBy: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
