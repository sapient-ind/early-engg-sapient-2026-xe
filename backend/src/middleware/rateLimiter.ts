import rateLimit from 'express-rate-limit';

export const transactionRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 30, // Maximum 30 requests per IP per minute
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many transaction requests. Please try again later.',
  },
});