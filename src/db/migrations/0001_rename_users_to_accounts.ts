import { sql } from 'drizzle-orm';
import { db } from '@db/client';

export async function up(): Promise<void> {
  await db.execute(sql`ALTER TABLE users RENAME TO accounts`);
}

export async function down(): Promise<void> {
  await db.execute(sql`ALTER TABLE accounts RENAME TO users`);
}
