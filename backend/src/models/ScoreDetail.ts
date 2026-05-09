import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export type ChangeType = 'growth' | 'points';
export type SourceType = 'activity' | 'exchange' | 'admin_adjust';

export interface ScoreDetailAttributes {
  detail_id: string;
  member_id: string;
  change_type: ChangeType;
  change_value: number;
  source_type: SourceType;
  source_id?: string | null;
  balance_after: number;
  create_time: Date;
  remark?: string | null;
}

export interface ScoreDetailCreationAttributes
  extends Optional<ScoreDetailAttributes, 'source_id' | 'create_time' | 'remark'> {}

export class ScoreDetail
  extends Model<ScoreDetailAttributes, ScoreDetailCreationAttributes>
  implements ScoreDetailAttributes
{
  declare detail_id: string;
  declare member_id: string;
  declare change_type: ChangeType;
  declare change_value: number;
  declare source_type: SourceType;
  declare source_id: string | null;
  declare balance_after: number;
  declare create_time: Date;
  declare remark: string | null;
}

ScoreDetail.init(
  {
    detail_id:     { type: DataTypes.STRING(32), primaryKey: true },
    member_id:     { type: DataTypes.STRING(32), allowNull: false },
    change_type:   { type: DataTypes.STRING(20), allowNull: false },
    change_value:  { type: DataTypes.INTEGER, allowNull: false },
    source_type:   { type: DataTypes.STRING(20), allowNull: false },
    source_id:     { type: DataTypes.STRING(32), allowNull: true },
    balance_after: { type: DataTypes.INTEGER, allowNull: false },
    create_time:   { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    remark:        { type: DataTypes.STRING(200), allowNull: true },
  },
  {
    sequelize,
    tableName: 'score_detail',
    timestamps: false,
  },
);
