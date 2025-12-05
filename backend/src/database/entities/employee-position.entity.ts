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
import { Employee } from './employee.entity';
import { Department } from './department.entity';
import { HRRole } from './hr-role.entity';
import { Company } from './company.entity';

@Entity('employee_positions')
@Index(['employeeId'])
@Index(['employeeId', 'startDate'])
export class EmployeePosition {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'employee_id', type: 'int' })
  employeeId: number;

  @Column({ name: 'department_id', type: 'int', nullable: true })
  departmentId: number;

  @Column({ name: 'role_id', type: 'int', nullable: true })
  roleId: number;

  @Column({ name: 'start_date', type: 'date' })
  startDate: Date;

  @Column({ name: 'end_date', type: 'date', nullable: true })
  endDate: Date;

  @Column({
    name: 'change_reason',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  changeReason: string;

  @Column({ name: 'changed_by', type: 'int', nullable: true })
  changedBy: number;

  @Column({ name: 'company_id', type: 'int', nullable: false })
  companyId: number;

  @ManyToOne(() => Employee, (employee) => employee.positions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToOne(() => Department, { nullable: true })
  @JoinColumn({ name: 'department_id' })
  department: Department;

  @ManyToOne(() => HRRole, { nullable: true })
  @JoinColumn({ name: 'role_id' })
  hrRole: HRRole;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
