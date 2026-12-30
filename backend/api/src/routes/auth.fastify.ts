import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { env } from '../config/env';
import { db, saveDatabase } from '../database/store';
import {
  type CanonicalRole,
  ROLE_TO_AUDIENCE,
  hashPassword,
  normalizeRole,
  sanitizeUser,
  signJwt,
  verifyJwt,
  verifyPassword,
} from '../utils/security';
import {
  requireAuth,
  requireRoles,
  revokeTokenId,
  revokedTokenIds,
} from '../plugins/auth.plugin';

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Please provide a valid email address'),
  phone: z.string().min(6, 'Phone number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  confirmPassword: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
  role: z.string().optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

function issueTokens(account: any, role: CanonicalRole) {
  const aud = ROLE_TO_AUDIENCE[role];
  const basePayload = {
    sub: account.id,
    email: account.email,
    name: account.name,
    role,
    aud,
  };
  const token = signJwt({ ...basePayload, typ: 'access' }, env.jwtSecret, env.jwtExpiresIn);
  const refreshToken = signJwt(
    { ...basePayload, typ: 'refresh' },
    env.jwtRefreshSecret,
    env.jwtRefreshExpiresIn,
  );
  return { token, refreshToken, aud };
}

function recordAudit(
  request: FastifyRequest,
  admin: string,
  action: string,
  details: string,
  severity: 'INFO' | 'WARNING' | 'CRITICAL' = 'INFO',
) {
  db.auditLogs.unshift({
    id: `LOG-${Date.now()}`,
    timestamp: new Date().toISOString(),
    admin,
    action,
    details,
    ip: request.ip || '127.0.0.1',
    severity,
  });
}

function findAccountByEmail(cleanEmail: string): { account: any; source: 'admins' | 'users' } | null {
  const adminMatch = (db.admins || []).find((a: any) => String(a.email || '').toLowerCase() === cleanEmail);
  if (adminMatch) return { account: adminMatch, source: 'admins' };
  const userMatch = (db.users || []).find((u: any) => String(u.email || '').toLowerCase() === cleanEmail);
  if (userMatch) return { account: userMatch, source: 'users' };
  return null;
}

function findAccountById(id: string): any | undefined {
  return (
    (db.admins || []).find((a: any) => a.id === id) ||
    (db.users || []).find((u: any) => u.id === id)
  );
}

async function handleRoleScopedLogin(
  request: FastifyRequest,
  reply: FastifyReply,
  requiredRole: CanonicalRole,
  portalLabel: string,
) {
  const { email, password } = loginSchema.parse(request.body);
  const cleanEmail = email.toLowerCase().trim();

  const found = findAccountByEmail(cleanEmail);
  if (!found || found.account.isActive === false) {
    recordAudit(request, cleanEmail, 'LOGIN_FAILED', `${portalLabel}: unknown or inactive account`, 'WARNING');
    saveDatabase();
    return reply.code(401).send({
      success: false,
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Invalid email or password.',
    });
  }

  const { account, source } = found;
  if (!verifyPassword(password, account.password)) {
    recordAudit(request, cleanEmail, 'LOGIN_FAILED', `${portalLabel}: invalid password`, 'WARNING');
    saveDatabase();
    return reply.code(401).send({
      success: false,
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Invalid email or password.',
    });
  }

  const actualRole = normalizeRole(account.role);
  if (actualRole !== requiredRole) {
    recordAudit(
      request,
      `${account.name} (${actualRole})`,
      'CROSS_ROLE_LOGIN_BLOCKED',
      `Blocked ${actualRole} account (${cleanEmail}) from authenticating on ${portalLabel} (requires ${requiredRole})`,
      'WARNING',
    );
    saveDatabase();
    return reply.code(403).send({
      success: false,
      statusCode: 403,
      error: 'Forbidden',
      message: `Access denied. This login portal is restricted strictly to ${requiredRole} accounts.`,
    });
  }

  const nowIso = new Date().toISOString();
  account.lastLogin = nowIso;
  account.role = actualRole;

  const { token, refreshToken, aud } = issueTokens(account, actualRole);
  const safeUser = sanitizeUser(account);

  if (source === 'admins') {
    db.adminHistory.unshift({
      id: String(Date.now()),
      user: `${safeUser.name} (${actualRole})`,
      action: `Successful ${portalLabel} Login`,
      ip: request.ip || '127.0.0.1',
      timestamp: nowIso,
      device: String(request.headers['user-agent'] || 'Web Browser'),
    });
  }

  recordAudit(
    request,
    `${safeUser.name} (${actualRole})`,
    'LOGIN_SUCCESS',
    `Authenticated via ${portalLabel} with audience ${aud}`,
    'INFO',
  );
  saveDatabase();

  return reply.send({
    success: true,
    token,
    refreshToken,
    audience: aud,
    user: safeUser,
    message: `${portalLabel} login successful.`,
  });
}

export async function authRoutes(app: FastifyInstance) {
  // ── Separated Role-Specific Login Endpoints ────────────────────────────────
  app.post('/admin/login', (request, reply) =>
    handleRoleScopedLogin(request, reply, 'ADMIN', 'Admin Portal'),
  );

  app.post('/supervisor/login', (request, reply) =>
    handleRoleScopedLogin(request, reply, 'SUPERVISOR', 'Supervisor Portal'),
  );

  // Alias for staff authentication explicitly scoped to SUPERVISOR
  app.post('/staff/login', (request, reply) =>
    handleRoleScopedLogin(request, reply, 'SUPERVISOR', 'Supervisor Portal'),
  );

  app.post('/customer/login', (request, reply) =>
    handleRoleScopedLogin(request, reply, 'CUSTOMER', 'Customer Portal'),
  );

  // Generic /login endpoint — enforces explicit role when provided, rejects cross-role
  app.post('/login', async (request, reply) => {
    const parsed = loginSchema.parse(request.body);
    if (parsed.role) {
      const requested = normalizeRole(parsed.role);
      return handleRoleScopedLogin(request, reply, requested, `${requested} Portal`);
    }
    // Without explicit role, only allow CUSTOMER to prevent privilege confusion
    return handleRoleScopedLogin(request, reply, 'CUSTOMER', 'Customer Portal');
  });

  // ── Customer Registration (always CUSTOMER role) ───────────────────────────
  const registerHandler = async (request: FastifyRequest, reply: FastifyReply) => {
    const data = registerSchema.parse(request.body);
    if (data.confirmPassword && data.password !== data.confirmPassword) {
      return reply.code(400).send({ success: false, message: 'Passwords do not match.' });
    }

    const emailLower = data.email.toLowerCase().trim();
    if (findAccountByEmail(emailLower)) {
      return reply.code(409).send({
        success: false,
        message: 'Account with this email address already exists.',
      });
    }

    const nowIso = new Date().toISOString();
    const newUser = {
      id: `USR-FC-${Date.now().toString().slice(-6)}`,
      name: data.name.trim(),
      email: emailLower,
      phone: data.phone.trim(),
      password: hashPassword(data.password),
      role: 'CUSTOMER' as const,
      avatar:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
      profileImage:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (!Array.isArray(db.users)) db.users = [];
    db.users.push(newUser);

    if (!db.customers.some((c: any) => String(c.email || '').toLowerCase() === emailLower)) {
      db.customers.push({
        id: `CUST-FC-${Date.now().toString().slice(-5)}`,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        totalOrders: 0,
        totalSpent: 0,
        rewardPoints: 0,
        status: 'Active',
        location: 'Chennai, TN',
        joinedDate: nowIso.split('T')[0],
      });
    }

    recordAudit(request, `${newUser.name} (CUSTOMER)`, 'USER_REGISTERED', `New customer registered: ${newUser.email}`);
    saveDatabase();

    const { token, refreshToken, aud } = issueTokens(newUser, 'CUSTOMER');
    const safeUser = sanitizeUser(newUser);

    return reply.code(201).send({
      success: true,
      token,
      refreshToken,
      audience: aud,
      user: safeUser,
      message: 'Registration successful! Welcome to Fresh Catch.',
    });
  };

  app.post('/register', registerHandler);
  app.post('/customer/register', registerHandler);

  // ── Profile (requires valid authenticated session) ─────────────────────────
  app.get('/profile', { preHandler: requireAuth }, async (request) => ({
    success: true,
    audience: request.user!.aud,
    user: sanitizeUser(request.user!),
  }));

  app.put('/profile', { preHandler: requireAuth }, async (request, reply) => {
    const body = (request.body || {}) as Record<string, any>;
    const target = findAccountById(request.user!.id);
    if (!target) {
      return reply.code(404).send({ success: false, message: 'Account not found.' });
    }

    // Never allow role/privilege escalation via profile update
    if (typeof body.name === 'string' && body.name.trim()) target.name = body.name.trim();
    if (typeof body.phone === 'string' && body.phone.trim()) target.phone = body.phone.trim();
    if (body.profileImage || body.avatar) {
      target.profileImage = body.profileImage || body.avatar;
      target.avatar = body.profileImage || body.avatar;
    }
    target.updatedAt = new Date().toISOString();
    saveDatabase();

    return {
      success: true,
      user: sanitizeUser(target),
      message: 'Profile updated successfully!',
    };
  });

  app.put('/change-password', { preHandler: requireAuth }, async (request, reply) => {
    const { currentPassword, newPassword } = changePasswordSchema.parse(request.body);
    const target = findAccountById(request.user!.id);
    if (!target) {
      return reply.code(404).send({ success: false, message: 'Account not found.' });
    }
    if (!verifyPassword(currentPassword, target.password)) {
      return reply.code(400).send({ success: false, message: 'Current password is incorrect.' });
    }

    target.password = hashPassword(newPassword);
    target.updatedAt = new Date().toISOString();
    recordAudit(
      request,
      `${request.user!.name} (${request.user!.role})`,
      'PASSWORD_CHANGED',
      'Account password updated with scrypt hash',
    );
    saveDatabase();

    return { success: true, message: 'Password updated successfully!' };
  });

  // ── Logout (revokes current JWT jti) ───────────────────────────────────────
  app.post('/logout', async (request) => {
    if (request.tokenPayload?.jti) {
      revokeTokenId(request.tokenPayload.jti);
    }
    const body = (request.body || {}) as { refreshToken?: string };
    if (body.refreshToken) {
      const refCheck = verifyJwt(body.refreshToken, env.jwtRefreshSecret, 'refresh');
      if (refCheck.valid) revokeTokenId(refCheck.payload.jti);
    }
    return { success: true, message: 'Logged out successfully.' };
  });

  // ── Refresh Token Rotation ─────────────────────────────────────────────────
  app.post('/refresh', async (request, reply) => {
    const body = (request.body || {}) as { refreshToken?: string };
    const refreshToken = body.refreshToken || '';
    const check = verifyJwt(refreshToken, env.jwtRefreshSecret, 'refresh');
    if (check.valid === false) {
      return reply.code(401).send({
        success: false,
        statusCode: 401,
        error: 'Unauthorized',
        message: check.reason,
      });
    }
    if (revokedTokenIds.has(check.payload.jti)) {
      return reply.code(401).send({
        success: false,
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Refresh token has been revoked.',
      });
    }

    const account = findAccountById(check.payload.sub);
    if (!account || account.isActive === false) {
      return reply.code(401).send({
        success: false,
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Account not found or inactive.',
      });
    }

    const role = normalizeRole(account.role);
    if (role !== check.payload.role || ROLE_TO_AUDIENCE[role] !== check.payload.aud) {
      return reply.code(403).send({
        success: false,
        statusCode: 403,
        error: 'Forbidden',
        message: 'Token role or audience mismatch.',
      });
    }

    // Rotate refresh token
    revokeTokenId(check.payload.jti);
    const tokens = issueTokens(account, role);

    return {
      success: true,
      token: tokens.token,
      refreshToken: tokens.refreshToken,
      audience: tokens.aud,
      user: sanitizeUser(account),
    };
  });

  // ── Admin-only Auth History & RBAC Matrix ──────────────────────────────────
  app.get('/history', { preHandler: requireRoles('ADMIN') }, async () => db.adminHistory);

  app.get('/rbac-matrix', { preHandler: requireRoles('ADMIN', 'SUPERVISOR') }, async () => ({
    roles: ['ADMIN', 'SUPERVISOR', 'CUSTOMER'],
    permissions: [
      { module: 'Product & Price Management', ADMIN: 'Full Access', SUPERVISOR: 'View Only', CUSTOMER: 'Public Browse' },
      { module: 'Inventory & Stock Operations', ADMIN: 'Full Access', SUPERVISOR: 'Permitted Updates & Restock', CUSTOMER: 'No Access' },
      { module: 'Orders & Delivery Processing', ADMIN: 'Full Access', SUPERVISOR: 'View & Update Status', CUSTOMER: 'Own Orders Only' },
      { module: 'Customer Accounts & Profiles', ADMIN: 'Full Access', SUPERVISOR: 'No Access', CUSTOMER: 'Own Profile Only' },
      { module: 'Supervisor Account Management', ADMIN: 'Full Access', SUPERVISOR: 'No Access', CUSTOMER: 'No Access' },
      { module: 'System Settings & Audit Logs', ADMIN: 'Full Access', SUPERVISOR: 'No Access', CUSTOMER: 'No Access' },
      { module: 'Reports & Analytics', ADMIN: 'Full Reports', SUPERVISOR: 'Operational Reports', CUSTOMER: 'No Access' },
      { module: 'Guest Checkout', ADMIN: 'N/A', SUPERVISOR: 'N/A', CUSTOMER: 'Allowed (No Login)' },
    ],
  }));
}
