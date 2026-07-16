import React from 'react';
import { PersonalDetails, Address, ApiStatus } from '../../types/onboarding.types';

interface Props {
  personalDetails: PersonalDetails;
  address: Address;
  status: ApiStatus;
  onSubmit: () => void;
  onBack: () => void;
}

export const ReviewStep: React.FC<Props> = ({ personalDetails, address, status, onSubmit, onBack }) => {
  const isSubmitting = status === 'submitting';

  return (
    <div aria-label="Review step">
      <h2>Step 3: Review &amp; Submit</h2>
      <section aria-labelledby="personal-heading">
        <h3 id="personal-heading">Personal Details</h3>
        <p><strong>Name:</strong> {personalDetails.name}</p>
        <p><strong>PAN:</strong> {personalDetails.pan}</p>
        <p><strong>Date of Birth:</strong> {personalDetails.dob}</p>
      </section>
      <section aria-labelledby="address-heading">
        <h3 id="address-heading">Address</h3>
        <p>{address.line1}, {address.city} — {address.pincode}</p>
      </section>
      <button type="button" onClick={onBack} disabled={isSubmitting}>← Back</button>
      <button
        type="button"
        onClick={onSubmit}
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        style={{ marginLeft: 8 }}
      >
        {isSubmitting ? 'Opening account…' : 'Open Account'}
      </button>
    </div>
  );
};
