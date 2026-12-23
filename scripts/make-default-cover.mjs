// 生成默认封面图 public/images/cover-default.png（暖色纸感底 + 同心圆几何）
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const output = path.join(process.cwd(), "public", "images", "cover-default.png");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#faf1e4"/>
      <stop offset="0.55" stop-color="#f4e6d3"/>
      <stop offset="1" stop-color="#efdcc6"/>
    </linearGradient>
    <linearGradient id="disc" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#d9a377" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#c4814f" stop-opacity="0.55"/>
    </linearGradient>
  </defs>
  <rect width="480" height="320" fill="url(#bg)"/>
  <circle cx="392" cy="64" r="104" fill="url(#disc)"/>
  <circle cx="122" cy="252" r="78" fill="none" stroke="#a86f45" stroke-opacity="0.35" stroke-width="1.5"/>
  <circle cx="122" cy="252" r="46" fill="#e9d3ba" fill-opacity="0.5"/>
  <path d="M0 236 C 120 196, 300 300, 480 224 L 480 320 L 0 320 Z" fill="#e7cdb1" fill-opacity="0.55"/>
  <circle cx="272" cy="150" r="6" fill="#a86f45" fill-opacity="0.5"/>
</svg>`;

fs.mkdirSync(path.dirname(output), { recursive: true });
await sharp(Buffer.from(svg)).png().toFile(output);
console.log(`已生成 ${path.relative(process.cwd(), output)}`);
