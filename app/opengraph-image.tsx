import { ImageResponse } from "next/og";
import { getOgFonts, ogContentType, ogSize } from "@/lib/og";
import { siteConfig } from "@/lib/site";

export const alt = `${siteConfig.name} · ${siteConfig.description}`;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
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
        <div style={{ display: "flex", fontSize: 30, color: "#a1a1aa" }}>{siteConfig.url.replace(/^https?:\/\//, "")}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize: 96, fontWeight: 700 }}>{siteConfig.name}</div>
          <div style={{ display: "flex", fontSize: 36, color: "#a1a1aa", maxWidth: 900 }}>
            {siteConfig.description}
          </div>
        </div>
        <div style={{ display: "flex", height: 6, width: 120, background: "#fafafa", borderRadius: 3 }} />
      </div>
    ),
    { ...size, fonts: getOgFonts() },
  );
}
