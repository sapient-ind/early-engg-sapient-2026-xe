import React, { memo, useMemo } from 'react';
import { Transaction } from '../types/transaction.types';

interface Props {
  transactions: Transaction[];
  total: number;
}

const TransactionRow = memo(({ tx }: { tx: Transaction }) => (
  <tr>
    <td>{new Date(tx.createdAt).toLocaleDateString('en-IN')}</td>
    <td>{tx.type}</td>
    <td style={{ textAlign: 'right' }}>₹{tx.amount.toFixed(2)}</td>
    <td>{tx.description ?? '—'}</td>
    <td>
      <span
        style={{
          color: tx.status === 'posted' ? 'green' : tx.status === 'reversed' ? 'orange' : 'red',
        }}
      >
        {tx.status}
      </span>
    </td>
  </tr>
));

TransactionRow.displayName = 'TransactionRow';

export const TransactionList: React.FC<Props> = ({ transactions , total}) => {
 
  return (
    <div>
      <p>Net posted total: ₹{total.toFixed(2)}</p>
      <table aria-label="Transaction history">
        <thead>
          <tr>
            <th>Date</th><th>Type</th><th>Amount</th><th>Description</th><th>Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <TransactionRow key={tx.id} tx={tx} />
          ))}
        </tbody>
      </table>
    </div>
  );
};