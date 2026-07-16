const fs = require('fs');
const path = require('path');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="760" viewBox="0 0 1200 760">
<rect width="1200" height="760" fill="#f5f7fa"/>
<text x="600" y="35" text-anchor="middle" font-family="Arial" font-size="20" font-weight="bold" fill="#1a1a2e">Meridian Retail Bank — Training Architecture</text>
<text x="600" y="55" text-anchor="middle" font-family="Arial" font-size="11" fill="#555">React 18 · TypeScript 5 · Vite · Module Federation · Node.js + Express · MongoDB</text>

<!-- BROWSER LAYER -->
<rect x="15" y="70" width="1170" height="230" rx="8" fill="#E3F2FD" stroke="#1565C0" stroke-width="2"/>
<text x="30" y="92" font-family="Arial" font-size="13" font-weight="bold" fill="#1565C0">BROWSER — Module Federation Shell (Host App)</text>

<rect x="30" y="100" width="180" height="90" rx="6" fill="#1976D2"/>
<text x="120" y="120" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">Onboarding MFE</text>
<text x="120" y="138" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Branch 01 · 2 hrs</text>
<text x="120" y="153" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">KYC · Account Open</text>
<text x="120" y="168" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Discriminated Unions · Zod</text>
<text x="120" y="183" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Atomic Design</text>

<rect x="225" y="100" width="180" height="90" rx="6" fill="#1565C0"/>
<text x="315" y="120" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">Transactions MFE</text>
<text x="315" y="138" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Branch 02 · 2 hrs</text>
<text x="315" y="153" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Deposits · Withdrawals</text>
<text x="315" y="168" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Idempotency · React.memo</text>
<text x="315" y="183" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Generic API Client</text>

<rect x="420" y="100" width="180" height="90" rx="6" fill="#0D47A1"/>
<text x="510" y="120" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">Statements MFE</text>
<text x="510" y="138" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Branch 03 · 2 hrs</text>
<text x="510" y="153" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Virtualisation · PDF export</text>
<text x="510" y="168" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Core Web Vitals budget</text>
<text x="510" y="183" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Mapped Types · code-split</text>

<rect x="615" y="100" width="180" height="90" rx="6" fill="#1B5E20"/>
<text x="705" y="120" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">Loan Wizard MFE</text>
<text x="705" y="138" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Branch 04 · 3 hrs</text>
<text x="705" y="153" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Wizard · Draft Resume</text>
<text x="705" y="168" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Module Federation Remote</text>
<text x="705" y="183" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Type Guards · Narrowing</text>

<rect x="810" y="100" width="175" height="90" rx="6" fill="#4A148C"/>
<text x="897" y="120" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">Credit Dashboard</text>
<text x="897" y="138" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Branch 05 · 2 hrs</text>
<text x="897" y="153" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">SSE · Live Updates</text>
<text x="897" y="168" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Cross-MFE Type Contracts</text>
<text x="897" y="183" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">useDeferredValue · Throttle</text>

<rect x="1000" y="100" width="175" height="90" rx="6" fill="#BF360C"/>
<text x="1087" y="120" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">Disbursal + Sandbox</text>
<text x="1087" y="138" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Branch 06+07 · 5 hrs</text>
<text x="1087" y="153" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">EMI · Responsive Design</text>
<text x="1087" y="168" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">CSR · SSR · SSG · ISR</text>
<text x="1087" y="183" text-anchor="middle" font-family="Arial" font-size="9" fill="#BBD">Streaming SSR · RSC · PPR</text>

<rect x="30" y="205" width="560" height="80" rx="6" fill="#E65100" opacity="0.9"/>
<text x="310" y="225" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">packages/design-system</text>
<text x="310" y="243" text-anchor="middle" font-family="Arial" font-size="9" fill="#FFD">Atoms (Input, Button, Badge) · Molecules (Field, AmountInput) · Organisms (KycStep, TransactionRow)</text>
<text x="310" y="258" text-anchor="middle" font-family="Arial" font-size="9" fill="#FFD">Design Tokens · Storybook — extracted in Branch 06, consumed by all MFEs</text>
<text x="310" y="273" text-anchor="middle" font-family="Arial" font-size="9" fill="#FFD">Accessibility audit checklist · ARIA patterns enforced throughout</text>

