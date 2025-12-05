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
import { Feature } from './feature.entity';

@Entity('company_features')
@Index(['companyId', 'featureKey'], { unique: true })
@Index(['companyId'])
export class CompanyFeature {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'company_id', type: 'integer' })
  companyId: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ name: 'feature_key', type: 'varchar', length: 100 })
  featureKey: string;

  @ManyToOne(() => Feature)
  @JoinColumn({ name: 'feature_key' })
  feature: Feature;

  @Column({ type: 'boolean', default: true })
  enabled: boolean;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
