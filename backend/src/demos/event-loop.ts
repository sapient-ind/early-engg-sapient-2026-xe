/**
 * Event loop phase demonstration.
 * Run with: npx ts-node src/demos/event-loop.ts
 *
 * Expected output order shows WHY a microtask (Promise) beats setTimeout even with 0ms delay:
 *   1. sync
 *   2. microtask (Promise.resolve)
 *   3. setTimeout(0) - macrotask, runs after all microtasks clear
 *   4. setImmediate - check phase, after poll
 */

console.log('1. sync: starts here');

setTimeout(() => console.log('3. macrotask: setTimeout(0) - timers phase'), 0);

Promise.resolve().then(() => console.log('2. microtask: Promise.resolve - microtask queue'));

setImmediate(() => console.log('4. macrotask: setImmediate - check phase'));

// When you add a heavy sync block, setTimeout(0) is pushed out further:
// The event loop cannot start processing timers until the call stack is empty.
