import { Benefit } from '../models/Benefit';
import { BizError } from '../utils/errors';
import { genId } from '../utils/id';
import { track } from '../utils/tracker';

export async function listExchangeBenefits() {
  const rows = await Benefit.findAll({
    where: { pool_type: 'exchange', benefit_status: 'on' },
    order: [['create_time', 'DESC']],
  });
  track({ event: 'benefit.list_viewed', meta: { pool_type: 'exchange' } });
  return rows;
}

export async function listLevelBenefits(levelCode: string) {
  const rows = await Benefit.findAll({
    where: { pool_type: 'level', level_code: levelCode, benefit_status: 'on' },
    order: [['create_time', 'DESC']],
  });
  track({ event: 'benefit.list_viewed', meta: { pool_type: 'level', levelCode } });
  return rows;
}

export async function getBenefit(benefitId: string) {
  const benefit = await Benefit.findByPk(benefitId);
  if (!benefit) throw new BizError(1404, '福利不存在');
  return benefit;
}

export async function createBenefit(
  data: {
    benefit_name: string;
    description?: string;
    image_url?: string;
    benefit_type: 'virtual' | 'physical';
    pool_type: 'level' | 'exchange';
    points_cost?: number;
    level_code?: string;
    stock: number;
    per_limit?: number | null;
  },
  operatorId: string,
) {
  const benefit = await Benefit.create({
    benefit_id: genId(),
    benefit_status: 'on',
    ...data,
  } as Parameters<typeof Benefit.create>[0]);

  track({
    event: 'benefit.create',
    actor_id: operatorId,
    target_id: benefit.benefit_id,
    target_type: 'benefit',
    meta: { pool_type: data.pool_type, benefit_type: data.benefit_type, stock: data.stock },
  });

  return benefit;
}

export async function updateBenefit(
  benefitId: string,
  updates: Partial<{
    benefit_name: string;
    description: string;
    image_url: string | null;
    points_cost: number;
    stock: number;
    per_limit: number | null;
  }>,
  operatorId: string,
) {
  const benefit = await Benefit.findByPk(benefitId);
  if (!benefit) throw new BizError(1404, '福利不存在');

  await benefit.update(updates);

  track({
    event: 'benefit.update',
    actor_id: operatorId,
    target_id: benefitId,
    target_type: 'benefit',
    meta: updates,
  });

  return benefit;
}

export async function updateBenefitStatus(
  benefitId: string,
  status: 'on' | 'off',
  operatorId: string,
) {
  const benefit = await Benefit.findByPk(benefitId);
  if (!benefit) throw new BizError(1404, '福利不存在');

  await benefit.update({ benefit_status: status });

  track({
    event: 'benefit.status_change',
    actor_id: operatorId,
    target_id: benefitId,
    target_type: 'benefit',
    meta: { status },
  });

  return benefit;
}
