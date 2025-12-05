import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { CompanyRole } from './company-role.entity';
import { Module } from './module.entity';

@Entity('role_permissions_new')
@Index(['companyRoleId', 'moduleKey', 'action'], { unique: true })
@Index(['companyRoleId'])
export class RolePermissionNew {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'company_role_id', type: 'integer' })
  companyRoleId: number;

  @ManyToOne(() => CompanyRole)
  @JoinColumn({ name: 'company_role_id' })
  companyRole: CompanyRole;

  @Column({ name: 'module_key', type: 'varchar', length: 50 })
  moduleKey: string;

  @ManyToOne(() => Module)
  @JoinColumn({ name: 'module_key' })
  module: Module;

  @Column({ type: 'varchar', length: 20 })
  action: string;

  @Column({ type: 'boolean', default: true })
  allow: boolean;
}
