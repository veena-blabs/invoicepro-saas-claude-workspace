import { Request, Response, NextFunction } from 'express';
import { verify, type JwtPayload } from 'jsonwebtoken';
import { AppError } from '@shared/errors';

const JWT_SECRET = process.env.JWT_SECRET ?? 'test-secret';

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('UNAUTHORIZED', 'Missing or invalid authorization header');
    }

    const token = authHeader.slice(7);
    const payload = verify(token, JWT_SECRET) as JwtPayload;

    req.account = {
      id: payload['userId'] as string,
      organizationId: payload['organizationId'] as string,
      email: (payload['email'] as string | undefined) ?? '',
      name: (payload['name'] as string | undefined) ?? '',
      role: (payload['role'] as string | undefined) ?? 'member',
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    };

    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
    } else {
      next(new AppError('UNAUTHORIZED', 'Invalid or expired token'));
    }
  }
}
