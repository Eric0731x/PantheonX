import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger';
import { BizError } from '../utils/errors';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof BizError) {
    res.status(err.httpStatus).json({ code: err.code, message: err.message, data: null });
    return;
  }

  logger.error(`Unhandled error on ${req.method} ${req.path}`, { error: err.message, stack: err.stack });
  res.status(500).json({ code: 2000, message: '服务器内部错误', data: null });
}
