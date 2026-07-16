import React from 'react';

interface FieldErrorProps {
  id: string;
  message?: string;
}

export const FieldError: React.FC<FieldErrorProps> = ({ id, message }) => {
  if (!message) return null;
  return (
    <span id={id} role="alert" style={{ color: 'red', fontSize: '0.85rem' }}>
      {message}
    </span>
  );
};
