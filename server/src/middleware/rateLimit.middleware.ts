import { Request, Response, NextFunction } from 'express';

export interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  message?: string;
}

export function createRateLimiter(options: RateLimitOptions) {
  const store = new Map<string, number[]>();

  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const windowStart = now - options.windowMs;

    const existing = store.get(key) || [];
    const activeTimestamps = existing.filter((ts) => ts > windowStart);

    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));

    if (activeTimestamps.length >= options.maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((activeTimestamps[0] + options.windowMs - now) / 1000));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        code: 'RATE_LIMITED',
        message: options.message || 'Too many requests. Please slow down.'
      });
    }

    activeTimestamps.push(now);
    store.set(key, activeTimestamps);
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, options.maxRequests - activeTimestamps.length)));

    return next();
  };
}
