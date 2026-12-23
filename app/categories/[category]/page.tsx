import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostList } from "@/components/post-list";
import { getCategories, getPostsByCategory } from "@/lib/posts";
import { createPageMetadata } from "@/lib/site";

type CategoryPageProps = {
  params: Promise<{ category: string }>;
};

export function generateStaticParams() {
  return getCategories().map((category) => ({ category: category.name }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const name = decodeURIComponent(category);
  return createPageMetadata({
    title: `分类：${name}`,
    description: `「${name}」分类下的全部文章。`,
    path: `/categories/${encodeURIComponent(name)}`,
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const name = decodeURIComponent(category);
  const posts = getPostsByCategory(name);
  if (posts.length === 0) notFound();

  return (
    <div>
      <p className="text-sm text-zinc-500">
        <Link href="/tags" className="hover:text-zinc-950 dark:hover:text-zinc-50">
          全部标签与分类
        </Link>
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">{name}</h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">{posts.length} 篇文章</p>
      <div className="mt-8">
        <PostList posts={posts} />
      </div>
    </div>
  );
}
