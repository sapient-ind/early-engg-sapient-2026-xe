import { Request, Response, NextFunction } from 'express';
import { MongoServerError } from 'mongodb';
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
  const collection = db.collection('idempotencyKeys');

  try {
    // Check whether this request has already been processed.
    const existing = await collection.findOne({ key });

    if (existing) {
      res.status(existing.statusCode).json(existing.body);
      return;
    }

    const originalJson = res.json.bind(res);

    res.json = (body: unknown) => {
      collection
        .insertOne({
          key,
          statusCode: res.statusCode,
          body,
          createdAt: new Date(),
        })
        .catch((error: unknown) => {
          // Duplicate key is expected when concurrent requests
          // use the same idempotency key.
          if (
            error instanceof MongoServerError &&
            error.code === 11000
          ) {
            return;
          }

          console.error(
            'Failed to store idempotency key:',
            error,
          );
        });

      return originalJson(body);
    };

    next();
  } catch (error) {
    console.error('Idempotency middleware failed:', error);

    res.status(500).json({
      code: 'IDEMPOTENCY_ERROR',
      message: 'Failed to process idempotency key',
    });
  }
}