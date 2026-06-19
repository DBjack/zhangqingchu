import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('monthly_ai_reports')
@Index(['userId', 'year', 'month'], { unique: true })
export class MonthlyAiReport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column()
  year: number;

  @Column()
  month: number;

  @Column({ name: 'data_fingerprint', length: 64 })
  dataFingerprint: string;

  @Column({ length: 128 })
  model: string;

  @Column({ name: 'prompt_version', length: 32 })
  promptVersion: string;

  @Column({ type: 'json' })
  insights: string[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
