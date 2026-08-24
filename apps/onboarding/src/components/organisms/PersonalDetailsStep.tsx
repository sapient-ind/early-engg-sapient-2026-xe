import React, { useState } from 'react';
import { z } from 'zod';
import { Field } from '../molecules/Field';
import { PersonalDetailsSchema, PersonalDetailsInput } from '../../lib/schemas';
import { PersonalDetails } from '../../types/onboarding.types';

interface Props {
  initial?: Partial<PersonalDetails>;
  onNext: (data: PersonalDetails) => void;
}

export const PersonalDetailsStep: React.FC<Props> = ({ initial, onNext }) => {
  const [form, setForm] = useState<PersonalDetailsInput>({
    name: initial?.name ?? '',
    pan: initial?.pan ?? '',
    dob: initial?.dob ?? '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof PersonalDetailsInput, string>>>({});

  const set = (field: keyof PersonalDetailsInput) => (value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = PersonalDetailsSchema.safeParse(form);
    if (!result.success) {
      const flat = result.error.flatten().fieldErrors;
      setErrors({
        name: flat.name?.[0],
        pan: flat.pan?.[0],
        dob: flat.dob?.[0],
      });
      return;
    }
    setErrors({});
    onNext(result.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Personal details step">
      <h2>Step 1: Personal Details</h2>
      <Field<PersonalDetailsInput>
        name="name"
        label="Full Name"
        value={form.name}
        onChange={set('name')}
        error={errors.name}
        required
        placeholder="As on PAN card"
      />
      <Field<PersonalDetailsInput>
        name="pan"
        label="PAN"
        value={form.pan}
        onChange={set('pan')}
        error={errors.pan}
        required
        placeholder="ABCDE1234F"
      />
      <Field<PersonalDetailsInput>
        name="dob"
        label="Date of Birth"
        type="date"
        value={form.dob}
        onChange={set('dob')}
        error={errors.dob}
        required
      />
      <button type="submit">Next →</button>
    </form>
  );
};
