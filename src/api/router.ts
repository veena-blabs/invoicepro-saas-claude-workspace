import { Router } from 'express';
import subscriptionsRouter from '@api/routes/subscriptions';

const router = Router();

router.use('/subscriptions', subscriptionsRouter);

export default router;
