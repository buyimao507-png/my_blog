import fs from "node:fs";
import path from "node:path";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

function readFont(file: string) {
  return fs.readFileSync(path.join(process.cwd(), "assets", "og", file));
}

export function getOgFonts() {
  return [
    {
      name: "Noto Sans SC",
      data: readFont("NotoSansSC-Regular-subset.ttf"),
      style: "normal" as const,
      weight: 400 as const,
    },
    {
      name: "Noto Sans SC",
      data: readFont("NotoSansSC-Bold-subset.ttf"),
      style: "normal" as const,
      weight: 700 as const,
    },
  ];
}
