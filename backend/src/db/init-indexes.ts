import { Db } from 'mongodb';

/**
 * Initialize database indexes for data integrity and performance
 * This ensures unique constraints and optimized queries
 */
export async function initializeIndexes(db: Db): Promise<void> {
  try {
    // Idempotency keys collection - ensure uniqueness
    await db.collection('idempotencyKeys').createIndex(
      { key: 1 },
      { unique: true, name: 'unique_idempotency_key' }
    );

    // Add TTL index to auto-delete old idempotency keys after 24 hours
    await db.collection('idempotencyKeys').createIndex(
      { createdAt: 1 },
      { expireAfterSeconds: 86400, name: 'idempotency_ttl' }
    );

    // Transactions collection - optimize queries
    await db.collection('transactions').createIndex(
      { accountId: 1, createdAt: -1 },
      { name: 'account_transactions_by_date' }
    );

    // Ensure unique idempotency keys in transactions
    await db.collection('transactions').createIndex(
      { idempotencyKey: 1 },
      { unique: true, sparse: true, name: 'unique_transaction_idempotency' }
    );

    // Accounts collection - ensure account lookup efficiency
    await db.collection('accounts').createIndex(
      { _id: 1 },
      { name: 'account_id' }
    );

    console.log('✓ Database indexes initialized successfully');
  } catch (error: any) {
    // Ignore duplicate index creation errors
    if (error.code === 85 || error.code === 86) {
      console.log('✓ Database indexes already exist');
    } else {
      console.error('Failed to initialize database indexes:', error);
      throw error;
    }
  }
}
