import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Quote } from './quote.entity';
import { User } from './user.entity';

export enum QuoteHistoryEventType {
  CREATED = 'created',
  UPDATED = 'updated',
  SENT = 'sent',
  VIEWED = 'viewed',
  APPROVED = 'approved',
  CONVERTED = 'converted',
  CANCELLED = 'cancelled',
  DUPLICATED = 'duplicated',
  PDF_GENERATED = 'pdf_generated',
  EMAIL_SENT = 'email_sent',
  WHATSAPP_SENT = 'whatsapp_sent',
}

@Entity('quote_history')
export class QuoteHistory {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'quote_id', type: 'integer' })
  quoteId: number;

  @ManyToOne(() => Quote, (quote) => quote.history, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'quote_id' })
  quote: Quote;

  @Column({ name: 'event_type', type: 'varchar', length: 50 })
  eventType: QuoteHistoryEventType;

  @Column({ name: 'user_id', type: 'integer', nullable: true })
  userId: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @Column({ name: 'ip_address', type: 'varchar', length: 45, nullable: true })
  ipAddress: string;

  @Column({ name: 'user_agent', type: 'text', nullable: true })
  userAgent: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
