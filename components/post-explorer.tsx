"use client";

import Link from "next/link";
import { useDeferredValue, useId, useMemo, useState } from "react";
import { PostCard } from "@/components/post-card";
import type { PostSummary } from "@/lib/posts";

type TagCount = { name: string; count: number };

type PostExplorerProps = {
  posts: PostSummary[];
  tags: TagCount[];
};

function normalize(value: string) {
  return value.trim().toLowerCase();
}

/**
 * 首页主体：桌面端左侧文章列表 + 右侧侧边栏，移动端上下堆叠。
 * 搜索与标签筛选都是前端行为，不改变路由。
 */
export function PostExplorer({ posts, tags }: PostExplorerProps) {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);
  const searchId = useId();

  const visiblePosts = useMemo(() => {
    const needle = normalize(deferredQuery);
    return posts.filter((post) => {
      if (activeTag && !post.tags.includes(activeTag)) return false;
      if (!needle) return true;
      const haystack = [post.title, post.description, post.category ?? "", ...post.tags]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [posts, deferredQuery, activeTag]);

  const isFiltering = Boolean(activeTag) || deferredQuery.trim().length > 0;

  function toggleTag(tag: string) {
    setActiveTag((current) => (current === tag ? null : tag));
  }

  function reset() {
    setQuery("");
    setActiveTag(null);
  }

  const tagButtonClass = (tag: string) =>
    `inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors ${
      activeTag === tag
        ? "border-accent bg-accent-soft text-foreground"
        : "border-line text-muted hover:border-line-strong hover:text-foreground"
    }`;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start lg:gap-12">
      <section aria-labelledby="latest-posts-heading" className="min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="latest-posts-heading" className="text-xl font-semibold tracking-tight">
              最新文章
            </h2>
            <p className="mt-1 text-sm text-muted" aria-live="polite">
              {isFiltering
                ? `筛选出 ${visiblePosts.length} 篇 / 共 ${posts.length} 篇`
                : `最近写下来的 ${posts.length} 篇，按日期从新到旧排列。`}
            </p>
          </div>
          {isFiltering ? (
            <button
              type="button"
              onClick={reset}
              className="rounded-full border border-line px-3 py-1 text-xs text-muted transition-colors hover:border-line-strong hover:text-foreground"
            >
              清除筛选
            </button>
          ) : null}
        </div>

        {/* 移动端：搜索框与标签快捷筛选放在列表上方 */}
        <div className="mt-4 space-y-3 lg:hidden">
          <label htmlFor={`${searchId}-mobile`} className="sr-only">
            搜索文章
          </label>
          <input
            id={`${searchId}-mobile`}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索标题、标签或摘要"
            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none placeholder:text-muted/80 focus:border-accent"
          />
          {tags.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <li key={tag.name}>
                  <button
                    type="button"
                    onClick={() => toggleTag(tag.name)}
                    aria-pressed={activeTag === tag.name}
                    className={tagButtonClass(tag.name)}
                  >
                    {tag.name}
                    <span className="opacity-60">{tag.count}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {visiblePosts.length > 0 ? (
          <ul className="mt-6 grid gap-4">
            {visiblePosts.map((post) => (
              <li key={post.slug}>
                <PostCard post={post} onTagSelect={toggleTag} activeTag={activeTag} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-line px-6 py-12 text-center">
            <p className="text-sm text-muted">没有匹配的文章，换个关键词或标签试试。</p>
            <button
              type="button"
              onClick={reset}
              className="mt-3 rounded-full border border-line px-3 py-1 text-xs text-muted transition-colors hover:border-line-strong hover:text-foreground"
            >
              清除筛选
            </button>
          </div>
        )}
      </section>

      <aside aria-label="侧边栏" className="space-y-4 lg:sticky lg:top-20">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <label htmlFor={searchId} className="mb-2 block text-xs tracking-wide text-muted">
            搜索
          </label>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="标题、标签或摘要…"
            className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm outline-none placeholder:text-muted/80 focus:border-accent"
          />
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-sm font-medium tracking-wide text-muted">关于我</h2>
          <p className="mt-3 text-sm leading-7">
            你好，我是拾记的作者。这里记录阅读、写作和日常思考，也顺手写一点前端笔记。
          </p>
          <Link
            href="/about"
            className="mt-3 inline-flex text-sm text-accent underline-offset-4 hover:underline"
          >
            了解更多 →
          </Link>
        </div>

        {tags.length > 0 ? (
          <div className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium tracking-wide text-muted">标签</h2>
              {activeTag ? (
                <button
                  type="button"
                  onClick={() => setActiveTag(null)}
                  className="text-xs text-muted hover:text-foreground"
                >
                  重置
                </button>
              ) : null}
            </div>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <li key={tag.name}>
                  <button
                    type="button"
                    onClick={() => toggleTag(tag.name)}
                    aria-pressed={activeTag === tag.name}
                    className={tagButtonClass(tag.name)}
                  >
                    {tag.name}
                    <span className="opacity-60">{tag.count}</span>
                  </button>
                </li>
              ))}
            </ul>
            <Link
              href="/tags"
              className="mt-4 inline-flex text-xs text-muted hover:text-foreground"
            >
              全部标签与分类 →
            </Link>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
