import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
}

export const Input: React.FC<InputProps> = ({ id, className, ...rest }) => (
  <input
    id={id}
    className={['meridian-input', className].filter(Boolean).join(' ')}
    {...rest}
  />
);
