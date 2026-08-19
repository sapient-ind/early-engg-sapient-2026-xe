# Branch 03 — Statements (2 hrs)

## Business Problem
> "Viewing a 12-month statement with 5,000 transactions causes the browser to freeze for 8 seconds."

## What was built

### Frontend (`apps/statements/`)
| File | What it teaches |
|------|----------------|
| `types/statement.types.ts` | **Mapped type** — `StatementRow` extends `TransactionDTO` with display fields |
| `lib/statementMapper.ts` | Pure transformation function — easy to unit-test |
| `components/VirtualisedList.tsx` | Generic `VirtualisedList<TItem>` using `react-window` — only visible rows rendered |
| `components/PdfExport.tsx` | Default export for `React.lazy` code-splitting |
| `components/StatementView.tsx` | `React.lazy` + `Suspense` for deferred PDF bundle loading |

## Key patterns
- **Mapped type**: `StatementRow` uses `{ [K in keyof TransactionDTO]: TransactionDTO[K] }` to copy all DTO fields while adding computed display fields.
- **Virtualisation**: `react-window` `FixedSizeList` renders only the rows in the viewport — 10,000 rows scroll at 60fps.
- **Code splitting**: `PdfExport` is in a separate chunk that only downloads when the user clicks "Download PDF".
- **Pure mapper**: `mapTransactionToRow` is a pure function — testable without React, without network.
