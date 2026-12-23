import fs from "node:fs";
import path from "node:path";
import { getKvRest, kvCommand } from "@/lib/kv";

/**
 * 评论存储：与浏览量共用同一套 Redis/KV 配置（见 lib/kv.ts）。
 * 未配置 KV 时退回本地 JSON 文件，线上只读环境下写入会安全失败。
 */

export type Comment = {
  id: string;
  nickname: string;
  content: string;
  createdAt: string;
};

export type CommentInput = {
  nickname: string;
  content: string;
};

const NICKNAME_MAX = 20;
const CONTENT_MAX = 500;

const dataFile = path.join(process.cwd(), ".data", "comments.json");

function listKey(slug: string) {
  return `comments:${slug}`;
}

function readFileComments(): Record<string, Comment[]> {
  try {
    return JSON.parse(fs.readFileSync(dataFile, "utf8")) as Record<string, Comment[]>;
  } catch {
    return {};
  }
}

function writeFileComments(comments: Record<string, Comment[]>) {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(comments, null, 2));
}

/** 按时间倒序（最新在前）。 */
function sortNewestFirst(list: Comment[]): Comment[] {
  return [...list].sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
}

function parseJsonList(value: unknown): Comment[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        try {
          return JSON.parse(String(item)) as Comment;
        } catch {
          return null;
        }
      })
      .filter((item): item is Comment => Boolean(item && item.id && item.content));
  }
  return [];
}

const kv = getKvRest();

/** 读取一篇文章的评论（最新在前）。 */
export async function getComments(slug: string): Promise<Comment[]> {
  if (kv) {
    const result = await kvCommand(kv, ["LRANGE", listKey(slug), "0", "-1"]);
    return sortNewestFirst(parseJsonList(result));
  }
  return sortNewestFirst(readFileComments()[slug] ?? []);
}

/** 追加一条评论，返回写入后的评论。 */
export async function addComment(slug: string, comment: Comment): Promise<Comment> {
  if (kv) {
    await kvCommand(kv, ["LPUSH", listKey(slug), JSON.stringify(comment)]);
    return comment;
  }

  const all = readFileComments();
  all[slug] = [comment, ...(all[slug] ?? [])];
  writeFileComments(all);
  return comment;
}

/** 简单防刷：同一 slug + 昵称 + 内容在窗口期（秒）内只允许提交一次。 */
export async function isDuplicateSubmission(
  slug: string,
  nickname: string,
  content: string,
  windowSeconds = 30,
): Promise<boolean> {
  const fingerprint = `${nickname}\u0000${content}`;
  const key = `comments:lock:${slug}:${Buffer.from(fingerprint).toString("base64url").slice(0, 48)}`;

  if (kv) {
    // SET NX EX：键不存在才写入，返回 OK 表示这是窗口内的第一次提交
    const result = await kvCommand(kv, ["SET", key, "1", "NX", "EX", String(windowSeconds)]);
    return result === null;
  }

  const now = Date.now();
  const last = recentSubmissions.get(key) ?? 0;
  if (now - last < windowSeconds * 1000) return true;
  recentSubmissions.set(key, now);
  return false;
}

/** 本地模式下的防刷记录（进程内）。 */
const recentSubmissions = new Map<string, number>();

/**
 * 校验并清洗输入：去首尾空白、限制长度、转义 HTML 特殊字符。
 * 返回错误信息或清洗后的数据。
 */
export function validateComment(
  input: Partial<Record<"nickname" | "content", unknown>>,
): { error: string } | { value: CommentInput } {
  const rawNickname = typeof input.nickname === "string" ? input.nickname.trim() : "";
  const nickname = rawNickname.slice(0, NICKNAME_MAX) || "匿名读者";

  const content = typeof input.content === "string" ? input.content.trim() : "";
  if (!content) return { error: "评论内容不能为空。" };
  if (content.length > CONTENT_MAX) return { error: `评论内容最多 ${CONTENT_MAX} 字。` };

  return {
    value: {
      nickname: escapeHtml(nickname),
      content: escapeHtml(content),
    },
  };
}

/** 基础 XSS 防护：转义 HTML 特殊字符。 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
