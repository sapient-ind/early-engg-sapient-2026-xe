# Branch 01 — Customer Onboarding (2 hrs)

## Business Problem
> "New account opening takes 40 minutes per customer because front-desk staff re-enter data into three systems."

## What was built

### Frontend (`apps/onboarding/`)
Multi-step onboarding form with type-safe state transitions:

| File | What it teaches |
|------|----------------|
| `types/onboarding.types.ts` | **Discriminated union** for form steps — invalid transitions are unrepresentable |
| `lib/schemas.ts` | **Zod schemas** with TypeScript inference |
| `atoms/Input.tsx` | Atomic design — the smallest reusable unit |
| `atoms/Label.tsx` | Accessibility: `htmlFor` binding, required marker |
| `atoms/FieldError.tsx` | ARIA: `role="alert"` for screen readers |
| `molecules/Field.tsx` | Generic `Field<T>` typed by field name |
| `organisms/PersonalDetailsStep.tsx` | Composed from molecules; owns local validation |
| `organisms/AddressStep.tsx` | Same pattern — a different organism |
| `organisms/ReviewStep.tsx` | Optimistic UI: button disabled + `aria-busy` while in-flight |
| `OnboardingApp.tsx` | Root state machine; type-narrows on `step.kind` |

### Backend (`backend/`)
Basic Express.js skeleton:

| File | What it teaches |
|------|----------------|
| `types/index.ts` | TypeScript interfaces for all documents |
| `db.ts` | MongoDB connection singleton |
| `middleware/errorHandler.ts` | Typed Express error handler |
| `routes/customers.ts` | `POST /api/customers` — Zod validation + MongoDB insert |

## Key TypeScript techniques
- **Discriminated unions**: `OnboardingStep` union ensures the review step always has `personalDetails` + `address` — the compiler prevents accessing those fields in the wrong step.
- **Zod + TS inference**: Schema defined once; `z.infer<typeof Schema>` extracts the TypeScript type.
- **Generic molecule**: `Field<T>` enforces that `name` is a key of type `T`.
