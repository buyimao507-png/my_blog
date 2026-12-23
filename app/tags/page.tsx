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
        <p className="mt-3 leading-7 text-muted">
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
                className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm hover:border-line-strong "
              >
                {category.name}
                <span className="text-muted">{category.count}</span>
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
                className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm hover:border-line-strong "
              >
                {tag.name}
                <span className="text-muted">{tag.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
