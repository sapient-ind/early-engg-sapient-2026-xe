import React, { useState, useCallback, useRef, useEffect } from 'react';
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

  // Track the controller of the in-flight request to handle rapid selections
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleSelect = useCallback(async (applicantId: string) => {
    // 1. Instantly update selected ID and clear the stale report to prevent UI flickering
    setSelectedId(applicantId);
    setBureauReport(null);

    // 2. Abort any previous pending fetch operation
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // 3. Create a fresh controller for the current selection
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await fetch(`${API_BASE}/api/bureau/${applicantId}`, {
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const report: BureauResponseDTO = await res.json();
      
      // 4. Commit response only if this controller is still the active one
      if (abortControllerRef.current === controller) {
        setBureauReport(report);
      }
    } catch (err) {
      // Ignore native AbortErrors to avoid throwing runtime errors for intentional cancels
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      console.error('Failed to fetch bureau report:', err);
    } finally {
      // 5. Clean up the ref reference if this specific request just wrapped up
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  }, []);

  // Structural cleanup: Cancel any lingering network requests if the component unmounts
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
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
