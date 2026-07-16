# Trainer Deck — Meridian Retail Bank
## Early Engineers Training · TypeScript Track · 18 Hours

> **How to use this deck**: Each section maps to one branch. Before each session, checkout the branch, run the backend and the relevant app, and walk participants through the code in the order listed under "Teaching sequence". The "Talking points" are questions to ask the room — not answers to give.

---

## Pre-Session Checklist

- [ ] MongoDB is running locally (`mongod` or Atlas URI in `.env`)
- [ ] Backend is running: `cd backend && npm run dev`
- [ ] Correct branch is checked out: `git checkout branch-0N-<name>`
- [ ] App for this session is running: `cd apps/<name> && npm run dev`
- [ ] Participant machines have Node 20+ and VS Code with the TypeScript plugin

---

## DAY 1 · 6 Hours · Branches 01–03

---

### Branch 01 — Customer Onboarding
**`branch-01-customer-onboarding`** · 2 hours

**Business problem**: New account opening takes 40 minutes because staff re-enter data into three systems.

**What the cohort will build**: A multi-step KYC form that creates a customer record and opens a savings account in a single Express POST call.

#### Teaching sequence

1. **Start with the type** (`apps/onboarding/src/types/onboarding.types.ts`)  
   Show the `OnboardingStep` discriminated union. Ask: "What happens if you try to access `step.personalDetails` when `step.kind === 'personal-details'`?"  
   → TypeScript error. The compiler prevents it.

2. **Atomic decomposition** (`apps/onboarding/src/components/`)  
   Open `atoms/Input.tsx`, then `molecules/Field.tsx`, then `organisms/PersonalDetailsStep.tsx`.  
   Draw the hierarchy on the whiteboard: Input (atom) → Field (molecule) → PersonalDetailsStep (organism).  
   Ask: "Why is `FieldError` a separate atom rather than part of the `Field` molecule?"

3. **Zod schema** (`apps/onboarding/src/lib/schemas.ts`)  
   Show `PersonalDetailsSchema`. Run `schema.safeParse({ pan: 'invalid' })` in the browser console.  
   Ask: "Where does the TypeScript type for the validated data come from? Show me the inferred type."  
   → `z.infer<typeof PersonalDetailsSchema>`

4. **Generic molecule** (`molecules/Field.tsx`)  
   Show `Field<T>` and the `name: keyof T & string` constraint.  
   Ask: "What would happen if you passed `name="xyz"` when `T = PersonalDetailsInput`?"

5. **Optimistic UI** (`organisms/ReviewStep.tsx`)  
   Point to `disabled={isSubmitting}` and `aria-busy={isSubmitting}`.  
   Ask: "Why disable the button instead of hiding it? What does `aria-busy` communicate to a screen reader?"

6. **Backend** (`backend/src/routes/customers.ts`)  
   Walk through the POST handler. Show the Zod validation before the MongoDB insert.  
   Ask: "What does `safeParse` return? When do you use `parse` vs `safeParse`?"

#### Talking points
- "Could this form be a single step instead of three? What do you lose?"
- "What other forms in banking follow this exact same multi-step pattern?"
- "Where in the type system would you add support for a joint account (two applicants)?"

#### Common mistakes to watch for
- Participants using `any` for the form state — redirect to the discriminated union
- Using `onChange` with a direct `e.target.value` assignment instead of typed setters
- Forgetting `noValidate` on the form (lets the browser do its own validation, bypassing Zod)

---

### Branch 02 — Transactions
**`branch-02-transactions`** · 2 hours

**Business problem**: A teller processed a ₹50,000 withdrawal twice because the system didn't tell her the first one had already gone through.

**What the cohort will build**: A transaction screen with idempotency, debouncing, and optimistic balance updates.

#### Teaching sequence

1. **Idempotency middleware** (`backend/src/middleware/idempotency.ts`)  
   Explain: "When the first request completes, we store its response keyed by the Idempotency-Key header. If the same key arrives again, we return the cached response immediately — no second write."  
   Demonstrate by calling POST /api/transactions twice with the same `Idempotency-Key` header in a REST client (e.g. curl or Thunder Client).

