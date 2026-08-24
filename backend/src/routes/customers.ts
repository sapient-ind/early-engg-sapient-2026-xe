import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { MongoServerError, ObjectId } from 'mongodb';
import { getDb } from '../db';
import { CustomerDocument, AccountDocument } from '../types';

const router = Router();

const CreateCustomerSchema = z.object({
  name: z.string().min(2),
  pan: z
    .string()
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Invalid PAN format'),
  dob: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  address: z.object({
    line1: z.string().min(5),
    city: z.string().min(2),
    pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
  }),
});

// POST /api/customers — create customer + open savings account atomically
router.post('/', async (req: Request, res: Response) => {
  const parse = CreateCustomerSchema.safeParse(req.body);

  if (!parse.success) {
    res.status(400).json({
      code: 'VALIDATION_ERROR',
      message: parse.error.flatten(),
    });
    return;
  }

  const db = getDb();

  const customers = db.collection<CustomerDocument>('customers');
  const accounts = db.collection<AccountDocument>('accounts');

  const customer: CustomerDocument = {
    ...parse.data,
    kycStatus: 'pending',
    createdAt: new Date(),
  };

  // MongoDB transaction
  const session = db.client.startSession();

  try {
    /*
     * Early duplicate check.
     *
     * This provides a better response for the normal case.
     * The unique database index below is still required because
     * this check alone cannot prevent race conditions.
     */
    const existingCustomer = await customers.findOne({
      pan: customer.pan,
    });

    if (existingCustomer) {
      res.status(409).json({
        code: 'DUPLICATE_PAN',
        message: 'A customer with this PAN already exists',
      });
      return;
    }

    const { customerId, accountId } = await session.withTransaction(
      async () => {
        const customerResult = await customers.insertOne(customer, {
          session,
        });

        const account: AccountDocument = {
          customerId: customerResult.insertedId.toString(),
          type: 'savings',
          balance: 0,
          currency: 'INR',
          createdAt: new Date(),
        };

        const accountResult = await accounts.insertOne(account, {
          session,
        });

        return {
          customerId: customerResult.insertedId,
          accountId: accountResult.insertedId,
        };
      }
    );

    res.status(201).json({
      customerId,
      accountId,
      message: 'Customer created and savings account opened',
    });

    res.status(201).json({
      customerId,
      accountId,
      message: 'Customer created and savings account opened',
    });
  } catch (error) {
    /*
     * MongoDB error code 11000 = duplicate key.
     *
     * This handles the race-condition case where two requests
     * pass the findOne() check at the same time.
     */
    if (
      error instanceof MongoServerError &&
      error.code === 11000
    ) {
      res.status(409).json({
        code: 'DUPLICATE_PAN',
        message: 'A customer with this PAN already exists',
      });
      return;
    }

    console.error('Failed to create customer and account:', error);

    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'Failed to create customer and savings account',
    });
  } finally {
    await session.endSession();
  }
});

// GET /api/accounts/:id
router.get('/accounts/:id', async (req: Request, res: Response) => {
  const db = getDb();

  if (!ObjectId.isValid(req.params.id)) {
    res.status(400).json({
      code: 'INVALID_ID',
      message: 'Invalid account ID',
    });
    return;
  }

  const account = await db
    .collection<AccountDocument>('accounts')
    .findOne({
      _id: new ObjectId(req.params.id),
    });

  if (!account) {
    res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Account not found',
    });
    return;
  }

  res.json(account);
});

export { router as customerRouter };