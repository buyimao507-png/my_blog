import { ImageResponse } from "next/og";
import { getOgFonts, ogContentType, ogSize } from "@/lib/og";
import { formatDate, getPost } from "@/lib/posts";
import { siteConfig } from "@/lib/site";

export const alt = "文章分享图";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  const title = post?.title ?? siteConfig.name;
  const meta = post ? `${formatDate(post.date)} · ${post.readingMinutes} 分钟阅读` : siteConfig.description;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "#09090b",
          color: "#fafafa",
          fontFamily: "Noto Sans SC",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#a1a1aa" }}>{siteConfig.name}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 700, lineHeight: 1.25, maxWidth: 1000 }}>
            {title}
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#a1a1aa" }}>{meta}</div>
        </div>
        <div style={{ display: "flex", height: 6, width: 120, background: "#fafafa", borderRadius: 3 }} />
      </div>
    ),
    { ...size, fonts: getOgFonts() },
  );
}
