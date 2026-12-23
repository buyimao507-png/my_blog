/**
 * 共享的 Redis / KV 访问层：与 lib/views.ts 使用同一套环境变量，
 * 供评论等其他功能复用，避免各处重复解析配置。
 */

export type KvRest = {
  url: string;
  token: string;
};

/** 读取 Vercel KV / Upstash 集成注入的 REST 配置；未配置时返回 null。 */
export function getKvRest(): KvRest | null {
  const url =
    process.env.KV_REST_API_URL ??
    process.env.UPSTASH_REDIS_REST_URL ??
    process.env.STORAGE_KV_REST_API_URL;
  const token =
    process.env.KV_REST_API_TOKEN ??
    process.env.UPSTASH_REDIS_REST_TOKEN ??
    process.env.STORAGE_KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url, token };
}

/** 执行一条 Redis 命令（Upstash REST 协议），返回 result 字段。 */
export async function kvCommand(config: KvRest, args: string[]): Promise<unknown> {
  const response = await fetch(config.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Redis 请求失败：${response.status}`);
  const payload = (await response.json()) as { result?: unknown };
  return payload.result;
}
