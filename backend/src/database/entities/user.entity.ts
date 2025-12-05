import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { Company } from './company.entity';

export enum UserRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  EXECUTIVE = 'executive',
  SELLER = 'seller',
  TELECALLER = 'telecaller',
}

export enum EmploymentType {
  PERMANENT = 'permanent',
  CONTRACT = 'contract',
  INTERN = 'intern',
  CONSULTANT = 'consultant',
}

export enum EmployeeStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  TERMINATED = 'terminated',
  ON_NOTICE = 'on_notice',
}

@Entity('users')
@Index(['companyId'])
export class User {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'company_id', type: 'integer', nullable: false })
  companyId: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ name: 'is_system_owner', type: 'boolean', default: false })
  isSystemOwner: boolean;

  @Column({ name: 'is_tenant_admin', type: 'boolean', default: false })
  isTenantAdmin: boolean;

  @Column({ name: 'is_temporary_password', type: 'boolean', default: false })
  isTemporaryPassword: boolean;

  @Column({
    name: 'password_reset_token',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  passwordResetToken: string | null;

  @Column({ name: 'password_reset_expires', type: 'timestamp', nullable: true })
  passwordResetExpires: Date | null;

  @Column({
    name: 'employee_code',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  employeeCode: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ name: 'department_id', type: 'integer', nullable: true })
  departmentId: number;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.EXECUTIVE,
  })
  role: UserRole;

  @Column({ type: 'varchar', length: 100, nullable: true })
  department: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  mobile: string;

  @Column({ name: 'employee_id', type: 'varchar', length: 50, nullable: true })
  employeeId: string;

  @Column({ name: 'hire_date', type: 'date', nullable: true })
  hireDate: Date;

  @Column({
    name: 'employment_type',
    type: 'enum',
    enum: EmploymentType,
    default: EmploymentType.PERMANENT,
  })
  employmentType: EmploymentType;

  @Column({
    name: 'employee_status',
    type: 'enum',
    enum: EmployeeStatus,
    default: EmployeeStatus.ACTIVE,
  })
  employeeStatus: EmployeeStatus;

  @Column({ name: 'manager_id', type: 'integer', nullable: true })
  managerId: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'manager_id' })
  manager: User;

  @OneToMany(() => User, (user) => user.manager)
  subordinates: User[];

  @Column({ name: 'last_login_at', type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  @Column({ name: 'login_count', type: 'integer', default: 0 })
  loginCount: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({
    name: 'profile_picture',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  profilePicture: string;

  @Column({ type: 'varchar', length: 50, default: 'Asia/Kolkata' })
  timezone: string;

  @Column({ type: 'jsonb', nullable: true })
  preferences: Record<string, any>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
