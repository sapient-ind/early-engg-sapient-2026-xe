# Branch 07 — Rendering Strategies

## The Decision Matrix

| Screen | Strategy | When to use |
|---|---|---|
| Public landing page | SSG | Static content, CDN-cached, SEO-critical |
| Customer dashboard | CSR + SWR | Personalised per session, auth-gated |
| Monthly statement | SSR | Large dataset, LCP matters, avoids fetch waterfall |
| Loan wizard | CSR (SPA) | Fully interactive, no SEO value |
| Marketing pages | ISR | Semi-dynamic, acceptable stale window |

## Key Metrics

- **TTFB** (Time to First Byte): SSG/ISR win (CDN); SSR adds DB query time; CSR sends empty shell fast.
- **FCP** (First Contentful Paint): SSR/SSG paint content immediately; CSR shows skeleton until JS + fetch completes.
- **LCP** (Largest Contentful Paint): SSR wins for data-heavy pages; CSR has a fetch waterfall that delays LCP.
- **CLS** (Cumulative Layout Shift): CSR without skeleton loaders causes large CLS as content loads in.

## Running the CSR Demo
```bash
cd apps/rendering-sandbox && npm run dev
# Open http://localhost:3007
# Click "CSR Demo" — observe the 800ms loading state in Network tab
```

## Running the SSR Server
```bash
cd apps/rendering-sandbox && npm run ssr
# Open http://localhost:3100/ssr-snapshot
# View Source — account data is already in the HTML, no client fetch needed
```

## Comparing in Lighthouse
1. Run Lighthouse on the CSR tab and note FCP / LCP.
2. Run Lighthouse on the SSR snapshot and compare.
3. SSR LCP is faster because the browser paints meaningful content from the initial HTML.

## Strategies Reference
- **CSR** — Vite SPA default. JS loads first, then fetches data. Best for auth-gated, interactive UIs.
- **SSR** — Express + `ReactDOMServer.renderToString`. Data baked into HTML on each request.
- **SSG** — Pre-rendered at build time. Deployed as static files to CDN. Zero server per request.
- **ISR** — SSG with `revalidate` interval. Next.js serves stale, regenerates in background.
- **Streaming SSR** — `renderToPipeableStream` sends HTML shell first, then streams data chunks.
- **React Server Components** — Components that run only on the server; ship zero JS to client.
- **Selective Hydration** — `React.lazy` + `Suspense` hydrates critical components first.
- **PPR** — Next.js 14+ combines static shell with dynamic holes rendered at request time.
