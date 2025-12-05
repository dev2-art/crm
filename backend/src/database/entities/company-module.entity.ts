import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { Company } from './company.entity';
import { Module } from './module.entity';

@Entity('company_modules')
@Index(['companyId', 'moduleKey'], { unique: true })
@Index(['companyId'])
export class CompanyModule {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'company_id', type: 'integer' })
  companyId: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ name: 'module_key', type: 'varchar', length: 50 })
  moduleKey: string;

  @ManyToOne(() => Module)
  @JoinColumn({ name: 'module_key' })
  module: Module;

  @Column({ type: 'boolean', default: true })
  enabled: boolean;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
