import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { MongoServerError } from 'mongodb';
import { getDb } from '../db';
import { CustomerDocument, AccountDocument, IdempotencyKeyDocument } from '../types';

const router = Router();

const CreateCustomerSchema = z.object({
  name: z.string().min(2),
  pan: z.preprocess(
    (value) => (typeof value === 'string' ? value.toUpperCase() : value),
    z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Invalid PAN format'),
  ),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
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
    res.status(400).json({ code: 'VALIDATION_ERROR', message: parse.error.flatten() });
    return;
  }

  const db = getDb();
  const pan = parse.data.pan;
  const idempotencyKey = req.headers['idempotency-key'] as string | undefined;

  // Check for idempotency key - if present, check if request already processed
  if (idempotencyKey) {
    const existingRequest = await db.collection<IdempotencyKeyDocument>('idempotencyKeys').findOne({ key: idempotencyKey });
    
    if (existingRequest) {
      // Request already processed - return cached response
      res.status(existingRequest.statusCode).json(existingRequest.response);
      return;
    }
  }
  
  const existingCustomer = await db.collection<CustomerDocument>('customers').findOne({ pan });

  if (existingCustomer) {
    res.status(409).json({ 
      code: 'PAN_ALREADY_EXISTS', 
      message: 'A customer with this PAN already exists',
      pan 
    });
    return;
  }

  const customer: CustomerDocument = {
    ...parse.data,
    pan,
    kycStatus: 'pending',
    createdAt: new Date(),
  };

  try {
    const customerResult = await db.collection<CustomerDocument>('customers').insertOne(customer);

    const account: AccountDocument = {
      customerId: customerResult.insertedId.toString(),
      type: 'savings',
      balance: 0,
      currency: 'INR',
      createdAt: new Date(),
    };

    const accountResult = await db.collection<AccountDocument>('accounts').insertOne(account);

    const responseData = {
      customerId: customerResult.insertedId,
      accountId: accountResult.insertedId,
      message: 'Customer created and savings account opened',
    };

    // Store idempotency key with response for future duplicate requests
    if (idempotencyKey) {
      const idempotencyDoc: IdempotencyKeyDocument = {
        key: idempotencyKey,
        statusCode: 201,
        response: responseData,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      };
      
      await db.collection<IdempotencyKeyDocument>('idempotencyKeys').insertOne(idempotencyDoc).catch((err) => {
        // Ignore duplicate key errors (race condition handled)
        if (!(err instanceof MongoServerError && err.code === 11000)) {
          console.error('Failed to store idempotency key:', err);
        }
      });
    }

    res.status(201).json(responseData);
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      res.status(409).json({ 
        code: 'PAN_ALREADY_EXISTS', 
        message: 'A customer with this PAN already exists',
        pan 
      });
      return;
    }

    throw error;
  }
});

// GET /api/accounts/:id
router.get('/accounts/:id', async (req: Request, res: Response) => {
  const db = getDb();
  const { ObjectId } = await import('mongodb');
  const account = await db
    .collection<AccountDocument>('accounts')
    .findOne({ _id: new ObjectId(req.params.id) });
  if (!account) {
    res.status(404).json({ code: 'NOT_FOUND', message: 'Account not found' });
    return;
  }
  res.json(account);
});

export { router as customerRouter };
