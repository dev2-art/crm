import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { CompanyRole } from './company-role.entity';

@Entity('user_role_assignments')
@Index(['userId', 'companyRoleId'], { unique: true })
@Index(['userId'])
export class UserRoleAssignment {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'user_id', type: 'integer' })
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'company_role_id', type: 'integer' })
  companyRoleId: number;

  @ManyToOne(() => CompanyRole)
  @JoinColumn({ name: 'company_role_id' })
  companyRole: CompanyRole;

  @CreateDateColumn({ name: 'assigned_at', type: 'timestamp' })
  assignedAt: Date;
}
