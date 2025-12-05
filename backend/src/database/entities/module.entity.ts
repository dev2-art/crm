import { Entity, Column, PrimaryColumn, OneToMany } from 'typeorm';

@Entity('modules')
export class Module {
  @PrimaryColumn({ type: 'varchar', length: 50 })
  key: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'display_order', type: 'integer', default: 0 })
  displayOrder: number;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'crm',
  })
  category: 'crm' | 'enhanced' | 'ai';
}
