import type { Metadata } from "next";
import { PostList } from "@/components/post-list";
import { getPosts } from "@/lib/posts";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "最新文章",
  description: "拾记的最新文章，按发布日期从新到旧排列。",
  path: "/",
});

export default function HomePage() {
  const posts = getPosts();

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">最新文章</h1>
      <p className="mt-3 leading-7 text-zinc-600 dark:text-zinc-400">
        最近写下来的 {posts.length} 篇，按日期从新到旧排列。
      </p>
      <div className="mt-8">
        <PostList posts={posts} />
      </div>
    </div>
  );
}
