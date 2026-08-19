
export function mapBackendTransaction(backendTx: any): any {
  return {
    id: backendTx._id,  // Map _id to id
    accountId: backendTx.accountId,
    type: backendTx.type,
    amount: backendTx.amount,
    status: backendTx.status,
    description: backendTx.description,
    createdAt: backendTx.createdAt,
  };
}
