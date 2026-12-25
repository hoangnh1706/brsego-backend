import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('admin_audit_logs')
export class AdminAuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  actor_id: string;

  @Column({ type: 'varchar', length: 255 })
  actor_email: string;

  @Column({ type: 'varchar', length: 120 })
  action: string;

  @Column({ type: 'varchar', length: 60 })
  target_type: string;

  @Column({ type: 'varchar', length: 255 })
  target_label: string;

  @Column({ type: 'text', nullable: true })
  details: string | null;

  @CreateDateColumn()
  created_at: Date;
}
