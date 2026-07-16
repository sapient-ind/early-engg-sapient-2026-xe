# Meridian Retail Bank — Early Engineers Training

> **React + TypeScript for a Banking Frontend**  
> 18-hour classroom case study · No AI tool · Instructor-led

---

## What is this repository?

This is the codebase for the **Nouvelle Approach** Early Engineers Training Programme — TypeScript Track.

Participants join the web team of **Meridian Retail Bank**, a fictional mid-tier Indian retail bank, and solve eight real frontend engineering problems over four classroom days. Each problem maps to a git branch. Each branch builds on the previous.

The backend (Node.js + Express + MongoDB) and the frontend (React 18 + TypeScript 5 + Vite + Module Federation) are built together, incrementally, across the eight sessions.

---

## Quick Navigation

| Resource | Link |
|---|---|
| Trainer Deck | [docs/trainer-deck.md](docs/trainer-deck.md) |
| Participant Guide | [docs/participant-guide.md](docs/participant-guide.md) |
| Architecture Diagram | [images/architecture.svg](images/architecture.svg) |

---

## Architecture

The diagram below shows the full system that the cohort builds across all 8 branches.

![Meridian Retail Bank Architecture](images/architecture.svg)

**Stack at a glance:**

| Layer | Technology |
|---|---|
| Frontend shell | React 18 + TypeScript 5 + Vite (Module Federation host) |
| Micro-frontends | One Vite app per business problem |
| Shared packages | `packages/design-system` · `packages/shared-types` |
| Backend | Node.js + Express + TypeScript |
| Database | MongoDB (local or Atlas) |
| Validation | Zod (frontend + backend) |
| Testing | Vitest (pure TS functions) |

---

## The Eight Business Problems — Branch Map

Each branch is a self-contained increment. Checkout any branch to see the state of the codebase at that point in the training.

| # | Branch | Problem | Hours | Key techniques |
|---|--------|---------|-------|----------------|
| 01 | [`branch-01-customer-onboarding`](../../tree/branch-01-customer-onboarding) | Onboard a new customer and open their first account | 2 | Discriminated unions · Zod schemas · Atomic design · Optimistic UI · Express POST · MongoDB insert |
| 02 | [`branch-02-transactions`](../../tree/branch-02-transactions) | Process deposits, withdrawals, and inter-account transfers | 2 | Generic API client · Idempotency keys · React.memo · useMemo · Status union |
| 03 | [`branch-03-statements`](../../tree/branch-03-statements) | Generate the monthly statement | 2 | Virtualisation (react-window) · Code-splitting (React.lazy) · Core Web Vitals · Mapped types |
| 04 | [`branch-04-loan-wizard`](../../tree/branch-04-loan-wizard) | Accept a personal loan application and run the eligibility check | 3 | Wizard state machine · Draft persistence · Express CRUD · Module Federation remote · Type guards |
| 05 | [`branch-05-credit-bureau`](../../tree/branch-05-credit-bureau) | Run credit-bureau check and route borderline cases | 2 | SSE (EventSource) · Cross-MFE typed contracts · React.memo custom comparator · useDeferredValue |
| 06 | [`branch-06-loan-disbursal`](../../tree/branch-06-loan-disbursal) | Disburse the approved loan and set up the EMI schedule | 2 | Pure TS functions · Vitest unit tests · Responsive atomic design · Design system extraction |
| 07 | [`branch-07-rendering-strategies`](../../tree/branch-07-rendering-strategies) | Optimise the customer portal — choose the right rendering strategy | 3 | CSR · SSR · SSG · ISR · Streaming SSR · RSC · PPR · Decision matrix |
| 08 | [`branch-08-async-node`](../../tree/branch-08-async-node) | Make the backend slice predictable — async process management in Node | 2 | Event loop phases · Microtasks vs macrotasks · Promise.all · Promise.allSettled · Callback → async/await |

**Total: 18 hours**

---

## Repository Structure

```
meridian-retail-bank/
├── apps/
│   ├── onboarding/          # Branch 01 — multi-step KYC form
│   ├── transactions/        # Branch 02 — deposits / withdrawals
│   ├── statements/          # Branch 03 — virtualised statement view
│   ├── loan-wizard/         # Branch 04 — loan application wizard (MFE remote)
│   ├── credit-dashboard/    # Branch 05 — live credit-officer dashboard
│   ├── disbursal/           # Branch 06 — EMI schedule + disbursal confirmation
│   └── rendering-sandbox/   # Branch 07 — CSR vs SSR comparison sandbox
├── packages/
│   ├── design-system/       # Shared atoms · molecules · organisms · tokens
│   └── shared-types/        # Cross-MFE TypeScript contracts (no runtime cost)
├── backend/
│   ├── src/
│   │   ├── routes/          # customers · transactions · loans · bureau
│   │   ├── middleware/       # errorHandler · idempotency
│   │   ├── demos/           # Branch 08 — event loop · async demos
│   │   ├── db.ts
│   │   └── index.ts
│   └── tsconfig.json
├── docs/
│   ├── trainer-deck.md
│   ├── participant-guide.md
│   └── branch-0N-*.md       # Per-branch teaching notes
├── images/
│   └── architecture.svg
├── scripts/
│   └── gen-arch.js
└── package.json             # npm workspaces root
```

---

## Running the Project

### Prerequisites
- Node.js 20+
- MongoDB running locally (`mongod`) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### Backend
```bash
cd backend
npm install
MONGO_URI=mongodb://localhost:27017 npm run dev
# API available at http://localhost:4000
```

### Any frontend app (example: onboarding)
```bash
cd apps/onboarding
npm install
VITE_API_URL=http://localhost:4000 npm run dev
# App at http://localhost:3001
```

### Port reference

| App | Port |
|-----|------|
| Backend API | 4000 |
| Onboarding | 3001 |
| Transactions | 3002 |
| Statements | 3003 |
| Loan Wizard | 3004 |
| Credit Dashboard | 3005 |
| Disbursal | 3006 |
| Rendering Sandbox (CSR) | 3007 |
| Rendering Sandbox (SSR) | 3100 |

---

## Design Principles Practised

Every line of code in this codebase is written to demonstrate one of these principles — explicitly, without abstraction:

- **Make invalid states unrepresentable** — discriminated unions ensure the compiler rejects impossible UI states before runtime.
- **Type-driven design** — types are written first; the implementation follows the shape.
- **Atomic design** — every UI surface decomposes into atoms → molecules → organisms → templates → pages.
- **No `any`** — `any` is banned. Every boundary is typed.
- **Pure functions first** — logic (EMI calculator, statement mapper, schema validators) lives in pure functions testable without React.
- **No AI tool** — the entire codebase is written manually to build instinct for type design, render behaviour, and accessibility.

---

## Prepared by

**Nouvelle Approach Pvt. Ltd.**  
Bengaluru, India · www.nouvelleapproach.in  
Corporate Training · Curriculum Design · Savoira Platform
