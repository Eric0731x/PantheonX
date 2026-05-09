import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export type AuditStatus = 'pending' | 'approved' | 'rejected';

export interface ActivityRecordAttributes {
  record_id: string;
  member_id: string;
  activity_id: string;
  submit_time: Date;
  submit_content?: string | null;
  audit_status: AuditStatus;
  audit_remark?: string | null;
  auditor_id?: string | null;
  audit_time?: Date | null;
}

export interface ActivityRecordCreationAttributes
  extends Optional<ActivityRecordAttributes, 'submit_time' | 'submit_content' | 'audit_status' | 'audit_remark' | 'auditor_id' | 'audit_time'> {}

export class ActivityRecord
  extends Model<ActivityRecordAttributes, ActivityRecordCreationAttributes>
  implements ActivityRecordAttributes
{
  declare record_id: string;
  declare member_id: string;
  declare activity_id: string;
  declare submit_time: Date;
  declare submit_content: string | null;
  declare audit_status: AuditStatus;
  declare audit_remark: string | null;
  declare auditor_id: string | null;
  declare audit_time: Date | null;
}

ActivityRecord.init(
  {
    record_id:      { type: DataTypes.STRING(32), primaryKey: true },
    member_id:      { type: DataTypes.STRING(32), allowNull: false },
    activity_id:    { type: DataTypes.STRING(32), allowNull: false },
    submit_time:    { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    submit_content: { type: DataTypes.TEXT, allowNull: true },
    audit_status:   { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'pending' },
    audit_remark:   { type: DataTypes.STRING(500), allowNull: true },
    auditor_id:     { type: DataTypes.STRING(32), allowNull: true },
    audit_time:     { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize,
    tableName: 'activity_record',
    timestamps: false,
  },
);
