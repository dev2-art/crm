import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { CompanyRole } from './company-role.entity';
import { Feature } from './feature.entity';

@Entity('role_feature_permissions')
@Index(['companyRoleId', 'featureKey'], { unique: true })
@Index(['companyRoleId'])
export class RoleFeaturePermission {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'company_role_id', type: 'integer' })
  companyRoleId: number;

  @ManyToOne(() => CompanyRole)
  @JoinColumn({ name: 'company_role_id' })
  companyRole: CompanyRole;

  @Column({ name: 'feature_key', type: 'varchar', length: 100 })
  featureKey: string;

  @ManyToOne(() => Feature)
  @JoinColumn({ name: 'feature_key' })
  feature: Feature;

  @Column({ type: 'boolean', default: true })
  allow: boolean;
}
