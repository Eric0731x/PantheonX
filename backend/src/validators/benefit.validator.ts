import Joi from 'joi';

export const createBenefitSchema = Joi.object({
  benefit_name: Joi.string().min(2).max(100).required(),
  description: Joi.string().max(5000).optional(),
  image_url: Joi.string().uri().max(500).optional(),
  benefit_type: Joi.string().valid('virtual', 'physical').required(),
  pool_type: Joi.string().valid('level', 'exchange').required(),
  points_cost: Joi.when('pool_type', {
    is: 'exchange',
    then: Joi.number().integer().min(1).required(),
    otherwise: Joi.number().integer().min(0).optional(),
  }),
  level_code: Joi.when('pool_type', {
    is: 'level',
    then: Joi.string().valid('L1', 'L2', 'L3', 'L4', 'L5').required(),
    otherwise: Joi.string().optional(),
  }),
  stock: Joi.number().integer().min(0).default(0),
  per_limit: Joi.number().integer().min(1).allow(null).optional(),
});

export const updateBenefitSchema = Joi.object({
  benefit_name: Joi.string().min(2).max(100).optional(),
  description: Joi.string().max(5000).optional(),
  image_url: Joi.string().uri().max(500).allow(null).optional(),
  points_cost: Joi.number().integer().min(1).optional(),
  stock: Joi.number().integer().min(0).optional(),
  per_limit: Joi.number().integer().min(1).allow(null).optional(),
});

export const updateBenefitStatusSchema = Joi.object({
  benefit_status: Joi.string().valid('on', 'off').required(),
});
