import { db } from '@db/client';
import { dbContextStorage } from '@db/context';

export async function withTestTransaction(callback: () => Promise<void>): Promise<void> {
  // Sentinel forces a rollback after every test so no data leaks between tests
  const sentinel = Symbol('rollback');
  try {
    await db.transaction(async (tx) => {
      await dbContextStorage.run(tx, callback);
      throw sentinel;
    });
  } catch (err) {
    if (err !== sentinel) throw err;
  }
}
