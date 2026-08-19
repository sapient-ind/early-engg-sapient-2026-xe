import React, { useState, useCallback } from 'react';
import { TransactionStatus, TransactionType } from '../types/transaction.types';
import { apiClient, generateIdempotencyKey } from '../lib/apiClient';

interface Props {
  accountId: string;
  currentBalance: number;
  onSuccess: (newBalance: number) => void;
}

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

export const TransactionForm: React.FC<Props> = ({ accountId, currentBalance, onSuccess }) => {
  const [type, setType] = useState<TransactionType>('deposit');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<TransactionStatus>({ kind: 'idle' });
  const [idempotencyKey, setIdempotencyKey] = useState(generateIdempotencyKey);

  const isSubmitting = status.kind === 'submitting';

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) return;

      setStatus({ kind: 'submitting' });

      try {
        const data = await apiClient<
          { accountId: string; type: TransactionType; amount: number },
          { transactionId: string; status: string }
        >(`${API_BASE}/api/transactions`, {
          method: 'POST',
          body: { accountId, type, amount: parsedAmount },
          idempotencyKey,
        });

        const newBalance =
          type === 'deposit' ? currentBalance + parsedAmount : currentBalance - parsedAmount;

        setStatus({ kind: 'posted', transactionId: data.transactionId, newBalance });
        onSuccess(newBalance);
        setAmount('');
        setIdempotencyKey(generateIdempotencyKey());
      } catch (err) {
        setStatus({ kind: 'failed', error: err instanceof Error ? err.message : 'Unknown error' });
      }
    },
    [accountId, amount, type, currentBalance, idempotencyKey, onSuccess],
  );

  return (
    <div>
      <form onSubmit={handleSubmit} aria-label="Transaction form">
        <fieldset>
          <legend>Transaction Type</legend>
          {(['deposit', 'withdrawal'] as TransactionType[]).map((t) => (
            <label key={t} style={{ marginRight: 16 }}>
              <input
                type="radio"
                name="type"
                value={t}
                checked={type === t}
                onChange={() => setType(t)}
              />
              {' '}{t.charAt(0).toUpperCase() + t.slice(1)}
            </label>
          ))}
        </fieldset>

        <label htmlFor="amount">Amount (INR)</label>
        <input
          id="amount"
          type="number"
          min="1"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={isSubmitting}
        />

        <button type="submit" disabled={isSubmitting || !amount} aria-busy={isSubmitting}>
          {isSubmitting ? 'Processing…' : 'Submit'}
        </button>
      </form>

      {status.kind === 'posted' && (
        <p role="status" style={{ color: 'green' }}>
          Transaction posted. New balance: ₹{status.newBalance.toFixed(2)}
        </p>
      )}
      {status.kind === 'failed' && (
        <p role="alert" style={{ color: 'red' }}>
          {status.error}
        </p>
      )}
    </div>
  );
};
