// Cross-MFE type contracts — no runtime cost, erased at build

export interface CustomerDTO {
  id: string;
  name: string;
  pan: string;
  kycStatus: 'pending' | 'verified' | 'rejected';
}

export interface BureauScore {
  score: number;              // 300–900
  reportDate: string;
  provider: 'CIBIL' | 'Experian';
}

export type BureauResponseDTO =
  | { status: 'found'; applicantId: string; score: BureauScore; flags: string[] }
  | { status: 'not-found'; applicantId: string }
  | { status: 'error'; applicantId: string; reason: string };

export type EligibilityResult =
  | { decision: 'auto-approve'; offeredAmount: number; rate: number }
  | { decision: 'auto-reject'; reason: string }
  | { decision: 'route'; assignedOfficerId: string };

export interface ApplicationQueueItem {
  applicantId: string;
  name: string;
  loanAmount: number;
  receivedAt: string;
  bureauStatus: 'pending' | 'complete';
}

export interface LoanDraftDTO {
  id: string;
  applicantId: string;
  step: string;
  status: 'draft' | 'submitted';
  updatedAt: string;
}
