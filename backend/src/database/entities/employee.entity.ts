import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Department } from './department.entity';
import { HRRole } from './hr-role.entity';
import { EmployeeAddress } from './employee-address.entity';
import { EmployeeBankAccount } from './employee-bank-account.entity';
import { EmployeeDocument } from './employee-document.entity';
import { EmployeePosition } from './employee-position.entity';
import { Company } from './company.entity';

export enum EmployeeStatus {
  PERMANENT = 'permanent',
  CONTRACT = 'contract',
  PROBATION = 'probation',
  INACTIVE = 'inactive',
}

@Entity('employee_master')
@Index(['email'])
@Index(['empCode'])
@Index(['department'])
@Index(['status'])
@Index(['phone'])
@Index(['departmentId'])
@Index(['roleId'])
@Index(['exitDate'])
@Index(['companyId'])
@Index(['departmentId', 'status'])
@Index(['roleId', 'status'])
@Index(['companyId', 'status'])
export class Employee {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'company_id', type: 'int' })
  companyId: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({
    name: 'emp_code',
    type: 'varchar',
    length: 20,
    unique: true,
    nullable: true,
  })
  empCode: string;

  @Column({ name: 'first_name', type: 'varchar', length: 100, nullable: true })
  firstName: string;

  @Column({ name: 'middle_name', type: 'varchar', length: 100, nullable: true })
  middleName: string;

  @Column({ name: 'last_name', type: 'varchar', length: 100, nullable: true })
  lastName: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({
    name: 'office_email',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  officeEmail: string;

  @Column({ name: 'office_phone', type: 'varchar', length: 20, nullable: true })
  officePhone: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  department: string;

  @Column({ name: 'department_id', type: 'int', nullable: true })
  departmentId: number;

  @ManyToOne(() => Department, (department) => department.employees, {
    nullable: true,
  })
  @JoinColumn({ name: 'department_id' })
  departmentEntity: Department;

  @Column({ type: 'varchar', length: 100, nullable: true })
  designation: string;

  @Column({ name: 'role_id', type: 'int', nullable: true })
  roleId: number;

  @ManyToOne(() => HRRole, (hrRole) => hrRole.employees, { nullable: true })
  @JoinColumn({ name: 'role_id' })
  hrRole: HRRole;

  @Column({ name: 'hire_date', type: 'date' })
  hireDate: Date;

  @Column({ name: 'exit_date', type: 'date', nullable: true })
  exitDate: Date;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  salary: number;

  @Column({
    type: 'enum',
    enum: EmployeeStatus,
    default: EmployeeStatus.PERMANENT,
  })
  status: EmployeeStatus;

  @Column({ name: 'aadhaar_no', type: 'varchar', length: 20, nullable: true })
  aadhaarNo: string;

  @Column({ name: 'pan_no', type: 'varchar', length: 20, nullable: true })
  panNo: string;

  @Column({ name: 'voter_id', type: 'varchar', length: 50, nullable: true })
  voterId: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  qualification: string;

  @Column({
    name: 'health_insurance_policy',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  healthInsurancePolicy: string;

  @Column({ name: 'user_id', type: 'int', nullable: true })
  userId: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => EmployeeAddress, (address) => address.employee)
  addresses: EmployeeAddress[];

  @OneToMany(() => EmployeeBankAccount, (bankAccount) => bankAccount.employee)
  bankAccounts: EmployeeBankAccount[];

  @OneToMany(() => EmployeeDocument, (document) => document.employee)
  documents: EmployeeDocument[];

  @OneToMany(() => EmployeePosition, (position) => position.employee)
  positions: EmployeePosition[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
