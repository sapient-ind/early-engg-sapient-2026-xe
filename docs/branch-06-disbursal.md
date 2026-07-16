# Branch 06 — Loan Disbursal & EMI Schedule

## Concepts Covered

### Pure TypeScript EMI Calculator (`emiCalculator.ts`)
- `calculateEmiSchedule` has zero React imports — it is a plain function.
- Formula: `EMI = P * r * (1+r)^n / ((1+r)^n - 1)` where `r` is the monthly rate.
- Pure functions are trivially testable: no mocks, no DOM, no providers needed.

### `useMemo` for Derived State
- The EMI schedule is derived from `confirmation` — recalculating on every render would be wasteful for large tenures.
- `useMemo` with `[confirmation]` as the dependency array ensures the schedule is computed exactly once per loan load.

### Virtualised `EmiTable` with `react-window`
- `FixedSizeList` renders only the rows visible in the viewport — critical for 360-month (30-year) schedules.
- `EmiRow` is wrapped in `memo` to prevent re-renders when siblings scroll into view.
- The header row is kept outside `FixedSizeList` so it stays pinned while the list scrolls.

### Test File Structure
- `emiCalculator.test.ts` uses Vitest (same API as Jest).
- Three focused tests: row count, final balance, and EMI arithmetic invariant.
- Run with `npm test` from `apps/disbursal`.

## Running
```bash
cd apps/disbursal && npm run dev   # http://localhost:3006
npm test                           # unit tests
```
