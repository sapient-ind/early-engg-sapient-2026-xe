import React from 'react';
import { StatementView } from './components/StatementView';

const DEMO_ACCOUNT_ID = '6a8bf7253d1eb4b844f8e2a5';

export const StatementsApp: React.FC = () => (
  <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
    <h1>Meridian — Account Statement</h1>
    <StatementView accountId={DEMO_ACCOUNT_ID} />
  </div>
);
