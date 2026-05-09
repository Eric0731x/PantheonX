import { Request, Response, NextFunction } from 'express';
import { BizError } from '../utils/errors';

const ROLE_RANK: Record<string, number> = {
  member: 1,
  mentor: 2,
  operator: 3,
  admin: 4,
};

/**
 * Allows access if the requesting user's role is in the allowedRoles list.
 * Uses rank-based check so 'admin' implicitly passes any lower-rank guard.
 */
export function roleGuard(allowedRoles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const userRole = req.user?.role;
    if (!userRole) {
      return next(new BizError(1001, '未认证'));
    }

    const userRank = ROLE_RANK[userRole] ?? 0;
    const allowed = allowedRoles.some((r) => {
      const minRank = ROLE_RANK[r] ?? 0;
      return userRank >= minRank;
    });

    if (!allowed) {
      return next(new BizError(1003, '权限不足'));
    }
    next();
  };
}
