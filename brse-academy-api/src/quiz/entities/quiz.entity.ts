import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('quizzes')
export class Quiz {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', nullable: true })
  lesson_id: string;

  @Column({ type: 'text' })
  question: string;

  @Column({ type: 'jsonb' })
  options: string[];           // ['Option A', 'Option B', 'Option C', 'Option D']

  @Column({ type: 'varchar' })
  correct_answer: string;      // 'Option A'

  @Column({ type: 'text', nullable: true })
  explanation: string;

  @Column({ type: 'varchar', default: 'vocabulary' })
  category: string;            // 'vocabulary' | 'grammar' | 'reading'

  @CreateDateColumn()
  created_at: Date;
}
