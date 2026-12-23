import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { PostSummary } from "@/lib/posts";

export function PostList({ posts }: { posts: PostSummary[] }) {
  if (posts.length === 0) {
    return <p className="text-muted">这里还没有文章。</p>;
  }

  return (
    <ul className="grid gap-4">
      {posts.map((post) => (
        <li key={post.slug}>
          <article className="card-lift h-full rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span aria-hidden>·</span>
              <span>{post.readingMinutes} 分钟阅读</span>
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
            <h2 className="mt-2 text-xl font-semibold tracking-tight">
              <Link href={`/posts/${post.slug}`} className="hover:underline">
                {post.title}
              </Link>
            </h2>
            {post.cover ? (
              <Link href={`/posts/${post.slug}`} className="mt-3 block">
                <Image
                  src={post.cover.src}
                  alt=""
                  width={post.cover.width}
                  height={post.cover.height}
                  className="h-auto w-full rounded-xl border border-line"
                  sizes="(max-width: 768px) 100vw, 720px"
                />
              </Link>
            ) : null}
            <p className="mt-2 text-sm leading-7 text-muted">{post.description}</p>
            {post.tags.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <li key={tag}>
                    <Link
                      href={`/tags/${encodeURIComponent(tag)}`}
                      className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted transition-colors hover:border-line-strong hover:text-foreground"
                    >
                      {tag}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </article>
        </li>
      ))}
    </ul>
  );
}
