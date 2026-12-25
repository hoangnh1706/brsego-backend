import { Entity, PrimaryColumn, Column, UpdateDateColumn, OneToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('user_gamification_stats')
export class UserGamificationStat {
  @PrimaryColumn('uuid')
  user_id: string;

  @OneToOne(() => User, user => user.gamification_stat, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'int', default: 0 })
  total_xp: number;

  @Column({ type: 'int', default: 0 })
  streak_count: number;

  @Column({ type: 'int', default: 0 })
  longest_streak: number;

  @Column({ type: 'date', nullable: true })
  last_active_date: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
