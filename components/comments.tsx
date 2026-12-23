"use client";

import { useCallback, useId, useState } from "react";
import type { Comment } from "@/lib/comments";

type CommentsProps = {
  slug: string;
  initialComments: Comment[];
};

const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Shanghai",
});

function formatTime(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : dateFormatter.format(date);
}

/** 文章详情页底部的极简评论区，风格与站点暖米色主题一致。 */
export function Comments({ slug, initialComments }: CommentsProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [nickname, setNickname] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nicknameId = useId();
  const contentId = useId();
  const endpoint = `/api/comments?slug=${encodeURIComponent(slug)}`;

  const load = useCallback(async () => {
    const response = await fetch(endpoint, { cache: "no-store" });
    if (!response.ok) throw new Error(String(response.status));
    const data = (await response.json()) as { comments?: Comment[] };
    setComments(data.comments ?? []);
  }, [endpoint]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, content }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "提交失败，请稍后再试。");
      setContent("");
      await load();
    } catch (cause) {
      setError(cause instanceof Error && cause.message ? cause.message : "提交失败，请稍后再试。");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted/80 focus:border-accent";

  return (
    <section aria-labelledby="comments-heading" className="mt-14 border-t border-line pt-8">
      <h2 id="comments-heading" className="text-lg font-semibold tracking-tight">
        评论（{comments.length}）
      </h2>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <div>
          <label htmlFor={nicknameId} className="mb-1.5 block text-xs text-muted">
            昵称
          </label>
          <input
            id={nicknameId}
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            maxLength={20}
            placeholder="匿名读者"
            className={inputClass}
            autoComplete="nickname"
          />
        </div>
        <div>
          <label htmlFor={contentId} className="mb-1.5 block text-xs text-muted">
            评论
          </label>
          <textarea
            id={contentId}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            required
            maxLength={500}
            rows={4}
            placeholder="写下你的想法…"
            className={`${inputClass} resize-y leading-7`}
          />
          <p className="mt-1 text-right text-xs text-muted">{content.length}/500</p>
        </div>

        {error ? (
          <p role="alert" className="text-sm text-red-700 dark:text-red-400">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting || content.trim().length === 0}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#17140f]"
        >
          {submitting ? (
            <>
              <span
                aria-hidden
                className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
              发布中…
            </>
          ) : (
            "发布评论"
          )}
        </button>
      </form>

      <ul className="mt-8 space-y-5">
        {comments.length === 0 ? (
          <li className="rounded-2xl border border-dashed border-line px-5 py-8 text-center text-sm text-muted">
            还没有评论，来聊聊你的想法吧。
          </li>
        ) : (
          comments.map((comment) => (
            <li key={comment.id} className="border-b border-line/70 pb-5 last:border-0 last:pb-0">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                <span className="font-medium text-foreground">{comment.nickname}</span>
                <span aria-hidden>·</span>
                <time dateTime={comment.createdAt}>{formatTime(comment.createdAt)}</time>
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-foreground/90">
                {comment.content}
              </p>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
