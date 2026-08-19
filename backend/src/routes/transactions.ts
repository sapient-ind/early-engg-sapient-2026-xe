import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { ObjectId } from 'mongodb';
import rateLimit from 'express-rate-limit';
import { getDb } from '../db';
import { idempotencyMiddleware } from '../middleware/idempotency';
import { TransactionDocument, TransactionStatus } from '../types/transaction.types';
import { AccountDocument } from '../types';

const router = Router();

// Rate limiting middleware to prevent API abuse and resource exhaustion
// Allows 100 requests per 15 minutes per IP address
const transactionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

const CreateTransactionSchema = z.object({
  accountId: z.string().min(1),
  type: z.enum(['deposit', 'withdrawal', 'transfer']),
  amount: z.number().positive('Amount must be positive'),
  description: z.string().optional(),
  toAccountId: z.string().optional(),
});

router.post('/', transactionLimiter, idempotencyMiddleware, async (req: Request, res: Response) => {
  const parse = CreateTransactionSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ code: 'VALIDATION_ERROR', message: parse.error.flatten() });
    return;
  }

  const { accountId, type, amount, description, toAccountId } = parse.data;
  const db = getDb();
  const client = db.client;

  // Start a session for transaction support
  const session = client.startSession();

  try {
    let result;
    
    // Execute operations within a transaction
    await session.withTransaction(async () => {
      // Verify account exists and check balance within transaction
      const account = await db
        .collection<AccountDocument>('accounts')
        .findOne({ _id: new ObjectId(accountId) }, { session });

      if (!account) {
        throw new Error('ACCOUNT_NOT_FOUND');
      }

      if (type === 'withdrawal' && account.balance < amount) {
        throw new Error('INSUFFICIENT_FUNDS');
      }

      const idempotencyKey = (req.headers['idempotency-key'] as string) ?? new ObjectId().toString();

      const transaction: TransactionDocument = {
        accountId,
        type,
        amount,
        status: 'posted' as TransactionStatus,
        idempotencyKey,
        description,
        toAccountId,
        createdAt: new Date(),
      };

      // Insert transaction within the session
      result = await db.collection<TransactionDocument>('transactions').insertOne(transaction, { session });

      // Update balance atomically within the same transaction
      const balanceDelta = type === 'deposit' ? amount : -amount;
      await db
        .collection<AccountDocument>('accounts')
        .updateOne(
          { _id: new ObjectId(accountId) },
          { $inc: { balance: balanceDelta } },
          { session }
        );
    });

    res.status(201).json({ transactionId: result!.insertedId, status: 'posted' });
  } catch (error: any) {
    if (error.message === 'ACCOUNT_NOT_FOUND') {
      res.status(404).json({ code: 'NOT_FOUND', message: 'Account not found' });
      return;
    }
    if (error.message === 'INSUFFICIENT_FUNDS') {
      res.status(422).json({ code: 'INSUFFICIENT_FUNDS', message: 'Balance too low' });
      return;
    }
    res.status(500).json({ code: 'TRANSACTION_FAILED', message: 'Failed to process transaction' });
  } finally {
    await session.endSession();
  }
});

router.get('/:accountId', async (req: Request, res: Response) => {
  const db = getDb();
  const transactions = await db
    .collection<TransactionDocument>('transactions')
    .find({ accountId: req.params.accountId })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray();
  res.json(transactions);
});

export { router as transactionRouter };
