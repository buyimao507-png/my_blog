import fs from "node:fs";
import path from "node:path";

/**
 * 浏览量存储：优先使用 Vercel KV / Upstash Redis（配置了环境变量时），
 * 否则退回本地 JSON 文件。
 *
 * 注意：Vercel 的函数文件系统是只读的（/var/task），文件模式只在本地开发有效，
 * 线上持久计数需要配置 KV_REST_API_URL 与 KV_REST_API_TOKEN。
 */

export type ViewStore = {
  mode: "redis" | "file";
  get: (slug: string) => Promise<number>;
  increment: (slug: string) => Promise<number>;
};

const dataFile = path.join(process.cwd(), ".data", "views.json");

function readFileCounts(): Record<string, number> {
  try {
    return JSON.parse(fs.readFileSync(dataFile, "utf8")) as Record<string, number>;
  } catch {
    return {};
  }
}

function writeFileCounts(counts: Record<string, number>) {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(counts, null, 2));
}

function fileStore(): ViewStore {
  return {
    mode: "file",
    async get(slug) {
      return readFileCounts()[slug] ?? 0;
    },
    async increment(slug) {
      const counts = readFileCounts();
      const next = (counts[slug] ?? 0) + 1;
      counts[slug] = next;
      try {
        writeFileCounts(counts);
      } catch {
        // Vercel 线上文件系统只读：返回当前值而不是报错
        return counts[slug] - 1;
      }
      return next;
    },
  };
}

function redisStore(url: string, token: string): ViewStore {
  const key = (slug: string) => `views:${slug}`;

  async function command(args: string[]): Promise<unknown> {
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`Redis 请求失败：${response.status}`);
    const payload = (await response.json()) as { result?: unknown };
    return payload.result;
  }

  return {
    mode: "redis",
    async get(slug) {
      const result = await command(["GET", key(slug)]);
      return Number(result ?? 0);
    },
    async increment(slug) {
      const result = await command(["INCR", key(slug)]);
      return Number(result ?? 0);
    },
  };
}

export function getViewStore(): ViewStore {
  // 兼容 Vercel KV / Upstash 集成写入的不同变量名
  const url =
    process.env.KV_REST_API_URL ??
    process.env.UPSTASH_REDIS_REST_URL ??
    process.env.STORAGE_KV_REST_API_URL;
  const token =
    process.env.KV_REST_API_TOKEN ??
    process.env.UPSTASH_REDIS_REST_TOKEN ??
    process.env.STORAGE_KV_REST_API_TOKEN;
  if (url && token) return redisStore(url, token);
  return fileStore();
}
