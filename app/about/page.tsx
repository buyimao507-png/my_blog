import type { Metadata } from "next";
import Link from "next/link";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "关于",
  description: "关于拾记：一个记录阅读、写作和日常思考的个人博客。",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="space-y-5 text-[17px] leading-8">
      <h1 className="text-3xl font-semibold tracking-tight">关于</h1>
      <p>
        拾记是一个个人博客，用来放读书笔记、写作草稿和把界面做窄一点的记录。文章先写在本地数据里，以后可以换成 Markdown 文件。
      </p>
      <p>
        目前有四个入口：
        <Link href="/" className="mx-1 underline underline-offset-4">
          首页
        </Link>
        看最新文章，点进标题阅读全文，
        <Link href="/tags" className="mx-1 underline underline-offset-4">
          标签
        </Link>
        按分类和标签筛选。
      </p>
      <p className="text-zinc-600 dark:text-zinc-400">写得慢一点也没关系。</p>
    </div>
  );
}
