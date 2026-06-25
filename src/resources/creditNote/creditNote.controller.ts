import { Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '@api/utils/async-handler';
import {
  listCreditNotes,
  getCreditNote,
  createCreditNote,
  updateCreditNote,
  deleteCreditNote,
} from './creditNote.service';
import {
  CreateCreditNoteSchema,
  UpdateCreditNoteSchema,
  CreditNoteParamsSchema,
} from './creditNote.model';

const ListCreditNotesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
});

export const handleListCreditNotes = asyncHandler(async (req: Request, res: Response) => {
  const query = ListCreditNotesQuerySchema.parse(req.query);
  const result = await listCreditNotes({
    organizationId: req.account.organizationId,
    page: query.page,
    perPage: query.perPage,
  });
  res.json({
    data: result.items,
    meta: {
      requestId: req.id,
      total: result.total,
      page: query.page,
      perPage: query.perPage,
    },
  });
});

export const handleGetCreditNote = asyncHandler(async (req: Request, res: Response) => {
  const { id } = CreditNoteParamsSchema.parse(req.params);
  const creditNote = await getCreditNote({
    creditNoteId: id,
    organizationId: req.account.organizationId,
  });
  res.json({ data: creditNote, meta: { requestId: req.id } });
});

export const handleCreateCreditNote = asyncHandler(async (req: Request, res: Response) => {
  const body = CreateCreditNoteSchema.parse(req.body);
  const creditNote = await createCreditNote({
    organizationId: req.account.organizationId,
    ...body,
  });
  res.status(201).json({ data: creditNote, meta: { requestId: req.id } });
});

export const handleUpdateCreditNote = asyncHandler(async (req: Request, res: Response) => {
  const { id } = CreditNoteParamsSchema.parse(req.params);
  const body = UpdateCreditNoteSchema.parse(req.body);
  const creditNote = await updateCreditNote({
    creditNoteId: id,
    organizationId: req.account.organizationId,
    ...body,
  });
  res.json({ data: creditNote, meta: { requestId: req.id } });
});

export const handleDeleteCreditNote = asyncHandler(async (req: Request, res: Response) => {
  const { id } = CreditNoteParamsSchema.parse(req.params);
  const body = z.object({ confirm: z.literal(true) }).parse(req.body);
  void body;
  await deleteCreditNote({
    creditNoteId: id,
    organizationId: req.account.organizationId,
  });
  res.status(204).send();
});
