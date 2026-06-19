import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Transaction } from './transaction.entity';
import { User } from './user.entity';

export enum ImportStatus {
  Parsed = 'parsed',
  Confirmed = 'confirmed',
}

@Entity('bill_imports')
@Index(['userId', 'fileHash'], { unique: true })
export class BillImport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ length: 32, default: 'wechat' })
  source: string;

  @Column({ length: 255 })
  filename: string;

  @Column({ name: 'file_hash', type: 'varchar', length: 64, nullable: true })
  fileHash: string | null;

  @Column({ type: 'enum', enum: ImportStatus, default: ImportStatus.Parsed })
  status: ImportStatus;

  @Column({ name: 'total_count', default: 0 })
  totalCount: number;

  @Column({ name: 'started_on', type: 'date', nullable: true })
  startedOn: string | null;

  @Column({ name: 'ended_on', type: 'date', nullable: true })
  endedOn: string | null;

  @Column({ name: 'income_total', type: 'decimal', precision: 12, scale: 2, default: 0 })
  incomeTotal: string;

  @Column({ name: 'expense_total', type: 'decimal', precision: 12, scale: 2, default: 0 })
  expenseTotal: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.imports)
  user: User;

  @OneToMany(() => Transaction, (transaction) => transaction.billImport)
  transactions: Transaction[];
}
