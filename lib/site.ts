import type { Metadata } from "next";

export const siteConfig = {
  name: "拾记",
  description: "记录阅读、写作和日常思考的个人博客。",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "zh-CN",
};

type PageMetadataInput = {
  title: string;
  description?: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  tags?: string[];
  /** 该页面的专属 RSS，默认使用全站 /rss.xml */
  rssPath?: string;
};

/**
 * 页面级 metadata。Next.js 的 alternates / openGraph 字段是整体覆盖而非合并，
 * 所以每个页面都用这个函数同时带上 canonical、RSS 订阅链接和社交分享字段。
 */
export function createPageMetadata({
  title,
  description = siteConfig.description,
  path,
  type = "website",
  publishedTime,
  tags,
  rssPath = "/rss.xml",
}: PageMetadataInput): Metadata {
  const fullTitle = path === "/" ? title : `${title} · ${siteConfig.name}`;

  return {
    title,
    description,
    alternates: {
      canonical: path,
      types: {
        "application/rss+xml": [{ url: rssPath, title: `${siteConfig.name} RSS` }],
      },
    },
    openGraph: {
      type,
      locale: "zh_CN",
      siteName: siteConfig.name,
      title: fullTitle,
      description,
      url: path,
      ...(type === "article" && publishedTime ? { publishedTime, tags } : {}),
    },
    twitter: {
      card: "summary",
      title: fullTitle,
      description,
    },
  };
}
