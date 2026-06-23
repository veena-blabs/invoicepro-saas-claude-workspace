---
globs:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "**/*.spec.ts"
---

# Test Conventions

> These rules load automatically when editing any test file.

## Framework
- Vitest for all tests. Import from `vitest`: `describe`, `it`, `expect`, `vi`
- React component tests use `@testing-library/react`
- API integration tests use `supertest` with the Express app

## File placement
- Unit tests co-located next to the file they test: `invoice-service.ts` → `invoice-service.test.ts`
- Integration tests in `src/tests/integration/`
- E2E tests (Playwright) in `tests/e2e/`

## Structure
- One `describe` block per file, named after the module under test
- Nested `describe` blocks for method/function groupings
- Test names: `it('should <do something> when <condition>')` — always start with "should"

## Database in tests
- Use the test database — never run tests against a real DB
- Seed with factory functions from `src/tests/factories/`
- Wrap each test in a transaction and roll back: use `withTestTransaction()` helper
- Never share state between tests — each `it` block is fully isolated

## Mocking
- Mock external services (Stripe, email) with `vi.mock()` at the top of the file
- Use `vi.spyOn()` to assert calls on internal modules
- Provide explicit return values — never rely on `vi.fn()` returning `undefined` silently

## Example: testing the cancel subscription endpoint
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '@api/app';
import { withTestTransaction } from '@tests/helpers/db';
import { createTestOrg, createTestSubscription } from '@tests/factories';

describe('POST /api/v1/subscriptions/:id/cancel', () => {
  it('should cancel the subscription when confirm is true', async () => {
    await withTestTransaction(async () => {
      const org = await createTestOrg();
      const sub = await createTestSubscription({ organizationId: org.id });

      const res = await request(app)
        .post(`/api/v1/subscriptions/${sub.id}/cancel`)
        .set('Authorization', `Bearer ${org.testToken}`)
        .send({ confirm: true, reason: 'Too expensive' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('cancelled');
    });
  });

  it('should return 400 when confirm is missing', async () => {
    await withTestTransaction(async () => {
      const org = await createTestOrg();
      const sub = await createTestSubscription({ organizationId: org.id });

      const res = await request(app)
        .post(`/api/v1/subscriptions/${sub.id}/cancel`)
        .set('Authorization', `Bearer ${org.testToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('VALIDATION_ERROR');
    });
  });
});
```

## Coverage requirements
- Minimum 80% coverage on `src/api/services/`
- Every new endpoint must have: happy path, validation failure, auth failure, not-found
- Run coverage with `pnpm test:coverage`
