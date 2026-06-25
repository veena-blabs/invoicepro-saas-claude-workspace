import { eq, and, isNull, sql } from 'drizzle-orm';
import { getDb } from '@db/context';
import { AppError } from '@shared/errors';
import { logger } from '@shared/logger';
import { creditNotes, type CreditNote, type CreateCreditNoteInput, type UpdateCreditNoteInput } from './creditNote.model';

export type ListCreditNotesParams = {
  organizationId: string;
  page: number;
  perPage: number;
};

export type GetCreditNoteParams = {
  creditNoteId: string;
  organizationId: string;
};

export type CreateCreditNoteParams = CreateCreditNoteInput & {
  organizationId: string;
};

export type UpdateCreditNoteParams = UpdateCreditNoteInput & {
  creditNoteId: string;
  organizationId: string;
};

export type DeleteCreditNoteParams = {
  creditNoteId: string;
  organizationId: string;
};

const SELECTED_COLUMNS = {
  id: creditNotes.id,
  organizationId: creditNotes.organizationId,
  invoiceId: creditNotes.invoiceId,
  amount: creditNotes.amount,
  reason: creditNotes.reason,
  status: creditNotes.status,
  issuedAt: creditNotes.issuedAt,
  createdAt: creditNotes.createdAt,
  updatedAt: creditNotes.updatedAt,
  deletedAt: creditNotes.deletedAt,
};

export async function listCreditNotes(
  params: ListCreditNotesParams,
): Promise<{ items: CreditNote[]; total: number }> {
  const db = getDb();
  const { organizationId, page, perPage } = params;
  const offset = (page - 1) * perPage;

  const whereClause = and(
    eq(creditNotes.organizationId, organizationId),
    isNull(creditNotes.deletedAt),
  );

  const [items, [{ total }]] = await Promise.all([
    db.select(SELECTED_COLUMNS).from(creditNotes).where(whereClause).limit(perPage).offset(offset),
    db
      .select({ total: sql<number>`cast(count(*) as integer)` })
      .from(creditNotes)
      .where(whereClause),
  ]);

  return { items, total };
}

export async function getCreditNote(params: GetCreditNoteParams): Promise<CreditNote> {
  const db = getDb();
  const { creditNoteId, organizationId } = params;

  const [creditNote] = await db
    .select(SELECTED_COLUMNS)
    .from(creditNotes)
    .where(
      and(
        eq(creditNotes.id, creditNoteId),
        eq(creditNotes.organizationId, organizationId),
        isNull(creditNotes.deletedAt),
      ),
    )
    .limit(1);

  if (!creditNote) {
    throw new AppError('NOT_FOUND', 'Credit note not found');
  }

  return creditNote;
}

export async function createCreditNote(params: CreateCreditNoteParams): Promise<CreditNote> {
  const db = getDb();
  const { organizationId, invoiceId, amount, reason } = params;

  const [creditNote] = await db
    .insert(creditNotes)
    .values({ organizationId, invoiceId, amount: String(amount), reason })
    .returning(SELECTED_COLUMNS);

  if (!creditNote) {
    throw new AppError('INTERNAL_ERROR', 'Failed to create credit note');
  }

  logger.info('Credit note created', { creditNoteId: creditNote.id, organizationId });

  return creditNote;
}

export async function updateCreditNote(params: UpdateCreditNoteParams): Promise<CreditNote> {
  const db = getDb();
  const { creditNoteId, organizationId, invoiceId, amount, reason } = params;

  await getCreditNote({ creditNoteId, organizationId });

  const [updated] = await db
    .update(creditNotes)
    .set({
      ...(invoiceId !== undefined && { invoiceId }),
      ...(amount !== undefined && { amount: String(amount) }),
      ...(reason !== undefined && { reason }),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(creditNotes.id, creditNoteId),
        eq(creditNotes.organizationId, organizationId),
      ),
    )
    .returning(SELECTED_COLUMNS);

  if (!updated) {
    throw new AppError('INTERNAL_ERROR', 'Failed to update credit note');
  }

  return updated;
}

export async function deleteCreditNote(params: DeleteCreditNoteParams): Promise<void> {
  const db = getDb();
  const { creditNoteId, organizationId } = params;

  await getCreditNote({ creditNoteId, organizationId });

  await db
    .update(creditNotes)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(creditNotes.id, creditNoteId),
        eq(creditNotes.organizationId, organizationId),
      ),
    );

  logger.info('Credit note soft-deleted', { creditNoteId, organizationId });
}
