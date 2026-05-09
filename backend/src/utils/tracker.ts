/**
 * 埋点模块 — 结构化业务事件追踪
 *
 * 所有关键业务操作（兑换、上架、审核、结算等）写入 tracker.log（JSON Lines 格式），
 * 便于后续接入数据分析管道或告警系统。
 */
import { trackerLogger } from '../config/logger';

export type TrackEvent =
  // 认证
  | 'auth.register'
  | 'auth.login'
  // 会员
  | 'member.status_change'
  | 'member.score_adjust'
  // 活动
  | 'activity.create'
  | 'activity.audit'
  | 'activity.participate'
  | 'activity.submit'
  // 产出审核 → 结算
  | 'record.audit'
  | 'settlement.rewards_granted'
  | 'settlement.level_upgrade'
  // 福利
  | 'benefit.create'
  | 'benefit.update'
  | 'benefit.status_change'
  | 'benefit.list_viewed'
  // 兑换（核心埋点）
  | 'order.exchange_initiated'
  | 'order.exchange_success'
  | 'order.exchange_failed'
  | 'order.level_grant'
  | 'order.shipped'
  | 'order.delivered'
  // 系统
  | 'config.level_updated';

export interface TrackPayload {
  event: TrackEvent;
  actor_id?: string;       // 操作人 member_id
  actor_role?: string;     // 操作人角色
  target_id?: string;      // 被操作对象 ID
  target_type?: string;    // 被操作对象类型
  meta?: Record<string, unknown>;  // 扩展字段
}

export function track(payload: TrackPayload): void {
  trackerLogger.info('track', payload);
}
