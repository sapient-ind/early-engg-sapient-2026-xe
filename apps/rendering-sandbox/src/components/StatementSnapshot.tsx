import React from 'react';

export interface SnapshotProps {
  accountId: string;
  lastFourTransactions: Array<{ date: string; amount: number; description: string }>;
  balance: number;
}

// This component is rendered in both CSR and SSR modes to compare
export const StatementSnapshot: React.FC<SnapshotProps> = ({
  accountId,
  lastFourTransactions,
  balance,
}) => (
  <section aria-labelledby={`snapshot-${accountId}`}>
    <h2 id={`snapshot-${accountId}`}>Account {accountId}</h2>
    <p>Balance: &#8377;{balance.toLocaleString('en-IN')}</p>
    <ul>
      {lastFourTransactions.map((tx, i) => (
        <li key={i}>{tx.date} &mdash; {tx.description} &mdash; &#8377;{tx.amount}</li>
      ))}
    </ul>
  </section>
);
