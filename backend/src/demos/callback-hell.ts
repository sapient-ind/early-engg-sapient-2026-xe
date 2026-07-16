import { MongoClient } from 'mongodb';

/**
 * BEFORE: callback hell version of the /drafts endpoint logic.
 * Hard to read, hard to add error handling, and nested callbacks obscure control flow.
 * This is what the trainees refactor in class.
 */
function saveDraftCallback(
  client: MongoClient,
  applicantId: string,
  data: Record<string, unknown>,
  callback: (err: Error | null, draftId?: string) => void,
) {
  client.connect((connectErr) => {
    if (connectErr) { callback(connectErr); return; }
    const db = client.db('meridian');
    db.collection('loanDrafts').insertOne(
      { applicantId, data, status: 'draft', updatedAt: new Date() },
      (insertErr, result) => {
        if (insertErr) { callback(insertErr); return; }
        callback(null, result?.insertedId?.toString());
      },
    );
  });
}

/**
 * AFTER: clean async/await with proper error handling.
 * Same logic, but readable and typed.
 */
async function saveDraftAsync(
  client: MongoClient,
  applicantId: string,
  data: Record<string, unknown>,
): Promise<string> {
  await client.connect();
  const db = client.db('meridian');
  const result = await db.collection('loanDrafts').insertOne({
    applicantId,
    data,
    status: 'draft',
    updatedAt: new Date(),
  });
  return result.insertedId.toString();
}

export { saveDraftCallback, saveDraftAsync };
