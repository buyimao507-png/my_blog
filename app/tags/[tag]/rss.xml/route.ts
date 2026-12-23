import { getPostsByTag, getTags } from "@/lib/posts";
import { buildRssResponse } from "@/lib/feed";

type RouteContext = {
  params: Promise<{ tag: string }>;
};

export function generateStaticParams() {
  return getTags().map((tag) => ({ tag: tag.name }));
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { tag } = await params;
  const name = decodeURIComponent(tag);

  return buildRssResponse({
    title: `拾记 · 标签：${name}`,
    description: `带有「${name}」标签的全部文章。`,
    feedPath: `/tags/${tag}/rss.xml`,
    items: getPostsByTag(name),
  });
}
