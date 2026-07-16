import React, { useState } from 'react';
import { WizardStep, EligibilityResult, PersonalLoanDetails, FinancialDetails } from './types/loan.types';
import { PersonalStep } from './components/PersonalStep';
import { FinancialStep } from './components/FinancialStep';
import { LoanReviewStep } from './components/ReviewStep';
import { EligibilityResultScreen } from './components/EligibilityResult';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

export const LoanWizardApp: React.FC = () => {
  const [step, setStep] = useState<WizardStep>({ kind: 'personal' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEligibilityCheck = async (
    personalDetails: PersonalLoanDetails,
    financialDetails: FinancialDetails,
  ) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/loans/eligibility`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monthlyIncome: personalDetails.monthlyIncome,
          loanAmount: financialDetails.loanAmount,
        }),
      });
      if (!res.ok) throw new Error('Eligibility check failed');
      const result: EligibilityResult = await res.json();
      setStep({ kind: 'eligibility', personalDetails, financialDetails, result });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Discriminated union narrows — each step gets exactly the data it needs
  if (step.kind === 'personal') {
    return (
      <PersonalStep
        initial={step.data}
        onNext={(personalDetails: PersonalLoanDetails) =>
          setStep({ kind: 'financial', personalDetails })
        }
      />
    );
  }

  if (step.kind === 'financial') {
    return (
      <FinancialStep
        personalDetails={step.personalDetails}
        initial={step.data}
        onNext={(financialDetails: FinancialDetails) =>
          setStep({ kind: 'review', personalDetails: step.personalDetails, financialDetails })
        }
        onBack={() => setStep({ kind: 'personal', data: step.personalDetails })}
      />
    );
  }

  if (step.kind === 'review') {
    return (
      <>
        {error && <p role="alert" style={{ color: 'red' }}>{error}</p>}
        <LoanReviewStep
          personalDetails={step.personalDetails}
          financialDetails={step.financialDetails}
          isSubmitting={isSubmitting}
          onSubmit={() => handleEligibilityCheck(step.personalDetails, step.financialDetails)}
          onBack={() =>
            setStep({
              kind: 'financial',
              personalDetails: step.personalDetails,
              data: step.financialDetails,
            })
          }
        />
      </>
    );
  }

  // step.kind === 'eligibility' — TypeScript knows result is always present here
  return (
    <EligibilityResultScreen
      result={step.result}
      onStartOver={() => setStep({ kind: 'personal' })}
    />
  );
};
