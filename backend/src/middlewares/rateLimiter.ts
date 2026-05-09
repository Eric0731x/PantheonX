import rateLimit from 'express-rate-limit';

/** Login endpoint: 5 requests per IP per minute */
export const loginRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { code: 1429, message: '请求过于频繁，请稍后再试', data: null },
});

/** General API: 200 requests per IP per minute */
export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { code: 1429, message: '请求过于频繁，请稍后再试', data: null },
});
