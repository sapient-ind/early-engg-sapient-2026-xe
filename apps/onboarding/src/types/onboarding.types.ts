// Discriminated union for wizard steps — invalid transitions are unrepresentable
export type OnboardingStep =
  | { kind: 'personal-details'; data?: Partial<PersonalDetails> }
  | { kind: 'address'; data?: Partial<Address>; personalDetails: PersonalDetails }
  | { kind: 'review'; personalDetails: PersonalDetails; address: Address }
  | { kind: 'submitted'; customerId: string; accountId: string };

export interface PersonalDetails {
  name: string;
  pan: string;
  dob: string;
}

export interface Address {
  line1: string;
  city: string;
  pincode: string;
}

export type ApiStatus = 'idle' | 'submitting' | 'success' | 'error';
