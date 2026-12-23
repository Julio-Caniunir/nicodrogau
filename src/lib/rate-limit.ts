import { LRUCache } from 'lru-cache';
import type { NextRequest } from 'next/server';

interface BucketEntry {
  count: number;
  resetAt: number;
}

export interface RateLimiter {
  consume: (key: string) => { allowed: boolean; retryAfterSec: number; remaining: number };
}

export function createRateLimiter(options: {
  maxRequests: number;
  windowMs: number;
  maxKeys?: number;
}): RateLimiter {
  const cache = new LRUCache<string, BucketEntry>({
    max: options.maxKeys || 2000,
    ttl: options.windowMs,
  });

  return {
    consume(key: string) {
      const now = Date.now();
      const entry = cache.get(key);
      if (!entry || now > entry.resetAt) {
        cache.set(key, { count: 1, resetAt: now + options.windowMs });
        return {
          allowed: true,
          retryAfterSec: 0,
          remaining: Math.max(0, options.maxRequests - 1),
        };
      }
      if (entry.count >= options.maxRequests) {
        return {
          allowed: false,
          retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
          remaining: 0,
        };
      }
      const nextCount = entry.count + 1;
      cache.set(key, { count: nextCount, resetAt: entry.resetAt });
      return {
        allowed: true,
        retryAfterSec: 0,
        remaining: Math.max(0, options.maxRequests - nextCount),
      };
    },
  };
}

export function extractClientIp(req: NextRequest): string {
  return (
    req.headers.get('cf-connecting-ip')?.trim() ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'local'
  );
}

// Limitadores globales compartidos entre requests (protegidos contra hot-reload)
declare global {
  // eslint-disable-next-line no-var
  var __ndRegisterLimiter: RateLimiter | undefined;
  // eslint-disable-next-line no-var
  var __ndOrderLimiter: RateLimiter | undefined;
  // eslint-disable-next-line no-var
  var __ndVerifyLimiter: RateLimiter | undefined;
}

export function getRegisterLimiter(): RateLimiter {
  if (!globalThis.__ndRegisterLimiter) {
    globalThis.__ndRegisterLimiter = createRateLimiter({
      maxRequests: 6,
      windowMs: 15 * 60 * 1000,
    });
  }
  return globalThis.__ndRegisterLimiter;
}

export function getOrderLimiter(): RateLimiter {
  if (!globalThis.__ndOrderLimiter) {
    globalThis.__ndOrderLimiter = createRateLimiter({
      maxRequests: 10,
      windowMs: 10 * 60 * 1000,
    });
  }
  return globalThis.__ndOrderLimiter;
}

export function getVerifyLimiter(): RateLimiter {
  if (!globalThis.__ndVerifyLimiter) {
    globalThis.__ndVerifyLimiter = createRateLimiter({
      maxRequests: 30,
      windowMs: 60 * 1000,
    });
  }
  return globalThis.__ndVerifyLimiter;
}
