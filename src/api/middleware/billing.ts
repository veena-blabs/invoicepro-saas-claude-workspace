import { Request, Response, NextFunction } from 'express';
import { AppError } from '@shared/errors';

export function billingMiddleware(req: Request, res: Response, next: NextFunction): void {
  try {
    if (!req.account) {
      throw new AppError('UNAUTHORIZED', 'Authentication required');
    }
    next();
  } catch (err) {
    next(err);
  }
}