2. **Transaction status union** (`apps/transactions/src/types/transaction.types.ts`)  
   Show `TransactionStatus` as a discriminated union. Ask: "How many states can a transaction be in? Can it be simultaneously `posted` and `failed`?"

3. **Generic API client** (`apps/transactions/src/lib/apiClient.ts`)  
   Walk through `apiClient<TReq, TRes>`. Ask: "What does TypeScript infer for `TRes` when I call `apiClient<CreateRequest, PostedResponse>`?"

4. **React.memo and useMemo** (`apps/transactions/src/components/TransactionList.tsx`)  
   Show `TransactionRow` wrapped in `memo`. Open React DevTools Profiler.  
   Add one transaction and observe: only the new row renders, not all existing rows.  
   Then show `useMemo` for the running total. Ask: "When does this memo actually recompute?"

5. **Idempotency key rotation** (`TransactionForm.tsx`)  
   Show `setIdempotencyKey(generateIdempotencyKey())` after a successful post.  
   Ask: "Why generate a new key after success? What would happen if you kept the same key?"

#### Talking points
- "What's the difference between debouncing the submit button and using an idempotency key?"
- "When would you use `useCallback` here? Is it needed on `handleSubmit`?"
- "How would you extend `TransactionStatus` to add a `pending-reversal` state?"

---

### Branch 03 — Monthly Statement
**`branch-03-statements`** · 2 hours

**Business problem**: The statement screen is slow and missing transactions when customers scroll.

**What the cohort will build**: A virtualised statement view with code-split PDF export and Core Web Vitals measurement.

#### Teaching sequence

1. **Mapped types** (`apps/statements/src/types/statement.types.ts`)  
   Show `StatementRow` defined with a mapped type over `TransactionDTO`.  
   Ask: "What happens if the API adds a new field to `TransactionDTO`? Does `StatementRow` get it automatically?"

2. **Statement mapper** (`apps/statements/src/lib/statementMapper.ts`)  
   Show `mapTransactionToRow`. Ask: "This is a pure function. What makes it easier to test than a React component?"

3. **Virtualisation** (`apps/statements/src/components/VirtualisedList.tsx`)  
   Open the browser and scroll 500 rows. Open DevTools Elements panel — show that only ~15 DOM nodes exist regardless of list length.  
   Ask: "What is the rendering cost of a list with 10,000 rows without virtualisation?"

4. **Code-splitting** (`apps/statements/src/components/StatementView.tsx`)  
   Show `const PdfExport = lazy(() => import('./PdfExport'))`.  
   Open Network tab. Load the page — observe no PDF bundle. Click "Download PDF" — observe the chunk loads.  
   Ask: "Why split this particular component? What's the user experience cost of not splitting it?"

5. **Core Web Vitals** (`StatementView.tsx`, `useEffect`)  
   Show the `onLCP`, `onINP`, `onCLS` calls. Explain what each measures.  
   Ask: "Which of LCP, INP, and CLS is most likely to be hurt by a slow MongoDB query? Which one by a non-virtualised list?"

#### Talking points
- "At what list length does virtualisation become worthwhile? How would you measure the threshold?"
- "What would break if you removed the `key` prop from virtualised rows?"
- "Where would you put the PDF export logic in the atomic design hierarchy? Is it an organism or a page-level concern?"

---

## DAY 2 · 5 Hours · Branches 04–05

---

### Branch 04 — Loan Application Wizard
**`branch-04-loan-wizard`** · 3 hours

**Business problem**: Applicants drop off halfway through the loan form because there is no progress saved.

**What the cohort will build**: A loan application wizard persisted to MongoDB so applicants can resume on any device, deployed as a Module Federation remote.

#### Teaching sequence

1. **Wizard state machine** (`apps/loan-wizard/src/types/loan.types.ts`)  
   Show `WizardStep` discriminated union. Ask: "What data is guaranteed to exist when `kind === 'review'`? What data is absent?"  
   Key point: the compiler refuses to read `financialDetails` in the `personal` step — no runtime check needed.

