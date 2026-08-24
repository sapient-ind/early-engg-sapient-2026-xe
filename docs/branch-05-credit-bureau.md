# Branch 05 — Credit Bureau Integration

## Concepts Covered

### Cross-MFE Shared Types (`packages/shared-types`)
- `BureauResponseDTO` is a discriminated union (`status: 'found' | 'not-found' | 'error'`).
- TypeScript narrows the type in each `if` branch — `report.score` is only accessible after checking `status === 'found'`.
- Shared types live in a separate package so all MFEs can import them without duplicating definitions.

### Server-Sent Events (SSE)
- `bureau.ts` emits `text/event-stream` on `/api/applications/stream`.
- The client uses the browser's native `EventSource` API — no library needed.
- `useLiveQueue` wraps `EventSource` in a `useEffect` and closes the connection on cleanup.

### Custom `React.memo` Comparator
- `QueueRow` uses a custom second argument to `memo` — only re-renders when `applicantId`, `bureauStatus`, or `isSelected` changes.
- Without this, every new SSE event would re-render all rows in the table.

### `useDeferredValue` for Throttling
- `useDeferredValue(queue)` lets React defer non-urgent re-renders during high-frequency SSE bursts.
- Combined with the explicit throttle in `useLiveQueue`, the UI stays responsive even at high update rates.

## Running
```bash
# Backend
cd backend && npm run dev

# Credit dashboard
cd apps/credit-dashboard && npm run dev
# Open http://localhost:3005
```
