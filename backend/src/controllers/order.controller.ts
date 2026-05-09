import { Request, Response, NextFunction } from 'express';
import * as orderService from '../services/order.service';
import { ok, paginate } from '../utils/response';

export async function exchange(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { benefit_id, shipping_name, shipping_phone, shipping_address } = req.body;
    const result = await orderService.exchangeBenefit(
      req.user!.member_id,
      benefit_id,
      { name: shipping_name, phone: shipping_phone, address: shipping_address },
    );
    ok(res, result, '兑换成功');
  } catch (err) { next(err); }
}

export async function getMyOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page, pageSize, order_status, source, benefit_type } = req.query as Record<string, string>;
    const filters: Record<string, unknown> = {};
    if (order_status) filters.order_status = order_status;
    if (source) filters.source = source;
    if (benefit_type) filters.benefit_type = benefit_type;

    const { rows, total } = await orderService.getMyOrders(
      req.user!.member_id,
      Number(page) || 1,
      Number(pageSize) || 20,
      filters,
    );
    paginate(res, rows, total, Number(page) || 1, Number(pageSize) || 20);
  } catch (err) { next(err); }
}

export async function listAllOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page, pageSize, order_status, source, benefit_type } = req.query as Record<string, string>;
    const { rows, total } = await orderService.listAllOrders(
      Number(page) || 1, Number(pageSize) || 20,
      { order_status, source, benefit_type },
    );
    paginate(res, rows, total, Number(page) || 1, Number(pageSize) || 20);
  } catch (err) { next(err); }
}

export async function ship(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    ok(res, await orderService.shipOrder(req.params.id, req.body.tracking_no, req.user!.member_id));
  } catch (err) { next(err); }
}

export async function deliver(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    ok(res, await orderService.deliverOrder(req.params.id, req.user!.member_id));
  } catch (err) { next(err); }
}
