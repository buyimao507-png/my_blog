import Image from "next/image";
import Link from "next/link";
import { formatDate, type PostSummary } from "@/lib/posts";

export function PostList({ posts }: { posts: PostSummary[] }) {
  if (posts.length === 0) {
    return <p className="text-zinc-500">这里还没有文章。</p>;
  }

  return (
    <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
      {posts.map((post) => (
        <li key={post.slug} className="py-6 first:pt-0">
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
                  className="h-auto w-full rounded-lg"
                  sizes="(max-width: 768px) 100vw, 720px"
                />
              </Link>
            ) : null}
            <p className="mt-2 leading-7 text-zinc-600 dark:text-zinc-400">{post.description}</p>
            {post.tags.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <li key={tag}>
                    <Link
                      href={`/tags/${encodeURIComponent(tag)}`}
                      className="rounded-full border border-zinc-200 px-2.5 py-0.5 text-xs text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-300"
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
