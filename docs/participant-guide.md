# Participant Guide — Meridian Retail Bank
## Early Engineers Training · TypeScript Track · 18 Hours

> You are joining the web team at **Meridian Retail Bank** — a fictional mid-tier Indian retail bank with 2 million customers. Over the next 18 hours, you will build the frontend that branch staff, operations teams, credit officers, and customers actually use.

---

## Ground Rules

1. **No AI tools.** No ChatGPT, no Copilot, no Gemini. Not for a single line. Build the instinct yourself.
2. **No Stack Overflow copy-paste.** Read the TypeScript error. Understand it. Fix it.
3. **Type first.** Before writing a component, write the type for its props and its state.
4. **Every unknown is a question.** If you don't understand why the compiler is complaining, ask — don't suppress.

---

## How This Works

Each session maps to one git branch. You checkout the branch, read the business problem, and build the solution. The trainer will walk through the solution live — you are expected to follow along and **type everything yourself**, not copy-paste.

```
git checkout branch-01-customer-onboarding    # Day 1, session 1
git checkout branch-02-transactions            # Day 1, session 2
...
```

---

## The Eight Sessions

---

### Session 01 — Customer Onboarding
**Branch**: `branch-01-customer-onboarding` · **2 hours** · Day 1

**Branch**: `branch-01-customer-onboarding`
**Problem we are solving**: New account opening takes 40 minutes per customer because staff re-enter data into three systems. You are building a single-screen flow that captures KYC, validates it, and opens a savings account in one step.

**What you will build**:
- A three-step form: personal details → address → review
- The form state is a discriminated union — TypeScript prevents you from reading the address before the customer has entered it
- Each field is composed from atoms (Input, Label, FieldError) → molecules (Field) → organisms (PersonalDetailsStep)
- Zod validates both client-side and server-side using the same schema shape
- The submit button goes disabled while the API call is in-flight (optimistic UI)
- A Node.js + Express POST endpoint creates the customer and opens a savings account in MongoDB

**Key TypeScript you will practise**:
- Discriminated unions: `type OnboardingStep = { kind: 'personal-details' } | { kind: 'address'; personalDetails: PersonalDetails } | ...`
- Zod inference: `type PersonalDetailsInput = z.infer<typeof PersonalDetailsSchema>`
- Generic molecules: `Field<T>` where `name` is typed as `keyof T`

**Files to read (in this order)**:
1. `apps/onboarding/src/types/onboarding.types.ts` — the discriminated union
2. `apps/onboarding/src/lib/schemas.ts` — Zod schemas
3. `apps/onboarding/src/components/atoms/` — three atoms
4. `apps/onboarding/src/components/molecules/Field.tsx` — generic molecule
5. `apps/onboarding/src/components/organisms/PersonalDetailsStep.tsx` — composed organism
6. `apps/onboarding/src/OnboardingApp.tsx` — state machine root
7. `backend/src/routes/customers.ts` — Express POST handler

**Self-check questions**:
- What does the TypeScript error say if you try to access `step.address` when `step.kind === 'personal-details'`?
- What is the runtime type of `PersonalDetailsSchema.safeParse({ pan: 'invalid' }).error`?
- Why does `ReviewStep` have an `aria-busy` attribute? Who reads it?

---

### Session 02 — Transactions
**Branch**: `branch-02-transactions` · **2 hours** · Day 1

**Problem we are solving**: A teller processed a ₹50,000 withdrawal twice because the system gave no feedback that the first one had gone through.

**What you will build**:
- A transaction screen with deposit, withdrawal, and transfer options
- A transaction status modelled as a discriminated union: `idle | submitting | posted | reversed | failed`
- An idempotency key sent with every POST request — the backend returns the cached result if the same key is seen twice
- A generic typed API client: `apiClient<TReq, TRes>(url, options)` — no `any` at any boundary
- `React.memo` on each table row so only changed rows re-render when a new transaction arrives
- `useMemo` for the running total — recomputes only when the transaction list changes

**Key TypeScript you will practise**:
- Generic functions: `apiClient<TReq, TRes>` — TypeScript infers both types at the call site
- Discriminated unions for API state (not just form state)
- `memo` with explicit `displayName` for DevTools readability

**Files to read**:
1. `apps/transactions/src/types/transaction.types.ts` — TransactionStatus union
2. `apps/transactions/src/lib/apiClient.ts` — generic fetch wrapper
3. `backend/src/middleware/idempotency.ts` — how the server prevents double-submit
4. `apps/transactions/src/components/TransactionList.tsx` — memo + useMemo

