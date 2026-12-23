import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { estimateImageSize } from "@/lib/images";

const contentDirectory = path.join(process.cwd(), "src", "content", "blog");
const extensions = [".mdx", ".md"];

export type Post = {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  category?: string;
  cover?: { src: string; width: number; height: number };
  content: string;
  readingMinutes: number;
};

export type PostSummary = Omit<Post, "content">;

function toIsoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value ?? "").slice(0, 10);
}

function toStringList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

/** 中文按约 400 字/分钟，英文按约 200 词/分钟估算。 */
export function estimateReadingMinutes(content: string): number {
  const text = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ");

  const cjk = text.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g)?.length ?? 0;
  const words = text
    .replace(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.ceil(cjk / 400 + words / 200));
}

function readPost(fileName: string): Post {
  const slug = fileName.replace(/\.(mdx|md)$/, "");
  const filePath = path.join(contentDirectory, fileName);
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);

  let cover: Post["cover"];
  if (data.cover) {
    const relative = String(data.cover).replace(/^\/images\//, "");
    const coverPath = path.join(process.cwd(), "public", "images", relative);
    if (fs.existsSync(coverPath)) {
      cover = {
        src: `/images/${relative.split(path.sep).join("/")}`,
        ...estimateImageSize(fs.readFileSync(coverPath)),
      };
    }
  }

  return {
    slug,
    title: String(data.title ?? slug),
    date: toIsoDate(data.date),
    description: String(data.description ?? ""),
    tags: toStringList(data.tags),
    category: data.category ? String(data.category) : undefined,
    cover,
    content,
    readingMinutes: estimateReadingMinutes(content),
  };
}

function readAllPosts(): Post[] {
  if (!fs.existsSync(contentDirectory)) return [];

  return fs
    .readdirSync(contentDirectory)
    .filter((fileName) => extensions.some((extension) => fileName.endsWith(extension)))
    .map(readPost)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

function toSummary({
  slug,
  title,
  date,
  description,
  tags,
  category,
  cover,
  readingMinutes,
}: Post): PostSummary {
  return { slug, title, date, description, tags, category, cover, readingMinutes };
}

export function getPosts(): PostSummary[] {
  return readAllPosts().map(toSummary);
}

export function getPost(slug: string): Post | undefined {
  return readAllPosts().find((post) => post.slug === slug);
}

export function getPostsByTag(tag: string): PostSummary[] {
  return getPosts().filter((post) => post.tags.includes(tag));
}

/** 按发布日期返回相邻文章：older 为更早的一篇，newer 为更新的一篇。 */
export function getAdjacentPosts(slug: string): { older?: PostSummary; newer?: PostSummary } {
  const posts = getPosts();
  const index = posts.findIndex((post) => post.slug === slug);
  if (index === -1) return {};
  return { newer: posts[index - 1], older: posts[index + 1] };
}

export function getPostsByCategory(category: string): PostSummary[] {
  return getPosts().filter((post) => post.category === category);
}

export function getTags(): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of getPosts()) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name, "zh"));
}

export function getCategories(): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of getPosts()) {
    if (!post.category) continue;
    counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name, "zh"));
}

export function formatDate(date: string): string {
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return date;
  return `${year}年${Number(month)}月${Number(day)}日`;
}
