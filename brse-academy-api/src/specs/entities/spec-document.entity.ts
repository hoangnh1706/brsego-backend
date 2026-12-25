import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('spec_documents')
export class SpecDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  content_jp: string;

  @Column('text')
  content_vi: string;

  @Column({ default: 'EC' }) // e.g., EC, CRM, Fintech
  project_type: string;

  @Column({ default: 'Medium' }) // e.g., Easy, Medium, Hard
  difficulty: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
