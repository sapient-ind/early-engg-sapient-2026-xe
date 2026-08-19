import { MongoClient, Db } from 'mongodb';
import { initializeIndexes } from './db/init-indexes';

let db: Db | null = null;
let client: MongoClient | null = null;

export async function connectDb(uri: string): Promise<Db> {
  client = new MongoClient(uri);
  await client.connect();
  db = client.db('meridian');

  console.log('✓ Connected to MongoDB');

  try {
    // Check if index exists before creating
    const customerIndexes = await db.collection('customers').indexes();
    const panIndexExists = customerIndexes.some((idx) => idx.name === 'unique_customer_pan');

    if (!panIndexExists) {
      // Before creating unique index, remove duplicates
      const duplicates = await db.collection('customers')
        .aggregate([
          { $group: { _id: '$pan', count: { $sum: 1 }, docs: { $push: '$_id' } } },
          { $match: { count: { $gt: 1 } } }
        ])
        .toArray();

      // Keep first document, delete duplicates
      for (const dup of duplicates) {
        const [keep, ...remove] = dup.docs;
        if (remove.length > 0) {
          await db.collection('customers').deleteMany({ _id: { $in: remove } });
          console.log(`Removed ${remove.length} duplicate(s) for PAN: ${dup._id}`);
        }
      }

      await db.collection('customers').createIndex(
        { pan: 1 },
        { unique: true, name: 'unique_customer_pan' },
      );
      console.log('✓ Created unique index on customers.pan');
    }
  } catch (error) {
    console.error('Error setting up customers index:', error);
    throw error;
  }

  // Initialize all required indexes
  await initializeIndexes(db);

  return db;
}

export function getDb(): Db {
  if (!db) throw new Error('Database not connected. Call connectDb first.');
  return db;
}
