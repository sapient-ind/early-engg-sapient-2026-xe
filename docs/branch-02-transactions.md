# Branch 02 — Transactions (2 hrs)

## Business Problem
> "Tellers accidentally double-submit transactions when the network is slow, crediting accounts twice."

## What was built

### Backend additions
| File | What it teaches |
|------|----------------|
| `middleware/idempotency.ts` | Idempotency key pattern — detect and short-circuit duplicate requests |
| `types/transaction.types.ts` | Transaction domain types |
| `routes/transactions.ts` | POST with idempotency, balance check, atomic update |

### Frontend (`apps/transactions/`)
| File | What it teaches |
|------|----------------|
| `types/transaction.types.ts` | **Discriminated union** for UI status — `posted` carries `newBalance`, `failed` carries `error` |
| `lib/apiClient.ts` | Generic `apiClient<TReq,TRes>` — type-safe fetch wrapper |
| `components/TransactionForm.tsx` | `useCallback` for stable handler, idempotency key regenerated per submit |
| `components/TransactionList.tsx` | `React.memo` on rows, `useMemo` for running total |

## Key patterns
- **Idempotency**: Client sends `Idempotency-Key` header; server stores key+response; duplicate requests get the cached response.
- **Discriminated union for UI state**: `TransactionStatus` union means the `posted` branch always has `newBalance` — no optional fields to guard.
- **Generic API client**: `apiClient<TReq, TRes>` infers types at the call-site; no `any` required.
- **React performance**: `memo` prevents re-rendering unchanged rows; `useMemo` prevents recomputing the total on every keystroke in an unrelated field.
