export { Member } from './Member';
export { Activity } from './Activity';
export { ActivityRecord } from './ActivityRecord';
export { Benefit } from './Benefit';
export { ExchangeOrder } from './ExchangeOrder';
export { LevelRule } from './LevelRule';
export { ScoreDetail } from './ScoreDetail';

// ── Associations ──────────────────────────────────────────────────────────────
import { Member } from './Member';
import { Activity } from './Activity';
import { ActivityRecord } from './ActivityRecord';
import { Benefit } from './Benefit';
import { ExchangeOrder } from './ExchangeOrder';
import { LevelRule } from './LevelRule';
import { ScoreDetail } from './ScoreDetail';

// Activity
Activity.belongsTo(Member, { foreignKey: 'creator_id', as: 'creator' });
Member.hasMany(Activity, { foreignKey: 'creator_id', as: 'activities' });

// ActivityRecord
ActivityRecord.belongsTo(Member, { foreignKey: 'member_id', as: 'member' });
ActivityRecord.belongsTo(Activity, { foreignKey: 'activity_id', as: 'activity' });
ActivityRecord.belongsTo(Member, { foreignKey: 'auditor_id', as: 'auditor' });
Member.hasMany(ActivityRecord, { foreignKey: 'member_id', as: 'records' });
Activity.hasMany(ActivityRecord, { foreignKey: 'activity_id', as: 'records' });

// ExchangeOrder
ExchangeOrder.belongsTo(Member, { foreignKey: 'member_id', as: 'member' });
ExchangeOrder.belongsTo(Benefit, { foreignKey: 'benefit_id', as: 'benefit' });
Member.hasMany(ExchangeOrder, { foreignKey: 'member_id', as: 'orders' });
Benefit.hasMany(ExchangeOrder, { foreignKey: 'benefit_id', as: 'orders' });

// ScoreDetail
ScoreDetail.belongsTo(Member, { foreignKey: 'member_id', as: 'member' });
Member.hasMany(ScoreDetail, { foreignKey: 'member_id', as: 'scoreDetails' });

// LevelRule — no FK associations, referenced by level_code value
void LevelRule; // keep import alive
