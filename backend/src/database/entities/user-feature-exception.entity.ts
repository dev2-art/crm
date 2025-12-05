import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Feature } from './feature.entity';

@Entity('user_feature_exceptions')
@Index(['userId', 'featureKey'], { unique: true })
@Index(['userId'])
export class UserFeatureException {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'user_id', type: 'integer' })
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'feature_key', type: 'varchar', length: 100 })
  featureKey: string;

  @ManyToOne(() => Feature)
  @JoinColumn({ name: 'feature_key' })
  feature: Feature;

  @Column({ type: 'boolean', default: true })
  enabled: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
