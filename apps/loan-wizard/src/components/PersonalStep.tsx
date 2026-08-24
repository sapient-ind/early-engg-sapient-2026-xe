import React, { useState } from 'react';
import { z } from 'zod';
import { PersonalLoanSchema, PersonalLoanInput } from '../lib/schemas';
import { PersonalLoanDetails } from '../types/loan.types';

interface Props {
  initial?: Partial<PersonalLoanDetails>;
  onNext: (data: PersonalLoanDetails) => void;
}

export const PersonalStep: React.FC<Props> = ({ initial, onNext }) => {
  const [form, setForm] = useState({
    fullName: initial?.fullName ?? '',
    pan: initial?.pan ?? '',
    monthlyIncome: initial?.monthlyIncome?.toString() ?? '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof PersonalLoanInput, string>>>({});

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = {
      fullName: form.fullName,
      pan: form.pan,
      monthlyIncome: parseFloat(form.monthlyIncome),
    };
    const result = PersonalLoanSchema.safeParse(parsed);
    if (!result.success) {
      const flat = result.error.flatten().fieldErrors;
      setErrors({
        fullName: flat.fullName?.[0],
        pan: flat.pan?.[0],
        monthlyIncome: flat.monthlyIncome?.[0],
      });
      return;
    }
    setErrors({});
    onNext(result.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2>Step 1: Personal Details</h2>

      <div style={{ marginBottom: 16 }}>
        <label htmlFor="fullName">Full Name *</label>
        <br />
        <input id="fullName" value={form.fullName} onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))} />
        {errors.fullName && <p style={{ color: 'red' }}>{errors.fullName}</p>}
      </div>

      <div style={{ marginBottom: 16 }}>
        <label htmlFor="pan">PAN *</label>
        <br />
        <input id="pan" value={form.pan} onChange={e => setForm(p => ({ ...p, pan: e.target.value }))} placeholder="ABCDE1234F" />
        {errors.pan && <p style={{ color: 'red' }}>{errors.pan}</p>}
      </div>

      <div style={{ marginBottom: 16 }}>
        <label htmlFor="monthlyIncome">Monthly Income (INR) *</label>
        <br />
        <input id="monthlyIncome" type="number" value={form.monthlyIncome} onChange={e => setForm(p => ({ ...p, monthlyIncome: e.target.value }))} />
        {errors.monthlyIncome && <p style={{ color: 'red' }}>{errors.monthlyIncome}</p>}
      </div>

      <button type="submit">Next →</button>
    </form>
  );
};
