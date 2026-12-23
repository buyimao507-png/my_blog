// 生成 OG 分享图用的中文字体子集。
// 用法：node scripts/build-og-font.mjs
// 收集文章标题、标签、分类和固定文案里出现的字符，只下载这些字形。
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const contentDir = path.join(process.cwd(), "src", "content", "blog");
const outDir = path.join(process.cwd(), "assets", "og");
const fixedText = "拾记文章分钟阅读标签分类关于首页最新下一篇记录阅读写作和日常思考的个人博客";

const chars = new Set(fixedText.split(""));
for (const file of fs.readdirSync(contentDir)) {
  const { data } = matter(fs.readFileSync(path.join(contentDir, file), "utf8"));
  for (const value of [data.title, data.description, data.category, ...(data.tags ?? [])]) {
    for (const char of String(value ?? "")) chars.add(char);
  }
}

const text = [...chars].join("");
const weights = [
  { weight: 400, file: "NotoSansSC-Regular-subset.ttf" },
  { weight: 700, file: "NotoSansSC-Bold-subset.ttf" },
];

fs.mkdirSync(outDir, { recursive: true });

for (const { weight, file } of weights) {
  const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(cssUrl, { headers: { "User-Agent": "Mozilla/5.0" } })).text();
  const fontUrl = css.match(/url\((https:[^)]+)\)/)?.[1];
  if (!fontUrl) throw new Error(`No font URL in CSS for weight ${weight}`);
  const data = Buffer.from(await (await fetch(fontUrl)).arrayBuffer());
  fs.writeFileSync(path.join(outDir, file), data);
  console.log(`${file}: ${(data.length / 1024).toFixed(1)} KB, ${chars.size} glyphs`);
}
