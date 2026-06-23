# API Conventions

## Route structure
- All routes live under `src/api/routes/`
- One file per resource: `invoices.ts`, `subscriptions.ts`, `customers.ts`
- Export a single `Router` instance as the default export
- Register routes in `src/api/router.ts` under a versioned prefix: `/api/v1/`

## Endpoint design
- Use RESTful conventions: `GET /invoices`, `POST /invoices`, `GET /invoices/:id`,
  `PATCH /invoices/:id`, `DELETE /invoices/:id`
- Prefer `PATCH` over `PUT` for partial updates
- Return `204 No Content` for successful deletes (no body)
- Destructive actions (delete, cancel) require explicit `confirm: true` in the request body

## Request validation
- Validate ALL request bodies with Zod schemas defined at the top of the route file
- Schema variable name: `Create{Resource}Schema`, `Update{Resource}Schema`
- Return `400` with a structured error if validation fails:
  ```json
  { "error": "VALIDATION_ERROR", "details": [{ "field": "amount", "message": "Required" }] }
  ```

## Response envelopes
Every successful response uses this shape:
```json
{ "data": <payload>, "meta": { "requestId": "uuid" } }
```
For paginated lists:
```json
{ "data": [...], "meta": { "requestId": "uuid", "total": 120, "page": 1, "perPage": 20 } }
```

## Authentication & authorization
- Every route must apply `authMiddleware` unless explicitly marked `// PUBLIC ROUTE`
- Subscription/billing routes additionally require `billingMiddleware`
- Use `req.user.organizationId` to scope all DB queries — never trust a client-sent org ID

## Error codes
Use the enum in `src/shared/errors.ts`. Common ones:
- `NOT_FOUND` → 404
- `FORBIDDEN` → 403
- `VALIDATION_ERROR` → 400
- `PAYMENT_REQUIRED` → 402
- `INTERNAL_ERROR` → 500

## Example: cancel subscription endpoint
```typescript
// src/api/routes/subscriptions.ts
import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '@api/middleware/auth';
import { billingMiddleware } from '@api/middleware/billing';
import { asyncHandler } from '@api/utils/async-handler';
import { cancelSubscription } from '@api/services/subscription-service';
import { AppError } from '@shared/errors';

const router = Router();

const CancelSubscriptionSchema = z.object({
  confirm: z.literal(true),
  reason: z.string().min(1).optional(),
});

router.post(
  '/:id/cancel',
  authMiddleware,
  billingMiddleware,
  asyncHandler(async (req, res) => {
    const body = CancelSubscriptionSchema.parse(req.body);
    const result = await cancelSubscription({
      subscriptionId: req.params.id,
      organizationId: req.user.organizationId,
      reason: body.reason,
    });
    res.json({ data: result, meta: { requestId: req.id } });
  }),
);

export default router;
```
