export interface BackendTransaction {
  _id: string;
  accountId: string;
  type: 'deposit' | 'withdrawal' | 'transfer';
  amount: number;
  status: string;
  idempotencyKey: string;
  description?: string | null;
  toAccountId?: string | null;
  createdAt: string;
}

// Legacy DTO format (if needed for other use cases)
export interface TransactionDTO {
  id: string;
  date: string;
  description: string;
  debit: number | null;
  credit: number | null;
  balance: number;
  type: string;
}

export type StatementRow = {
  [K in keyof TransactionDTO]: TransactionDTO[K];
} & { displayDate: string; displayAmount: string };
