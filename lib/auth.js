import crypto from 'crypto';
import { cookies } from 'next/headers';

export const COOKIE = 'ws_admin';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const isProd = process.env.NODE_ENV === 'production';

function secret() {
  return process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || 'dev-secret-change-me';
}

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD) || !isProd;
}

export function checkPassword(input) {
  const real = process.env.ADMIN_PASSWORD || (!isProd ? 'admin123' : null);
  if (!real || typeof input !== 'string') return false;
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(real).digest();
  return crypto.timingSafeEqual(a, b);
}

function sign(payload) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('hex');
}

export function createToken() {
  const exp = String(Date.now() + MAX_AGE * 1000);
  return `${exp}.${sign(exp)}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig) return false;
  const expected = sign(exp);
  if (sig.length !== expected.length) return false;
  const ok = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  return ok && Number(exp) > Date.now();
}

export function isAdmin() {
  try {
    return verifyToken(cookies().get(COOKIE)?.value);
  } catch {
    return false;
  }
}

export const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: 'lax',
  path: '/',
  maxAge: MAX_AGE,
};
