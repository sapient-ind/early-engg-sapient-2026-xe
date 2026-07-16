import React from 'react';

interface Props {
  customerId: string;
  accountId: string;
}

export const SuccessScreen: React.FC<Props> = ({ customerId, accountId }) => (
  <div role="status" aria-live="polite">
    <h2>Account Opened Successfully</h2>
    <p>Customer ID: <strong>{customerId}</strong></p>
    <p>Account ID: <strong>{accountId}</strong></p>
    <p>A savings account has been created. Welcome to Meridian Retail Bank.</p>
  </div>
);
