import { siteConfig } from "@/lib/site";
import type { PostSummary } from "@/lib/posts";

export function escapeXml(value: string): string {
  return value.replace(/[<>&'"]/g, (character) => {
    switch (character) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      default:
        return "&quot;";
    }
  });
}

type FeedItem = Pick<PostSummary, "slug" | "title" | "description" | "date" | "tags">;

type FeedOptions = {
  title: string;
  description: string;
  /** 订阅源自身体路径，例如 /rss.xml 或 /tags/阅读/rss.xml */
  feedPath: string;
  items: FeedItem[];
};

export function buildRssResponse({ title, description, feedPath, items }: FeedOptions): Response {
  const feedUrl = `${siteConfig.url}${encodeURI(feedPath)}`;
  const lastBuildDate = items[0]?.date ?? "1970-01-01";

  const entries = items
    .map((post) => {
      const url = `${siteConfig.url}/posts/${post.slug}`;
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(post.description)}</description>
      <pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate>
${post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`).join("\n")}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xml:lang="zh-CN">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(siteConfig.url)}</link>
    <description>${escapeXml(description)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date(`${lastBuildDate}T00:00:00Z`).toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
${entries}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
