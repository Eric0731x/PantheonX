import { Response } from 'express';

export function ok(res: Response, data: unknown = null, message = 'ok'): void {
  res.json({ code: 0, message, data });
}

export function paginate<T>(
  res: Response,
  rows: T[],
  total: number,
  page: number,
  pageSize: number,
): void {
  res.json({
    code: 0,
    message: 'ok',
    data: { list: rows, total, page, pageSize, totalPages: Math.ceil(total / pageSize) },
  });
}
