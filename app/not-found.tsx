import Link from "next/link";

export default function NotFound() {
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">页面不存在</h1>
      <p className="mt-3 leading-7 text-zinc-600 dark:text-zinc-400">没有找到对应的文章或分类。</p>
      <Link href="/" className="mt-6 inline-block text-sm underline underline-offset-4">
        回到首页
      </Link>
    </div>
  );
}
