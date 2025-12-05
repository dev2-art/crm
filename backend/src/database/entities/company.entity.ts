import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';

export enum CompanyStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  DELETED = 'deleted',
}

@Entity('companies')
@Index(['slug'])
@Index(['status'])
export class Company {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  slug: string;

  @Column({ name: 'logo_url', type: 'varchar', length: 500, nullable: true })
  logoUrl: string;

  @Column({
    name: 'primary_contact_name',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  primaryContactName: string;

  @Column({
    name: 'primary_email',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  primaryEmail: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({
    type: 'enum',
    enum: CompanyStatus,
    default: CompanyStatus.ACTIVE,
  })
  status: CompanyStatus;

  @Column({ name: 'plan_id', type: 'integer', nullable: true })
  planId: number;

  @Column({ name: 'entitlements_version', type: 'integer', default: 1 })
  entitlementsVersion: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'tenant_admin_id' })
  tenantAdmin: User;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
