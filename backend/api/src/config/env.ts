import 'dotenv/config';
import { z } from 'zod';

const postgresUrlSchema = z
  .string()
  .min(1, 'DATABASE_URL is required (e.g. postgresql://user:password@localhost:5432/fresh_catch_db)')
  .refine(
    (val) => val.startsWith('postgresql://') || val.startsWith('postgres://'),
    'DATABASE_URL must be a valid PostgreSQL connection URI starting with postgresql:// or postgres://',
  );

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  ADMIN_PORT: z.coerce.number().int().positive().default(1000),
  SUPERVISOR_PORT: z.coerce.number().int().positive().default(3000),
  CLIENT_PORT: z.coerce.number().int().positive().default(5000),
  CORS_ORIGIN: z
    .string()
    .default('http://localhost:1000,http://localhost:3000,http://localhost:5000'),
  DATABASE_URL: postgresUrlSchema,
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_DEFAULT_TTL: z.coerce.number().int().positive().default(60),
  JWT_SECRET: z.string().default('dev_only_replace_in_production_access_secret'),
  JWT_REFRESH_SECRET: z.string().default('dev_only_replace_in_production_refresh_secret'),
  JWT_EXPIRES_IN: z.string().default('8h'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(200),
  RATE_LIMIT_WINDOW: z.string().default('1 minute'),
  // Demo credentials (local development / test seeding ONLY — never used in production)
  DEMO_ADMIN_EMAIL: z.string().default(''),
  DEMO_ADMIN_PASSWORD: z.string().default(''),
  DEMO_SUPERVISOR_EMAIL: z.string().default(''),
  DEMO_SUPERVISOR_PASSWORD: z.string().default(''),
  DEMO_CLIENT_EMAIL: z.string().default(''),
  DEMO_CLIENT_PASSWORD: z.string().default(''),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const raw = parsed.data;

if (
  raw.NODE_ENV === 'production' &&
  (raw.JWT_SECRET.startsWith('dev_only_') || raw.JWT_REFRESH_SECRET.startsWith('dev_only_'))
) {
  console.error('FATAL: JWT_SECRET and JWT_REFRESH_SECRET must be set to strong secrets in production.');
  process.exit(1);
}

export const env = {
  nodeEnv: raw.NODE_ENV,
  isProduction: raw.NODE_ENV === 'production',
  port: raw.PORT,
  adminPort: raw.ADMIN_PORT,
  supervisorPort: raw.SUPERVISOR_PORT,
  clientPort: raw.CLIENT_PORT,
  corsOrigins: raw.CORS_ORIGIN.split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  databaseUrl: raw.DATABASE_URL,
  redisUrl: raw.REDIS_URL,
  redisDefaultTtl: raw.REDIS_DEFAULT_TTL,
  jwtSecret: raw.JWT_SECRET,
  jwtRefreshSecret: raw.JWT_REFRESH_SECRET,
  jwtExpiresIn: raw.JWT_EXPIRES_IN,
  jwtRefreshExpiresIn: raw.JWT_REFRESH_EXPIRES_IN,
  rateLimitMax: raw.RATE_LIMIT_MAX,
  rateLimitWindow: raw.RATE_LIMIT_WINDOW,
  demoAccounts:
    raw.NODE_ENV !== 'production'
      ? {
          adminEmail: raw.DEMO_ADMIN_EMAIL.trim().toLowerCase(),
          adminPassword: raw.DEMO_ADMIN_PASSWORD,
          supervisorEmail: raw.DEMO_SUPERVISOR_EMAIL.trim().toLowerCase(),
          supervisorPassword: raw.DEMO_SUPERVISOR_PASSWORD,
          clientEmail: raw.DEMO_CLIENT_EMAIL.trim().toLowerCase(),
          clientPassword: raw.DEMO_CLIENT_PASSWORD,
        }
      : {
          adminEmail: '',
          adminPassword: '',
          supervisorEmail: '',
          supervisorPassword: '',
          clientEmail: '',
          clientPassword: '',
        },
};
