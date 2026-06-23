import { describe, it, expect } from 'vitest';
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
        .send({ confirm: true });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('cancelled');
      expect(res.body.meta.requestId).toBeDefined();
    });
  });

  it('should cancel the subscription with an optional reason', async () => {
    await withTestTransaction(async () => {
      const org = await createTestOrg();
      const sub = await createTestSubscription({ organizationId: org.id });

      const res = await request(app)
        .post(`/api/v1/subscriptions/${sub.id}/cancel`)
        .set('Authorization', `Bearer ${org.testToken}`)
        .send({ confirm: true, reason: 'Too expensive' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('cancelled');
      expect(res.body.data.cancelReason).toBe('Too expensive');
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

  it('should return 400 when confirm is not literal true', async () => {
    await withTestTransaction(async () => {
      const org = await createTestOrg();
      const sub = await createTestSubscription({ organizationId: org.id });

      const res = await request(app)
        .post(`/api/v1/subscriptions/${sub.id}/cancel`)
        .set('Authorization', `Bearer ${org.testToken}`)
        .send({ confirm: false });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('VALIDATION_ERROR');
    });
  });

  it('should return 400 when reason is an empty string', async () => {
    await withTestTransaction(async () => {
      const org = await createTestOrg();
      const sub = await createTestSubscription({ organizationId: org.id });

      const res = await request(app)
        .post(`/api/v1/subscriptions/${sub.id}/cancel`)
        .set('Authorization', `Bearer ${org.testToken}`)
        .send({ confirm: true, reason: '' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('VALIDATION_ERROR');
    });
  });

  it('should return 401 when no auth token is provided', async () => {
    await withTestTransaction(async () => {
      const org = await createTestOrg();
      const sub = await createTestSubscription({ organizationId: org.id });

      const res = await request(app)
        .post(`/api/v1/subscriptions/${sub.id}/cancel`)
        .send({ confirm: true });

      expect(res.status).toBe(401);
    });
  });

  it('should return 404 when the subscription does not exist', async () => {
    await withTestTransaction(async () => {
      const org = await createTestOrg();
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const res = await request(app)
        .post(`/api/v1/subscriptions/${nonExistentId}/cancel`)
        .set('Authorization', `Bearer ${org.testToken}`)
        .send({ confirm: true });

      expect(res.status).toBe(404);
    });
  });

  it('should return 404 when the subscription belongs to a different org', async () => {
    await withTestTransaction(async () => {
      const org = await createTestOrg();
      const otherOrg = await createTestOrg();
      const sub = await createTestSubscription({ organizationId: otherOrg.id });

      const res = await request(app)
        .post(`/api/v1/subscriptions/${sub.id}/cancel`)
        .set('Authorization', `Bearer ${org.testToken}`)
        .send({ confirm: true });

      expect(res.status).toBe(404);
    });
  });

  it('should return 409 when the subscription is already cancelled', async () => {
    await withTestTransaction(async () => {
      const org = await createTestOrg();
      const sub = await createTestSubscription({ organizationId: org.id, status: 'cancelled' });

      const res = await request(app)
        .post(`/api/v1/subscriptions/${sub.id}/cancel`)
        .set('Authorization', `Bearer ${org.testToken}`)
        .send({ confirm: true });

      expect(res.status).toBe(409);
      expect(res.body.error).toBe('CONFLICT');
    });
  });
});
