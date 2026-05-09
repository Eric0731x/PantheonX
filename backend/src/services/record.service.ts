import { sequelize } from '../config/database';
import { ActivityRecord } from '../models/ActivityRecord';
import { Activity } from '../models/Activity';
import { Member } from '../models/Member';
import { BizError } from '../utils/errors';
import { track } from '../utils/tracker';
import { settleRewards } from './settlement.service';

export async function getMyRecords(memberId: string, page: number, pageSize: number) {
  const { rows, count } = await ActivityRecord.findAndCountAll({
    where: { member_id: memberId },
    include: [{ model: Activity, as: 'activity', attributes: ['title', 'activity_type', 'points_reward', 'growth_reward'] }],
    order: [['submit_time', 'DESC']],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });
  return { rows, total: count };
}

export async function getPendingRecords(page: number, pageSize: number) {
  const { rows, count } = await ActivityRecord.findAndCountAll({
    where: { audit_status: 'pending' },
    include: [
      { model: Member, as: 'member', attributes: ['member_id', 'nickname', 'email'] },
      { model: Activity, as: 'activity', attributes: ['title', 'activity_type', 'growth_reward', 'points_reward'] },
    ],
    order: [['submit_time', 'ASC']],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });
  return { rows, total: count };
}

export async function auditRecord(
  recordId: string,
  action: 'approve' | 'reject',
  auditorId: string,
  auditRemark?: string,
) {
  const t = await sequelize.transaction();
  try {
    const record = await ActivityRecord.findByPk(recordId, {
      lock: t.LOCK.UPDATE,
      transaction: t,
    });
    if (!record) throw new BizError(1404, '记录不存在');
    if (record.audit_status !== 'pending') throw new BizError(3030, '该记录已审核');

    const activity = await Activity.findByPk(record.activity_id, { transaction: t });
    if (!activity) throw new BizError(1404, '关联活动不存在');

    if (action === 'approve') {
      await record.update(
        { audit_status: 'approved', auditor_id: auditorId, audit_time: new Date(), audit_remark: auditRemark },
        { transaction: t },
      );
      await settleRewards(
        record.member_id,
        record.activity_id,
        recordId,
        activity.growth_reward,
        activity.points_reward,
        t,
      );
    } else {
      await record.update(
        { audit_status: 'rejected', auditor_id: auditorId, audit_time: new Date(), audit_remark: auditRemark },
        { transaction: t },
      );
    }

    await t.commit();

    track({
      event: 'record.audit',
      actor_id: auditorId,
      target_id: recordId,
      target_type: 'activity_record',
      meta: { action, memberId: record.member_id, auditRemark },
    });

    return record;
  } catch (err) {
    await t.rollback();
    throw err;
  }
}
