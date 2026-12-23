import type { MetadataRoute } from "next";
import { getCategories, getPosts, getTags } from "@/lib/posts";
import { siteConfig } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const latest = posts[0]?.date;

  const entries: MetadataRoute.Sitemap = [
    { url: siteConfig.url, changeFrequency: "daily", priority: 1, lastModified: latest },
    { url: `${siteConfig.url}/tags`, changeFrequency: "weekly", priority: 0.6, lastModified: latest },
    { url: `${siteConfig.url}/about`, changeFrequency: "monthly", priority: 0.4 },
  ];

  for (const post of posts) {
    entries.push({
      url: `${siteConfig.url}/posts/${post.slug}`,
      changeFrequency: "monthly",
      priority: 0.8,
      lastModified: post.date,
    });
  }

  for (const tag of getTags()) {
    entries.push({
      url: `${siteConfig.url}/tags/${encodeURIComponent(tag.name)}`,
      changeFrequency: "weekly",
      priority: 0.4,
    });
  }

  for (const category of getCategories()) {
    entries.push({
      url: `${siteConfig.url}/categories/${encodeURIComponent(category.name)}`,
      changeFrequency: "weekly",
      priority: 0.4,
    });
  }

  return entries;
}
