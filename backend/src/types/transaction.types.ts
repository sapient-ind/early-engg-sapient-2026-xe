export type TransactionType = 'deposit' | 'withdrawal' | 'transfer';
export type TransactionStatus = 'idle' | 'posted' | 'reversed' | 'failed';

export interface TransactionDocument {
  _id?: string;
  accountId: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  idempotencyKey: string;
  description?: string;
  toAccountId?: string;
  createdAt: Date;
}

export interface CreateTransactionRequest {
  accountId: string;
  type: TransactionType;
  amount: number;
  description?: string;
  toAccountId?: string;
}
