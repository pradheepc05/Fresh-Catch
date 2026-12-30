import 'dotenv/config';
import { env } from '../../backend/api/src/config/env';
import { db, saveDatabase, seedDemoAccountsIfNeeded } from '../../backend/api/src/database/store';
import { hashPassword } from '../../backend/api/src/utils/security';

export async function seedDemoAccounts() {
  if (env.isProduction) {
    console.log('[SEED] Skipped: demo account seeding is disabled in production.');
    return { created: [], skipped: [] };
  }

  // Always seed idempotently into the local JSON backing store used by the Fastify runtime
  const result = seedDemoAccountsIfNeeded(db);
  if (result.created.length > 0) {
    saveDatabase();
  }
  console.log('[SEED] Local store demo accounts — created:', result.created, '| skipped (already existed):', result.skipped);

  // If DATABASE_URL is configured and Prisma Client is generated, also seed PostgreSQL idempotently
  if (env.databaseUrl) {
    try {
      const prismaModuleName = '@prisma/client';
      const { PrismaClient } = await import(/* @vite-ignore */ prismaModuleName);
      const prisma = new PrismaClient();
      const accounts = [
        {
          email: env.demoAccounts.adminEmail,
          password: env.demoAccounts.adminPassword,
          name: 'Fresh Catch Admin',
          phone: '+91 98765 00001',
          role: 'ADMIN' as const,
        },
        {
          email: env.demoAccounts.supervisorEmail,
          password: env.demoAccounts.supervisorPassword,
          name: 'Fresh Catch Supervisor',
          phone: '+91 98765 00002',
          role: 'SUPERVISOR' as const,
        },
        {
          email: env.demoAccounts.clientEmail,
          password: env.demoAccounts.clientPassword,
          name: 'Fresh Catch Customer',
          phone: '+91 98765 00003',
          role: 'CUSTOMER' as const,
        },
      ].filter((a) => Boolean(a.email && a.password));

      for (const acc of accounts) {
        const existing = await prisma.user.findUnique({ where: { email: acc.email } });
        if (existing) {
          console.log(`[SEED][PG] Skipping existing account: ${acc.email}`);
          continue;
        }
        await prisma.user.create({
          data: {
            email: acc.email,
            name: acc.name,
            phone: acc.phone,
            passwordHash: hashPassword(acc.password),
            role: acc.role,
            isActive: true,
          },
        });
        console.log(`[SEED][PG] Created demo ${acc.role} account: ${acc.email}`);
      }
      await prisma.$disconnect();
    } catch (err: any) {
      console.warn('[SEED][PG] PostgreSQL seed skipped (database unreachable or Prisma client not generated):', err?.message || err);
    }
  } else {
    console.log('[SEED][PG] DATABASE_URL not set; seeded local JSON store only.');
  }

  return result;
}

if (process.argv[1] && process.argv[1].includes('seed')) {
  void seedDemoAccounts().then(() => process.exit(0));
}
