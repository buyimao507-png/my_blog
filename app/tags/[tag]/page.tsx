import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostList } from "@/components/post-list";
import { getPostsByTag, getTags } from "@/lib/posts";
import { createPageMetadata } from "@/lib/site";

type TagPageProps = {
  params: Promise<{ tag: string }>;
};

export function generateStaticParams() {
  return getTags().map((tag) => ({ tag: tag.name }));
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const { tag } = await params;
  const name = decodeURIComponent(tag);
  return createPageMetadata({
    title: `标签：${name}`,
    description: `带有「${name}」标签的全部文章。`,
    path: `/tags/${encodeURIComponent(name)}`,
    rssPath: `/tags/${encodeURIComponent(name)}/rss.xml`,
  });
}

export default async function TagPage({ params }: TagPageProps) {
  const { tag } = await params;
  const name = decodeURIComponent(tag);
  const posts = getPostsByTag(name);
  if (posts.length === 0) notFound();

  return (
    <div>
      <p className="text-sm text-zinc-500">
        <Link href="/tags" className="hover:text-zinc-950 dark:hover:text-zinc-50">
          全部标签
        </Link>
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">{name}</h1>
      <p className="mt-3 flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
        <span>{posts.length} 篇文章</span>
        <span aria-hidden>·</span>
        <a
          href={`/tags/${encodeURIComponent(name)}/rss.xml`}
          className="text-sm underline underline-offset-4 hover:text-zinc-950 dark:hover:text-zinc-50"
        >
          RSS
        </a>
      </p>
      <div className="mt-8">
        <PostList posts={posts} />
      </div>
    </div>
  );
}
