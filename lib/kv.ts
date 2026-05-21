import { Redis } from "@upstash/redis";

/**
 * KV 抽象：默认使用 Upstash Redis（当 UPSTASH_REDIS_REST_URL/TOKEN 都存在时）；
 * 否则回落到进程内内存 mock，仅供本地开发/演示。
 */

export interface KVStore {
  get<T = unknown>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
  has(key: string): Promise<boolean>;
}

class UpstashKV implements KVStore {
  private redis: Redis;

  constructor(url: string, token: string) {
    this.redis = new Redis({ url, token });
  }

  async get<T = unknown>(key: string): Promise<T | null> {
    const value = await this.redis.get<T>(key);
    return value ?? null;
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds && ttlSeconds > 0) {
      await this.redis.set(key, value, { ex: ttlSeconds });
    } else {
      await this.redis.set(key, value);
    }
  }

  async has(key: string): Promise<boolean> {
    const count = await this.redis.exists(key);
    return count > 0;
  }
}

interface Entry {
  value: unknown;
  expiresAt?: number;
}

class InMemoryKV implements KVStore {
  private store = new Map<string, Entry>();

  async get<T = unknown>(key: string): Promise<T | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt !== undefined && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value as T;
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    this.store.set(key, {
      value,
      expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined,
    });
  }

  async has(key: string): Promise<boolean> {
    return (await this.get(key)) !== null;
  }
}

function createKV(): KVStore {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    console.log("[kv] backend = Upstash Redis");
    return new UpstashKV(url, token);
  }
  console.warn(
    "[kv] backend = in-memory mock (set UPSTASH_REDIS_REST_URL / TOKEN to enable Upstash)",
  );
  return new InMemoryKV();
}

// 绑到 globalThis 避免 Next.js dev HMR 重新求值模块时实例被清掉
const globalForKV = globalThis as unknown as { __jsonhubKV?: KVStore };
export const kv: KVStore = globalForKV.__jsonhubKV ?? createKV();
if (!globalForKV.__jsonhubKV) globalForKV.__jsonhubKV = kv;
