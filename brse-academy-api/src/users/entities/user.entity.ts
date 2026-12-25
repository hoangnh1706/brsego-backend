import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  OneToMany,
} from 'typeorm';
import { UserGamificationStat } from './user-gamification-stat.entity';
import { UserVocabProgress } from '../../flashcards/entities/user-vocab-progress.entity';

export enum UserRole {
  STUDENT = 'student',
  ADMIN = 'admin',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  password_hash: string;

  @Column({ type: 'varchar', length: 100 })
  display_name: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.STUDENT })
  role: UserRole;

  @Column({ type: 'varchar', default: 'local' })
  auth_provider: string;

  @Column({ type: 'varchar', default: 'active' })
  status: string;

  @Column({ type: 'varchar', length: 20, default: 'N3' })
  target_goal: string;

  @Column({ type: 'boolean', default: false })
  is_internal: boolean;

  @Column({ type: 'timestamp', nullable: true })
  last_login_at: Date | null;

  @Column({ type: 'int', default: 0 })
  kaiwa_minutes: number;

  @Column({ type: 'int', default: 0 })
  quiz_attempts: number;

  @Column({ type: 'int', default: 0 })
  quiz_avg_score: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToOne(() => UserGamificationStat, (stat) => stat.user)
  gamification_stat: UserGamificationStat;

  @OneToMany(() => UserVocabProgress, (progress) => progress.user)
  vocab_progress: UserVocabProgress[];
}