**Self-check questions**:
- Open React DevTools Profiler. Submit a transaction. Which components flash? Which do not? Why?
- What is the return type of `apiClient<{ amount: number }, { transactionId: string }>`?
- What happens if you call POST /api/transactions twice with the same `Idempotency-Key` header?

---

### Session 03 — Monthly Statement
**Branch**: `branch-03-statements` · **2 hours** · Day 1

**Problem we are solving**: The statement screen is slow and missing rows when customers scroll through a large transaction history.

**What you will build**:
- A virtualised list using `react-window` — 10,000 rows scroll at 60fps, but only ~15 DOM nodes exist at any time
- A DTO-to-UI mapper using mapped types — the renderer can never access a field the API doesn't return
- Lazy-loaded PDF export — the PDF bundle does not load until the customer clicks the download button
- Core Web Vitals measurement with the `web-vitals` library

**Key TypeScript you will practise**:
- Mapped types: `type StatementRow = { [K in keyof TransactionDTO]: TransactionDTO[K] } & { displayDate: string }`
- `React.lazy` + `React.Suspense` for code-splitting
- Generic `VirtualisedList<TItem>` component

**Files to read**:
1. `apps/statements/src/types/statement.types.ts` — mapped type
2. `apps/statements/src/lib/statementMapper.ts` — pure transformation function
3. `apps/statements/src/components/VirtualisedList.tsx` — generic virtualised list
4. `apps/statements/src/components/StatementView.tsx` — lazy import + web-vitals

**Self-check questions**:
- Open DevTools Elements panel while scrolling. Count the DOM nodes in the list. Does the count change as you scroll?
- Click "Download PDF". Open the Network tab. What new file loads? When does it load?
- What does LCP measure? Which user action does INP measure?

---

### Session 04 — Loan Application Wizard
**Branch**: `branch-04-loan-wizard` · **3 hours** · Day 2

**Problem we are solving**: Applicants drop off halfway through the loan form because there is no way to save progress.

**What you will build**:
- A loan application wizard with personal details and financial details steps
- Wizard state as a discriminated union — the compiler refuses to render the review screen without both data sets
- Draft persistence to MongoDB via `POST/GET/PATCH /api/drafts` — applicants can resume from any device
- An eligibility check endpoint that returns one of three shapes (auto-approve / auto-reject / route) — the frontend type-narrows the response
- The wizard packaged as a Module Federation remote — the consumer-banking team can deploy it independently

**Key TypeScript you will practise**:
- Discriminated unions with nested required fields per step
- Type guards: narrowing `EligibilityResult` by `decision`
- Module Federation `exposes` configuration in `vite.config.ts`

**Files to read**:
1. `apps/loan-wizard/src/types/loan.types.ts` — wizard step union + EligibilityResult union
2. `backend/src/routes/loans.ts` — CRUD for drafts + eligibility check
3. `apps/loan-wizard/src/LoanWizardApp.tsx` — state machine + resume logic
4. `apps/loan-wizard/vite.config.ts` — Module Federation remote config

**Self-check questions**:
- Fill in step 1 of the wizard. Copy the draft ID from the URL. Open a new tab. Paste the draft ID. Does the wizard resume at step 2 with step 1 data?
- When `result.decision === 'auto-approve'`, which fields does TypeScript allow you to read on `result`? Try accessing `result.reason`. What happens?
- Why is the wizard a Module Federation remote instead of a regular imported component?

---

### Session 05 — Credit Bureau Dashboard
**Branch**: `branch-05-credit-bureau` · **2 hours** · Day 2

**Problem we are solving**: Credit officers switch between three tabs to make a single decision.

**What you will build**:
- A three-panel dashboard: applicant summary | bureau report | routing queue
- The bureau response typed as a discriminated union (`found | not-found | error`) from a shared types package
- A Server-Sent Events stream for the live application queue — new applications appear without the officer refreshing
- `React.memo` with a custom comparator on each queue row — only the changed row repaints when bureau status updates
- `useDeferredValue` to throttle UI updates to 4 per second

**Key TypeScript you will practise**:
- Cross-MFE type contracts via `packages/shared-types`
- Narrowing a three-way discriminated union (`BureauResponseDTO`)
- Custom `React.memo` comparator function

**Files to read**:
1. `packages/shared-types/src/index.ts` — `BureauResponseDTO` union
2. `backend/src/routes/bureau.ts` — SSE endpoint
3. `apps/credit-dashboard/src/lib/useLiveQueue.ts` — EventSource + throttle
4. `apps/credit-dashboard/src/components/BureauPanel.tsx` — type narrowing
5. `apps/credit-dashboard/src/components/QueuePanel.tsx` — custom memo comparator

