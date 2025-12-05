import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity('role_permission_versions')
export class RolePermissionVersion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50 })
  role: string;

  @Column({ type: 'int' })
  versionNumber: number;

  @Column({ type: 'jsonb' })
  modules: {
    leads: { view: boolean; create: boolean; edit: boolean; delete: boolean };
    quotes: { view: boolean; create: boolean; edit: boolean; delete: boolean };
    vendors: { view: boolean; create: boolean; edit: boolean; delete: boolean };
    activities: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
    team: { view: boolean; create: boolean; edit: boolean; delete: boolean };
    marketing: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
    hr: { view: boolean; create: boolean; edit: boolean; delete: boolean };
    operations: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
    customer: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
    finance: { view: boolean; create: boolean; edit: boolean; delete: boolean };
    analytics: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
    documents: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
    communication: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
    system: { view: boolean; create: boolean; edit: boolean; delete: boolean };
  };

  @Column({ type: 'jsonb' })
  dashboard: {
    kpis: string[];
    smartActivities: boolean;
    aiInsights: boolean;
    charts: string[];
  };

  @Column({ type: 'varchar', length: 255 })
  createdBy: string; // Admin email who created this version

  @Column({ type: 'varchar', length: 255 })
  createdByName: string; // Admin name

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
