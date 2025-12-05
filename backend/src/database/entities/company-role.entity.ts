import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Company } from './company.entity';
import { RoleTemplate } from './role-template.entity';
import { HRRole } from './hr-role.entity';
import { Department } from './department.entity';

@Entity('company_roles')
@Index(['companyId', 'departmentId', 'name'], {
  unique: true,
  where: 'department_id IS NOT NULL',
})
@Index(['companyId'])
@Index(['departmentId'])
@Index(['companyId', 'hrRoleId'], {
  unique: true,
  where: 'hr_role_id IS NOT NULL',
})
export class CompanyRole {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'company_id', type: 'integer' })
  companyId: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ name: 'department_id', type: 'integer', nullable: true })
  departmentId: number | null;

  @ManyToOne(() => Department, { nullable: true })
  @JoinColumn({ name: 'department_id' })
  department: Department | null;

  @Column({ name: 'template_id', type: 'integer', nullable: true })
  templateId: number;

  @ManyToOne(() => RoleTemplate, { nullable: true })
  @JoinColumn({ name: 'template_id' })
  template: RoleTemplate;

  @Column({ name: 'hr_role_id', type: 'integer', nullable: true })
  hrRoleId: number;

  @ManyToOne(() => HRRole, { nullable: true })
  @JoinColumn({ name: 'hr_role_id' })
  hrRole: HRRole;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'is_locked', type: 'boolean', default: true })
  isLocked: boolean;

  @Column({ name: 'permissions_version', type: 'integer', default: 1 })
  permissionsVersion: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
