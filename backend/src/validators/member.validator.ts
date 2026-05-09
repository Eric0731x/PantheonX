import Joi from 'joi';

export const updateMeSchema = Joi.object({
  nickname: Joi.string().min(2).max(50).optional(),
  phone: Joi.string().pattern(/^\+?[\d\s\-]{7,20}$/).allow(null).optional(),
});

export const adjustScoreSchema = Joi.object({
  change_type: Joi.string().valid('growth', 'points').required(),
  change_value: Joi.number().integer().not(0).required(),
  remark: Joi.string().max(200).optional(),
});

export const memberListQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  pageSize: Joi.number().integer().min(1).max(100).default(20),
  keyword: Joi.string().max(100).optional(),
  member_level: Joi.string().valid('L1', 'L2', 'L3', 'L4', 'L5').optional(),
  member_status: Joi.string().valid('active', 'frozen').optional(),
  role: Joi.string().valid('member', 'mentor', 'operator', 'admin').optional(),
});

export const scoreDetailQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  pageSize: Joi.number().integer().min(1).max(100).default(20),
  change_type: Joi.string().valid('growth', 'points').optional(),
});

export const updateStatusSchema = Joi.object({
  member_status: Joi.string().valid('active', 'frozen').required(),
});
