import { pgTable, uuid, text, timestamp, numeric, pgEnum, index } from 'drizzle-orm/pg-core';
import { z } from 'zod';

export const creditNoteStatusEnum = pgEnum('credit_note_status', [
  'draft',
  'issued',
  'applied',
  'void',
]);

// Composite index on (organization_id, created_at) covers the common paginated list query
export const creditNotes = pgTable(
  'credit_notes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    organizationId: uuid('organization_id').notNull(),
    invoiceId: uuid('invoice_id').notNull(),
    amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
    reason: text('reason').notNull(),
    status: creditNoteStatusEnum('status').notNull().default('draft'),
    issuedAt: timestamp('issued_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
    deletedAt: timestamp('deleted_at'),
  },
  (t) => ({
    orgIdx: index('credit_notes_org_idx').on(t.organizationId),
    orgCreatedAtIdx: index('credit_notes_org_created_at_idx').on(t.organizationId, t.createdAt),
    invoiceIdx: index('credit_notes_invoice_idx').on(t.invoiceId),
  }),
);

export type CreditNote = typeof creditNotes.$inferSelect;
export type NewCreditNote = typeof creditNotes.$inferInsert;

export const CreateCreditNoteSchema = z.object({
  invoiceId: z.string().uuid(),
  amount: z.number().positive(),
  reason: z.string().min(1),
});

export const UpdateCreditNoteSchema = CreateCreditNoteSchema.partial();

export const CreditNoteParamsSchema = z.object({
  id: z.string().uuid(),
});

export type CreateCreditNoteInput = z.infer<typeof CreateCreditNoteSchema>;
export type UpdateCreditNoteInput = z.infer<typeof UpdateCreditNoteSchema>;