**Self-check questions**:
- Open the dashboard. Watch the queue populate. Open React DevTools Profiler. Add a new item to the queue — how many rows re-render?
- In `BureauPanel.tsx`, after the `status === 'not-found'` guard, what fields does TypeScript allow on `report`?
- What happens to the SSE connection if the server restarts? What would you add to `useLiveQueue` to reconnect?

---

### Session 06 — Loan Disbursal + EMI Schedule
**Branch**: `branch-06-loan-disbursal` · **2 hours** · Day 3

**Problem we are solving**: The servicing team needs a screen showing real-time disbursal and the customer's EMI schedule, working on mobile and desktop.

**What you will build**:
- A pure TypeScript EMI calculator — no React, no browser APIs, fully unit-testable
- Three Vitest unit tests that pass without mounting any component
- A virtualised EMI table for schedules with many months
- A responsive layout using CSS Grid — the same organisms compose differently at mobile and desktop widths
- A refactor pass: extract repeated molecules into `packages/design-system`

**Key TypeScript you will practise**:
- Pure functions with numeric precision handling
- `useMemo` for expensive derived state
- `FixedSizeList` with typed `itemData`

**Files to read**:
1. `apps/disbursal/src/lib/emiCalculator.ts` — EMI formula
2. `apps/disbursal/src/lib/emiCalculator.test.ts` — unit tests (run with `npx vitest run`)
3. `apps/disbursal/src/components/EmiTable.tsx` — virtualised table
4. `apps/disbursal/src/DisbursalApp.tsx` — useMemo for derived schedule

**Self-check questions**:
- Run `npx vitest run` in `apps/disbursal`. All tests should pass before you touch any component.
- Open the EMI table with a 60-month loan. Scroll to month 60. What is the balance?
- Look at the `emiCalculator.ts` formula. What does `r` represent? Why divide `annualRatePercent` by 1200?

---

### Session 07 — Rendering Strategies
**Branch**: `branch-07-rendering-strategies` · **3 hours** · Day 3

**Problem we are solving**: The public portal is slow on mobile and marketing pages don't appear in Google Search.

**What you will build**:
- The same `StatementSnapshot` component rendered in both CSR and SSR modes
- An Express SSR server using `ReactDOMServer.renderToString`
- Lighthouse measurements comparing TTFB, FCP, and LCP between modes
- A decision matrix mapping each Meridian screen to the right rendering strategy

**Strategies covered** (hands-on or conceptual):

| Strategy | How covered |
|---|---|
| CSR | Running Vite SPA demo |
| SSR | Running Express SSR server |
| SSG | Conceptual — pre-render at build, serve from CDN |
| ISR | Conceptual — SSG with revalidation interval |
| Streaming SSR | Conceptual demo — shell arrives before data |
| React Server Components | Conceptual — zero client JS for server components |
| Selective / Progressive Hydration | Conceptual — hydrate high-priority first |
| Partial Prerendering (PPR) | Conceptual — static shell + dynamic holes |

**Files to read**:
1. `apps/rendering-sandbox/src/components/StatementSnapshot.tsx` — the shared component
2. `apps/rendering-sandbox/src/csr/CsrApp.tsx` — CSR: data fetched after JS loads
3. `apps/rendering-sandbox/src/ssr/server.ts` — SSR: data shipped with HTML
4. `apps/rendering-sandbox/src/DecisionMatrix.tsx` — which screen → which strategy

**Self-check questions**:
- Load the CSR app. Open Lighthouse. Record FCP and LCP.
- Run the SSR server. View page source. Is the account balance in the HTML before JavaScript runs?
- For the Meridian loan wizard, which rendering strategy would you choose? Write one sentence justifying it.

---

### Session 08 — Async Process Management in Node
**Branch**: `branch-08-async-node` · **2 hours** · Day 4

**Problem we are solving**: The Express endpoints from sessions 01 and 04 are unpredictable under load — a slow MongoDB query blocks everything.

**What you will learn** (run each demo file with `npx ts-node <file>`):

| Demo | What it shows |
|---|---|
| `event-loop.ts` | Sync → microtask → setTimeout → setImmediate ordering |
| `microtask-vs-macrotask.ts` | How queued microtasks starve macrotasks |
| `callback-hell.ts` | Callback-based MongoDB insert vs async/await refactor |
| `promise-combinators.ts` | `Promise.all` (fail-fast parallel) vs `Promise.allSettled` (partial results) |
| `async-error-handling.ts` | `asyncRoute` wrapper to eliminate try/catch boilerplate |

