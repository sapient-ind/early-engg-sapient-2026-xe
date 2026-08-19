import React, { useState, useRef } from 'react';
import { PersonalDetailsStep } from './components/organisms/PersonalDetailsStep';
import { AddressStep } from './components/organisms/AddressStep';
import { ReviewStep } from './components/organisms/ReviewStep';
import { SuccessScreen } from './components/organisms/SuccessScreen';
import { OnboardingStep, ApiStatus, PersonalDetails, Address } from './types/onboarding.types';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

// Generate a unique idempotency key for this session
const generateIdempotencyKey = () => `onboarding-${crypto.randomUUID()}-${Date.now()}`;

export const OnboardingApp: React.FC = () => {
  const [step, setStep] = useState<OnboardingStep>({ kind: 'personal-details' });
  const [apiStatus, setApiStatus] = useState<ApiStatus>('idle');
  const [apiError, setApiError] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);

  if (step.kind === 'personal-details') {
    return (
      <PersonalDetailsStep
        initial={step.data}
        onNext={(personalDetails: PersonalDetails) =>
          setStep({ kind: 'address', personalDetails })
        }
      />
    );
  }

  if (step.kind === 'address') {
    return (
      <AddressStep
        onNext={(address: Address) =>
          setStep({ kind: 'review', personalDetails: step.personalDetails, address })
        }
        onBack={() =>
          setStep({ kind: 'personal-details', data: step.personalDetails })
        }
      />
    );
  }

  if (step.kind === 'review') {
    const handleSubmit = async () => {
      setApiStatus('submitting');
      setApiError(null);
      
      // Generate idempotency key once per review session - reuse for retries
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = generateIdempotencyKey();
      }
      
      try {
        const res = await fetch(`${API_BASE}/api/customers`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKeyRef.current,
          },
          body: JSON.stringify({
            name: step.personalDetails.name,
            pan: step.personalDetails.pan,
            dob: step.personalDetails.dob,
            address: step.address,
          }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message ?? 'Failed to create customer');
        }
        const data = await res.json();
        setApiStatus('success');
        setStep({ kind: 'submitted', customerId: data.customerId, accountId: data.accountId });
      } catch (err) {
        setApiStatus('error');
        setApiError(err instanceof Error ? err.message : 'Unknown error');
      }
    };

    return (
      <>
        {apiError && <p role="alert" style={{ color: 'red' }}>{apiError}</p>}
        <ReviewStep
          personalDetails={step.personalDetails}
          address={step.address}
          status={apiStatus}
          onSubmit={handleSubmit}
          onBack={() => {
            // Reset idempotency key when user goes back to edit
            idempotencyKeyRef.current = null;
            setStep({ kind: 'address', personalDetails: step.personalDetails });
          }}
        />
      </>
    );
  }

  return <SuccessScreen customerId={step.customerId} accountId={step.accountId} />;
};
