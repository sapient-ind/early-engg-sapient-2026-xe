import React, { useState } from 'react';
import { CsrApp } from './csr/CsrApp';
import { DecisionMatrix } from './DecisionMatrix';

type Tab = 'csr' | 'ssr-info' | 'matrix';

export const RenderingSandboxApp: React.FC = () => {
  const [tab, setTab] = useState<Tab>('csr');

  return (
    <div style={{ padding: 16 }}>
      <h1>Rendering Strategy Sandbox</h1>
      <p>
        The same <code>StatementSnapshot</code> component is rendered in different modes.
        Compare TTFB, FCP, and LCP in DevTools.
      </p>

      <nav aria-label="Rendering mode tabs">
        {(['csr', 'ssr-info', 'matrix'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            aria-pressed={tab === t}
            style={{ marginRight: 8, fontWeight: tab === t ? 'bold' : 'normal' }}
          >
            {t === 'csr' ? 'CSR Demo' : t === 'ssr-info' ? 'SSR Info' : 'Decision Matrix'}
          </button>
        ))}
      </nav>

      <div style={{ marginTop: 16 }}>
        {tab === 'csr' && <CsrApp />}
        {tab === 'ssr-info' && (
          <div>
            <h2>SSR Mode</h2>
            <p>Run <code>npx ts-node src/ssr/server.ts</code> and visit <code>http://localhost:3100/ssr-snapshot</code>.</p>
            <p>Open Network tab &rarr; observe that the HTML already contains account data (no client fetch needed).</p>
            <p>Compare TTFB and FCP between CSR and SSR tabs using Lighthouse.</p>
          </div>
        )}
        {tab === 'matrix' && <DecisionMatrix />}
      </div>
    </div>
  );
};
