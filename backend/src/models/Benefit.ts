import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export type BenefitType = 'virtual' | 'physical';
export type PoolType = 'level' | 'exchange';
export type BenefitStatus = 'on' | 'off';

export interface BenefitAttributes {
  benefit_id: string;
  benefit_name: string;
  description?: string | null;
  image_url?: string | null;
  benefit_type: BenefitType;
  pool_type: PoolType;
  points_cost?: number | null;
  level_code?: string | null;
  stock: number;
  per_limit?: number | null;
  benefit_status: BenefitStatus;
  create_time: Date;
}

export interface BenefitCreationAttributes
  extends Optional<BenefitAttributes, 'description' | 'image_url' | 'points_cost' | 'level_code' | 'stock' | 'per_limit' | 'benefit_status' | 'create_time'> {}

export class Benefit extends Model<BenefitAttributes, BenefitCreationAttributes> implements BenefitAttributes {
  declare benefit_id: string;
  declare benefit_name: string;
  declare description: string | null;
  declare image_url: string | null;
  declare benefit_type: BenefitType;
  declare pool_type: PoolType;
  declare points_cost: number | null;
  declare level_code: string | null;
  declare stock: number;
  declare per_limit: number | null;
  declare benefit_status: BenefitStatus;
  declare create_time: Date;
}

Benefit.init(
  {
    benefit_id:     { type: DataTypes.STRING(32), primaryKey: true },
    benefit_name:   { type: DataTypes.STRING(100), allowNull: false },
    description:    { type: DataTypes.TEXT, allowNull: true },
    image_url:      { type: DataTypes.STRING(500), allowNull: true },
    benefit_type:   { type: DataTypes.STRING(10), allowNull: false },
    pool_type:      { type: DataTypes.STRING(20), allowNull: false },
    points_cost:    { type: DataTypes.INTEGER, allowNull: true },
    level_code:     { type: DataTypes.STRING(10), allowNull: true },
    stock:          { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    per_limit:      { type: DataTypes.INTEGER, allowNull: true, defaultValue: 1 },
    benefit_status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'on' },
    create_time:    { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'benefit',
    timestamps: false,
  },
);
