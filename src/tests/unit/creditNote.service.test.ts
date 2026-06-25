import { describe, it, expect, vi, beforeEach } from 'vitest';
import { withTestTransaction } from '@tests/helpers/db';
import { createTestOrg } from '@tests/factories';
import {
  listCreditNotes,
  getCreditNote,
  createCreditNote,
  updateCreditNote,
  deleteCreditNote,
} from '@resources/creditNote/creditNote.service';

vi.mock('@shared/logger', () => ({
  logger: { info: vi.fn(), error: vi.fn() },
}));

describe('creditNote.service', () => {
  describe('listCreditNotes', () => {
    it('should return paginated credit notes for the organization', async () => {
      await withTestTransaction(async () => {
        // TODO: implement
      });
    });

    it('should not return soft-deleted credit notes', async () => {
      await withTestTransaction(async () => {
        // TODO: implement
      });
    });

    it('should not return credit notes from other organizations', async () => {
      await withTestTransaction(async () => {
        // TODO: implement
      });
    });
  });

  describe('getCreditNote', () => {
    it('should return the credit note when it exists', async () => {
      await withTestTransaction(async () => {
        // TODO: implement
      });
    });

    it('should throw NOT_FOUND when the credit note does not exist', async () => {
      await withTestTransaction(async () => {
        const org = await createTestOrg();
        await expect(
          getCreditNote({ creditNoteId: '00000000-0000-0000-0000-000000000000', organizationId: org.id }),
        ).rejects.toMatchObject({ code: 'NOT_FOUND' });
      });
    });

    it('should throw NOT_FOUND when the credit note belongs to another organization', async () => {
      await withTestTransaction(async () => {
        // TODO: implement
      });
    });
  });

  describe('createCreditNote', () => {
    it('should create and return a new credit note', async () => {
      await withTestTransaction(async () => {
        // TODO: implement
      });
    });

    it('should scope the credit note to the given organization', async () => {
      await withTestTransaction(async () => {
        // TODO: implement
      });
    });
  });

  describe('updateCreditNote', () => {
    it('should update and return the credit note', async () => {
      await withTestTransaction(async () => {
        // TODO: implement
      });
    });

    it('should throw NOT_FOUND when the credit note does not exist', async () => {
      await withTestTransaction(async () => {
        const org = await createTestOrg();
        await expect(
          updateCreditNote({ creditNoteId: '00000000-0000-0000-0000-000000000000', organizationId: org.id }),
        ).rejects.toMatchObject({ code: 'NOT_FOUND' });
      });
    });
  });

  describe('deleteCreditNote', () => {
    it('should soft-delete the credit note', async () => {
      await withTestTransaction(async () => {
        // TODO: implement
      });
    });

    it('should throw NOT_FOUND when the credit note does not exist', async () => {
      await withTestTransaction(async () => {
        const org = await createTestOrg();
        await expect(
          deleteCreditNote({ creditNoteId: '00000000-0000-0000-0000-000000000000', organizationId: org.id }),
        ).rejects.toMatchObject({ code: 'NOT_FOUND' });
      });
    });

    it('should not return the credit note after deletion', async () => {
      await withTestTransaction(async () => {
        // TODO: implement
      });
    });
  });
});
