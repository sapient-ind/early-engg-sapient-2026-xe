import React, { memo } from 'react';
import type { ApplicationQueueItem } from '@meridian/shared-types';

interface RowProps {
  item: ApplicationQueueItem;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

// Custom comparator: only re-render if id, bureauStatus or selection changes
const QueueRow = memo<RowProps>(
  ({ item, isSelected, onSelect }) => (
    <tr
      style={{ background: isSelected ? '#e3f2fd' : undefined, cursor: 'pointer' }}
      onClick={() => onSelect(item.applicantId)}
      aria-selected={isSelected}
    >
      <td>{item.name}</td>
      <td>&#8377;{item.loanAmount.toLocaleString('en-IN')}</td>
      <td>{new Date(item.receivedAt).toLocaleTimeString('en-IN')}</td>
      <td>
        <span style={{ color: item.bureauStatus === 'complete' ? 'green' : 'grey' }}>
          {item.bureauStatus}
        </span>
      </td>
    </tr>
  ),
  (prev, next) =>
    prev.item.applicantId === next.item.applicantId &&
    prev.item.bureauStatus === next.item.bureauStatus &&
    prev.isSelected === next.isSelected,
);

QueueRow.displayName = 'QueueRow';

interface Props {
  queue: ApplicationQueueItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export const QueuePanel: React.FC<Props> = ({ queue, selectedId, onSelect }) => (
  <div aria-label="Application queue panel">
    <h3>Live Queue ({queue.length})</h3>
    <table>
      <thead>
        <tr><th>Applicant</th><th>Amount</th><th>Received</th><th>Bureau</th></tr>
      </thead>
      <tbody>
        {queue.map((item) => (
          <QueueRow
            key={item.applicantId}
            item={item}
            isSelected={item.applicantId === selectedId}
            onSelect={() => onSelect(item.applicantId)}
          />
        ))}
      </tbody>
    </table>
  </div>
);
