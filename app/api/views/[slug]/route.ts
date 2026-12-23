import { NextResponse } from "next/server";
import { getPost } from "@/lib/posts";
import { getViewStore } from "@/lib/views";

/**
 * POST /api/views/[slug]：把一篇文章的浏览量加 1 并返回最新值。
 * GET：只读取当前值，不增加。
 */
export async function POST(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!getPost(slug)) {
    return NextResponse.json({ error: "文章不存在" }, { status: 404 });
  }

  const views = await getViewStore().increment(slug);
  return NextResponse.json({ views });
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const views = await getViewStore().get(slug);
  return NextResponse.json({ views });
}