<rect x="605" y="205" width="560" height="80" rx="6" fill="#827717" opacity="0.9"/>
<text x="885" y="225" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">packages/shared-types</text>
<text x="885" y="243" text-anchor="middle" font-family="Arial" font-size="9" fill="#FFD">CustomerDTO · AccountDTO · TransactionDTO · BureauResponseDTO · LoanDraftDTO · EligibilityResult</text>
<text x="885" y="258" text-anchor="middle" font-family="Arial" font-size="9" fill="#FFD">Cross-MFE TypeScript contracts — introduced Branch 05, no runtime cost (types erased at build)</text>
<text x="885" y="273" text-anchor="middle" font-family="Arial" font-size="9" fill="#FFD">Versioned contracts · Shared via Module Federation shared: config</text>

<!-- NETWORK -->
<rect x="15" y="315" width="1170" height="38" rx="4" fill="#455A64"/>
<text x="600" y="339" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">HTTPS / REST · Server-Sent Events (SSE) · Module Federation Remote Entry</text>

<!-- BACKEND LAYER -->
<rect x="15" y="368" width="1170" height="200" rx="8" fill="#E8F5E9" stroke="#2E7D32" stroke-width="2"/>
<text x="30" y="388" font-family="Arial" font-size="13" font-weight="bold" fill="#2E7D32">BACKEND — Node.js + Express + TypeScript</text>

<rect x="30" y="398" width="185" height="85" rx="6" fill="#2E7D32"/>
<text x="122" y="418" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">Customer Routes</text>
<text x="122" y="436" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">POST /api/customers</text>
<text x="122" y="451" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">POST /api/accounts</text>
<text x="122" y="466" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">GET  /api/accounts/:id</text>
<text x="122" y="478" text-anchor="middle" font-family="Arial" font-size="9" fill="#afc">Branch 01</text>

<rect x="230" y="398" width="185" height="85" rx="6" fill="#1B5E20"/>
<text x="322" y="418" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">Transaction Routes</text>
<text x="322" y="436" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">POST /api/transactions</text>
<text x="322" y="451" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">GET  /api/transactions/:acctId</text>
<text x="322" y="466" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">Idempotency middleware</text>
<text x="322" y="478" text-anchor="middle" font-family="Arial" font-size="9" fill="#afc">Branch 02</text>

<rect x="430" y="398" width="185" height="85" rx="6" fill="#33691E"/>
<text x="522" y="418" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">Loan Routes</text>
<text x="522" y="436" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">POST/GET/PATCH /api/drafts</text>
<text x="522" y="451" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">POST /api/loans/eligibility</text>
<text x="522" y="466" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">POST /api/loans/disburse</text>
<text x="522" y="478" text-anchor="middle" font-family="Arial" font-size="9" fill="#afc">Branch 04 + 06</text>

<rect x="630" y="398" width="185" height="85" rx="6" fill="#558B2F"/>
<text x="722" y="418" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">Bureau + SSE Routes</text>
<text x="722" y="436" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">GET /api/bureau/:applicantId</text>
<text x="722" y="451" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">GET /api/applications/stream</text>
<text x="722" y="466" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">(Server-Sent Events endpoint)</text>
<text x="722" y="478" text-anchor="middle" font-family="Arial" font-size="9" fill="#afc">Branch 05</text>

<rect x="830" y="398" width="340" height="85" rx="6" fill="#37474F"/>
<text x="1000" y="418" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">Async Refactor (Branch 08 — 2 hrs)</text>
<text x="1000" y="436" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">Event loop: timers → pending → poll → check → close</text>
<text x="1000" y="451" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">Microtasks (Promise) vs Macrotasks (setTimeout / I/O)</text>
<text x="1000" y="466" text-anchor="middle" font-family="Arial" font-size="9" fill="#cfc">Promise.all · Promise.allSettled · async/await</text>
<text x="1000" y="478" text-anchor="middle" font-family="Arial" font-size="9" fill="#afc">Refactors endpoints from Branch 01 and 04</text>

