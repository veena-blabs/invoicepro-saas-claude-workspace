import { Router } from 'express';
import subscriptionsRouter from '@api/routes/subscriptions';
import creditNotesRouter from '@resources/creditNote/creditNote.routes';

const router = Router();

router.use('/subscriptions', subscriptionsRouter);
router.use('/credit-notes', creditNotesRouter);

export default router;
