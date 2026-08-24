import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { ObjectId } from 'mongodb';
import { getDb } from '../db';
import { idempotencyMiddleware } from '../middleware/idempotency';
import { TransactionDocument, TransactionStatus } from '../types/transaction.types';
import { AccountDocument } from '../types';

const router = Router();

const CreateTransactionSchema = z.object({
  accountId: z.string().min(1),
  type: z.enum(['deposit', 'withdrawal', 'transfer']),
  amount: z.number().positive('Amount must be positive'),
  description: z.string().optional(),
  toAccountId: z.string().optional(),
});

router.post('/', idempotencyMiddleware, async (req: Request, res: Response) => {
  const parse = CreateTransactionSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ code: 'VALIDATION_ERROR', message: parse.error.flatten() });
    return;
  }

  const { accountId, type, amount, description, toAccountId } = parse.data;
  const db = getDb();

  const account = await db
    .collection<AccountDocument>('accounts')
    .findOne({ _id: new ObjectId(accountId) });

  if (!account) {
    res.status(404).json({ code: 'NOT_FOUND', message: 'Account not found' });
    return;
  }

  if (type === 'withdrawal' && account.balance < amount) {
    res.status(422).json({ code: 'INSUFFICIENT_FUNDS', message: 'Balance too low' });
    return;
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

  const result = await db.collection<TransactionDocument>('transactions').insertOne(transaction);

  const balanceDelta = type === 'deposit' ? amount : -amount;
  await db
    .collection<AccountDocument>('accounts')
    .updateOne({ _id: new ObjectId(accountId) }, { $inc: { balance: balanceDelta } });

  res.status(201).json({ transactionId: result.insertedId, status: 'posted' });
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
