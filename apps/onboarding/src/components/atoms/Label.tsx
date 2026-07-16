import React from 'react';

interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export const Label: React.FC<LabelProps> = ({ children, required, ...rest }) => (
  <label {...rest}>
    {children}
    {required && <span aria-hidden="true" style={{ color: 'red', marginLeft: 2 }}>*</span>}
  </label>
);
