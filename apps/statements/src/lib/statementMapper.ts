import { TransactionDTO, StatementRow } from '../types/statement.types';

export function mapTransactionToRow(tx: any): StatementRow {
  // Handle both backend format (createdAt, type, amount) and DTO format (date, credit, debit)
  const dateField = (tx as any).createdAt || tx.date;
  const displayDate = new Date(dateField).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
  
  let amount: number;
  if ('credit' in tx || 'debit' in tx) {
    amount = tx.credit ?? -(tx.debit ?? 0);
  } else {
    const txType = (tx as any).type;
    const txAmount = (tx as any).amount || 0;
    amount = txType === 'deposit' ? txAmount : -txAmount;
  }
  
  const displayAmount = `${amount >= 0 ? '+' : ''}₹${Math.abs(amount).toFixed(2)}`;

  return { ...tx, displayDate, displayAmount };
}
