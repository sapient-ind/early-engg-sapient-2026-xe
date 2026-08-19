import React, { useState, useEffect, useMemo } from 'react';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { Transaction } from './types/transaction.types';
import { apiClient } from './lib/apiClient';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

// Demo: hard-coded accountId — in real app, would come from router params
const DEMO_ACCOUNT_ID = '6a702ac52d30b1787934fa73';

export const TransactionsApp: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    apiClient<never, Transaction[]>(`${API_BASE}/api/transactions/${DEMO_ACCOUNT_ID}`)
      .then((txns) =>{ 
        
        setTransactions(txns)})
      .catch(console.error);
  }, []);

  const handleSuccess = (newBalance: number) => {
    apiClient<never, Transaction[]>(`${API_BASE}/api/transactions/${DEMO_ACCOUNT_ID}`)
      .then(setTransactions)
      .catch(console.error);
  };

    const total = useMemo(
      () =>
        transactions
          .filter((t) => t.status === 'posted')
          .reduce((sum, t) => (t.type === 'deposit' ? sum + t.amount : sum - t.amount), 0),
      [transactions],
    );


  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 24 }}>
      <h1>Meridian — Transactions</h1>
      <p>Current Balance: ₹{total.toFixed(2)}</p>
      <TransactionForm
        accountId={DEMO_ACCOUNT_ID}
        currentBalance={total}
        onSuccess={handleSuccess}
      />
      <hr />
      <TransactionList transactions={transactions} total={total} />
    </div>
  );
};
