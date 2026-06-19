import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { BillImport } from './bill-import.entity';
import { User } from './user.entity';

export enum TransactionType {
  Expense = 'expense',
  Income = 'income',
}

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ length: 128 })
  merchant: string;

  @Column({ name: 'traded_at', type: 'datetime' })
  tradedAt: Date;

  @Column({ length: 32, default: '微信支付' })
  channel: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: string;

  @Column({ name: 'transaction_type', type: 'enum', enum: TransactionType, default: TransactionType.Expense })
  transactionType: TransactionType;

  @Column({ name: 'category_name', length: 32, default: '待确认' })
  categoryName: string;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @Column({ name: 'trade_no', type: 'varchar', length: 64, nullable: true })
  tradeNo: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.transactions)
  user: User;

  @Column({ name: 'import_id', nullable: true })
  importId: number | null;

  @ManyToOne(() => BillImport, (billImport) => billImport.transactions, { nullable: true })
  @JoinColumn({ name: 'import_id' })
  billImport: BillImport | null;
}
