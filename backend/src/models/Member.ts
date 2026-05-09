import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface MemberAttributes {
  member_id: string;
  email: string;
  phone?: string | null;
  nickname: string;
  password: string;
  role: 'member' | 'mentor' | 'operator' | 'admin';
  member_level: 'L1' | 'L2' | 'L3' | 'L4' | 'L5';
  growth_value: number;
  points: number;
  member_status: 'active' | 'frozen';
  register_time: Date;
}

export interface MemberCreationAttributes
  extends Optional<MemberAttributes, 'role' | 'member_level' | 'growth_value' | 'points' | 'member_status' | 'register_time' | 'phone'> {}

export class Member extends Model<MemberAttributes, MemberCreationAttributes> implements MemberAttributes {
  declare member_id: string;
  declare email: string;
  declare phone: string | null;
  declare nickname: string;
  declare password: string;
  declare role: 'member' | 'mentor' | 'operator' | 'admin';
  declare member_level: 'L1' | 'L2' | 'L3' | 'L4' | 'L5';
  declare growth_value: number;
  declare points: number;
  declare member_status: 'active' | 'frozen';
  declare register_time: Date;
}

Member.init(
  {
    member_id:     { type: DataTypes.STRING(32), primaryKey: true },
    email:         { type: DataTypes.STRING(100), allowNull: false, unique: true },
    phone:         { type: DataTypes.STRING(20), allowNull: true, unique: true },
    nickname:      { type: DataTypes.STRING(50), allowNull: false },
    password:      { type: DataTypes.STRING(255), allowNull: false },
    role:          { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'member' },
    member_level:  { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'L1' },
    growth_value:  { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    points:        { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    member_status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
    register_time: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'member',
    timestamps: false,
  },
);
