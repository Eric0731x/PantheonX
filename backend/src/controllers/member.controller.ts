import { Request, Response, NextFunction } from 'express';
import * as memberService from '../services/member.service';
import { ok, paginate } from '../utils/response';

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    ok(res, await memberService.getMe(req.user!.member_id));
  } catch (err) { next(err); }
}

export async function updateMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { nickname, phone } = req.body;
    ok(res, await memberService.updateMe(req.user!.member_id, nickname, phone));
  } catch (err) { next(err); }
}

export async function getScoreDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page, pageSize, change_type } = req.query as Record<string, string>;
    const { rows, total } = await memberService.getScoreDetails(
      req.user!.member_id,
      Number(page) || 1,
      Number(pageSize) || 20,
      change_type,
    );
    paginate(res, rows, total, Number(page) || 1, Number(pageSize) || 20);
  } catch (err) { next(err); }
}

export async function listMembers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page, pageSize, keyword, member_level, member_status, role } = req.query as Record<string, string>;
    const { rows, total } = await memberService.listMembers(
      Number(page) || 1, Number(pageSize) || 20, keyword, member_level, member_status, role,
    );
    paginate(res, rows, total, Number(page) || 1, Number(pageSize) || 20);
  } catch (err) { next(err); }
}

export async function getMemberById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    ok(res, await memberService.getMemberById(req.params.id));
  } catch (err) { next(err); }
}

export async function updateMemberStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await memberService.updateMemberStatus(req.params.id, req.body.member_status, req.user!.member_id);
    ok(res, null, '状态更新成功');
  } catch (err) { next(err); }
}

export async function adjustScore(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { change_type, change_value, remark } = req.body;
    await memberService.adjustScore(req.params.id, change_type, change_value, remark, req.user!.member_id);
    ok(res, null, '调整成功');
  } catch (err) { next(err); }
}
