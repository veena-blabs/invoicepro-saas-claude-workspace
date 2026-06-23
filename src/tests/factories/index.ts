import { v4 as uuidv4 } from 'uuid';
import { sign } from 'jsonwebtoken';
import { getDb } from '@db/context';
import { organizations } from '@db/models/Organization';
import { subscriptions } from '@db/schema';

const JWT_SECRET = process.env.JWT_SECRET ?? 'test-secret';

export type TestOrg = {
  id: string;
  testToken: string;
};

export type TestSubscription = {
  id: string;
  organizationId: string;
  status: 'active' | 'cancelled' | 'past_due';
};

export async function createTestOrg(): Promise<TestOrg> {
  const db = getDb();
  const id = uuidv4();

  const [org] = await db
    .insert(organizations)
    .values({ id, name: `Test Org ${id}`, slug: `test-org-${id}` })
    .returning({ id: organizations.id });

  const testToken = sign(
    { userId: uuidv4(), organizationId: org.id },
    JWT_SECRET,
    { expiresIn: '1h' },
  );

  return { id: org.id, testToken };
}

export async function createTestSubscription(params: {
  organizationId: string;
  status?: 'active' | 'cancelled' | 'past_due';
}): Promise<TestSubscription> {
  const db = getDb();

  const [sub] = await db
    .insert(subscriptions)
    .values({
      organizationId: params.organizationId,
      planId: uuidv4(),
      status: params.status ?? 'active',
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    })
    .returning({
      id: subscriptions.id,
      organizationId: subscriptions.organizationId,
      status: subscriptions.status,
    });

  return sub;
}
