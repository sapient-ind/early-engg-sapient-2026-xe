import React from 'react';
import { Input } from '../atoms/Input';
import { Label } from '../atoms/Label';
import { FieldError } from '../atoms/FieldError';

// Generic Field<T> typed by field name — enforces correct value types
interface FieldProps<T extends Record<string, string>> {
  name: keyof T & string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}

export function Field<T extends Record<string, string>>({
  name,
  label,
  value,
  onChange,
  error,
  type = 'text',
  required,
  placeholder,
}: FieldProps<T>) {
  const inputId = `field-${name}`;
  const errorId = `${inputId}-error`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 16 }}>
      <Label htmlFor={inputId} required={required}>
        {label}
      </Label>
      <Input
        id={inputId}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        placeholder={placeholder}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}