2. **Draft persistence** (`backend/src/routes/loans.ts`)  
   Walk through `POST /api/drafts`, `GET /api/drafts/:id`, `PATCH /api/drafts/:id`.  
   Ask: "Which HTTP method is correct for updating a single wizard step? Why PATCH instead of PUT?"

3. **Eligibility narrowing** (`backend/src/routes/loans.ts`, POST /eligibility)  
   Show the three return shapes. Then show how the frontend narrows the response:  
   `if (result.decision === 'auto-approve') { /* only here can you access result.offeredAmount */ }`

4. **Module Federation** (`apps/loan-wizard/vite.config.ts`)  
   Show the `exposes` config. Explain: "The shell app imports this component at runtime from a separate URL — the loan team can deploy it independently."  
   Ask: "What must be in the `shared` config to avoid loading React twice?"

5. **Resume flow** — demonstrate: fill step 1, close the tab, reopen, paste the draft ID into the URL. The form resumes at step 2 with step 1 data intact.

#### Talking points
- "How would you handle the case where a draft is corrupted (e.g. partial data from a failed PATCH)?"
- "Should the eligibility check happen client-side or server-side? What are the security implications?"
- "What TypeScript type would you use for the wizard data stored in MongoDB? Why not a class?"

---

### Branch 05 — Credit Bureau Dashboard
**`branch-05-credit-bureau`** · 2 hours

**Business problem**: Credit officers switch between three tabs to make a decision.

**What the cohort will build**: A live three-panel dashboard fed by Server-Sent Events, with cross-MFE typed contracts.

#### Teaching sequence

1. **Shared types package** (`packages/shared-types/src/index.ts`)  
   Show `BureauResponseDTO` as a discriminated union. Ask: "This package has no runtime code — just types. What does that mean for the deployed bundle size?"

2. **SSE endpoint** (`backend/src/routes/bureau.ts`)  
   Walk through the `text/event-stream` headers and the `setInterval` / `clearInterval` pattern.  
   Ask: "What happens if the client disconnects without the server knowing? Which line prevents a memory leak?"  
   → `req.on('close', () => clearInterval(interval))`

3. **useLiveQueue hook** (`apps/credit-dashboard/src/lib/useLiveQueue.ts`)  
   Show `EventSource` setup and the throttle logic. Explain `useDeferredValue`.  
   Open the dashboard and watch the queue update live. Then disable throttling and show the render thrashing in React DevTools Profiler.

4. **Custom memo comparator** (`apps/credit-dashboard/src/components/QueuePanel.tsx`)  
   Show `QueueRow` with the custom comparator function.  
   Ask: "When does the default `React.memo` comparator fail? What does this custom one check that the default misses?"

5. **Type narrowing on BureauResponseDTO** (`BureauPanel.tsx`)  
   Walk through the `if (report.status === 'not-found')` chain. Ask: "After the `not-found` check, what fields does TypeScript allow you to access on `report`?"

#### Talking points
- "SSE vs WebSocket — when would you choose each? What does SSE not support?"
- "If the bureau provider changes their response schema, how does the shared-types package protect the frontend?"
- "How would you add a 'mark as reviewed' action to each queue row without breaking the memo comparator?"

---

## DAY 3 · 5 Hours · Branches 06–07

---

### Branch 06 — Loan Disbursal + EMI Schedule
**`branch-06-loan-disbursal`** · 2 hours

**Business problem**: The servicing team needs a screen showing real-time disbursal and EMI schedule that works on mobile and desktop.

**What the cohort will build**: A disbursal screen with a pure TypeScript EMI calculator, virtualised schedule table, and a refactor pass across the earlier branches.

#### Teaching sequence

1. **Pure TS function** (`apps/disbursal/src/lib/emiCalculator.ts`)  
   Show `calculateEmiSchedule`. Ask: "Is there any React in this file? Could you run this in a Node.js script? In a unit test?"  
   Open `emiCalculator.test.ts`. Run `npx vitest run`. All tests pass without mounting any component.

