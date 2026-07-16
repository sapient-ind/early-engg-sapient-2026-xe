export type TransactionType = 'deposit' | 'withdrawal' | 'transfer';

export type TransactionStatus =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'posted'; transactionId: string; newBalance: number }
  | { kind: 'reversed'; reason: string }
  | { kind: 'failed'; error: string };

export interface Transaction {
  id: string;
  accountId: string;
  type: TransactionType;
  amount: number;
  status: 'posted' | 'reversed' | 'failed';
  description?: string;
  createdAt: string;
}
