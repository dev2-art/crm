import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('hr_audit_logs')
@Index(['actorUserId'])
@Index(['targetEmployeeId'])
@Index(['action'])
@Index(['createdAt'])
export class HRAuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'actor_user_id', type: 'int', nullable: true })
  actorUserId: number;

  @Column({ type: 'varchar', length: 100 })
  action: string;

  @Column({ name: 'target_employee_id', type: 'int', nullable: true })
  targetEmployeeId: number;

  @Column({ type: 'jsonb', nullable: true })
  before: any;

  @Column({ type: 'jsonb', nullable: true })
  after: any;

  @Column({ type: 'jsonb', nullable: true })
  metadata: any;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
