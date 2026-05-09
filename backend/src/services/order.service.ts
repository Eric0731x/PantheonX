/**
 * 积分兑换服务 — 强一致性要求
 * 使用 SELECT … FOR UPDATE 行锁防止超卖和积分并发扣减。
 */
import { Op } from 'sequelize';
import { sequelize } from '../config/database';
import { Benefit } from '../models/Benefit';
import { ExchangeOrder } from '../models/ExchangeOrder';
import { Member } from '../models/Member';
import { ScoreDetail } from '../models/ScoreDetail';
import { genId } from '../utils/id';
import { encrypt, generateRedeemCode, decrypt } from '../utils/crypto';
import { BizError } from '../utils/errors';
import { track } from '../utils/tracker';

export async function exchangeBenefit(
  memberId: string,
  benefitId: string,
  shippingInfo?: { name?: string; phone?: string; address?: string },
) {
  const t = await sequelize.transaction();
  try {
    // 1. Lock benefit row
    const benefit = await Benefit.findByPk(benefitId, { lock: t.LOCK.UPDATE, transaction: t });
    if (!benefit || benefit.benefit_status !== 'on') {
      throw new BizError(3040, '福利不可兑换');
    }
    if (benefit.pool_type !== 'exchange') {
      throw new BizError(3041, '该福利不支持积分兑换');
    }
    if (benefit.stock <= 0) {
      throw new BizError(3042, '福利库存不足');
    }

    // 2. Lock member row
    const member = await Member.findByPk(memberId, { lock: t.LOCK.UPDATE, transaction: t });
    if (!member) throw new BizError(1404, '会员不存在');
    const cost = benefit.points_cost ?? 0;
    if (member.points < cost) {
      throw new BizError(3043, '积分不足');
    }

    // 3. Check per-limit
    if (benefit.per_limit !== null && benefit.per_limit !== undefined) {
      const usedCount = await ExchangeOrder.count({
        where: { member_id: memberId, benefit_id: benefitId, source: 'points_exchange' },
        transaction: t,
      });
      if (usedCount >= benefit.per_limit) {
        throw new BizError(3044, '已达到该福利兑换上限');
      }
    }

    // 4. Deduct stock
    await benefit.update({ stock: benefit.stock - 1 }, { transaction: t });

    // 5. Deduct points
    const newPoints = member.points - cost;
    await member.update({ points: newPoints }, { transaction: t });

    // 6. Write score_detail
    await ScoreDetail.create(
      {
        detail_id: genId(),
        member_id: memberId,
        change_type: 'points',
        change_value: -cost,
        source_type: 'exchange',
        source_id: benefitId,
        balance_after: newPoints,
        remark: `兑换福利: ${benefit.benefit_name}`,
      },
      { transaction: t },
    );

    // 7. Create order
    const orderId = genId();
    let redeemCode: string | null = null;
    let encPhone: string | null = null;
    let encAddress: string | null = null;

    if (benefit.benefit_type === 'virtual') {
      redeemCode = encrypt(generateRedeemCode());
    } else {
      // Physical: require shipping info
      if (!shippingInfo?.name || !shippingInfo?.phone || !shippingInfo?.address) {
        throw new BizError(1010, '实物福利需要填写收货信息');
      }
      encPhone = encrypt(shippingInfo.phone);
      encAddress = encrypt(shippingInfo.address);
    }

    const order = await ExchangeOrder.create(
      {
        order_id: orderId,
        member_id: memberId,
        benefit_id: benefitId,
        benefit_type: benefit.benefit_type,
        source: 'points_exchange',
        points_cost: cost,
        redeem_code: redeemCode,
        shipping_name: shippingInfo?.name ?? null,
        shipping_phone: encPhone,
        shipping_address: encAddress,
        order_status: benefit.benefit_type === 'physical' ? 'pending' : undefined,
      },
      { transaction: t },
    );

    await t.commit();

    track({
      event: 'order.exchange_success',
      actor_id: memberId,
      target_id: benefitId,
      target_type: 'benefit',
      meta: { orderId, cost, benefitType: benefit.benefit_type, stock: benefit.stock - 1 },
    });

    // Return decrypted redeem_code in response (it's the user's own data)
    const result = order.toJSON() as Record<string, unknown>;
    if (result.redeem_code) {
      try { result.redeem_code = decrypt(result.redeem_code as string); } catch { /* keep encrypted */ }
    }
    return result;
  } catch (err) {
    await t.rollback();
    track({
      event: 'order.exchange_failed',
      actor_id: memberId,
      target_id: benefitId,
      target_type: 'benefit',
      meta: { error: (err as Error).message },
    });
    throw err;
  }
}

export async function getMyOrders(memberId: string, page: number, pageSize: number, filters: Record<string, unknown>) {
  const where: Record<string, unknown> = { member_id: memberId, ...filters };
  const { rows, count } = await ExchangeOrder.findAndCountAll({
    where,
    include: [{ model: Benefit, as: 'benefit', attributes: ['benefit_name', 'image_url', 'benefit_type'] }],
    order: [['create_time', 'DESC']],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });

  // Decrypt redeem codes for virtual benefits (owner's own data)
  const sanitized = rows.map((o) => {
    const obj = o.toJSON() as Record<string, unknown>;
    if (obj.redeem_code) {
      try { obj.redeem_code = decrypt(obj.redeem_code as string); } catch { obj.redeem_code = '***'; }
    }
    return obj;
  });

  return { rows: sanitized, total: count };
}

export async function listAllOrders(
  page: number,
  pageSize: number,
  filters: Record<string, unknown>,
) {
  const where: Record<string, unknown> = {};
  if (filters.order_status) where.order_status = filters.order_status;
  if (filters.source) where.source = filters.source;
  if (filters.benefit_type) where.benefit_type = filters.benefit_type;

  const { rows, count } = await ExchangeOrder.findAndCountAll({
    where,
    include: [
      { model: Benefit, as: 'benefit', attributes: ['benefit_name', 'benefit_type'] },
      { model: Member, as: 'member', attributes: ['member_id', 'nickname', 'email'] },
    ],
    order: [['create_time', 'DESC']],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });
  return { rows, total: count };
}

export async function shipOrder(orderId: string, trackingNo: string, operatorId: string) {
  const order = await ExchangeOrder.findByPk(orderId);
  if (!order) throw new BizError(1404, '订单不存在');
  if (order.benefit_type !== 'physical') throw new BizError(3050, '虚拟订单无需物流');
  if (order.order_status !== 'pending') throw new BizError(3051, '订单状态不允许此操作');

  await order.update({ order_status: 'shipped', tracking_no: trackingNo, ship_time: new Date() });

  track({
    event: 'order.shipped',
    actor_id: operatorId,
    target_id: orderId,
    target_type: 'order',
    meta: { trackingNo },
  });
  return order;
}

export async function deliverOrder(orderId: string, operatorId: string) {
  const order = await ExchangeOrder.findByPk(orderId);
  if (!order) throw new BizError(1404, '订单不存在');
  if (order.order_status !== 'shipped') throw new BizError(3052, '订单未处于已发货状态');

  await order.update({ order_status: 'delivered', deliver_time: new Date() });

  track({
    event: 'order.delivered',
    actor_id: operatorId,
    target_id: orderId,
    target_type: 'order',
  });
  return order;
}
