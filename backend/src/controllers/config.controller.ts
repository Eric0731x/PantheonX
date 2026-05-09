import { Request, Response, NextFunction } from 'express';
import * as configService from '../services/config.service';
import { ok } from '../utils/response';
import Joi from 'joi';
import { BizError } from '../utils/errors';

export async function getLevels(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try { ok(res, await configService.getLevelRules()); } catch (err) { next(err); }
}

export async function updateLevel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const schema = Joi.object({ level_threshold: Joi.number().integer().min(0).required() });
    const { error, value } = schema.validate(req.body);
    if (error) throw new BizError(1010, `参数校验失败: ${error.message}`);

    ok(res, await configService.updateLevelRule(req.params.code, value.level_threshold, req.user!.member_id));
  } catch (err) { next(err); }
}

export async function getStats(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try { ok(res, await configService.getStats()); } catch (err) { next(err); }
}
