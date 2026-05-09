/**
 * 核心结算服务 — 积分/成长值发放 + 等级晋升 + 等级福利自动发放
 * 所有写操作必须在调用方传入的事务中执行。
 */
import { Transaction } from 'sequelize';
import { Member } from '../models/Member';
import { LevelRule } from '../models/LevelRule';
import { ScoreDetail } from '../models/ScoreDetail';
import { Benefit } from '../models/Benefit';
import { ExchangeOrder } from '../models/ExchangeOrder';
import { genId } from '../utils/id';
import { generateRedeemCode, encrypt } from '../utils/crypto';
import { track } from '../utils/tracker';
import { logger } from '../config/logger';

/**
 * Settle growth_value + points for an approved activity record.
 * Must be called inside a parent transaction.
 */
export async function settleRewards(
  memberId: string,
  activityId: string,
  recordId: string,
  growthReward: number,
  pointsReward: number,
  t: Transaction,
): Promise<void> {
  // Lock member row for update
  const member = await Member.findByPk(memberId, { lock: t.LOCK.UPDATE, transaction: t });
  if (!member) throw new Error(`Member ${memberId} not found during settlement`);

  const newGrowth = member.growth_value + growthReward;
  const newPoints = member.points + pointsReward;

  await member.update(
    { growth_value: newGrowth, points: newPoints },
    { transaction: t },
  );

  // Write score_detail records
  const now = new Date();
  if (growthReward !== 0) {
    await ScoreDetail.create(
      {
        detail_id: genId(),
        member_id: memberId,
        change_type: 'growth',
        change_value: growthReward,
        source_type: 'activity',
        source_id: activityId,
        balance_after: newGrowth,
        create_time: now,
        remark: `活动奖励: ${activityId}`,
      },
      { transaction: t },
    );
  }
  if (pointsReward !== 0) {
    await ScoreDetail.create(
      {
        detail_id: genId(),
        member_id: memberId,
        change_type: 'points',
        change_value: pointsReward,
        source_type: 'activity',
        source_id: activityId,
        balance_after: newPoints,
        create_time: now,
        remark: `活动奖励: ${activityId}`,
      },
      { transaction: t },
    );
  }

  track({
    event: 'settlement.rewards_granted',
    actor_id: memberId,
    target_id: recordId,
    target_type: 'activity_record',
    meta: { growthReward, pointsReward, newGrowth, newPoints },
  });

  // Check level upgrade (inside same transaction)
  await checkLevelUpgrade(memberId, newGrowth, member.member_level, t);
}

/**
 * Determine if growth_value qualifies the member for a higher level.
 * Triggers automatic benefit grants on upgrade.
 */
async function checkLevelUpgrade(
  memberId: string,
  growthValue: number,
  currentLevel: string,
  t: Transaction,
): Promise<void> {
  const rules = await LevelRule.findAll({
    order: [['level_threshold', 'DESC']],
    transaction: t,
  });

  // Find the highest level whose threshold is <= growthValue
  const qualifiedRule = rules.find((r) => growthValue >= r.level_threshold);
  if (!qualifiedRule) return;

  const newLevel = qualifiedRule.level_code;
  if (newLevel === currentLevel) return;

  // Compare rank numerically: L1 < L2 < ... < L5
  const rankOf = (code: string) => parseInt(code.slice(1), 10);
  if (rankOf(newLevel) <= rankOf(currentLevel)) return;

  await Member.update(
    { member_level: newLevel as 'L1' | 'L2' | 'L3' | 'L4' | 'L5' },
    { where: { member_id: memberId }, transaction: t },
  );

  logger.info(`Level upgrade: member=${memberId} ${currentLevel} → ${newLevel}`);
  track({
    event: 'settlement.level_upgrade',
    actor_id: memberId,
    meta: { from: currentLevel, to: newLevel, growthValue },
  });

  // Grant level benefits for every level between currentLevel+1 and newLevel (inclusive)
  const orderedRules = [...rules].sort((a, b) => a.display_order - b.display_order);
  for (const rule of orderedRules) {
    if (rankOf(rule.level_code) > rankOf(currentLevel) && rankOf(rule.level_code) <= rankOf(newLevel)) {
      await grantLevelBenefits(memberId, rule.level_code, t);
    }
  }
}

/**
 * Issue all active level-pool benefits for a given level to a member.
 */
async function grantLevelBenefits(
  memberId: string,
  levelCode: string,
  t: Transaction,
): Promise<void> {
  const benefits = await Benefit.findAll({
    where: { pool_type: 'level', level_code: levelCode, benefit_status: 'on' },
    lock: t.LOCK.UPDATE,
    transaction: t,
  });

  for (const benefit of benefits) {
    if (benefit.stock <= 0) {
      logger.warn(`Level benefit out of stock: benefit_id=${benefit.benefit_id}`);
      continue;
    }

    await benefit.update({ stock: benefit.stock - 1 }, { transaction: t });

    const orderId = genId();
    let redeemCode: string | null = null;

    if (benefit.benefit_type === 'virtual') {
      redeemCode = encrypt(generateRedeemCode());
    }

    await ExchangeOrder.create(
      {
        order_id: orderId,
        member_id: memberId,
        benefit_id: benefit.benefit_id,
        benefit_type: benefit.benefit_type,
        source: 'level_grant',
        points_cost: 0,
        redeem_code: redeemCode,
        order_status: benefit.benefit_type === 'physical' ? 'pending' : undefined,
      },
      { transaction: t },
    );

    track({
      event: 'order.level_grant',
      actor_id: memberId,
      target_id: benefit.benefit_id,
      target_type: 'benefit',
      meta: { orderId, levelCode, benefitType: benefit.benefit_type },
    });
  }
}
