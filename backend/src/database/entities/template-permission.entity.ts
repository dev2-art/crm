import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { RoleTemplate } from './role-template.entity';
import { Module } from './module.entity';

@Entity('template_permissions')
@Index(['templateId', 'moduleKey', 'action'], { unique: true })
@Index(['templateId'])
export class TemplatePermission {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'template_id', type: 'integer' })
  templateId: number;

  @ManyToOne(() => RoleTemplate)
  @JoinColumn({ name: 'template_id' })
  template: RoleTemplate;

  @Column({ name: 'module_key', type: 'varchar', length: 50 })
  moduleKey: string;

  @ManyToOne(() => Module)
  @JoinColumn({ name: 'module_key' })
  module: Module;

  @Column({ type: 'varchar', length: 20 })
  action: string;

  @Column({ type: 'boolean', default: true })
  allow: boolean;
}
