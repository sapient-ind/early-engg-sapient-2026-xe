import { Db, ObjectId } from 'mongodb';

/**
 * Promise.all — parallel queries, fail-fast.
 * Use when ALL results are needed and any failure should abort.
 */
async function fetchApplicantDataParallel(db: Db, applicantId: string) {
  // BEFORE (sequential — slow):
  // const customer = await db.collection('customers').findOne({ _id: new ObjectId(applicantId) });
  // const draft = await db.collection('loanDrafts').findOne({ applicantId });
  // const account = await db.collection('accounts').findOne({ customerId: applicantId });

  // AFTER (parallel — 3x faster when queries are independent):
  const [customer, draft, account] = await Promise.all([
    db.collection('customers').findOne({ _id: new ObjectId(applicantId) }),
    db.collection('loanDrafts').findOne({ applicantId }),
    db.collection('accounts').findOne({ customerId: applicantId }),
  ]);

  return { customer, draft, account };
}

/**
 * Promise.allSettled — parallel queries, continue even if some fail.
 * Use when partial results are acceptable (e.g. bureau check is optional).
 */
async function fetchWithOptionalBureau(db: Db, applicantIds: string[]) {
  const results = await Promise.allSettled(
    applicantIds.map((id) =>
      db.collection('loanDrafts').findOne({ applicantId: id }),
    ),
  );

  return results.map((result, i) => ({
    applicantId: applicantIds[i],
    // Discriminated union: result.status is 'fulfilled' or 'rejected'
    draft: result.status === 'fulfilled' ? result.value : null,
    error: result.status === 'rejected' ? result.reason : null,
  }));
}

export { fetchApplicantDataParallel, fetchWithOptionalBureau };
