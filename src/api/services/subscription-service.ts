import { eq, and, isNull, sql } from 'drizzle-orm';
import { getDb } from '@db/context';
import { subscriptions } from '@db/schema';
import { AppError } from '@shared/errors';
import { logger } from '@shared/logger';

export type Subscription = typeof subscriptions.$inferSelect;

export type ListSubscriptionsParams = {
  organizationId: string;
  status?: 'active' | 'cancelled' | 'past_due';
  page: number;
  perPage: number;
};

export type GetSubscriptionParams = {
  subscriptionId: string;
  organizationId: string;
};

export type UpdateSubscriptionParams = {
  subscriptionId: string;
  organizationId: string;
  planId?: string;
  cancelAtPeriodEnd?: boolean;
};

export type CancelSubscriptionParams = {
  subscriptionId: string;
  organizationId: string;
  reason?: string;
};

const SELECTED_COLUMNS = {
  id: subscriptions.id,
  organizationId: subscriptions.organizationId,
  planId: subscriptions.planId,
  status: subscriptions.status,
  cancelledAt: subscriptions.cancelledAt,
  cancelReason: subscriptions.cancelReason,
  cancelAtPeriodEnd: subscriptions.cancelAtPeriodEnd,
  currentPeriodEnd: subscriptions.currentPeriodEnd,
  createdAt: subscriptions.createdAt,
  updatedAt: subscriptions.updatedAt,
  deletedAt: subscriptions.deletedAt,
};

export async function listSubscriptions(
  params: ListSubscriptionsParams,
): Promise<{ items: Subscription[]; total: number }> {
  const db = getDb();
  const { organizationId, status, page, perPage } = params;
  const offset = (page - 1) * perPage;

  const whereClause = and(
    eq(subscriptions.organizationId, organizationId),
    isNull(subscriptions.deletedAt),
    ...(status ? [eq(subscriptions.status, status)] : []),
  );

  const [items, [{ total }]] = await Promise.all([
    db.select(SELECTED_COLUMNS).from(subscriptions).where(whereClause).limit(perPage).offset(offset),
    db
      .select({ total: sql<number>`cast(count(*) as integer)` })
      .from(subscriptions)
      .where(whereClause),
  ]);

  return { items, total };
}

export async function getSubscription(params: GetSubscriptionParams): Promise<Subscription> {
  const db = getDb();
  const { subscriptionId, organizationId } = params;

  const [subscription] = await db
    .select(SELECTED_COLUMNS)
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.id, subscriptionId),
        eq(subscriptions.organizationId, organizationId),
        isNull(subscriptions.deletedAt),
      ),
    )
    .limit(1);

  if (!subscription) {
    throw new AppError('NOT_FOUND', 'Subscription not found');
  }

  return subscription;
}

export async function cancelSubscription(params: CancelSubscriptionParams): Promise<Subscription> {
  const db = getDb();
  const { subscriptionId, organizationId, reason } = params;

  const existing = await getSubscription({ subscriptionId, organizationId });

  if (existing.status === 'cancelled') {
    throw new AppError('CONFLICT', 'Subscription is already cancelled');
  }

  const [updated] = await db
    .update(subscriptions)
    .set({ status: 'cancelled', cancelledAt: new Date(), cancelReason: reason ?? null, updatedAt: new Date() })
    .where(and(eq(subscriptions.id, subscriptionId), eq(subscriptions.organizationId, organizationId)))
    .returning();

  if (!updated) {
    throw new AppError('INTERNAL_ERROR', 'Failed to cancel subscription');
  }

  logger.info('Subscription cancelled', { subscriptionId, organizationId, reason });

  return updated;
}

export async function updateSubscription(params: UpdateSubscriptionParams): Promise<Subscription> {
  const db = getDb();
  const { subscriptionId, organizationId, planId, cancelAtPeriodEnd } = params;

  await getSubscription({ subscriptionId, organizationId });

  const [updated] = await db
    .update(subscriptions)
    .set({
      ...(planId !== undefined && { planId }),
      ...(cancelAtPeriodEnd !== undefined && { cancelAtPeriodEnd }),
      updatedAt: new Date(),
    })
    .where(and(eq(subscriptions.id, subscriptionId), eq(subscriptions.organizationId, organizationId)))
    .returning();

  if (!updated) {
    throw new AppError('INTERNAL_ERROR', 'Failed to update subscription');
  }

  return updated;
}
