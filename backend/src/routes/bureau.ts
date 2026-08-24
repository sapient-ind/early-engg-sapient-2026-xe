import { Router, Request, Response } from 'express';
import { BureauResponseDTO, ApplicationQueueItem } from '../../../packages/shared-types/src';

const router = Router();

// Mock bureau data
const mockBureauDb: Record<string, BureauResponseDTO> = {
  'applicant-001': {
    status: 'found',
    applicantId: 'applicant-001',
    score: { score: 780, reportDate: new Date().toISOString(), provider: 'CIBIL' },
    flags: [],
  },
  'applicant-002': {
    status: 'found',
    applicantId: 'applicant-002',
    score: { score: 620, reportDate: new Date().toISOString(), provider: 'Experian' },
    flags: ['SETTLED_ACCOUNT', 'LATE_PAYMENT_30D'],
  },
  'applicant-003': {
    status: 'not-found',
    applicantId: 'applicant-003',
  },
};

// GET /api/bureau/:applicantId
router.get('/bureau/:applicantId', (req: Request, res: Response) => {
  const report = mockBureauDb[req.params.applicantId];
  if (!report) {
    const notFound: BureauResponseDTO = { status: 'not-found', applicantId: req.params.applicantId };
    res.json(notFound);
    return;
  }
  res.json(report);
});

// GET /api/applications/stream — Server-Sent Events for live application queue
router.get('/applications/stream', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const names = ['Priya Sharma', 'Rahul Mehta', 'Anjali Patel', 'Vikram Singh'];
  let counter = 0;

  const interval = setInterval(() => {
    const item: ApplicationQueueItem = {
      applicantId: `applicant-${Date.now()}`,
      name: names[counter % names.length],
      loanAmount: 100000 + (counter * 25000),
      receivedAt: new Date().toISOString(),
      bureauStatus: 'pending',
    };
    res.write(`data: ${JSON.stringify(item)}\n\n`);
    counter++;
  }, 2000);

  req.on('close', () => clearInterval(interval));
});

export { router as bureauRouter };
