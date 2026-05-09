import Joi from 'joi';

export const exchangeSchema = Joi.object({
  benefit_id: Joi.string().max(32).required(),
  shipping_name: Joi.string().max(50).optional(),
  shipping_phone: Joi.string().pattern(/^\+?[\d\s\-]{7,20}$/).optional(),
  shipping_address: Joi.string().max(500).optional(),
});

export const shipOrderSchema = Joi.object({
  tracking_no: Joi.string().max(50).required(),
});

export const orderListQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  pageSize: Joi.number().integer().min(1).max(100).default(20),
  order_status: Joi.string().valid('pending', 'shipped', 'delivered').optional(),
  source: Joi.string().valid('level_grant', 'points_exchange').optional(),
  benefit_type: Joi.string().valid('virtual', 'physical').optional(),
});

export const auditRecordSchema = Joi.object({
  action: Joi.string().valid('approve', 'reject').required(),
  audit_remark: Joi.string().max(500).optional(),
});
