import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { BizError } from '../utils/errors';

type Source = 'body' | 'query' | 'params';

export function validate(schema: Joi.ObjectSchema, source: Source = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req[source], { abortEarly: false, stripUnknown: true });
    if (error) {
      const msg = error.details.map((d) => d.message).join('; ');
      return next(new BizError(1010, `参数校验失败: ${msg}`));
    }
    req[source] = value;
    next();
  };
}
