import React from 'react';
import { StatementRow } from '../types/statement.types';

interface Props {
  rows: StatementRow[];
  accountId: string;
}

const PdfExport: React.FC<Props> = ({ rows, accountId }) => {
  const handleExport = () => {
    const csv = rows.map(r => `${r.displayDate},${r.description},${r.displayAmount}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `statement-${accountId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <button onClick={handleExport}>Export as CSV</button>
      <p style={{ fontSize: '0.8rem', color: '#666' }}>
        {rows.length} transactions exported
      </p>
    </div>
  );
};

export default PdfExport;
