import React, { useState } from 'react';
import { Field } from '../molecules/Field';
import { AddressSchema, AddressInput } from '../../lib/schemas';
import { Address } from '../../types/onboarding.types';

interface Props {
  onNext: (data: Address) => void;
  onBack: () => void;
}

export const AddressStep: React.FC<Props> = ({ onNext, onBack }) => {
  const [form, setForm] = useState<AddressInput>({ line1: '', city: '', pincode: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof AddressInput, string>>>({});

  const set = (field: keyof AddressInput) => (value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = AddressSchema.safeParse(form);
    if (!result.success) {
      const flat = result.error.flatten().fieldErrors;
      setErrors({ line1: flat.line1?.[0], city: flat.city?.[0], pincode: flat.pincode?.[0] });
      return;
    }
    setErrors({});
    onNext(result.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Address step">
      <h2>Step 2: Address</h2>
      <Field<AddressInput> name="line1" label="Address Line 1" value={form.line1} onChange={set('line1')} error={errors.line1} required />
      <Field<AddressInput> name="city" label="City" value={form.city} onChange={set('city')} error={errors.city} required />
      <Field<AddressInput> name="pincode" label="Pincode" value={form.pincode} onChange={set('pincode')} error={errors.pincode} required placeholder="6-digit pincode" />
      <button type="button" onClick={onBack}>← Back</button>
      <button type="submit" style={{ marginLeft: 8 }}>Next →</button>
    </form>
  );
};
