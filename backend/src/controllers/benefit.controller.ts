import { Request, Response, NextFunction } from 'express';
import * as benefitService from '../services/benefit.service';
import { ok } from '../utils/response';

export async function listExchange(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { ok(res, await benefitService.listExchangeBenefits()); } catch (err) { next(err); }
}

export async function listByLevel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { ok(res, await benefitService.listLevelBenefits(req.params.code)); } catch (err) { next(err); }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { ok(res, await benefitService.getBenefit(req.params.id)); } catch (err) { next(err); }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    ok(res, await benefitService.createBenefit(req.body, req.user!.member_id), '福利创建成功');
  } catch (err) { next(err); }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    ok(res, await benefitService.updateBenefit(req.params.id, req.body, req.user!.member_id));
  } catch (err) { next(err); }
}

export async function updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    ok(res, await benefitService.updateBenefitStatus(req.params.id, req.body.benefit_status, req.user!.member_id));
  } catch (err) { next(err); }
}
