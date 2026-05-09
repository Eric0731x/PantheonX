import { sequelize } from '../config/database';
import { LevelRule } from '../models/LevelRule';
import { Member } from '../models/Member';
import { ActivityRecord } from '../models/ActivityRecord';
import { ExchangeOrder } from '../models/ExchangeOrder';
import { ScoreDetail } from '../models/ScoreDetail';
import { BizError } from '../utils/errors';
import { track } from '../utils/tracker';
import { Op } from 'sequelize';

export async function getLevelRules() {
  return LevelRule.findAll({ order: [['display_order', 'ASC']] });
}

export async function updateLevelRule(
  levelCode: string,
  threshold: number,
  operatorId: string,
) {
  const rule = await LevelRule.findByPk(levelCode);
  if (!rule) throw new BizError(1404, '等级不存在');
  await rule.update({ level_threshold: threshold });

  track({
    event: 'config.level_updated',
    actor_id: operatorId,
    target_id: levelCode,
    target_type: 'level_rule',
    meta: { threshold },
  });

  return rule;
}

export async function getStats() {
  const [
    totalMembers,
    activeMembers,
    totalActivities,
    pendingRecords,
    totalOrders,
    pointsIssued,
    growthIssued,
  ] = await Promise.all([
    Member.count(),
    Member.count({ where: { member_status: 'active' } }),
    // TODO: Activity.count() — import Activity if needed
    ActivityRecord.count({ where: { audit_status: 'approved' } }),
    ActivityRecord.count({ where: { audit_status: 'pending' } }),
    ExchangeOrder.count(),
    ScoreDetail.sum('change_value', {
      where: { change_type: 'points', change_value: { [Op.gt]: 0 } },
    }),
    ScoreDetail.sum('change_value', {
      where: { change_type: 'growth', change_value: { [Op.gt]: 0 } },
    }),
  ]);

  const levelDist = await Member.findAll({
    attributes: ['member_level', [sequelize.fn('COUNT', '*'), 'count']],
    group: ['member_level'],
    raw: true,
  });

  return {
    totalMembers,
    activeMembers,
    approvedRecords: totalActivities,
    pendingRecords,
    totalOrders,
    pointsIssued: pointsIssued ?? 0,
    growthIssued: growthIssued ?? 0,
    levelDistribution: levelDist,
  };
}
