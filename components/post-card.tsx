import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { PostSummary } from "@/lib/posts";

type PostCardProps = {
  post: PostSummary;
  /** 可选：点击标签时只做前端筛选，而不是跳转标签页 */
  onTagSelect?: (tag: string) => void;
  activeTag?: string | null;
};

/** 圆角卡片样式的文章条目，封面缩略图可选，没有封面时显示占位块。 */
export function PostCard({ post, onTagSelect, activeTag }: PostCardProps) {
  return (
    <article className="card-lift group h-full rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex gap-4 sm:gap-5">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden>·</span>
            <span>{post.readingMinutes} 分钟阅读</span>
            {post.category ? (
              <>
                <span aria-hidden>·</span>
                <span>{post.category}</span>
              </>
            ) : null}
          </p>
          <h2 className="mt-2 text-lg font-semibold leading-snug tracking-tight sm:text-xl">
            <Link
              href={`/posts/${post.slug}`}
              className="decoration-accent/50 underline-offset-4 group-hover:underline"
            >
              {post.title}
            </Link>
          </h2>
          {post.description ? (
            <p className="mt-2 line-clamp-3 text-sm leading-7 text-muted">{post.description}</p>
          ) : null}
          {post.tags.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <li key={tag}>
                  {onTagSelect ? (
                    <button
                      type="button"
                      onClick={() => onTagSelect(tag)}
                      aria-pressed={activeTag === tag}
                      className={`rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                        activeTag === tag
                          ? "border-accent bg-accent-soft text-foreground"
                          : "border-line text-muted hover:border-line-strong hover:text-foreground"
                      }`}
                    >
                      {tag}
                    </button>
                  ) : (
                    <Link
                      href={`/tags/${encodeURIComponent(tag)}`}
                      className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted transition-colors hover:border-line-strong hover:text-foreground"
                    >
                      {tag}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <Link
          href={`/posts/${post.slug}`}
          aria-hidden
          tabIndex={-1}
          className="relative hidden h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-muted sm:block"
        >
          {post.cover ? (
            <Image
              src={post.cover.src}
              alt=""
              fill
              sizes="96px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            />
          ) : (
            // 无封面占位：低饱和暖色几何块
            <span className="absolute inset-0 flex items-center justify-center">
              <span
                aria-hidden
                className="h-10 w-10 rounded-full bg-linear-to-br from-accent/25 to-accent-soft"
              />
              <span
                aria-hidden
                className="absolute right-2 bottom-2 h-6 w-6 rounded-full border border-accent/30"
              />
            </span>
          )}
        </Link>
      </div>
    </article>
  );
}
