import crypto from 'crypto';

const HASH_PREFIX = 'scrypt$';
const JWT_ISSUER = 'fresh-catch-api';

export type CanonicalRole = 'ADMIN' | 'SUPERVISOR' | 'CUSTOMER';

export type TokenAudience =
  | 'fresh-catch-admin'
  | 'fresh-catch-supervisor'
  | 'fresh-catch-client';

export const ROLE_TO_AUDIENCE: Record<CanonicalRole, TokenAudience> = {
  ADMIN: 'fresh-catch-admin',
  SUPERVISOR: 'fresh-catch-supervisor',
  CUSTOMER: 'fresh-catch-client',
};

export function normalizeRole(rawRole: unknown): CanonicalRole {
  const val = String(rawRole || '').trim().toUpperCase();
  if (val === 'ADMIN' || val === 'SUPER ADMIN' || val === 'SUPER_ADMIN' || val === 'MANAGER') {
    return 'ADMIN';
  }
  if (val === 'SUPERVISOR' || val === 'STAFF') {
    return 'SUPERVISOR';
  }
  return 'CUSTOMER';
}

export function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `${HASH_PREFIX}${salt}$${derived}`;
}

export function isPasswordHashed(stored: string | undefined): boolean {
  return Boolean(stored && stored.startsWith(HASH_PREFIX) && stored.split('$').length === 3);
}

export function verifyPassword(plain: string, stored: string | undefined): boolean {
  if (!stored || !plain) return false;
  if (!stored.startsWith(HASH_PREFIX)) return false;

  const parts = stored.split('$');
  if (parts.length !== 3) return false;
  const [, salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  const derived = crypto.scryptSync(plain, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function sanitizeUser<T extends Record<string, any>>(
  user: T,
): Omit<T, 'password' | 'passwordHash'> & { role: CanonicalRole } {
  const copy: Record<string, any> = { ...user };
  delete copy.password;
  delete copy.passwordHash;
  copy.role = normalizeRole(copy.role);
  return copy as Omit<T, 'password' | 'passwordHash'> & { role: CanonicalRole };
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(`${normalized}${pad}`, 'base64').toString('utf-8');
}

export function parseDurationToSeconds(duration: string): number {
  const match = String(duration || '').trim().match(/^(\d+)\s*(s|m|h|d)?$/i);
  if (!match) return 8 * 3600;
  const amount = Number(match[1]);
  const unit = (match[2] || 's').toLowerCase();
  if (unit === 'd') return amount * 86400;
  if (unit === 'h') return amount * 3600;
  if (unit === 'm') return amount * 60;
  return amount;
}

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  role: CanonicalRole;
  aud: TokenAudience;
  iss: string;
  typ: 'access' | 'refresh';
  jti: string;
  iat: number;
  exp: number;
}

export function signJwt(
  payload: {
    sub: string;
    email: string;
    name: string;
    role: CanonicalRole;
    aud: TokenAudience;
    typ: 'access' | 'refresh';
  },
  secret: string,
  expiresIn: string,
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const fullPayload: JwtPayload = {
    ...payload,
    iss: JWT_ISSUER,
    jti: crypto.randomUUID(),
    iat: nowSec,
    exp: nowSec + parseDurationToSeconds(expiresIn),
  };

  const headerEncoded = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadEncoded = base64UrlEncode(JSON.stringify(fullPayload));
  const data = `${headerEncoded}.${payloadEncoded}`;
  const signature = crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest();

  return `${data}.${base64UrlEncode(signature)}`;
}

export function verifyJwt(
  token: string,
  secret: string,
  expectedType: 'access' | 'refresh' = 'access',
): { valid: true; payload: JwtPayload } | { valid: false; reason: string } {
  if (!token || typeof token !== 'string') {
    return { valid: false, reason: 'Missing token' };
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return { valid: false, reason: 'Malformed token' };
  }

  const [headerEncoded, payloadEncoded, sigEncoded] = parts;
  const data = `${headerEncoded}.${payloadEncoded}`;

  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', secret).update(data).digest(),
  );

  const a = Buffer.from(sigEncoded);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, reason: 'Invalid token signature' };
  }

  let payload: JwtPayload;
  try {
    payload = JSON.parse(base64UrlDecode(payloadEncoded)) as JwtPayload;
  } catch {
    return { valid: false, reason: 'Invalid token payload' };
  }

  if (payload.iss !== JWT_ISSUER) {
    return { valid: false, reason: 'Invalid token issuer' };
  }
  if (payload.typ !== expectedType) {
    return { valid: false, reason: 'Invalid token type' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!payload.exp || nowSec >= payload.exp) {
    return { valid: false, reason: 'Token expired' };
  }

  const canonicalRole = normalizeRole(payload.role);
  const expectedAud = ROLE_TO_AUDIENCE[canonicalRole];
  if (payload.aud !== expectedAud) {
    return { valid: false, reason: 'Token audience mismatch' };
  }

  return { valid: true, payload: { ...payload, role: canonicalRole } };
}
