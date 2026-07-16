/**
 * Patterns for robust async error handling in Express routes.
 */
import { Request, Response, NextFunction } from 'express';

// Unhandled rejection — BAD: crashes the process in older Node versions
function badEndpoint(_req: Request, res: Response) {
  // Missing await and no catch — rejection goes unhandled
  Promise.reject(new Error('oops'));
  res.json({ ok: true });
}

// Handled — GOOD: all rejections are caught and forwarded to errorHandler
async function goodEndpoint(_req: Request, res: Response, next: NextFunction) {
  try {
    await Promise.reject(new Error('oops'));
    res.json({ ok: true });
  } catch (err) {
    next(err);  // forwards to errorHandler middleware
  }
}

// Wrapper to avoid repeating try/catch in every route
function asyncRoute(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<void>,
) {
  return (req: Request, res: Response, next: NextFunction) =>
    handler(req, res, next).catch(next);
}

// Usage: router.get('/...', asyncRoute(async (req, res) => { ... }))

export { badEndpoint, goodEndpoint, asyncRoute };
