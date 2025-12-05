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

export enum AttendanceStatus {
  PRESENT = 'present',
  LATE = 'late',
  ABSENT = 'absent',
}

@Entity('attendance_logs')
@Unique(['empId', 'date'])
@Index(['date'])
@Index(['status'])
export class AttendanceLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'emp_id', type: 'int' })
  empId: number;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'emp_id' })
  employee: Employee;

  @Column({ type: 'date' })
  date: Date;

  @Column({ name: 'check_in', type: 'time', nullable: true })
  checkIn: string;

  @Column({ name: 'check_out', type: 'time', nullable: true })
  checkOut: string;

  @Column({
    type: 'enum',
    enum: AttendanceStatus,
    default: AttendanceStatus.PRESENT,
  })
  status: AttendanceStatus;

  @Column({ type: 'varchar', length: 50, nullable: true })
  source: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
