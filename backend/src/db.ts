import { MongoClient, Db } from 'mongodb';

let db: Db | null = null;
let client: MongoClient | null = null;

export async function connectDb(uri: string): Promise<Db> {
  client = new MongoClient(uri);
  await client.connect();
  db = client.db('meridian');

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
      console.log('Created unique index on customers.pan');
    }
  } catch (error) {
    console.error('Error setting up customers index:', error);
    throw error;
  }

  try {
    // Create unique index on idempotency key to prevent race conditions
    await db.collection('idempotencyKeys').createIndex(
      { key: 1 },
      { unique: true, name: 'unique_idempotency_key' },
    );
    
    // Create TTL index to automatically delete expired idempotency keys
    await db.collection('idempotencyKeys').createIndex(
      { expiresAt: 1 },
      { expireAfterSeconds: 0, name: 'ttl_idempotency_key' },
    );
  } catch (error) {
    // Index might already exist, which is fine
    if (error instanceof Error && !error.message.includes('already exists')) {
      console.error('Error setting up idempotency index:', error);
    }
  }

  return db;
}

export function getDb(): Db & { client: MongoClient } {
  if (!db || !client) throw new Error('Database not connected. Call connectDb first.');
  return Object.assign(db, { client });
}