**Key concepts**:
- **Event loop phases**: timers → pending callbacks → poll → check → close
- **Microtasks** (Promises, `queueMicrotask`) drain completely before any macrotask runs
- **`Promise.all`**: all-or-nothing parallel execution — one rejection rejects the group
- **`Promise.allSettled`**: collect all results, including failures — use for optional data

**Files to read** (`backend/src/demos/`):
1. `event-loop.ts`
2. `microtask-vs-macrotask.ts`
3. `callback-hell.ts`
4. `promise-combinators.ts`
5. `async-error-handling.ts`

**Self-check questions**:
- Run `event-loop.ts`. Predict the output before running it. Were you right? If not, which line surprised you?
- In `promise-combinators.ts`, change `Promise.all` to `Promise.allSettled`. What changes in the return type?
- In `async-error-handling.ts`, trace what happens when the handler rejects: where does the error go? Which middleware receives it?

---

## Debugging Workshop
**Day 4 · 2 hours** · No new branch

Your trainer has introduced 8 defects into the codebase. Your job is to find them. You will work in pairs.

**Your toolkit** (no AI, no Stack Overflow):
- TypeScript compiler errors in VS Code
- React DevTools Profiler (for render performance)
- Browser DevTools — Console, Network, Performance, Lighthouse
- `axe` browser extension (for accessibility)
- `console.log` and `debugger` (use sparingly — form a hypothesis first)

**Process**:
1. Read the bug report your pair is assigned.
2. Form a hypothesis: "I think the problem is in X because Y."
3. Open the minimum set of files needed to test that hypothesis.
4. Confirm or disprove. Adjust hypothesis. Repeat.
5. Fix the defect. Explain to the room what you changed and why it was wrong.

**What makes a good explanation**:
- "The defect was on line 42 of TransactionList.tsx. The `useMemo` dependency array was `[]`, which meant the total recomputed only on mount. It should include `transactions` so it recomputes when new rows arrive."

---

## Reference — TypeScript Patterns Used in This Codebase

### Discriminated union
```typescript
type Step =
  | { kind: 'a' }
  | { kind: 'b'; data: string };  // 'data' only exists when kind === 'b'

function handle(step: Step) {
  if (step.kind === 'b') {
    console.log(step.data);  // TypeScript knows this is safe
  }
}
```

### Zod inference
```typescript
const Schema = z.object({ name: z.string(), pan: z.string() });
type Input = z.infer<typeof Schema>;  // { name: string; pan: string }
```

### Generic molecule
```typescript
function Field<T extends Record<string, string>>({ name }: { name: keyof T & string }) {
  // name must be a key of T — TypeScript enforces it at the call site
}
```

### Mapped type
```typescript
type UI<T> = { [K in keyof T]: T[K] } & { displayLabel: string };
// Every field from T, plus a displayLabel field
```

### Type guard (narrowing)
```typescript
type Result =
  | { decision: 'approve'; rate: number }
  | { decision: 'reject'; reason: string };

if (result.decision === 'approve') {
  console.log(result.rate);   // safe — TypeScript narrowed the type
  // console.log(result.reason); // error — 'reason' does not exist on 'approve'
}
```

### Generic API client
```typescript
async function apiClient<TReq, TRes>(url: string, body: TReq): Promise<TRes> {
  const res = await fetch(url, { method: 'POST', body: JSON.stringify(body) });
  return res.json() as Promise<TRes>;
}
```

### Promise.all vs Promise.allSettled
```typescript
// Promise.all — if any fails, the whole group fails
const [a, b, c] = await Promise.all([fetchA(), fetchB(), fetchC()]);

// Promise.allSettled — collect results even if some fail
const results = await Promise.allSettled([fetchA(), fetchB(), fetchC()]);
results.forEach(r => {
  if (r.status === 'fulfilled') console.log(r.value);
  if (r.status === 'rejected')  console.log(r.reason);
});
```

---

## Setup

Clone the repo and checkout the starting branch before Day 1:

```bash
git clone <repo-url>
cd meridian-retail-bank
git checkout branch-01-customer-onboarding

# Backend
cd backend && npm install
MONGO_URI=mongodb://localhost:27017 npm run dev

# In a second terminal
cd apps/onboarding && npm install && npm run dev
```

Ensure MongoDB is running before the backend starts:
```bash
mongod --dbpath /path/to/data   # or use MongoDB Atlas
```

---

*Meridian Retail Bank is a fictional entity. Any resemblance to real banks is coincidental.*  
*Prepared by Nouvelle Approach Pvt. Ltd. · www.nouvelleapproach.in*
