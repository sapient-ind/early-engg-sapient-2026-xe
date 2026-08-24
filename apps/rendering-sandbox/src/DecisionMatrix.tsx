import React from 'react';

interface MatrixRow {
  screen: string;
  strategy: string;
  reason: string;
  tradeoff: string;
}

const MATRIX: MatrixRow[] = [
  {
    screen: 'Public landing page',
    strategy: 'SSG (build-time)',
    reason: 'Content is static; TTFB near-zero from CDN; crawlable by search engines',
    tradeoff: 'Stale if rates/offers change — needs ISR or rebuild trigger',
  },
  {
    screen: 'Customer dashboard',
    strategy: 'CSR + SWR',
    reason: 'Personalized data per session; authentication required — no point pre-rendering',
    tradeoff: 'Slower FCP on first load; skeleton UI needed to avoid layout shift (CLS)',
  },
  {
    screen: 'Monthly statement',
    strategy: 'SSR (request-time)',
    reason: 'Large dataset; LCP improves when server sends complete HTML; avoids client-side fetch waterfall',
    tradeoff: 'TTFB increases with DB query time; caching strategy needed',
  },
  {
    screen: 'Loan wizard',
    strategy: 'CSR (SPA)',
    reason: 'Multi-step form is fully interactive; no SEO value; state lives in client',
    tradeoff: 'Larger JS bundle for wizard logic — code-split per step to mitigate',
  },
  {
    screen: 'Marketing pages',
    strategy: 'ISR (incremental static)',
    reason: 'Semi-dynamic content (rates change weekly); CDN-cached with revalidation interval',
    tradeoff: 'Stale window between revalidations — set revalidate interval to match content TTL',
  },
];

export const DecisionMatrix: React.FC = () => (
  <div>
    <h2>Rendering Strategy Decision Matrix — Meridian Screens</h2>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ background: '#1565C0', color: 'white' }}>
          <th style={{ padding: 8, textAlign: 'left' }}>Screen</th>
          <th style={{ padding: 8, textAlign: 'left' }}>Strategy</th>
          <th style={{ padding: 8, textAlign: 'left' }}>Reason</th>
          <th style={{ padding: 8, textAlign: 'left' }}>Trade-off</th>
        </tr>
      </thead>
      <tbody>
        {MATRIX.map((row, i) => (
          <tr key={row.screen} style={{ background: i % 2 === 0 ? '#f5f5f5' : 'white' }}>
            <td style={{ padding: 8, fontWeight: 'bold' }}>{row.screen}</td>
            <td style={{ padding: 8, color: '#1565C0' }}>{row.strategy}</td>
            <td style={{ padding: 8 }}>{row.reason}</td>
            <td style={{ padding: 8, color: '#E65100' }}>{row.tradeoff}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <section style={{ marginTop: 24 }}>
      <h3>Strategies Covered in This Session</h3>
      <ul>
        <li><strong>CSR</strong> &mdash; default Vite SPA, data fetched after JS loads</li>
        <li><strong>SSR</strong> &mdash; HTML with data sent on each request (see server.ts)</li>
        <li><strong>SSG</strong> &mdash; HTML pre-rendered at build time, served from CDN</li>
        <li><strong>ISR</strong> &mdash; SSG with a revalidation interval (Next.js revalidate pattern)</li>
        <li><strong>Streaming SSR</strong> &mdash; HTML streams in chunks; shell arrives before data</li>
        <li><strong>React Server Components</strong> &mdash; server-rendered components with zero client JS</li>
        <li><strong>Selective Hydration</strong> &mdash; hydrate high-priority components first</li>
        <li><strong>Partial Prerendering (PPR)</strong> &mdash; static shell + dynamic holes (Next.js 14+)</li>
      </ul>
    </section>
  </div>
);
