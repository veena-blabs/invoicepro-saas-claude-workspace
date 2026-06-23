---
globs:
  - "src/db/migrations/**/*.ts"
  - "src/db/schema.ts"
---

# Migration & Schema Rules

> These rules load automatically when editing database schema or migration files.

## CRITICAL: never edit existing migrations
- Migration files are immutable once committed
- To fix a migration, create a NEW migration that corrects it
- If a migration hasn't been run anywhere yet, you may delete it — but confirm first

## Schema changes checklist
Before generating a migration, verify:
1. New columns on large tables have a `default` value (avoids full table locks)
2. New non-nullable columns have a `default` or are added in two migrations (add nullable → backfill → add constraint)
3. Indexes are added in a separate migration from the column (so the index build doesn't block writes)
4. Foreign keys have `onDelete` behavior explicitly set (`cascade`, `restrict`, or `set null`)

## Naming migrations
Format: `NNNN_verb_noun.ts` where NNNN is the next sequence number
- ✅ `0012_add_cancelled_at_to_subscriptions.ts`
- ❌ `update.ts` or `fix_schema.ts`

## Drizzle schema pattern
```typescript
// src/db/schema.ts
export const subscriptions = pgTable(
  'subscriptions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    organizationId: uuid('organization_id').notNull().references(() => organizations.id),
    planId: uuid('plan_id').notNull().references(() => subscriptionPlans.id),
    status: subscriptionStatusEnum('status').notNull().default('active'),
    cancelledAt: timestamp('cancelled_at'),        // null = not cancelled
    cancelReason: text('cancel_reason'),
    currentPeriodEnd: timestamp('current_period_end').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    // Always index foreign keys
    orgIdx: index('subscriptions_org_idx').on(t.organizationId),
    // Composite index for common query pattern
    orgStatusIdx: index('subscriptions_org_status_idx').on(t.organizationId, t.status),
  }),
);
```
