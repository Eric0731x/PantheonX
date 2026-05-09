import { Op } from 'sequelize';
import { sequelize } from '../config/database';
import { Member } from '../models/Member';
import { ScoreDetail } from '../models/ScoreDetail';
import { LevelRule } from '../models/LevelRule';
import { genId } from '../utils/id';
import { encrypt, decrypt } from '../utils/crypto';
import { BizError } from '../utils/errors';
import { track } from '../utils/tracker';
import { sanitizeMember } from './auth.service';

export async function getMe(memberId: string) {
  const member = await Member.findByPk(memberId);
  if (!member) throw new BizError(1404, '会员不存在');
  const data = sanitizeMember(member) as Record<string, unknown>;

  // Attach level rule for progress display
  const level = await LevelRule.findByPk(member.member_level);
  const nextLevel = await LevelRule.findOne({
    where: { display_order: (level?.display_order ?? 0) + 1 },
  });
  data.level_info = level;
  data.next_level = nextLevel ?? null;
  return data;
}

export async function updateMe(
  memberId: string,
  nickname?: string,
  phone?: string | null,
) {
  const member = await Member.findByPk(memberId);
  if (!member) throw new BizError(1404, '会员不存在');

  const updates: Partial<{ nickname: string; phone: string | null }> = {};
  if (nickname !== undefined) updates.nickname = nickname;
  if (phone !== undefined) updates.phone = phone ? encrypt(phone) : null;

  await member.update(updates);
  return sanitizeMember(member);
}

export async function getScoreDetails(
  memberId: string,
  page: number,
  pageSize: number,
  changeType?: string,
) {
  const where: Record<string, unknown> = { member_id: memberId };
  if (changeType) where.change_type = changeType;

  const { rows, count } = await ScoreDetail.findAndCountAll({
    where,
    order: [['create_time', 'DESC']],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });
  return { rows, total: count };
}

export async function listMembers(
  page: number,
  pageSize: number,
  keyword?: string,
  memberLevel?: string,
  memberStatus?: string,
  role?: string,
) {
  const where: Record<string, unknown> = {};
  if (keyword) {
    where[Op.or as unknown as string] = [
      { email: { [Op.like]: `%${keyword}%` } },
      { nickname: { [Op.like]: `%${keyword}%` } },
    ];
  }
  if (memberLevel) where.member_level = memberLevel;
  if (memberStatus) where.member_status = memberStatus;
  if (role) where.role = role;

  const { rows, count } = await Member.findAndCountAll({
    where,
    attributes: { exclude: ['password', 'phone'] },
    order: [['register_time', 'DESC']],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });
  return { rows, total: count };
}

export async function getMemberById(id: string) {
  const member = await Member.findByPk(id, {
    attributes: { exclude: ['password'] },
  });
  if (!member) throw new BizError(1404, '会员不存在');
  // Decrypt phone for operator
  const data = member.toJSON() as Record<string, unknown>;
  if (data.phone) {
    try { data.phone = decrypt(data.phone as string); } catch { data.phone = '***'; }
  }
  return data;
}

export async function updateMemberStatus(
  targetId: string,
  status: 'active' | 'frozen',
  operatorId: string,
) {
  const member = await Member.findByPk(targetId);
  if (!member) throw new BizError(1404, '会员不存在');
  await member.update({ member_status: status });

  track({
    event: 'member.status_change',
    actor_id: operatorId,
    target_id: targetId,
    target_type: 'member',
    meta: { status },
  });
}

export async function adjustScore(
  targetId: string,
  changeType: 'growth' | 'points',
  changeValue: number,
  remark: string | undefined,
  operatorId: string,
) {
  const t = await sequelize.transaction();
  try {
    const member = await Member.findByPk(targetId, { lock: t.LOCK.UPDATE, transaction: t });
    if (!member) throw new BizError(1404, '会员不存在');

    const currentVal = changeType === 'growth' ? member.growth_value : member.points;
    const newVal = currentVal + changeValue;
    if (newVal < 0) throw new BizError(3010, '调整后余额不能为负');

    const updateField = changeType === 'growth' ? { growth_value: newVal } : { points: newVal };
    await member.update(updateField, { transaction: t });

    await ScoreDetail.create(
      {
        detail_id: genId(),
        member_id: targetId,
        change_type: changeType,
        change_value: changeValue,
        source_type: 'admin_adjust',
        balance_after: newVal,
        remark: remark ?? `管理员调整`,
      },
      { transaction: t },
    );

    await t.commit();

    track({
      event: 'member.score_adjust',
      actor_id: operatorId,
      target_id: targetId,
      target_type: 'member',
      meta: { changeType, changeValue, newVal, remark },
    });
  } catch (err) {
    await t.rollback();
    throw err;
  }
}
