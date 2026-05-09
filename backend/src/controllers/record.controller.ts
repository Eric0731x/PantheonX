import { Request, Response, NextFunction } from 'express';
import * as recordService from '../services/record.service';
import { ok, paginate } from '../utils/response';

export async function getMyRecords(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page, pageSize } = req.query as Record<string, string>;
    const { rows, total } = await recordService.getMyRecords(
      req.user!.member_id, Number(page) || 1, Number(pageSize) || 20,
    );
    paginate(res, rows, total, Number(page) || 1, Number(pageSize) || 20);
  } catch (err) { next(err); }
}

export async function getPendingRecords(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page, pageSize } = req.query as Record<string, string>;
    const { rows, total } = await recordService.getPendingRecords(
      Number(page) || 1, Number(pageSize) || 20,
    );
    paginate(res, rows, total, Number(page) || 1, Number(pageSize) || 20);
  } catch (err) { next(err); }
}

export async function auditRecord(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { action, audit_remark } = req.body;
    ok(res, await recordService.auditRecord(req.params.id, action, req.user!.member_id, audit_remark));
  } catch (err) { next(err); }
}
