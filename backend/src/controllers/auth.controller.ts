import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';
import { ok } from '../utils/response';

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password, nickname, phone } = req.body;
    const result = await authService.register(email, password, nickname, phone);
    ok(res, result, '注册成功');
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    ok(res, result, '登录成功');
  } catch (err) {
    next(err);
  }
}

export async function logout(_req: Request, res: Response): Promise<void> {
  // JWT is stateless; client discards token. Log event via middleware if needed.
  ok(res, null, '已登出');
}

export async function me(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { member_id } = req.user!;
    const result = await authService.sanitizeMember(
      (await import('../models/Member').then((m) => m.Member.findByPk(member_id)))!,
    );
    ok(res, result);
  } catch (err) {
    next(err);
  }
}
