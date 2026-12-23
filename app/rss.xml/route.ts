import { getPosts } from "@/lib/posts";
import { siteConfig } from "@/lib/site";
import { buildRssResponse } from "@/lib/feed";

export function GET() {
  return buildRssResponse({
    title: siteConfig.name,
    description: siteConfig.description,
    feedPath: "/rss.xml",
    items: getPosts(),
  });
}
