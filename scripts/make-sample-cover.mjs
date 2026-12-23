// 生成一张 1200x630 的渐变示例封面图（无第三方依赖）。
// 用法：node scripts/make-sample-cover.mjs
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const width = 1200;
const height = 630;
const raw = Buffer.alloc((width * 3 + 1) * height);

for (let y = 0; y < height; y += 1) {
  const row = y * (width * 3 + 1);
  raw[row] = 0;
  for (let x = 0; x < width; x += 1) {
    const t = (x / width + y / height) / 2;
    const i = row + 1 + x * 3;
    raw[i] = Math.round(24 + t * 40);
    raw[i + 1] = Math.round(24 + t * 60);
    raw[i + 2] = Math.round(30 + t * 90);
  }
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(zlib.crc32(body));
  return Buffer.concat([length, body, crc]);
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(width, 0);
ihdr.writeUInt32BE(height, 4);
ihdr[8] = 8;
ihdr[9] = 2;

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", zlib.deflateSync(raw)),
  chunk("IEND", Buffer.alloc(0)),
]);

const out = path.join(process.cwd(), "public", "images", "cover-sample.png");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, png);
console.log(`wrote ${out} (${(png.length / 1024).toFixed(1)} KB)`);
