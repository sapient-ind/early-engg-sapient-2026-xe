import React, { useState, useCallback } from 'react';
import { BureauPanel } from './components/BureauPanel';
import { QueuePanel } from './components/QueuePanel';
import { useLiveQueue } from './lib/useLiveQueue';
import type { BureauResponseDTO } from '@meridian/shared-types';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

// Three-panel layout: applicant summary | bureau report | routing queue
export const CreditDashboardApp: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [bureauReport, setBureauReport] = useState<BureauResponseDTO | null>(null);
  const queue = useLiveQueue();

  const handleSelect = useCallback(async (applicantId: string) => {
    setSelectedId(applicantId);
    const res = await fetch(`${API_BASE}/api/bureau/${applicantId}`);
    const report: BureauResponseDTO = await res.json();
    setBureauReport(report);
  }, []);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, padding: 16 }}>
      <section aria-labelledby="summary-heading">
        <h2 id="summary-heading">Applicant Summary</h2>
        {selectedId ? <p>Applicant: <strong>{selectedId}</strong></p> : <p>Select from queue &rarr;</p>}
      </section>

      <section aria-labelledby="bureau-heading">
        <h2 id="bureau-heading">Bureau Report</h2>
        <BureauPanel report={bureauReport} />
      </section>

      <section aria-labelledby="queue-heading">
        <h2 id="queue-heading">Routing Queue</h2>
        <QueuePanel queue={queue} selectedId={selectedId} onSelect={handleSelect} />
      </section>
    </div>
  );
};
