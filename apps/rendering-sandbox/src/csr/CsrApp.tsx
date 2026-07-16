import React, { useEffect, useState } from 'react';
import { StatementSnapshot, SnapshotProps } from '../components/StatementSnapshot';

// CSR: data fetched client-side — TTFB fast, FCP delayed until fetch completes
export const CsrApp: React.FC = () => {
  const [data, setData] = useState<SnapshotProps | null>(null);

  useEffect(() => {
    // Simulates fetch from /api/accounts/snapshot
    setTimeout(() => {
      setData({
        accountId: 'acc-001',
        balance: 125000,
        lastFourTransactions: [
          { date: '2026-07-01', amount: 5000, description: 'Salary credit' },
          { date: '2026-07-03', amount: -1200, description: 'Utility bill' },
          { date: '2026-07-05', amount: -3000, description: 'Rent' },
          { date: '2026-07-10', amount: -500, description: 'Groceries' },
        ],
      });
    }, 800);
  }, []);

  if (!data) return <p aria-busy="true">Loading account data&hellip;</p>;
  return <StatementSnapshot {...data} />;
};
