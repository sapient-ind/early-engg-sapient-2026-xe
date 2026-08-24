import React, { useState } from 'react';
import { FinancialDetailsSchema, FinancialDetailsInput } from '../lib/schemas';
import { PersonalLoanDetails, FinancialDetails } from '../types/loan.types';

interface Props {
  personalDetails: PersonalLoanDetails;
  initial?: Partial<FinancialDetails>;
  onNext: (data: FinancialDetails) => void;
  onBack: () => void;
}

export const FinancialStep: React.FC<Props> = ({ personalDetails, initial, onNext, onBack }) => {
  const [form, setForm] = useState({
    loanAmount: initial?.loanAmount?.toString() ?? '',
    tenure: initial?.tenure?.toString() ?? '',
    purpose: initial?.purpose ?? '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FinancialDetailsInput, string>>>({});

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = {
      loanAmount: parseFloat(form.loanAmount),
      tenure: parseInt(form.tenure, 10),
      purpose: form.purpose,
    };
    const result = FinancialDetailsSchema.safeParse(parsed);
    if (!result.success) {
      const flat = result.error.flatten().fieldErrors;
      setErrors({
        loanAmount: flat.loanAmount?.[0],
        tenure: flat.tenure?.[0],
        purpose: flat.purpose?.[0],
      });
      return;
    }
    setErrors({});
    onNext(result.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2>Step 2: Financial Details</h2>
      <p>Applicant: {personalDetails.fullName} | Monthly Income: ₹{personalDetails.monthlyIncome.toLocaleString('en-IN')}</p>

      <div style={{ marginBottom: 16 }}>
        <label htmlFor="loanAmount">Loan Amount (INR) *</label>
        <br />
        <input id="loanAmount" type="number" value={form.loanAmount} onChange={e => setForm(p => ({ ...p, loanAmount: e.target.value }))} />
        {errors.loanAmount && <p style={{ color: 'red' }}>{errors.loanAmount}</p>}
      </div>

      <div style={{ marginBottom: 16 }}>
        <label htmlFor="tenure">Tenure (months) *</label>
        <br />
        <input id="tenure" type="number" min="6" max="84" value={form.tenure} onChange={e => setForm(p => ({ ...p, tenure: e.target.value }))} />
        {errors.tenure && <p style={{ color: 'red' }}>{errors.tenure}</p>}
      </div>

      <div style={{ marginBottom: 16 }}>
        <label htmlFor="purpose">Loan Purpose *</label>
        <br />
        <input id="purpose" value={form.purpose} onChange={e => setForm(p => ({ ...p, purpose: e.target.value }))} placeholder="e.g. Home renovation" />
        {errors.purpose && <p style={{ color: 'red' }}>{errors.purpose}</p>}
      </div>

      <button type="button" onClick={onBack}>← Back</button>
      <button type="submit" style={{ marginLeft: 8 }}>Next →</button>
    </form>
  );
};
