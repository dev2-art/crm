import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Company } from './company.entity';

export enum AuditScope {
  SYSTEM = 'system',
  COMPANY = 'company',
}

@Entity('audit_logs')
@Index(['scope'])
@Index(['actorUserId'])
@Index(['actorCompanyId'])
@Index(['action'])
@Index(['createdAt'])
@Index(['resourceType', 'resourceId'])
export class AuditLog {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({
    type: 'enum',
    enum: AuditScope,
  })
  scope: AuditScope;

  @Column({ name: 'actor_user_id', type: 'integer', nullable: true })
  actorUserId: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'actor_user_id' })
  actorUser: User;

  @Column({ name: 'actor_company_id', type: 'integer', nullable: true })
  actorCompanyId: number;

  @ManyToOne(() => Company, { nullable: true })
  @JoinColumn({ name: 'actor_company_id' })
  actorCompany: Company;

  @Column({ type: 'varchar', length: 100 })
  action: string;

  @Column({
    name: 'resource_type',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  resourceType: string;

  @Column({ name: 'resource_id', type: 'integer', nullable: true })
  resourceId: number;

  @Column({ type: 'jsonb', nullable: true })
  meta: Record<string, any>;

  @Column({ name: 'ip_address', type: 'varchar', length: 45, nullable: true })
  ipAddress: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
