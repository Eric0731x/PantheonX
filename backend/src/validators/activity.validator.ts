import Joi from 'joi';

export const createActivitySchema = Joi.object({
  title: Joi.string().min(2).max(100).required(),
  description: Joi.string().max(5000).optional(),
  activity_type: Joi.string().valid('checkin', 'cobuilding', 'sharing', 'submission', 'qa').required(),
  settle_mode: Joi.string().valid('auto', 'audit').required(),
  growth_reward: Joi.number().integer().min(0).default(0),
  points_reward: Joi.number().integer().min(0).default(0),
  start_time: Joi.date().iso().required(),
  end_time: Joi.date().iso().greater(Joi.ref('start_time')).required(),
});

export const updateActivitySchema = Joi.object({
  title: Joi.string().min(2).max(100).optional(),
  description: Joi.string().max(5000).optional(),
  growth_reward: Joi.number().integer().min(0).optional(),
  points_reward: Joi.number().integer().min(0).optional(),
  start_time: Joi.date().iso().optional(),
  end_time: Joi.date().iso().optional(),
});

export const auditActivitySchema = Joi.object({
  action: Joi.string().valid('approve', 'reject').required(),
  remark: Joi.string().max(500).optional(),
});

export const submitRecordSchema = Joi.object({
  submit_content: Joi.string().max(10000).optional(),
});

export const activityListQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  pageSize: Joi.number().integer().min(1).max(100).default(20),
  activity_type: Joi.string().valid('checkin', 'cobuilding', 'sharing', 'submission', 'qa').optional(),
  activity_status: Joi.string().valid('pending', 'active', 'ended', 'rejected').optional(),
});
