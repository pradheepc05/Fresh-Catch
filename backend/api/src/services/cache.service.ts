import Redis from 'ioredis';
import { env } from '../config/env';

export interface CacheStats {
  enabled: boolean;
  connected: boolean;
  hits: number;
  misses: number;
  lastError: string | null;
}

class CacheService {
  private client: Redis | null = null;
  private connected = false;
  private hits = 0;
  private misses = 0;
  private lastError: string | null = null;

  constructor() {
    if (!env.redisUrl) return;

    try {
      this.client = new Redis(env.redisUrl, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        retryStrategy: (times) => {
          if (times > 2) return null;
          return Math.min(times * 250, 1000);
        },
      });

      this.client.on('connect', () => {
        this.connected = true;
        this.lastError = null;
      });

      this.client.on('ready', () => {
        this.connected = true;
        this.lastError = null;
      });

      this.client.on('error', (err) => {
        this.connected = false;
        this.lastError = err.message;
      });

      this.client.on('close', () => {
        this.connected = false;
      });

      // Attempt connection without blocking server startup
      this.client.connect().catch((err) => {
        this.connected = false;
        this.lastError = err?.message || 'Redis unavailable';
      });
    } catch (err: any) {
      this.client = null;
      this.connected = false;
      this.lastError = err?.message || 'Redis initialization failed';
    }
  }

  getStatus(): CacheStats {
    return {
      enabled: Boolean(this.client),
      connected: this.connected,
      hits: this.hits,
      misses: this.misses,
      lastError: this.lastError,
    };
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.client || !this.connected) {
      this.misses += 1;
      return null;
    }
    try {
      const value = await this.client.get(key);
      if (!value) {
        this.misses += 1;
        return null;
      }
      this.hits += 1;
      return JSON.parse(value) as T;
    } catch (err: any) {
      this.lastError = err?.message || 'Redis get failed';
      this.misses += 1;
      return null;
    }
  }

  async set(key: string, value: unknown, ttlSeconds = env.redisDefaultTtl): Promise<void> {
    if (!this.client || !this.connected) return;
    try {
      await this.client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (err: any) {
      this.lastError = err?.message || 'Redis set failed';
    }
  }

  async del(...keys: string[]): Promise<void> {
    if (!this.client || !this.connected || keys.length === 0) return;
    try {
      await this.client.del(...keys);
    } catch (err: any) {
      this.lastError = err?.message || 'Redis del failed';
    }
  }

  async invalidateByPrefix(prefix: string): Promise<void> {
    if (!this.client || !this.connected) return;
    try {
      const keys = await this.client.keys(`${prefix}*`);
      if (keys.length > 0) {
        await this.client.del(...keys);
      }
    } catch (err: any) {
      this.lastError = err?.message || 'Redis invalidation failed';
    }
  }

  async disconnect(): Promise<void> {
    if (!this.client) return;
    try {
      await this.client.quit();
    } catch {
      this.client.disconnect();
    } finally {
      this.connected = false;
    }
  }
}

export const cacheService = new CacheService();

export const CACHE_KEYS = {
  PRODUCTS_ALL: 'fc:products:all',
  CATEGORIES_ALL: 'fc:categories:all',
  DASHBOARD_STATS: 'fc:dashboard:stats',
  REPORTS_SALES: 'fc:reports:sales',
  REPORTS_INVENTORY: 'fc:reports:inventory',
  INVENTORY_FRESHNESS: 'fc:inventory:freshness',
} as const;
