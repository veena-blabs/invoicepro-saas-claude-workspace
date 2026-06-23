import { AsyncLocalStorage } from 'async_hooks';
import { db } from '@db/client';

// Extracts the transaction type from db.transaction() so tests can inject a tx in place of db
type TxCallback = Parameters<typeof db.transaction>[0];
type Tx = Parameters<TxCallback>[0];

const storage = new AsyncLocalStorage<Tx>();

export function getDb(): typeof db {
  return (storage.getStore() as unknown as typeof db | undefined) ?? db;
}

export { storage as dbContextStorage };
