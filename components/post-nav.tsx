import Link from "next/link";
import type { PostSummary } from "@/lib/posts";
import { formatDate } from "@/lib/posts";

type Direction = {
  post?: PostSummary;
  label: string;
};

function NavItem({ post, label, align }: Direction & { align: "left" | "right" }) {
  if (!post) return <span aria-hidden className="hidden sm:block" />;

  return (
    <Link
      href={`/posts/${post.slug}`}
      className={`group flex flex-col gap-1 rounded-lg border border-zinc-200 p-4 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600 ${
        align === "right" ? "text-right sm:items-end" : ""
      }`}
    >
      <span className="text-xs text-zinc-500">
        {label} · {formatDate(post.date)}
      </span>
      <span className="font-medium leading-snug group-hover:underline">{post.title}</span>
    </Link>
  );
}

export function PostNav({ older, newer }: { older?: PostSummary; newer?: PostSummary }) {
  if (!older && !newer) return null;

  return (
    <nav aria-label="文章导航" className="mt-14 grid gap-3 border-t border-zinc-200 pt-8 sm:grid-cols-2 dark:border-zinc-800">
      <NavItem post={older} label="上一篇" align="left" />
      <NavItem post={newer} label="下一篇" align="right" />
    </nav>
  );
}
