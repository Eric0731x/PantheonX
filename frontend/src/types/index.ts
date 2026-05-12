export type Role = 'member' | 'mentor' | 'operator' | 'admin'
export type Level = 'L1' | 'L2' | 'L3' | 'L4' | 'L5'
export type ActivityType = 'checkin' | 'cobuilding' | 'sharing' | 'submission' | 'qa'
export type SettleMode = 'auto' | 'audit'
export type ActivityStatus = 'pending' | 'active' | 'ended' | 'rejected'
export type AuditStatus = 'pending' | 'approved' | 'rejected'
export type BenefitType = 'virtual' | 'physical'
export type PoolType = 'level' | 'exchange'
export type BenefitStatus = 'on' | 'off'
export type OrderStatus = 'pending' | 'shipped' | 'delivered'
export type MemberStatus = 'active' | 'frozen'

export interface Member {
  member_id: string
  email: string
  phone?: string
  nickname: string
  role: Role
  member_level: Level
  growth_value: number
  points: number
  member_status: MemberStatus
  register_time: string
}

export interface Activity {
  activity_id: string
  title: string
  description?: string
  activity_type: ActivityType
  settle_mode: SettleMode
  growth_reward: number
  points_reward: number
  start_time: string
  end_time: string
  creator_id: string
  activity_status: ActivityStatus
  create_time: string
}

export interface ActivityRecord {
  record_id: string
  member_id: string
  activity_id: string
  submit_time: string
  submit_content?: string
  audit_status: AuditStatus
  audit_remark?: string
  auditor_id?: string
  audit_time?: string
  activity?: Activity
  member?: Member
}

export interface Benefit {
  benefit_id: string
  benefit_name: string
  description?: string
  image_url?: string
  benefit_type: BenefitType
  pool_type: PoolType
  points_cost?: number
  level_code?: string
  stock: number
  per_limit?: number
  benefit_status: BenefitStatus
  create_time: string
}

export interface ExchangeOrder {
  order_id: string
  member_id: string
  benefit_id: string
  benefit_type: BenefitType
  source: 'level_grant' | 'points_exchange'
  points_cost: number
  create_time: string
  redeem_code?: string
  shipping_name?: string
  shipping_phone?: string
  shipping_address?: string
  order_status?: OrderStatus
  tracking_no?: string
  ship_time?: string
  deliver_time?: string
  benefit?: Benefit
  member?: Member
}

export interface LevelRule {
  level_code: Level
  level_name: string
  level_threshold: number
  level_benefit_desc?: string
  display_order: number
}

export interface ScoreDetail {
  detail_id: string
  member_id: string
  change_type: 'growth' | 'points'
  change_value: number
  source_type: 'activity' | 'exchange' | 'admin_adjust'
  source_id?: string
  balance_after: number
  create_time: string
  remark?: string
}

export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

export interface PaginatedData<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface Stats {
  totalMembers: number
  activeMembers: number
  approvedRecords: number
  pendingRecords: number
  totalOrders: number
  pointsIssued: number
  growthIssued: number
  levelDistribution: Record<Level, number>
}
