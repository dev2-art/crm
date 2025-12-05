import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { Employee } from './employee.entity';
import { LeaveType } from './leave-type.entity';

@Entity('leave_balances')
@Unique(['employeeId', 'leaveTypeId', 'year'])
@Index(['employeeId'])
@Index(['leaveTypeId'])
@Index(['year'])
export class LeaveBalance {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'employee_id', type: 'int' })
  employeeId: number;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @Column({ name: 'leave_type_id', type: 'int' })
  leaveTypeId: number;

  @ManyToOne(() => LeaveType)
  @JoinColumn({ name: 'leave_type_id' })
  leaveType: LeaveType;

  @Column({ type: 'int' })
  year: number;

  @Column({ name: 'total_allocated', type: 'decimal', precision: 5, scale: 2 })
  totalAllocated: number;

  @Column({ name: 'used', type: 'decimal', precision: 5, scale: 2, default: 0 })
  used: number;

  @Column({
    name: 'pending',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0,
  })
  pending: number;

  @Column({ name: 'available', type: 'decimal', precision: 5, scale: 2 })
  available: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
