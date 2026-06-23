import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '@api/middleware/auth';
import { billingMiddleware } from '@api/middleware/billing';
import { asyncHandler } from '@api/utils/async-handler';
import {
  cancelSubscription,
  getSubscription,
  listSubscriptions,
  updateSubscription,
} from '@api/services/subscription-service';
import { AppError } from '@shared/errors';
import { logger } from '@shared/logger';

const router = Router();

// --- Zod schemas ---

const ListSubscriptionsSchema = z.object({
  status: z.enum(['active', 'cancelled', 'past_due']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
});

const UpdateSubscriptionSchema = z.object({
  planId: z.string().uuid().optional(),
  cancelAtPeriodEnd: z.boolean().optional(),
});

const CancelSubscriptionSchema = z.object({
  confirm: z.literal(true),
  reason: z.string().min(1).optional(),
});

// GET /api/v1/subscriptions
router.get(
  '/',
  authMiddleware,
  billingMiddleware,
  asyncHandler(async (req, res) => {
    const query = ListSubscriptionsSchema.parse(req.query);
    const result = await listSubscriptions({
      organizationId: req.account.organizationId,
      status: query.status,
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
  }),
);

// GET /api/v1/subscriptions/:id
router.get(
  '/:id',
  authMiddleware,
  billingMiddleware,
  asyncHandler(async (req, res) => {
    const subscription = await getSubscription({
      subscriptionId: req.params.id,
      organizationId: req.account.organizationId,
    });
    res.json({ data: subscription, meta: { requestId: req.id } });
  }),
);

// PATCH /api/v1/subscriptions/:id
router.patch(
  '/:id',
  authMiddleware,
  billingMiddleware,
  asyncHandler(async (req, res) => {
    const body = UpdateSubscriptionSchema.parse(req.body);
    const updated = await updateSubscription({
      subscriptionId: req.params.id,
      organizationId: req.account.organizationId,
      ...body,
    });
    res.json({ data: updated, meta: { requestId: req.id } });
  }),
);

// POST /api/v1/subscriptions/:id/cancel
router.post(
  '/:id/cancel',
  authMiddleware,
  billingMiddleware,
  asyncHandler(async (req, res) => {
    const body = CancelSubscriptionSchema.parse(req.body);
    const result = await cancelSubscription({
      subscriptionId: req.params.id,
      organizationId: req.account.organizationId,
      reason: body.reason,
    });
    res.json({ data: result, meta: { requestId: req.id } });
  }),
);

export default router;
