import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Module } from './module.entity';

@Entity('features')
export class Feature {
  @PrimaryColumn({ type: 'varchar', length: 100 })
  key: string;

  @Column({ name: 'module_key', type: 'varchar', length: 50 })
  moduleKey: string;

  @ManyToOne(() => Module)
  @JoinColumn({ name: 'module_key' })
  module: Module;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    name: 'feature_type',
    type: 'varchar',
    length: 20,
    default: 'feature',
  })
  featureType: string;

  @Column({ name: 'display_order', type: 'integer', default: 0 })
  displayOrder: number;
}
