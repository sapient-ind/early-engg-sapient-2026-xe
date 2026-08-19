import React from 'react';
import { EligibilityResult } from '../types/loan.types';

interface Props {
  result: EligibilityResult;
  onStartOver: () => void;
}

export const EligibilityResultScreen: React.FC<Props> = ({ result, onStartOver }) => {
  // TypeScript narrows result.decision — each branch has exactly the right fields
  const content = (() => {
    if (result.decision === 'auto-approve') {
      return (
        <div style={{ color: 'green' }}>
          <h3>Congratulations! Pre-approved.</h3>
          <p>Offered Amount: ₹{result.offeredAmount.toLocaleString('en-IN')}</p>
          <p>Interest Rate: {result.rate}% p.a.</p>
        </div>
      );
    }
    if (result.decision === 'auto-reject') {
      return (
        <div style={{ color: 'red' }}>
          <h3>Application Not Approved</h3>
          <p>{result.reason}</p>
        </div>
      );
    }
    // result.decision === 'route'
    return (
      <div style={{ color: 'orange' }}>
        <h3>Under Review</h3>
        <p>Your application has been assigned to an officer.</p>
        <p>Officer ID: {result.assignedOfficerId}</p>
      </div>
    );
  })();

  return (
    <div role="status" aria-live="polite">
      <h2>Eligibility Result</h2>
      {content}
      <button onClick={onStartOver} style={{ marginTop: 16 }}>Start New Application</button>
    </div>
  );
};
