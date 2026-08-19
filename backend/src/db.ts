import { MongoClient, Db } from 'mongodb';

let db: Db | null = null;

export async function connectDb(uri: string): Promise<Db> {
  const client = new MongoClient(uri);
  await client.connect();
  db = client.db('meridian');

  await db.collection('customers').createIndex(
    { pan: 1 },
    { unique: true, name: 'unique_customer_pan' },
  );

  return db;
}

export function getDb(): Db {
  if (!db) throw new Error('Database not connected. Call connectDb first.');
  return db;
}