<rect x="30" y="496" width="1140" height="60" rx="6" fill="#263238"/>
<text x="600" y="516" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">Express Middleware Pipeline</text>
<text x="600" y="534" text-anchor="middle" font-family="Arial" font-size="9" fill="#9e9e9e">cors() · helmet() · express.json() · idempotency-key middleware · request-logger · typed error handler</text>
<text x="600" y="549" text-anchor="middle" font-family="Arial" font-size="9" fill="#9e9e9e">Skeleton in Branch 01 · Idempotency added in Branch 02 · All routes fully TypeScript-typed end-to-end</text>

<!-- DATABASE LAYER -->
<rect x="15" y="580" width="1170" height="130" rx="8" fill="#FCE4EC" stroke="#880E4F" stroke-width="2"/>
<text x="30" y="600" font-family="Arial" font-size="13" font-weight="bold" fill="#880E4F">DATABASE — MongoDB</text>

<rect x="30" y="610" width="195" height="85" rx="6" fill="#880E4F"/>
<text x="127" y="630" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">customers</text>
<text x="127" y="648" text-anchor="middle" font-family="Arial" font-size="9" fill="#fcc">_id · name · pan · dob</text>
<text x="127" y="663" text-anchor="middle" font-family="Arial" font-size="9" fill="#fcc">address · kycStatus · createdAt</text>
<text x="127" y="678" text-anchor="middle" font-family="Arial" font-size="9" fill="#faa">Branch 01</text>

<rect x="245" y="610" width="195" height="85" rx="6" fill="#AD1457"/>
<text x="342" y="630" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">accounts</text>
<text x="342" y="648" text-anchor="middle" font-family="Arial" font-size="9" fill="#fcc">_id · customerId · type</text>
<text x="342" y="663" text-anchor="middle" font-family="Arial" font-size="9" fill="#fcc">balance · currency · createdAt</text>
<text x="342" y="678" text-anchor="middle" font-family="Arial" font-size="9" fill="#faa">Branch 01</text>

<rect x="460" y="610" width="195" height="85" rx="6" fill="#C62828"/>
<text x="557" y="630" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">transactions</text>
<text x="557" y="648" text-anchor="middle" font-family="Arial" font-size="9" fill="#fcc">_id · accountId · type · amount</text>
<text x="557" y="663" text-anchor="middle" font-family="Arial" font-size="9" fill="#fcc">status · idempotencyKey · createdAt</text>
<text x="557" y="678" text-anchor="middle" font-family="Arial" font-size="9" fill="#faa">Branch 02</text>

<rect x="675" y="610" width="195" height="85" rx="6" fill="#6A1B9A"/>
<text x="772" y="630" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">loanDrafts</text>
<text x="772" y="648" text-anchor="middle" font-family="Arial" font-size="9" fill="#eef">_id · applicantId · step</text>
<text x="772" y="663" text-anchor="middle" font-family="Arial" font-size="9" fill="#eef">data (BSON) · status · updatedAt</text>
<text x="772" y="678" text-anchor="middle" font-family="Arial" font-size="9" fill="#ccf">Branch 04</text>

<rect x="885" y="610" width="285" height="85" rx="6" fill="#4527A0"/>
<text x="1027" y="630" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">loans</text>
<text x="1027" y="648" text-anchor="middle" font-family="Arial" font-size="9" fill="#eef">_id · applicantId · amount · tenure</text>
<text x="1027" y="663" text-anchor="middle" font-family="Arial" font-size="9" fill="#eef">emiSchedule[] · status · disbursedAt</text>
<text x="1027" y="678" text-anchor="middle" font-family="Arial" font-size="9" fill="#ccf">Branch 04 + 06</text>

<!-- Connector arrows -->
<defs>
  <marker id="arr" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
    <polygon points="0 0,10 3.5,0 7" fill="#455A64"/>
  </marker>
</defs>
<line x1="600" y1="300" x2="600" y2="315" stroke="#455A64" stroke-width="2" marker-end="url(#arr)"/>
<line x1="600" y1="353" x2="600" y2="368" stroke="#455A64" stroke-width="2" marker-end="url(#arr)"/>
<line x1="600" y1="563" x2="600" y2="580" stroke="#455A64" stroke-width="2" marker-end="url(#arr)"/>
</svg>`;

fs.mkdirSync(path.join(__dirname, '..', 'images'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '..', 'images', 'architecture.svg'), svg);
console.log('architecture.svg written');
