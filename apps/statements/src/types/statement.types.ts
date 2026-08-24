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
