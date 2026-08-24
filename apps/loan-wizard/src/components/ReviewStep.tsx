import React from 'react';
import { PersonalLoanDetails, FinancialDetails } from '../types/loan.types';

interface Props {
  personalDetails: PersonalLoanDetails;
  financialDetails: FinancialDetails;
  isSubmitting: boolean;
  onSubmit: () => void;
  onBack: () => void;
}

export const LoanReviewStep: React.FC<Props> = ({
  personalDetails,
  financialDetails,
  isSubmitting,
  onSubmit,
  onBack,
}) => (
  <div>
    <h2>Step 3: Review Application</h2>
    <section>
      <h3>Personal Details</h3>
      <p><strong>Name:</strong> {personalDetails.fullName}</p>
      <p><strong>PAN:</strong> {personalDetails.pan}</p>
      <p><strong>Monthly Income:</strong> ₹{personalDetails.monthlyIncome.toLocaleString('en-IN')}</p>
    </section>
    <section>
      <h3>Loan Details</h3>
      <p><strong>Amount:</strong> ₹{financialDetails.loanAmount.toLocaleString('en-IN')}</p>
      <p><strong>Tenure:</strong> {financialDetails.tenure} months</p>
      <p><strong>Purpose:</strong> {financialDetails.purpose}</p>
    </section>
    <button type="button" onClick={onBack} disabled={isSubmitting}>← Back</button>
    <button
      type="button"
      onClick={onSubmit}
      disabled={isSubmitting}
      aria-busy={isSubmitting}
      style={{ marginLeft: 8 }}
    >
      {isSubmitting ? 'Checking eligibility…' : 'Submit Application'}
    </button>
  </div>
);
