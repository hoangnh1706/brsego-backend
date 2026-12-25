import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { UserVocabProgress } from '../../flashcards/entities/user-vocab-progress.entity';

@Entity('vocabularies')
export class Vocabulary {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  word: string;

  @Column({ type: 'varchar', length: 10, default: 'ja' })
  language: string; 

  @Column({ type: 'text' })
  meaning_vi: string;

  @Column({ type: 'text', nullable: true })
  meaning_en: string;

  @Column({ type: 'text', nullable: true })
  meaning_ja: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  pronunciation: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  part_of_speech: string;

  @Column({ type: 'text', nullable: true })
  example: string;

  @Column({ type: 'text', nullable: true })
  example_translation: string;

  @Column({ type: 'boolean', default: false })
  is_it_term: boolean;

  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string; // e.g., 'Minna no Nihongo Bài 1', 'JLPT N3', 'Database Specs'

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => UserVocabProgress, progress => progress.vocabulary)
  vocab_progress: UserVocabProgress[];
}
