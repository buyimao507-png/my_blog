import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MdxContent } from "@/components/mdx-content-renderer";
import { PostNav } from "@/components/post-nav";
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

  return (
    <article>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-500">
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span aria-hidden>·</span>
        <span>{post.readingMinutes} 分钟阅读</span>
        {post.category ? (
          <>
            <span aria-hidden>·</span>
            <Link
              href={`/categories/${encodeURIComponent(post.category)}`}
              className="hover:text-zinc-950 dark:hover:text-zinc-50"
            >
              {post.category}
            </Link>
          </>
        ) : null}
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance">{post.title}</h1>
      {post.cover ? (
        <Image
          src={post.cover.src}
          alt=""
          width={post.cover.width}
          height={post.cover.height}
          priority
          className="mt-6 h-auto w-full rounded-lg"
          sizes="(max-width: 768px) 100vw, 720px"
        />
      ) : null}
      {post.tags.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <li key={tag}>
              <Link
                href={`/tags/${encodeURIComponent(tag)}`}
                className="rounded-full border border-zinc-200 px-3 py-1 text-sm text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-300"
              >
                {tag}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="post-body mt-8 text-[17px] tracking-[0.01em] text-zinc-800 dark:text-zinc-200">
        <MdxContent source={post.content} />
      </div>
      <PostNav {...getAdjacentPosts(post.slug)} />
    </article>
  );
}
