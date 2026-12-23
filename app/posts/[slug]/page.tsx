import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MdxContent } from "@/components/mdx-content-renderer";
import { PostNav } from "@/components/post-nav";
import { ViewCounter } from "@/components/view-counter";
import { formatDate, getAdjacentPosts, getPost, getPosts } from "@/lib/posts";
import { createPageMetadata } from "@/lib/site";
import { getViewStore } from "@/lib/views";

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
  const initialViews = await getViewStore().get(slug);

  return (
    <article>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span aria-hidden>·</span>
        <span>{post.readingMinutes} 分钟阅读</span>
        <span aria-hidden>·</span>
        <ViewCounter slug={post.slug} initialViews={initialViews} />
        {post.category ? (
          <>
            <span aria-hidden>·</span>
            <Link
              href={`/categories/${encodeURIComponent(post.category)}`}
              className="hover:text-foreground"
            >
              {post.category}
            </Link>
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
      {post.tags.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <li key={tag}>
              <Link
                href={`/tags/${encodeURIComponent(tag)}`}
                className="rounded-full border border-line px-3 py-1 text-sm text-muted transition-colors hover:border-line-strong hover:text-foreground"
              >
                {tag}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="post-body mt-8 text-[17px] tracking-[0.01em] text-foreground/90">
        <MdxContent source={post.content} />
      </div>
      <PostNav {...getAdjacentPosts(post.slug)} />
    </article>
  );
}
