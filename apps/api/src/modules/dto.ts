import { TransactionType } from '../entities';

export interface CreateTransactionDto {
  userId?: number;
  importId?: number | null;
  merchant: string;
  tradedAt: string;
  channel?: string;
  amount: string | number;
  transactionType?: TransactionType;
  categoryName?: string;
  note?: string | null;
}

export interface UpdateTransactionCategoryDto {
  categoryName: string;
}

export interface MonthlyReportQuery {
  userId?: number;
  year?: number;
  month?: number;
}
