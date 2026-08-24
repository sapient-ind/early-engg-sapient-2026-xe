import React from 'react';
import type { BureauResponseDTO } from '@meridian/shared-types';

interface Props {
  report: BureauResponseDTO | null;
}

// Type-narrows on report.status — each branch has access only to its specific fields
export const BureauPanel: React.FC<Props> = ({ report }) => {
  if (!report) return <p>Select an applicant to view bureau report.</p>;

  if (report.status === 'not-found') {
    return (
      <div aria-label="Bureau report panel">
        <h3>Bureau Report</h3>
        <p>No bureau record found for applicant <strong>{report.applicantId}</strong>.</p>
      </div>
    );
  }

  if (report.status === 'error') {
    return (
      <div aria-label="Bureau report panel">
        <h3>Bureau Report</h3>
        <p style={{ color: 'red' }}>Error: {report.reason}</p>
      </div>
    );
  }

  // TypeScript now knows report.status === 'found'
  return (
    <div aria-label="Bureau report panel">
      <h3>Bureau Report — {report.score.provider}</h3>
      <p>Score: <strong>{report.score.score}</strong> / 900</p>
      <p>Report date: {new Date(report.score.reportDate).toLocaleDateString('en-IN')}</p>
      {report.flags.length > 0 && (
        <ul aria-label="Risk flags">
          {report.flags.map((f) => <li key={f} style={{ color: 'orange' }}>{f}</li>)}
        </ul>
      )}
    </div>
  );
};
