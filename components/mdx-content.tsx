import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { ComponentPropsWithoutRef } from "react";
import { estimateImageSize, imagesDir, publicPathFor } from "@/lib/images";

type ChildrenProps = { children?: React.ReactNode };
type CodeProps = ChildrenProps & { "data-language"?: string };

/** Markdown 里的图片指向 /images/...，从内容目录解析尺寸后交给 next/image 优化。 */
function MdxImage({ src, alt }: ComponentPropsWithoutRef<"img">) {
  if (typeof src !== "string") return null;

  const relative = src.replace(/^\/images\//, "");
  const filePath = relative === src ? null : path.join(imagesDir, relative);
  if (!filePath || !fs.existsSync(filePath)) {
    // 外链或未知图片：退回普通 img，避免 next/image 缺少尺寸时报错。
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt ?? ""} className="my-7 w-full rounded-lg" />;
  }

  const { width, height } = estimateImageSize(fs.readFileSync(filePath));
  return (
    <Image
      src={publicPathFor(relative)}
      alt={alt ?? ""}
      width={width}
      height={height}
      className="my-7 h-auto w-full rounded-lg"
      sizes="(max-width: 768px) 100vw, 720px"
    />
  );
}

export const mdxComponents = {
  h1: ({ children }: ChildrenProps) => (
    <h1 className="mt-12 mb-4 text-2xl font-semibold tracking-tight">{children}</h1>
  ),
  h2: ({ children }: ChildrenProps) => (
    <h2 className="mt-12 mb-4 text-xl font-semibold tracking-tight">{children}</h2>
  ),
  h3: ({ children }: ChildrenProps) => (
    <h3 className="mt-9 mb-3 text-lg font-semibold tracking-tight">{children}</h3>
  ),
  p: ({ children }: ChildrenProps) => <p className="my-5 leading-[1.9]">{children}</p>,
  a: ({ children, href }: ComponentPropsWithoutRef<"a">) => (
    <a
      href={href}
      className="underline decoration-zinc-300 underline-offset-4 hover:text-zinc-950 dark:decoration-zinc-600 dark:hover:text-zinc-50"
    >
      {children}
    </a>
  ),
  ul: ({ children }: ChildrenProps) => (
    <ul className="my-5 list-disc space-y-2 pl-6 leading-[1.9] marker:text-zinc-400">{children}</ul>
  ),
  ol: ({ children }: ChildrenProps) => (
    <ol className="my-5 list-decimal space-y-2 pl-6 leading-[1.9] marker:text-zinc-400">{children}</ol>
  ),
  li: ({ children }: ChildrenProps) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }: ChildrenProps) => (
    <blockquote className="my-7 border-l-2 border-zinc-300 pl-4 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
      {children}
    </blockquote>
  ),
  code: ({ children, ...props }: CodeProps) =>
    props["data-language"] ? (
      <code {...props}>{children}</code>
    ) : (
      <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-zinc-800">
        {children}
      </code>
    ),
  pre: ({ children }: ChildrenProps) => (
    <pre className="my-7 overflow-x-auto rounded-xl border border-zinc-200 p-4 font-mono text-[13.5px] leading-7 dark:border-zinc-800">
      {children}
    </pre>
  ),
  hr: () => <hr className="my-10 border-zinc-200 dark:border-zinc-800" />,
  img: MdxImage,
};
