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
  const client = db.client;
  
  // Check for existing idempotency key
  const existing = await db.collection('idempotencyKeys').findOne({ key });
  if (existing) {
    res.status(existing.statusCode).json(existing.body);
    return;
  }

  const originalJson = res.json.bind(res);
  res.json = (body: unknown) => {
    // Use transaction to ensure atomic insertion with unique constraint
    const session = client.startSession();
    
    session.withTransaction(async () => {
      await db.collection('idempotencyKeys').insertOne(
        {
          key,
          statusCode: res.statusCode,
          body,
          createdAt: new Date(),
        },
        { session }
      );
    })
    .catch((error) => {
      // Ignore duplicate key errors (race condition handling)
      if (error.code !== 11000) {
        console.error('Failed to store idempotency key:', error);
      }
    })
    .finally(() => {
      session.endSession();
    });
    
    return originalJson(body);
  };

  next();
}
