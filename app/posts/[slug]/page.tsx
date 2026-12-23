import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MdxContent } from "@/components/mdx-content-renderer";
import { PostComments } from "@/components/post-comments";
import { PostNav } from "@/components/post-nav";
import { PostViews } from "@/components/post-views";
import { formatDate, getAdjacentPosts, getPost, getPosts } from "@/lib/posts";
import { createPageMetadata } from "@/lib/site";

type PostPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "文章未找到" };
  return createPageMetadata({
    title: post.title,
    description: post.description,
    path: `/posts/${post.slug}`,
    type: "article",
    publishedTime: post.date,
    tags: post.tags,
  });
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  // 标签 + 分类去重后按同一组顺序展示，避免重复出现
  const metaTags = post.category
    ? [...new Set([...post.tags, post.category])]
    : post.tags;

  return (
    <article>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm text-muted">
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span aria-hidden>·</span>
        <span>{post.readingMinutes} 分钟阅读</span>
        <span aria-hidden>·</span>
        <Suspense fallback={<span className="text-xs">0 次浏览</span>}>
          <PostViews slug={post.slug} />
        </Suspense>
        {metaTags.length > 0 ? (
          <>
            <span aria-hidden>·</span>
            <span className="flex flex-wrap items-center gap-1.5">
              {metaTags.map((tag) => (
                <Link
                  key={tag}
                  href={
                    tag === post.category
                      ? `/categories/${encodeURIComponent(tag)}`
                      : `/tags/${encodeURIComponent(tag)}`
                  }
                  className="rounded-full border border-line px-2 py-0.5 text-xs text-muted transition-colors hover:border-line-strong hover:text-foreground"
                >
                  {tag}
                </Link>
              ))}
            </span>
          </>
        ) : null}
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance">{post.title}</h1>
      {post.cover && !post.coverFromContent ? (
        <Image
          src={post.cover.src}
          alt=""
          width={post.cover.width}
          height={post.cover.height}
          priority
          className="mt-6 h-auto w-full rounded-xl border border-line"
          sizes="(max-width: 768px) 100vw, 720px"
        />
      ) : null}
      <div className="post-body mt-8 text-[17px] tracking-[0.01em] text-foreground/90">
        <MdxContent source={post.content} />
      </div>
      <PostNav {...getAdjacentPosts(post.slug)} />
      <Suspense fallback={null}>
        <PostComments slug={post.slug} />
      </Suspense>
    </article>
  );
}
