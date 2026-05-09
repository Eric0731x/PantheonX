import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';

export interface LevelRuleAttributes {
  level_code: string;
  level_name: string;
  level_threshold: number;
  level_benefit_desc?: string | null;
  display_order: number;
}

export class LevelRule extends Model<LevelRuleAttributes> implements LevelRuleAttributes {
  declare level_code: string;
  declare level_name: string;
  declare level_threshold: number;
  declare level_benefit_desc: string | null;
  declare display_order: number;
}

LevelRule.init(
  {
    level_code:         { type: DataTypes.STRING(10), primaryKey: true },
    level_name:         { type: DataTypes.STRING(50), allowNull: false },
    level_threshold:    { type: DataTypes.INTEGER, allowNull: false },
    level_benefit_desc: { type: DataTypes.STRING(500), allowNull: true },
    display_order:      { type: DataTypes.INTEGER, allowNull: false },
  },
  {
    sequelize,
    tableName: 'level_rule',
    timestamps: false,
  },
);
