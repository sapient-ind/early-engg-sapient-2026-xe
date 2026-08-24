import React, { useState, useEffect } from 'react';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { Transaction } from './types/transaction.types';
import { apiClient } from './lib/apiClient';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

// Demo: hard-coded accountId — in real app, would come from router params
const DEMO_ACCOUNT_ID = '6a8bf7253d1eb4b844f8e2a5';

export const TransactionsApp: React.FC = () => {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    apiClient<never, Transaction[]>(`${API_BASE}/api/transactions/${DEMO_ACCOUNT_ID}`)
      .then(setTransactions)
      .catch(console.error);
  }, []);

  const handleSuccess = (newBalance: number) => {
    setBalance(newBalance);
    // Refresh list after successful transaction
    apiClient<never, Transaction[]>(`${API_BASE}/api/transactions/${DEMO_ACCOUNT_ID}`)
      .then(setTransactions)
      .catch(console.error);
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 24 }}>
      <h1>Meridian — Transactions</h1>
      <p>Current Balance: ₹{balance.toFixed(2)}</p>
      <TransactionForm
        accountId={DEMO_ACCOUNT_ID}
        currentBalance={balance}
        onSuccess={handleSuccess}
      />
      <hr />
      <TransactionList transactions={transactions} />
    </div>
  );
};