2. **useMemo for derived state** (`apps/disbursal/src/DisbursalApp.tsx`)  
   Show `const schedule = useMemo(...)`. Ask: "What triggers this memo to recompute? What would happen if `confirmation` object reference changed on every render?"

3. **Virtualised EMI table** (`EmiTable.tsx`)  
   Show `FixedSizeList` with `itemData`. Ask: "Why pass `itemData` as a prop rather than closing over `schedule` in the row component?"  
   Key point: `itemData` lets React reuse the row component instance — closing over the array would force new function references.

4. **Refactor pass** (trainer-led)  
   Open the onboarding branch code side by side with the disbursal branch. Ask the cohort: "What would you extract into the design system now that you can see the pattern repeated across branches?"  
   Walk through extracting `Field` from `apps/onboarding` into `packages/design-system`.

5. **Accessibility audit**  
   Run axe-core browser extension on the disbursal screen.  
   Fix any issues found. Discuss: `role="status"` vs `role="alert"`, `aria-live="polite"` vs `aria-live="assertive"`.

#### Talking points
- "The EMI formula uses floating-point arithmetic. Why might the final balance not be exactly zero? How does the code handle this?"
- "When should a pure function live in `packages/design-system` vs in the app?"
- "What's the difference between testing the `emiCalculator` function and testing the `EmiTable` component?"

---

### Branch 07 — Rendering Strategies
**`branch-07-rendering-strategies`** · 3 hours

**Business problem**: The portal is slow on mobile and marketing pages don't appear in Google Search.

**What the cohort will build**: A comparative sandbox in Vite + React, implementing CSR and SSR of the same component, and a decision matrix for all Meridian screens.

#### Teaching sequence

1. **CSR demo** (`apps/rendering-sandbox/src/csr/CsrApp.tsx`)  
   Load the app. Open Lighthouse → measure FCP and LCP.  
   Note the loading state — the component renders a spinner until the fetch completes.

2. **SSR demo** (`apps/rendering-sandbox/src/ssr/server.ts`)  
   Run `npx ts-node src/ssr/server.ts` in a second terminal.  
   Visit `http://localhost:3100/ssr-snapshot`. View source — the account data is already in the HTML.  
   Run Lighthouse again. Compare TTFB (worse) and FCP (better).  
   Ask: "Why is TTFB worse for SSR but FCP better? What is the trade-off?"

3. **Conceptual walkthrough** (whiteboard)  
   Draw the timeline for each strategy:
   - SSG: build → CDN → instant TTFB, but stale
   - ISR: SSG + revalidation interval
   - Streaming SSR: shell arrives first, data streams in
   - RSC: no client JS for server components
   - Selective Hydration: high-priority components hydrate first
   - PPR: static shell + dynamic holes

4. **Decision matrix** (`apps/rendering-sandbox/src/DecisionMatrix.tsx`)  
   Read through the table with the cohort. Ask for each screen: "Why not SSG? Why not SSR? What is the deciding constraint?"

5. **Measurement exercise**  
   Ask pairs to instrument the CSR app with `onLCP` and `onFCP` from `web-vitals`. Record the values. Run the SSR version. Record again. Fill in a shared table on the whiteboard.

#### Talking points
- "React Server Components run on the server — what can they NOT do that a client component can?"
- "If you had to pick one rendering strategy for the Meridian dashboard tomorrow, what would you pick and why?"
- "Where does Module Federation fit with SSR? What breaks?"

---

## DAY 4 · 4 Hours · Branch 08 + Debugging Workshop

---

### Branch 08 — Async Process Management in Node
**`branch-08-async-node`** · 2 hours

**Business problem**: Express endpoints written in earlier sessions are unpredictable under load — one slow MongoDB query blocks everything.

**What the cohort will build**: A set of demos proving event loop behaviour, and a refactor of the callback-based `/drafts` endpoint into typed async/await.

#### Teaching sequence

1. **Event loop phases** (`backend/src/demos/event-loop.ts`)  
   Run `npx ts-node src/demos/event-loop.ts`. Read the output order aloud.  
   Ask: "Why does the Promise `.then` run before `setTimeout(0)` even though we registered setTimeout first?"  
   Key: Microtask queue drains completely before any macrotask runs.

