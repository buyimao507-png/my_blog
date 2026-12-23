import type { Metadata } from "next";
import { PostExplorer } from "@/components/post-explorer";
import { WarmBanner } from "@/components/warm-banner";
import { getPosts, getTags } from "@/lib/posts";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "最新文章",
  description: "拾记的最新文章，按发布日期从新到旧排列。",
  path: "/",
});

export default function HomePage() {
  const posts = getPosts();
  const tags = getTags();

  return (
    <div className="space-y-8">
      <WarmBanner
        title="把日子读慢一点"
        subtitle="阅读笔记、写作草稿和日常里值得留下的片段，都收在这里。"
        count={posts.length}
      />
      <PostExplorer posts={posts} tags={tags} />
    </div>
  );
}
