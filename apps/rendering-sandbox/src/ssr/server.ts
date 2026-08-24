import express from 'express';
import ReactDOMServer from 'react-dom/server';
import React from 'react';
import { StatementSnapshot, SnapshotProps } from '../components/StatementSnapshot';

const app = express();

// SSR: HTML with data is sent on first request — better TTFB for content, better SEO
app.get('/ssr-snapshot', (_req, res) => {
  const data: SnapshotProps = {
    accountId: 'acc-001',
    balance: 125000,
    lastFourTransactions: [
      { date: '2026-07-01', amount: 5000, description: 'Salary credit' },
      { date: '2026-07-03', amount: -1200, description: 'Utility bill' },
      { date: '2026-07-05', amount: -3000, description: 'Rent' },
      { date: '2026-07-10', amount: -500, description: 'Groceries' },
    ],
  };

  const html = ReactDOMServer.renderToString(
    React.createElement(StatementSnapshot, data),
  );

  res.send(`<!doctype html>
<html lang="en">
<head><meta charset="UTF-8"><title>SSR Snapshot</title></head>
<body>
  <h1>SSR Mode — data shipped with HTML (no client-side fetch needed)</h1>
  <div id="root">${html}</div>
</body>
</html>`);
});

app.listen(3100, () => console.log('SSR server on :3100'));
