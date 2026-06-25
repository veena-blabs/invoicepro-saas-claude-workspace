import { Router } from 'express';
import { authMiddleware } from '@api/middleware/auth';
import {
  handleListCreditNotes,
  handleGetCreditNote,
  handleCreateCreditNote,
  handleUpdateCreditNote,
  handleDeleteCreditNote,
} from './creditNote.controller';

const router = Router();

// GET /api/v1/credit-notes
router.get('/', authMiddleware, handleListCreditNotes);

// GET /api/v1/credit-notes/:id
router.get('/:id', authMiddleware, handleGetCreditNote);

// POST /api/v1/credit-notes
router.post('/', authMiddleware, handleCreateCreditNote);

// PATCH /api/v1/credit-notes/:id
router.patch('/:id', authMiddleware, handleUpdateCreditNote);

// DELETE /api/v1/credit-notes/:id
router.delete('/:id', authMiddleware, handleDeleteCreditNote);

export default router;
