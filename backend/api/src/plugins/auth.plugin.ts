import type { FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../config/env';
import { db, saveDatabase } from '../database/store';
import {
  type CanonicalRole,
  type TokenAudience,
  type JwtPayload,
  ROLE_TO_AUDIENCE,
  normalizeRole,
  sanitizeUser,
  verifyJwt,
} from '../utils/security';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: CanonicalRole;
  aud: TokenAudience;
  jti: string;
  exp: number;
  [key: string]: any;
}

declare module 'fastify' {
  interface FastifyRequest {
    user?: AuthenticatedUser;
    authToken?: string;
    authError?: string;
    tokenPayload?: JwtPayload;
  }
}

export const revokedTokenIds = new Set<string>();

export function revokeTokenId(jti: string | undefined): void {
  if (jti) revokedTokenIds.add(jti);
}

export function extractBearerToken(request: FastifyRequest): string {
  const header = request.headers.authorization;
  if (!header) return '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : header.trim();
}

function findAccountById(id: string): any | undefined {
  return (
    (db.admins || []).find((a: any) => a.id === id) ||
    (db.users || []).find((u: any) => u.id === id)
  );
}

export function resolveUserFromToken(token: string): {
  user?: AuthenticatedUser;
  payload?: JwtPayload;
  error?: string;
} {
  if (!token) return {};

  const verification = verifyJwt(token, env.jwtSecret, 'access');
  if (verification.valid === false) {
    return { error: verification.reason };
  }

  const { payload } = verification;
  if (revokedTokenIds.has(payload.jti)) {
    return { error: 'Session has been revoked. Please log in again.' };
  }

  const account = findAccountById(payload.sub);
  if (!account || account.isActive === false) {
    return { error: 'Account not found or inactive.' };
  }

  const accountRole = normalizeRole(account.role);
  if (accountRole !== payload.role || ROLE_TO_AUDIENCE[accountRole] !== payload.aud) {
    return { error: 'Token role or audience no longer matches account.' };
  }

  const safe = sanitizeUser(account) as Record<string, any>;
  return {
    payload,
    user: {
      ...safe,
      id: String(safe.id || account.id),
      name: String(safe.name || account.name),
      email: String(safe.email || account.email),
      role: accountRole,
      aud: payload.aud,
      jti: payload.jti,
      exp: payload.exp,
    },
  };
}

export async function attachUserHook(request: FastifyRequest, _reply: FastifyReply) {
  const token = extractBearerToken(request);
  if (!token) return;

  request.authToken = token;
  const resolved = resolveUserFromToken(token);
  if (resolved.user) {
    request.user = resolved.user;
    request.tokenPayload = resolved.payload;
  } else if (resolved.error) {
    request.authError = resolved.error;
  }
}

export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  if (!request.user) {
    return reply.code(401).send({
      success: false,
      statusCode: 401,
      error: 'Unauthorized',
      message: request.authError || 'Authentication required. Please log in to continue.',
    });
  }
}

function logAccessDenied(request: FastifyRequest, detail: string) {
  db.auditLogs.unshift({
    id: `LOG-${Date.now()}`,
    timestamp: new Date().toISOString(),
    admin: request.user ? `${request.user.name} (${request.user.role})` : 'Unauthenticated',
    action: 'ACCESS_DENIED',
    details: `${request.method} ${request.url.split('?')[0]} — ${detail}`,
    ip: request.ip || '127.0.0.1',
    severity: 'WARNING',
  });
  saveDatabase();
}

export function requireRoles(...allowedRoles: CanonicalRole[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        statusCode: 401,
        error: 'Unauthorized',
        message: request.authError || 'Authentication required.',
      });
    }

    const expectedAudience = ROLE_TO_AUDIENCE[request.user.role];
    if (request.user.aud !== expectedAudience || !allowedRoles.includes(request.user.role)) {
      logAccessDenied(
        request,
        `Role ${request.user.role} (${request.user.aud}) not permitted. Required: ${allowedRoles.join(', ')}`,
      );
      return reply.code(403).send({
        success: false,
        statusCode: 403,
        error: 'Forbidden',
        message: `Access denied. Requires role: ${allowedRoles.join(' or ')}.`,
      });
    }
  };
}

export function isOrderOwner(order: any, user: AuthenticatedUser): boolean {
  if (!order || !user) return false;
  if (order.customerId && order.customerId === user.id) return true;
  if (
    order.customerEmail &&
    user.email &&
    String(order.customerEmail).toLowerCase() === String(user.email).toLowerCase()
  ) {
    return true;
  }
  return false;
}
