# Branch 08 — Async Node.js Process Management

## Event Loop Phases

```
   ┌───────────────────────────────┐
┌─>│           timers              │  setTimeout / setInterval callbacks
│  └───────────────┬───────────────┘
│  ┌───────────────┴───────────────┐
│  │     pending callbacks         │  I/O callbacks deferred from previous iteration
│  └───────────────┬───────────────┘
│  ┌───────────────┴───────────────┐
│  │       idle, prepare           │  internal use
│  └───────────────┬───────────────┘
│  ┌───────────────┴───────────────┐
│  │           poll                │  retrieve new I/O events; execute I/O callbacks
│  └───────────────┬───────────────┘
│  ┌───────────────┴───────────────┐
│  │           check               │  setImmediate callbacks
│  └───────────────┬───────────────┘
│  ┌───────────────┴───────────────┐
└──┤      close callbacks          │
   └───────────────────────────────┘
```

Between each phase, Node drains the **microtask queue** (Promise callbacks, `queueMicrotask`).

## Microtask vs Macrotask Ordering

Run `npx ts-node src/demos/event-loop.ts`:
```
1. sync: starts here
2. microtask: Promise.resolve - microtask queue
3. macrotask: setTimeout(0) - timers phase
4. macrotask: setImmediate - check phase
```

Key rule: **all microtasks run before the event loop advances to the next phase**. An infinite microtask chain (recursive `Promise.resolve().then(...)`) will starve I/O and timers.

## Callback Hell vs Async/Await

See `callback-hell.ts`. The before/after comparison shows:
- Callback version: deeply nested, error handling duplicated at each level.
- Async/await version: linear flow, single try/catch, TypeScript types flow through naturally.

## Promise Combinators

| Combinator | Behaviour | Use when |
|---|---|---|
| `Promise.all` | Parallel; rejects immediately if any fails | All results required; failure is fatal |
| `Promise.allSettled` | Parallel; always resolves with status per item | Partial results acceptable |
| `Promise.race` | Resolves/rejects with the first to settle | Timeout races, circuit breakers |
| `Promise.any` | Resolves with first fulfilled; rejects only if all fail | Fallback sources (bureau providers) |

## The `asyncRoute` Wrapper

```typescript
function asyncRoute(handler) {
  return (req, res, next) => handler(req, res, next).catch(next);
}
```

- Eliminates boilerplate try/catch in every Express route.
- Forwards all rejections to the error-handling middleware.
- In Express 5 this is built-in; in Express 4 the wrapper is needed.

## Running the Demos
```bash
cd backend
npx ts-node src/demos/event-loop.ts
npx ts-node src/demos/microtask-vs-macrotask.ts
```
