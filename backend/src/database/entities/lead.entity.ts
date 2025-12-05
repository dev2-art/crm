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

export enum LeadStatus {
  NEW = 'new',
  CONTACTED = 'contacted',
  QUALIFIED = 'qualified',
  CONVERTED = 'converted',
  LOST = 'lost',
  FOLLOW_UP = 'follow_up',
  NOT_INTERESTED = 'not_interested',
}

export enum LeadPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum LeadSourceType {
  MANUAL = 'manual',
  IMPORT = 'import',
  WEBSITE = 'website',
  API = 'api',
}

@Entity('leads')
export class Lead {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string;

  @Column({ name: 'source_id', type: 'integer', nullable: true })
  sourceId: number;

  @Column({ type: 'varchar', length: 20, nullable: true })
  mobile: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  destination: string;

  @Column({ name: 'travel_date', type: 'date', nullable: true })
  travelDate: Date;

  @Column({ type: 'varchar', length: 100, default: 'Manual' })
  source: string;

  @Column({
    type: 'enum',
    enum: LeadStatus,
    default: LeadStatus.NEW,
  })
  status: LeadStatus;

  @Column({ name: 'assigned_to', type: 'integer', nullable: true })
  assignedTo: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assigned_to' })
  assignedUser: User;

  @Column({ name: 'lead_score', type: 'integer', default: 0 })
  leadScore: number;

  @Column({ name: 'utm_source', type: 'varchar', length: 100, nullable: true })
  utmSource: string;

  @Column({ name: 'utm_medium', type: 'varchar', length: 100, nullable: true })
  utmMedium: string;

  @Column({
    name: 'utm_campaign',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  utmCampaign: string;

  @Column({ name: 'utm_term', type: 'varchar', length: 100, nullable: true })
  utmTerm: string;

  @Column({ name: 'utm_content', type: 'varchar', length: 100, nullable: true })
  utmContent: string;

  @Column({
    name: 'referral_code',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  referralCode: string;

  @Column({ name: 'ai_summary', type: 'text', nullable: true })
  aiSummary: string;

  @Column({ name: 'last_activity_at', type: 'timestamp', nullable: true })
  lastActivityAt: Date;

  @Column({
    name: 'conversion_probability',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0.0,
  })
  conversionProbability: number;

  @Column({
    name: 'estimated_value',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0.0,
  })
  estimatedValue: number;

  @Column({ name: 'follow_up_date', type: 'date', nullable: true })
  followUpDate: Date;

  @Column({
    type: 'enum',
    enum: LeadPriority,
    default: LeadPriority.MEDIUM,
  })
  priority: LeadPriority;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'text', nullable: true })
  remarks: string;

  @Column({ name: 'created_by', type: 'integer', nullable: true })
  createdBy: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @Column({ name: 'updated_by', type: 'integer', nullable: true })
  updatedBy: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'updated_by' })
  updater: User;

  @Column({
    name: 'source_type',
    type: 'enum',
    enum: LeadSourceType,
    default: LeadSourceType.MANUAL,
  })
  sourceType: LeadSourceType;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
