import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export type OrderStatus = 'pending' | 'shipped' | 'delivered';
export type OrderSource = 'level_grant' | 'points_exchange';

export interface ExchangeOrderAttributes {
  order_id: string;
  member_id: string;
  benefit_id: string;
  benefit_type: string;
  source: OrderSource;
  points_cost: number;
  create_time: Date;
  redeem_code?: string | null;
  shipping_name?: string | null;
  shipping_phone?: string | null;
  shipping_address?: string | null;
  order_status?: OrderStatus | null;
  tracking_no?: string | null;
  ship_time?: Date | null;
  deliver_time?: Date | null;
}

export interface ExchangeOrderCreationAttributes
  extends Optional<
    ExchangeOrderAttributes,
    | 'points_cost'
    | 'create_time'
    | 'redeem_code'
    | 'shipping_name'
    | 'shipping_phone'
    | 'shipping_address'
    | 'order_status'
    | 'tracking_no'
    | 'ship_time'
    | 'deliver_time'
  > {}

export class ExchangeOrder
  extends Model<ExchangeOrderAttributes, ExchangeOrderCreationAttributes>
  implements ExchangeOrderAttributes
{
  declare order_id: string;
  declare member_id: string;
  declare benefit_id: string;
  declare benefit_type: string;
  declare source: OrderSource;
  declare points_cost: number;
  declare create_time: Date;
  declare redeem_code: string | null;
  declare shipping_name: string | null;
  declare shipping_phone: string | null;
  declare shipping_address: string | null;
  declare order_status: OrderStatus | null;
  declare tracking_no: string | null;
  declare ship_time: Date | null;
  declare deliver_time: Date | null;
}

ExchangeOrder.init(
  {
    order_id:         { type: DataTypes.STRING(32), primaryKey: true },
    member_id:        { type: DataTypes.STRING(32), allowNull: false },
    benefit_id:       { type: DataTypes.STRING(32), allowNull: false },
    benefit_type:     { type: DataTypes.STRING(10), allowNull: false },
    source:           { type: DataTypes.STRING(20), allowNull: false },
    points_cost:      { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    create_time:      { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    redeem_code:      { type: DataTypes.STRING(512), allowNull: true },
    shipping_name:    { type: DataTypes.STRING(50), allowNull: true },
    shipping_phone:   { type: DataTypes.STRING(100), allowNull: true },
    shipping_address: { type: DataTypes.STRING(1000), allowNull: true },
    order_status:     { type: DataTypes.STRING(20), allowNull: true },
    tracking_no:      { type: DataTypes.STRING(50), allowNull: true },
    ship_time:        { type: DataTypes.DATE, allowNull: true },
    deliver_time:     { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize,
    tableName: 'exchange_order',
    timestamps: false,
  },
);
