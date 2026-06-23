# Database Conventions

## ORM: Drizzle
- All table definitions in `src/db/schema.ts`
- All migrations in `src/db/migrations/` — NEVER delete migration files
- Run migrations with `pnpm db:migrate`; generate with `pnpm db:generate`

## Table naming
- `snake_case`, plural: `invoices`, `subscription_plans`, `organization_members`
- Junction tables: `{tableA}_{tableB}`: `invoice_line_items`
- Always include: `id` (uuid), `created_at`, `updated_at`, `organization_id`

## Query rules
- Never use `SELECT *` — always enumerate columns
- All queries scoped by `organization_id` — never query cross-tenant
- Use parameterized queries only — never string-interpolate user input into SQL
- Transactions for any multi-step write operation

## Drizzle query pattern
```typescript
// ✅ Correct
const invoice = await db
  .select({
    id: invoices.id,
    amount: invoices.amount,
    status: invoices.status,
    customerName: customers.name,
  })
  .from(invoices)
  .innerJoin(customers, eq(invoices.customerId, customers.id))
  .where(
    and(
      eq(invoices.id, invoiceId),
      eq(invoices.organizationId, organizationId), // always scope
    ),
  )
  .limit(1);

if (!invoice[0]) throw new AppError('NOT_FOUND', 'Invoice not found');
```

## Soft deletes
- Never hard-delete records in `invoices`, `customers`, or `subscriptions`
- Add `deleted_at timestamp` and filter `where(isNull(table.deletedAt))`

## Indexes
- Always index foreign keys
- Add composite index for `(organization_id, created_at)` on large tables
- Document index intent in a comment above the index definition
