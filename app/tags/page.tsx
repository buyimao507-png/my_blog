import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getTags } from "@/lib/posts";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "标签与分类",
  description: "按标签和分类浏览拾记的全部文章。",
  path: "/tags",
});

export default function TagsPage() {
  const tags = getTags();
  const categories = getCategories();

  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">标签与分类</h1>
        <p className="mt-3 leading-7 text-zinc-600 dark:text-zinc-400">
          一篇文章属于一个分类，可以带多个标签。
        </p>
      </div>
      <section>
        <h2 className="text-lg font-medium">分类</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {categories.map((category) => (
            <li key={category.name}>
              <Link
                href={`/categories/${encodeURIComponent(category.name)}`}
                className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-3 py-1.5 text-sm hover:border-zinc-400 dark:border-zinc-700"
              >
                {category.name}
                <span className="text-zinc-500">{category.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-lg font-medium">标签</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag.name}>
              <Link
                href={`/tags/${encodeURIComponent(tag.name)}`}
                className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-3 py-1.5 text-sm hover:border-zinc-400 dark:border-zinc-700"
              >
                {tag.name}
                <span className="text-zinc-500">{tag.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
