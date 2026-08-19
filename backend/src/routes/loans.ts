import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { ObjectId } from 'mongodb';
import { getDb } from '../db';

const router = Router();

const DraftSchema = z.object({
  applicantId: z.string().min(1),
  step: z.enum(['personal', 'financial', 'review', 'eligibility']),
  data: z.record(z.unknown()),
  status: z.enum(['draft', 'submitted']).default('draft'),
});

router.post('/drafts', async (req: Request, res: Response) => {
  const parse = DraftSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ code: 'VALIDATION_ERROR', message: parse.error.flatten() });
    return;
  }
  const db = getDb();
  const result = await db.collection('loanDrafts').insertOne({
    ...parse.data,
    updatedAt: new Date(),
  });
  res.status(201).json({ draftId: result.insertedId });
});

router.get('/drafts/:id', async (req: Request, res: Response) => {
  const db = getDb();
  const draft = await db
    .collection('loanDrafts')
    .findOne({ _id: new ObjectId(req.params.id) });
  if (!draft) {
    res.status(404).json({ code: 'NOT_FOUND', message: 'Draft not found' });
    return;
  }
  res.json(draft);
});

router.patch('/drafts/:id', async (req: Request, res: Response) => {
  const db = getDb();
  await db.collection('loanDrafts').updateOne(
    { _id: new ObjectId(req.params.id) },
    { $set: { ...req.body, updatedAt: new Date() } },
  );
  res.json({ updated: true });
});

router.post('/eligibility', async (req: Request, res: Response) => {
  const { monthlyIncome, loanAmount } = req.body as {
    monthlyIncome: number;
    loanAmount: number;
  };

  const ratio = loanAmount / (monthlyIncome * 12);

  if (ratio < 3) {
    res.json({ decision: 'auto-approve', offeredAmount: loanAmount, rate: 10.5 });
  } else if (ratio > 6) {
    res.json({ decision: 'auto-reject', reason: 'Loan-to-income ratio exceeds maximum threshold' });
  } else {
    res.json({ decision: 'route', assignedOfficerId: 'officer-001' });
  }
});

export { router as loanRouter };
