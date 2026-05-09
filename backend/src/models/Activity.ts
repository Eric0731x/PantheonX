import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export type ActivityType = 'checkin' | 'cobuilding' | 'sharing' | 'submission' | 'qa';
export type ActivityStatus = 'pending' | 'active' | 'ended' | 'rejected';
export type SettleMode = 'auto' | 'audit';

export interface ActivityAttributes {
  activity_id: string;
  title: string;
  description?: string | null;
  activity_type: ActivityType;
  settle_mode: SettleMode;
  growth_reward: number;
  points_reward: number;
  start_time: Date;
  end_time: Date;
  creator_id: string;
  activity_status: ActivityStatus;
  create_time: Date;
}

export interface ActivityCreationAttributes
  extends Optional<ActivityAttributes, 'description' | 'growth_reward' | 'points_reward' | 'activity_status' | 'create_time'> {}

export class Activity extends Model<ActivityAttributes, ActivityCreationAttributes> implements ActivityAttributes {
  declare activity_id: string;
  declare title: string;
  declare description: string | null;
  declare activity_type: ActivityType;
  declare settle_mode: SettleMode;
  declare growth_reward: number;
  declare points_reward: number;
  declare start_time: Date;
  declare end_time: Date;
  declare creator_id: string;
  declare activity_status: ActivityStatus;
  declare create_time: Date;
}

Activity.init(
  {
    activity_id:     { type: DataTypes.STRING(32), primaryKey: true },
    title:           { type: DataTypes.STRING(100), allowNull: false },
    description:     { type: DataTypes.TEXT, allowNull: true },
    activity_type:   { type: DataTypes.STRING(20), allowNull: false },
    settle_mode:     { type: DataTypes.STRING(10), allowNull: false },
    growth_reward:   { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    points_reward:   { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    start_time:      { type: DataTypes.DATE, allowNull: false },
    end_time:        { type: DataTypes.DATE, allowNull: false },
    creator_id:      { type: DataTypes.STRING(32), allowNull: false },
    activity_status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'pending' },
    create_time:     { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'activity',
    timestamps: false,
  },
);
