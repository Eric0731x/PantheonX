import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { BizError } from '../utils/errors';

export interface JwtPayload {
  member_id: string;
  role: string;
  email: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new BizError(1001, '未提供认证 Token'));
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    req.user = payload;
    next();
  } catch {
    next(new BizError(1002, 'Token 无效或已过期'));
  }
}