2. **Microtask starvation** (`backend/src/demos/microtask-vs-macrotask.ts`)  
   Run the file. Show that five microtasks all run before the setTimeout.  
   Ask: "What would happen if you had an infinite chain of `.then()` calls?"

3. **Callback hell → async/await** (`backend/src/demos/callback-hell.ts`)  
   Show `saveDraftCallback` side by side with `saveDraftAsync`.  
   Ask: "Count the nesting levels in the callback version. How many `if (err)` checks are there? What happens if you forget one?"

4. **Promise.all** (`backend/src/demos/promise-combinators.ts`)  
   Show the sequential version (commented out) vs the parallel `Promise.all`.  
   Measure: add `console.time` / `console.timeEnd` around both versions (simulate with setTimeout instead of MongoDB). Show the parallel version is 3x faster for three independent queries.

5. **Promise.allSettled** (`backend/src/demos/promise-combinators.ts`)  
   Show `fetchWithOptionalBureau`. Ask: "What's the shape of each `result`? When would you use `allSettled` over `all`?"

6. **asyncRoute wrapper** (`backend/src/demos/async-error-handling.ts`)  
   Show the `badEndpoint` function. Ask: "What happens when the unhandled rejection occurs? Which version of Node crashes the process?"  
   Show `asyncRoute`. Ask: "Where does the error go when `handler` rejects? Which middleware receives it?"

#### Talking points
- "Which phase of the event loop handles incoming HTTP connections?"
- "Can you have a memory leak with Promise.allSettled? Under what condition?"
- "The `asyncRoute` wrapper uses `.catch(next)`. Could you write the same thing with `try/catch`? Which is cleaner?"

---

### Debugging Workshop
**No new branch** · 2 hours

**Format**: Trainer injects 8 defects into a copy of the branch-07 codebase. Pairs work through them. No AI assistance.

#### The 8 defects (trainer reference — do not share in advance)

| # | Type | Location | Defect |
|---|------|----------|--------|
| 1 | Correctness | `emiCalculator.ts` | Off-by-one in the loop — `month <= tenureMonths - 1` instead of `<=` |
| 2 | Correctness | `TransactionForm.tsx` | `newBalance` calculation uses `+` for both deposit and withdrawal |
| 3 | Correctness | `statementMapper.ts` | `mapTransactionToRow` returns `credit` when `debit` is non-null |
| 4 | Performance | `TransactionList.tsx` | `useMemo` dependency array is `[]` — total never updates |
| 5 | Performance | `StatementView.tsx` | `onLCP` called inside a `setTimeout` — fires after LCP is already set |
| 6 | Accessibility | `ReviewStep.tsx` | `aria-busy` is always `true` regardless of status |
| 7 | Accessibility | `QueuePanel.tsx` | `<tr>` is missing `role="row"` — breaks screen reader table navigation |
| 8 | TypeScript | `apiClient.ts` | Return type annotation is `any` instead of `Promise<TRes>` |

#### Debrief questions
- "Which defects would TypeScript catch without running the code? Which ones require runtime observation?"
- "How did you distinguish between a hypothesis and a confirmed root cause?"
- "Which tool did you use to find each defect? Could you have found it faster with a different tool?"

---

## Appendix — Principles Reference

Post this on the projector throughout all sessions.

| Principle | What it means in this codebase |
|---|---|
| Make invalid states unrepresentable | Use discriminated unions; never `string` or `boolean` flags for state |
| Type-driven design | Write the type first; let the implementation follow the shape |
| Atomic design | Every UI composes: atoms → molecules → organisms → templates → pages |
| No `any` | Every boundary is typed; ban `any` in tsconfig (`strict: true`) |
| Pure functions first | Logic that doesn't need React should not use React |
| No AI tool | Build the instinct manually; delegation comes later |

---

*Prepared by Nouvelle Approach Pvt. Ltd. · www.nouvelleapproach.in*
