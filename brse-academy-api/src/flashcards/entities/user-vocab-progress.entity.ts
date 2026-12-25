import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Vocabulary } from '../../vocabularies/entities/vocabulary.entity';

@Entity('user_vocab_progress')
@Index(['user_id', 'next_review_date']) // Required by BF-01 & ERD
@Index(['user_id', 'vocabulary_id'], { unique: true })
export class UserVocabProgress {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  user_id: string;

  @Column('uuid')
  vocabulary_id: string;

  @ManyToOne(() => User, user => user.vocab_progress, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Vocabulary, vocab => vocab.vocab_progress, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'vocabulary_id' })
  vocabulary: Vocabulary;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 2.5 })
  easiness_factor: number;

  @Column({ type: 'int', default: 0 })
  interval_days: number;

  @Column({ type: 'int', default: 0 })
  repetition_count: number;

  @Column({ type: 'date', default: () => 'CURRENT_DATE' })
  next_review_date: Date;

  @Column({ type: 'timestamp', nullable: true })
  last_reviewed_at: Date;

  @Column({ type: 'smallint', nullable: true })
  last_quality: number;

  @CreateDateColumn()
  created_at: Date;
}
