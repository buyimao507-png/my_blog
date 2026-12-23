"use client";

import { useEffect, useState } from "react";

/**
 * 详情页浏览量：挂载时调用 POST 计数接口，每打开一次页面加 1。
 * 初始值由服务端渲染传入，避免闪烁。
 */
export function ViewCounter({ slug, initialViews }: { slug: string; initialViews: number }) {
  const [views, setViews] = useState(initialViews);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function count() {
      try {
        const response = await fetch(`/api/views/${encodeURIComponent(slug)}`, {
          method: "POST",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(String(response.status));
        const data = (await response.json()) as { views?: number };
        if (typeof data.views === "number") setViews(data.views);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    void count();
    return () => controller.abort();
  }, [slug]);

  return (
    <span
      className="inline-flex items-center gap-1"
      title={failed ? "当前部署未配置持久化存储，计数可能不准" : undefined}
    >
      <svg
        className="h-3.5 w-3.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
      <span aria-live="polite">{views} 次浏览</span>
    </span>
  );
}
