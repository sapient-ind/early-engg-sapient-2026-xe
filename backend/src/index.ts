import express from 'express';
import cors from 'cors';
import { connectDb } from './db';
import { customerRouter } from './routes/customers';
import { transactionRouter } from './routes/transactions';
import { loanRouter } from './routes/loans';
import { bureauRouter } from './routes/bureau';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const PORT = process.env.PORT ?? 4000;
const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017?replicaSet=rs0';

app.use(cors());
app.use(express.json());

app.use('/api/customers', customerRouter);
app.use('/api/transactions', transactionRouter);
app.use('/api/loans', loanRouter);
app.use('/api', bureauRouter);

app.use(errorHandler);

connectDb(MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Meridian API running on :${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  });
