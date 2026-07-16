import { Request, Response, NextFunction } from 'express';
import { getDb } from '../db';

export async function idempotencyMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const key = req.headers['idempotency-key'];
  if (!key || typeof key !== 'string') {
    next();
    return;
  }

  const db = getDb();
  const existing = await db.collection('idempotencyKeys').findOne({ key });
  if (existing) {
    res.status(existing.statusCode).json(existing.body);
    return;
  }

  const originalJson = res.json.bind(res);
  res.json = (body: unknown) => {
    db.collection('idempotencyKeys').insertOne({
      key,
      statusCode: res.statusCode,
      body,
      createdAt: new Date(),
    }).catch(console.error);
    return originalJson(body);
  };

  next();
}
