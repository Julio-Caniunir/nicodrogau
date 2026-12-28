import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { LRUCache } from 'lru-cache';
import { cookies } from 'next/headers';
import { normalizeUserRole } from '@/lib/roles';
import type { SafeUser, UserRecord, UserRole } from '@/types/domain';

export const SESSION_COOKIE_NAME = 'nd_session';

const loginAttemptsCache = new LRUCache<string, { count: number; resetAt: number }>({
  max: 500,
  ttl: 15 * 60 * 1000,
});

function getJwtSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('AUTH_SECRET es obligatorio en producción.');
    }
    return new TextEncoder().encode('nicodograu_fallback_dev_secret_solo_desarrollo_2026');
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function sanitizeUser(user: UserRecord): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    rut: user.rut,
    role: user.role,
    emailVerifiedAt: user.emailVerifiedAt ?? null,
    createdAt: user.createdAt,
  };
}

export interface SessionPayload {
  sub: string;
  role: UserRole;
  email: string;
  name: string;
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    role: payload.role,
    email: payload.email,
    name: payload.name,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    if (!payload.sub || !payload.role || !payload.email || !payload.name) {
      return null;
    }
    return {
      sub: String(payload.sub),
      role: normalizeUserRole(String(payload.role)),
      email: String(payload.email),
      name: String(payload.name),
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SafeUser): Promise<void> {
  const token = await signSessionToken({
    sub: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
  });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure:
      process.env.NODE_ENV === 'production' &&
      (process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('https://'),
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionPayload(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = loginAttemptsCache.get(ip);
  if (!entry || now > entry.resetAt) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= 5) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = loginAttemptsCache.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttemptsCache.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    loginAttemptsCache.set(ip, { count: entry.count + 1, resetAt: entry.resetAt });
  }
}

export function clearLoginFailures(ip: string): void {
  loginAttemptsCache.delete(ip);
}

// Token JWT de recuperación de contraseña (1 hora, de un solo uso porque valida el fingerprint actual del hash)
export async function signPasswordResetToken(user: {
  id: string;
  email: string;
  passwordHash: string;
}): Promise<string> {
  return new SignJWT({
    purpose: 'password-reset',
    email: user.email,
    fp: user.passwordHash.slice(0, 12),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(getJwtSecretKey());
}

export async function verifyPasswordResetToken(
  token: string
): Promise<{ userId: string; email: string; fp: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    if (
      payload.purpose !== 'password-reset' ||
      !payload.sub ||
      !payload.email ||
      !payload.fp
    ) {
      return null;
    }
    return {
      userId: String(payload.sub),
      email: String(payload.email),
      fp: String(payload.fp),
    };
  } catch {
    return null;
  }
}

// Token JWT de confirmación de correo electrónico (válido por 24 horas)
export async function signEmailVerifyToken(user: {
  id: string;
  email: string;
}): Promise<string> {
  return new SignJWT({
    purpose: 'verify-email',
    email: user.email.toLowerCase(),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(getJwtSecretKey());
}

export async function verifyEmailVerifyToken(
  token: string
): Promise<{ userId: string; email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    if (payload.purpose !== 'verify-email' || !payload.sub || !payload.email) {
      return null;
    }
    return {
      userId: String(payload.sub),
      email: String(payload.email).toLowerCase(),
    };
  } catch {
    return null;
  }
}
