import { sequelize } from '../config/database';
import { Activity } from '../models/Activity';
import { ActivityRecord } from '../models/ActivityRecord';
import { Member } from '../models/Member';
import { genId } from '../utils/id';
import { BizError } from '../utils/errors';
import { track } from '../utils/tracker';
import { settleRewards } from './settlement.service';

export async function listActivities(
  page: number,
  pageSize: number,
  activityType?: string,
  activityStatus?: string,
) {
  const where: Record<string, unknown> = {};
  if (activityType) where.activity_type = activityType;
  if (activityStatus) where.activity_status = activityStatus;

  const { rows, count } = await Activity.findAndCountAll({
    where,
    include: [{ model: Member, as: 'creator', attributes: ['member_id', 'nickname'] }],
    order: [['create_time', 'DESC']],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });
  return { rows, total: count };
}

export async function getActivity(activityId: string) {
  const activity = await Activity.findByPk(activityId, {
    include: [{ model: Member, as: 'creator', attributes: ['member_id', 'nickname'] }],
  });
  if (!activity) throw new BizError(1404, '活动不存在');
  return activity;
}

export async function createActivity(
  data: {
    title: string;
    description?: string;
    activity_type: string;
    settle_mode: string;
    growth_reward: number;
    points_reward: number;
    start_time: Date;
    end_time: Date;
  },
  creatorId: string,
) {
  const activity = await Activity.create({
    activity_id: genId(),
    creator_id: creatorId,
    activity_status: 'pending',
    ...data,
  } as Parameters<typeof Activity.create>[0]);

  track({
    event: 'activity.create',
    actor_id: creatorId,
    target_id: activity.activity_id,
    target_type: 'activity',
    meta: { title: data.title, type: data.activity_type },
  });

  return activity;
}

export async function updateActivity(
  activityId: string,
  updates: Partial<Pick<Activity, 'title' | 'description' | 'growth_reward' | 'points_reward' | 'start_time' | 'end_time'>>,
  requesterId: string,
  requesterRole: string,
) {
  const activity = await Activity.findByPk(activityId);
  if (!activity) throw new BizError(1404, '活动不存在');

  const isOwner = activity.creator_id === requesterId;
  const isOperator = ['operator', 'admin'].includes(requesterRole);
  if (!isOwner && !isOperator) throw new BizError(1003, '无权修改此活动');
  if (activity.activity_status !== 'pending') throw new BizError(3020, '只能修改待审核的活动');

  await activity.update(updates);
  return activity;
}

export async function auditActivity(
  activityId: string,
  action: 'approve' | 'reject',
  auditorId: string,
  remark?: string,
) {
  const activity = await Activity.findByPk(activityId);
  if (!activity) throw new BizError(1404, '活动不存在');
  if (activity.activity_status !== 'pending') throw new BizError(3021, '该活动不在待审核状态');

  const newStatus = action === 'approve' ? 'active' : 'rejected';
  await activity.update({ activity_status: newStatus });

  track({
    event: 'activity.audit',
    actor_id: auditorId,
    target_id: activityId,
    target_type: 'activity',
    meta: { action, remark },
  });

  return activity;
}

export async function participate(activityId: string, memberId: string) {
  const activity = await Activity.findByPk(activityId);
  if (!activity) throw new BizError(1404, '活动不存在');
  if (activity.activity_status !== 'active') throw new BizError(3022, '活动未开放报名');

  const existing = await ActivityRecord.findOne({ where: { member_id: memberId, activity_id: activityId } });
  if (existing) throw new BizError(3023, '已报名该活动');

  const record = await ActivityRecord.create({
    record_id: genId(),
    member_id: memberId,
    activity_id: activityId,
    audit_status: 'pending',
  });

  track({
    event: 'activity.participate',
    actor_id: memberId,
    target_id: activityId,
    target_type: 'activity',
  });

  return record;
}

export async function submitRecord(
  activityId: string,
  memberId: string,
  submitContent?: string,
) {
  const activity = await Activity.findByPk(activityId);
  if (!activity) throw new BizError(1404, '活动不存在');
  if (activity.activity_status !== 'active') throw new BizError(3022, '活动未开放');

  const t = await sequelize.transaction();
  try {
    // Upsert: update existing record or create new
    let record = await ActivityRecord.findOne({
      where: { member_id: memberId, activity_id: activityId },
      transaction: t,
    });

    const isAutoSettle = activity.settle_mode === 'auto';
    const auditStatus = isAutoSettle ? 'approved' : 'pending';

    if (record) {
      if (record.audit_status === 'approved') throw new BizError(3024, '已完成提交且审核通过');
      await record.update({ submit_content: submitContent, audit_status: auditStatus }, { transaction: t });
    } else {
      record = await ActivityRecord.create(
        {
          record_id: genId(),
          member_id: memberId,
          activity_id: activityId,
          submit_content: submitContent,
          audit_status: auditStatus,
        },
        { transaction: t },
      );
    }

    if (isAutoSettle) {
      await settleRewards(
        memberId,
        activityId,
        record.record_id,
        activity.growth_reward,
        activity.points_reward,
        t,
      );
    }

    await t.commit();

    track({
      event: 'activity.submit',
      actor_id: memberId,
      target_id: activityId,
      target_type: 'activity',
      meta: { recordId: record.record_id, isAutoSettle },
    });

    return { record, settled: isAutoSettle };
  } catch (err) {
    await t.rollback();
    throw err;
  }
}
