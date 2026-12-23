import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  addComment,
  getComments,
  isDuplicateSubmission,
  validateComment,
} from "@/lib/comments";
import { getPost } from "@/lib/posts";

/**
 * GET  /api/comments?slug=...  读取评论（最新在前）
 * POST /api/comments?slug=...  提交评论 { nickname?, content }
 */

function slugFrom(request: Request): string | null {
  const slug = new URL(request.url).searchParams.get("slug")?.trim();
  if (!slug || !getPost(slug)) return null;
  return slug;
}

export async function GET(request: Request) {
  const slug = slugFrom(request);
  if (!slug) return NextResponse.json({ error: "文章不存在" }, { status: 404 });

  const comments = await getComments(slug);
  return NextResponse.json({ comments });
}

export async function POST(request: Request) {
  const slug = slugFrom(request);
  if (!slug) return NextResponse.json({ error: "文章不存在" }, { status: 404 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式不正确。" }, { status: 400 });
  }

  const input = (body ?? {}) as Partial<Record<"nickname" | "content", unknown>>;
  const result = validateComment(input);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });

  const { nickname, content } = result.value;
  if (await isDuplicateSubmission(slug, nickname, content)) {
    return NextResponse.json({ error: "刚刚已经提交过相同内容，请稍后再试。" }, { status: 429 });
  }

  const comment = {
    id: randomUUID(),
    nickname,
    content,
    createdAt: new Date().toISOString(),
  };

  try {
    await addComment(slug, comment);
  } catch {
    // 线上只读且未配置 KV 时无法持久化
    return NextResponse.json({ error: "评论暂时无法保存，请稍后再试。" }, { status: 503 });
  }

  return NextResponse.json({ comment }, { status: 201 });
}
