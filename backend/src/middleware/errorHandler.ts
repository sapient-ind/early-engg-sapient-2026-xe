import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../types';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error(err.stack);
  const body: ApiError = { code: 'INTERNAL_ERROR', message: err.message };
  res.status(500).json(body);
}
