import React, { useState, useMemo } from 'react';
import { calculateEmiSchedule } from './lib/emiCalculator';
import { EmiTable } from './components/EmiTable';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

interface DisbursalConfirmation {
  loanId: string;
  amount: number;
  annualRate: number;
  tenureMonths: number;
  disbursedAt: string;
}

export const DisbursalApp: React.FC = () => {
  const [confirmation, setConfirmation] = useState<DisbursalConfirmation | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  // Mock: fetch disbursal details for loan-001
  const handleLoadLoan = async () => {
    setLoading(true);
    // In production: fetch from /api/loans/:id
    await new Promise((r) => setTimeout(r, 500));
    setConfirmation({
      loanId: 'loan-001',
      amount: 500000,
      annualRate: 10.5,
      tenureMonths: 24,
      disbursedAt: new Date().toISOString(),
    });
    setLoading(false);
  };

  // Pure TS function — computed once, memoised by useMemo
  const schedule = useMemo(
    () =>
      confirmation
        ? calculateEmiSchedule(confirmation.amount, confirmation.annualRate, confirmation.tenureMonths)
        : [],
    [confirmation],
  );

  const monthlyEmi = schedule[0]?.emi ?? 0;

  return (
    <div style={{ padding: 16, maxWidth: 900 }}>
      <h1>Loan Disbursal</h1>

      {!confirmation && (
        <button onClick={handleLoadLoan} disabled={loading}>
          {loading ? 'Loading…' : 'Load Loan Details'}
        </button>
      )}

      {confirmation && !confirmed && (
        <section aria-labelledby="disbursal-heading">
          <h2 id="disbursal-heading">Disbursal Summary</h2>
          <p>Loan Amount: &#8377;{confirmation.amount.toLocaleString('en-IN')}</p>
          <p>Annual Rate: {confirmation.annualRate}%</p>
          <p>Tenure: {confirmation.tenureMonths} months</p>
          <p>Monthly EMI: &#8377;{monthlyEmi.toLocaleString('en-IN')}</p>

          <h3>EMI Schedule</h3>
          <EmiTable schedule={schedule} />

          <button
            onClick={() => setConfirmed(true)}
            style={{ marginTop: 16 }}
          >
            Confirm Disbursal
          </button>
        </section>
      )}

      {confirmed && (
        <div role="status" aria-live="polite">
          <h2>Disbursal Confirmed</h2>
          <p>&#8377;{confirmation!.amount.toLocaleString('en-IN')} disbursed on {new Date(confirmation!.disbursedAt).toLocaleDateString('en-IN')}.</p>
          <p>First EMI due next month: &#8377;{monthlyEmi.toLocaleString('en-IN')}</p>
        </div>
      )}
    </div>
  );
};
