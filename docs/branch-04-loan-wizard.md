# Branch 04 — Loan Wizard (3 hrs)

## Business Problem
> "Loan officers spend 90 minutes manually keying application data and running eligibility checks in a separate system."

## What was built

### Backend additions
| File | What it teaches |
|------|----------------|
| `routes/loans.ts` | Draft CRUD (POST/GET/PATCH) + eligibility engine |

### Frontend (`apps/loan-wizard/`)
| File | What it teaches |
|------|----------------|
| `types/loan.types.ts` | `EligibilityResult` discriminated union — each decision carries its own data |
| `types/loan.types.ts` | `WizardStep` discriminated union — review step always has both detail objects |
| `lib/schemas.ts` | Zod schemas for both wizard steps |
| `components/PersonalStep.tsx` | Number field with string intermediate state |
| `components/FinancialStep.tsx` | Multi-field form with cross-field context (shows income for reference) |
| `components/ReviewStep.tsx` | Confirmation before async call |
| `components/EligibilityResult.tsx` | Narrows `EligibilityResult` union — compiler enforces exhaustiveness |
| `LoanWizardApp.tsx` | Wizard state machine with async eligibility check |

## Key patterns
- **Exhaustive union narrowing**: The `EligibilityResultScreen` narrows `result.decision` — `auto-approve` gives `offeredAmount` + `rate`, `auto-reject` gives `reason`, `route` gives `assignedOfficerId`. TypeScript catches any missing branch at compile time.
- **Wizard state machine**: `WizardStep` discriminated union ensures `review` always has both `personalDetails` and `financialDetails` — no runtime `undefined` guards needed.
- **Eligibility engine**: Simple ratio-based decision tree; real implementation would call a credit bureau API.
- **Draft persistence**: `POST /api/drafts` → `PATCH /api/drafts/:id` pattern allows resume-from-any-step.
