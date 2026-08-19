import React, { useEffect, useState, lazy, Suspense } from 'react';
import { BackendTransaction, StatementRow } from '../types/statement.types';
import { mapTransactionToRow } from '../lib/statementMapper';
import { VirtualisedList } from './VirtualisedList';

const PdfExport = lazy(() => import('./PdfExport'));

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

interface Props {
  accountId: string;
}

export const StatementView: React.FC<Props> = ({ accountId }) => {
  const [rows, setRows] = useState<StatementRow[]>([]);
  const [showPdf, setShowPdf] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/transactions/${accountId}`)
      .then((r) => r.json())
      .then((txns: BackendTransaction[]) => {
        setRows(txns.map(mapTransactionToRow));
        setLoading(false);
      });
  }, [accountId]);

  if (loading) return <p aria-busy="true">Loading statement...</p>;

  return (
    <div>
      <h2>Monthly Statement ({rows.length} transactions)</h2>
      <button onClick={() => setShowPdf(true)}>Download PDF</button>

      <VirtualisedList
        items={rows}
        rowHeight={50}
        height={500}
        renderRow={(row) => (
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '0 8px' }}>
            <span style={{ width: 120 }}>{row.displayDate}</span>
            <span style={{ flex: 1 }}>{row.description}</span>
            <span style={{ width: 100, textAlign: 'right' }}>{row.displayAmount}</span>
            <span style={{ width: 120, textAlign: 'right' }}>₹{row.balance?.toFixed(2)}</span>
          </div>
        )}
      />

      {showPdf && (
        <Suspense fallback={<p>Loading PDF exporter...</p>}>
          <PdfExport rows={rows} accountId={accountId} />
        </Suspense>
      )}
    </div>
  );
};
