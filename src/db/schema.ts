import { pgTable, uuid, text, timestamp, pgEnum, index, boolean } from 'drizzle-orm/pg-core';

export const subscriptionStatusEnum = pgEnum('subscription_status', ['active', 'cancelled', 'past_due']);

// Composite index on (organization_id, status) covers the common list-by-org-and-status query
export const subscriptions = pgTable(
  'subscriptions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    organizationId: uuid('organization_id').notNull(),
    planId: uuid('plan_id').notNull(),
    status: subscriptionStatusEnum('status').notNull().default('active'),
    cancelledAt: timestamp('cancelled_at'),
    cancelReason: text('cancel_reason'),
    cancelAtPeriodEnd: boolean('cancel_at_period_end').notNull().default(false),
    currentPeriodEnd: timestamp('current_period_end').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
    deletedAt: timestamp('deleted_at'),
  },
  (t) => ({
    orgIdx: index('subscriptions_org_idx').on(t.organizationId),
    orgStatusIdx: index('subscriptions_org_status_idx').on(t.organizationId, t.status),
  }),
);

export type Subscription = typeof subscriptions.$inferSelect;
export type NewSubscription = typeof subscriptions.$inferInsert;

export { creditNotes, creditNoteStatusEnum } from '@resources/creditNote/creditNote.model';
export type { CreditNote, NewCreditNote } from '@resources/creditNote/creditNote.model';
