import { Request, Response, NextFunction } from 'express';
import * as activityService from '../services/activity.service';
import { ok, paginate } from '../utils/response';

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page, pageSize, activity_type, activity_status } = req.query as Record<string, string>;
    const { rows, total } = await activityService.listActivities(
      Number(page) || 1, Number(pageSize) || 20, activity_type, activity_status,
    );
    paginate(res, rows, total, Number(page) || 1, Number(pageSize) || 20);
  } catch (err) { next(err); }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    ok(res, await activityService.getActivity(req.params.id));
  } catch (err) { next(err); }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    ok(res, await activityService.createActivity(req.body, req.user!.member_id), '活动创建成功，等待审核');
  } catch (err) { next(err); }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    ok(res, await activityService.updateActivity(req.params.id, req.body, req.user!.member_id, req.user!.role));
  } catch (err) { next(err); }
}

export async function audit(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { action, remark } = req.body;
    ok(res, await activityService.auditActivity(req.params.id, action, req.user!.member_id, remark));
  } catch (err) { next(err); }
}

export async function participate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    ok(res, await activityService.participate(req.params.id, req.user!.member_id), '报名成功');
  } catch (err) { next(err); }
}

export async function submit(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await activityService.submitRecord(req.params.id, req.user!.member_id, req.body.submit_content);
    const msg = result.settled ? '提交成功，积分已到账' : '提交成功，等待审核';
    ok(res, result, msg);
  } catch (err) { next(err); }
}
