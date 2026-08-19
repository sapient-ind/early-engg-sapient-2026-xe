import { z } from 'zod';

export const PersonalLoanSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  pan: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Enter a valid PAN (e.g. ABCDE1234F)'),
  monthlyIncome: z.number().positive('Monthly income must be positive'),
});

export const FinancialDetailsSchema = z.object({
  loanAmount: z.number().positive('Loan amount must be positive').max(10000000, 'Maximum loan is ₹1 Cr'),
  tenure: z.number().int().min(6, 'Minimum tenure is 6 months').max(84, 'Maximum tenure is 84 months'),
  purpose: z.string().min(3, 'Enter a loan purpose'),
});

export type PersonalLoanInput = z.infer<typeof PersonalLoanSchema>;
export type FinancialDetailsInput = z.infer<typeof FinancialDetailsSchema>;
