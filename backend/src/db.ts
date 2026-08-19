import { MongoClient, Db } from 'mongodb';

let db: Db | null = null;
let client: MongoClient | null = null;

export async function connectDb(uri: string): Promise<Db> {
  client = new MongoClient(uri);
  await client.connect();
  db = client.db('meridian');

  await db.collection('customers').createIndex(
    { pan: 1 },
    { unique: true, name: 'unique_customer_pan' },
  );

  return db;
}

export function getDb(): Db & { client: MongoClient } {
  if (!db || !client) throw new Error('Database not connected. Call connectDb first.');
  return Object.assign(db, { client });
}
