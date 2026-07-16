/**
 * Shows how a queued microtask starves macrotasks.
 * This is why infinite Promise chains can block I/O.
 */

function demoMicrotaskStarvation() {
  let macroRan = false;

  setTimeout(() => {
    macroRan = true;
    console.log('macrotask ran');
  }, 0);

  // Schedule 5 microtasks — all run before the setTimeout callback
  for (let i = 0; i < 5; i++) {
    queueMicrotask(() => console.log(`microtask ${i + 1}`));
  }

  Promise.resolve()
    .then(() => console.log('promise .then 1'))
    .then(() => console.log('promise .then 2'));

  console.log(`macroRan before microtasks cleared: ${macroRan}`);
}

demoMicrotaskStarvation();
