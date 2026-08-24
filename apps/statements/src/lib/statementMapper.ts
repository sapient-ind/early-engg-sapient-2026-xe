import { TransactionDTO, StatementRow } from '../types/statement.types';

export function mapTransactionToRow(tx: TransactionDTO): StatementRow {
  const displayDate = new Date(tx.date).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
  const amount = tx.credit ?? -(tx.debit ?? 0);
  const displayAmount = `${amount >= 0 ? '+' : ''}₹${Math.abs(amount).toFixed(2)}`;

  return { ...tx, displayDate, displayAmount };
}
