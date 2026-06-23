import type { Account } from '@db/models/Account';

declare global {
  namespace Express {
    interface Request {
      account: Account;
      id: string;
    }
  }
}

export {};
