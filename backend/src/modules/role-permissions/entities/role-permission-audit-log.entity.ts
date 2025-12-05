import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity('role_permission_audit_logs')
export class RolePermissionAuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50 })
  role: string;

  @Column({ type: 'varchar', length: 255 })
  changedBy: string; // Admin email

  @Column({ type: 'varchar', length: 255 })
  changedByName: string; // Admin name

  @Column({ type: 'varchar', length: 50 })
  action: string; // 'update', 'reset', 'restore'

  @Column({ type: 'jsonb', nullable: true })
  previousPermissions: {
    modules: any;
    dashboard: any;
  };

  @Column({ type: 'jsonb' })
  newPermissions: {
    modules: any;
    dashboard: any;
  };

  @Column({ type: 'jsonb', nullable: true })
  changedModules: string[]; // List of module names that changed

  @Column({ type: 'text', nullable: true })
  summary: string; // Human-readable summary of changes

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
