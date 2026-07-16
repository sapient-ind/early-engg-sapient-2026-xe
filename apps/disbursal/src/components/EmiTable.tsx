import React, { memo } from 'react';
import { FixedSizeList, ListChildComponentProps } from 'react-window';
import { EmiScheduleRow } from '../lib/emiCalculator';

interface Props {
  schedule: EmiScheduleRow[];
}

const ROW_HEIGHT = 44;
const VISIBLE_HEIGHT = 400;

// Memoised row — avoids re-rendering all rows when parent updates
const EmiRow = memo(({ index, style, data }: ListChildComponentProps<EmiScheduleRow[]>) => {
  const row = data[index];
  return (
    <div
      style={{
        ...style,
        display: 'grid',
        gridTemplateColumns: '60px 1fr 1fr 1fr 1fr',
        alignItems: 'center',
        padding: '0 8px',
        borderBottom: '1px solid #eee',
      }}
    >
      <span>{row.month}</span>
      <span style={{ textAlign: 'right' }}>&#8377;{row.emi.toLocaleString('en-IN')}</span>
      <span style={{ textAlign: 'right' }}>&#8377;{row.principal.toLocaleString('en-IN')}</span>
      <span style={{ textAlign: 'right' }}>&#8377;{row.interest.toLocaleString('en-IN')}</span>
      <span style={{ textAlign: 'right' }}>&#8377;{row.balance.toLocaleString('en-IN')}</span>
    </div>
  );
});

EmiRow.displayName = 'EmiRow';

export const EmiTable: React.FC<Props> = ({ schedule }) => (
  <div>
    {/* Table header — not virtualised */}
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '60px 1fr 1fr 1fr 1fr',
        fontWeight: 'bold',
        padding: '8px',
        background: '#f5f5f5',
      }}
    >
      <span>Month</span>
      <span style={{ textAlign: 'right' }}>EMI</span>
      <span style={{ textAlign: 'right' }}>Principal</span>
      <span style={{ textAlign: 'right' }}>Interest</span>
      <span style={{ textAlign: 'right' }}>Balance</span>
    </div>
    <FixedSizeList
      height={VISIBLE_HEIGHT}
      itemCount={schedule.length}
      itemSize={ROW_HEIGHT}
      itemData={schedule}
      width="100%"
    >
      {EmiRow}
    </FixedSizeList>
  </div>
);
