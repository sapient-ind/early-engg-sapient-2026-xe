export type EligibilityResult =
  | { decision: 'auto-approve'; offeredAmount: number; rate: number }
  | { decision: 'auto-reject'; reason: string }
  | { decision: 'route'; assignedOfficerId: string };

export type WizardStep =
  | { kind: 'personal'; data?: Partial<PersonalLoanDetails> }
  | { kind: 'financial'; personalDetails: PersonalLoanDetails; data?: Partial<FinancialDetails> }
  | { kind: 'review'; personalDetails: PersonalLoanDetails; financialDetails: FinancialDetails }
  | { kind: 'eligibility'; personalDetails: PersonalLoanDetails; financialDetails: FinancialDetails; result: EligibilityResult };

export interface PersonalLoanDetails {
  fullName: string;
  pan: string;
  monthlyIncome: number;
}

export interface FinancialDetails {
  loanAmount: number;
  tenure: number;
  purpose: string;
}

export interface LoanDraft {
  id: string;
  applicantId: string;
  step: WizardStep['kind'];
  data: Partial<PersonalLoanDetails & FinancialDetails>;
  status: 'draft' | 'submitted';
  updatedAt: string;
}
