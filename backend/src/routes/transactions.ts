import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { MongoServerError, ObjectId } from 'mongodb';
import { getDb } from '../db';
import { idempotencyMiddleware } from '../middleware/idempotency';
import { transactionRateLimiter } from '../middleware/rateLimiter';
import {
  TransactionDocument,
  TransactionStatus,
} from '../types/transaction.types';
import { AccountDocument } from '../types';

const router = Router();

const CreateTransactionSchema = z.object({
  accountId: z.string().min(1),
  type: z.enum(['deposit', 'withdrawal', 'transfer']),
  amount: z.number().positive('Amount must be positive'),
  description: z.string().optional(),
  toAccountId: z.string().optional(),
});

router.post(
  '/',
  transactionRateLimiter,
  idempotencyMiddleware,
  async (req: Request, res: Response) => {
    const parse = CreateTransactionSchema.safeParse(req.body);

    if (!parse.success) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: parse.error.flatten(),
      });
      return;
    }

    const {
      accountId,
      type,
      amount,
      description,
      toAccountId,
    } = parse.data;

    if (!ObjectId.isValid(accountId)) {
      res.status(400).json({
        code: 'INVALID_ACCOUNT_ID',
        message: 'Invalid account ID',
      });
      return;
    }

    if (toAccountId && !ObjectId.isValid(toAccountId)) {
      res.status(400).json({
        code: 'INVALID_TO_ACCOUNT_ID',
        message: 'Invalid destination account ID',
      });
      return;
    }

    if (type === 'transfer' && !toAccountId) {
      res.status(400).json({
        code: 'MISSING_TO_ACCOUNT',
        message: 'toAccountId is required for transfers',
      });
      return;
    }

    if (type === 'transfer' && accountId === toAccountId) {
      res.status(400).json({
        code: 'INVALID_TRANSFER',
        message: 'Source and destination accounts must be different',
      });
      return;
    }

    const db = getDb();

    const accounts =
      db.collection<AccountDocument>('accounts');

    const transactions =
      db.collection<TransactionDocument>('transactions');

    const idempotencyKey =
      (req.headers['idempotency-key'] as string) ??
      new ObjectId().toString();

    const session = db.client.startSession();

    try {
      const result = await session.withTransaction(async () => {
        const account = await accounts.findOne(
          {
            _id: new ObjectId(accountId),
          },
          { session }
        );

        if (!account) {
          throw new Error('ACCOUNT_NOT_FOUND');
        }

        /*
         * Deposit increases the balance.
         * Withdrawal/transfer decreases the balance.
         */
        const balanceDelta =
          type === 'deposit' ? amount : -amount;

        /*
         * Check sufficient funds before withdrawal/transfer.
         */
        if (
          (type === 'withdrawal' || type === 'transfer') &&
          account.balance < amount
        ) {
          throw new Error('INSUFFICIENT_FUNDS');
        }

        /*
         * Update account balance inside the transaction.
         */
        const balanceResult = await accounts.updateOne(
          {
            _id: new ObjectId(accountId),
          },
          {
            $inc: {
              balance: balanceDelta,
            },
          },
          { session }
        );

        if (balanceResult.modifiedCount !== 1) {
          throw new Error('BALANCE_UPDATE_FAILED');
        }

        /*
         * For transfers, credit the destination account.
         */
        if (type === 'transfer' && toAccountId) {
          const destinationResult = await accounts.updateOne(
            {
              _id: new ObjectId(toAccountId),
            },
            {
              $inc: {
                balance: amount,
              },
            },
            { session }
          );

          if (destinationResult.modifiedCount !== 1) {
            throw new Error('DESTINATION_ACCOUNT_NOT_FOUND');
          }
        }

        /*
         * Insert transaction inside the same MongoDB transaction.
         */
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

        const transactionResult =
          await transactions.insertOne(transaction, {
            session,
          });

        return transactionResult;
      });

      res.status(201).json({
        transactionId: result.insertedId,
        status: 'posted',
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'ACCOUNT_NOT_FOUND') {
          res.status(404).json({
            code: 'NOT_FOUND',
            message: 'Account not found',
          });
          return;
        }

        if (error.message === 'DESTINATION_ACCOUNT_NOT_FOUND') {
          res.status(404).json({
            code: 'DESTINATION_ACCOUNT_NOT_FOUND',
            message: 'Destination account not found',
          });
          return;
        }

        if (error.message === 'INSUFFICIENT_FUNDS') {
          res.status(422).json({
            code: 'INSUFFICIENT_FUNDS',
            message: 'Balance too low',
          });
          return;
        }

        if (error.message === 'BALANCE_UPDATE_FAILED') {
          res.status(500).json({
            code: 'BALANCE_UPDATE_FAILED',
            message: 'Failed to update account balance',
          });
          return;
        }
      }

      /*
       * Handle duplicate idempotency keys if a unique index
       * exists on transactions.idempotencyKey.
       */
      if (
        error instanceof MongoServerError &&
        error.code === 11000
      ) {
        res.status(409).json({
          code: 'DUPLICATE_TRANSACTION',
          message:
            'A transaction with this idempotency key already exists',
        });
        return;
      }

      console.error(
        'Failed to create transaction:',
        error
      );

      res.status(500).json({
        code: 'INTERNAL_ERROR',
        message: 'Failed to create transaction',
      });
    } finally {
      await session.endSession();
    }
  }
);

router.get(
  '/:accountId',
  async (req: Request, res: Response) => {
    const { accountId } = req.params;

    if (!ObjectId.isValid(accountId)) {
      res.status(400).json({
        code: 'INVALID_ACCOUNT_ID',
        message: 'Invalid account ID',
      });
      return;
    }

    const db = getDb();

    const transactions = await db
      .collection<TransactionDocument>('transactions')
      .find({ accountId })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    res.json(transactions);
  }
);

export { router as transactionRouter };