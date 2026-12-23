import { MDXRemote } from "next-mdx-remote/rsc";
import rehypePrettyCode from "rehype-pretty-code";
import { mdxComponents } from "@/components/mdx-content";
import { getHighlighter } from "@/lib/highlighter";

const prettyCodeOptions = {
  theme: { light: "github-light", dark: "github-dark-dimmed" },
  keepBackground: false,
  getHighlighter,
};

/**
 * Shiki 的分词器内部会读取 Date.now() 做超时保护，
 * 在 Cache Components 下必须放进缓存函数里，避免预渲染时报错。
 */
export async function MdxContent({ source }: { source: string }) {
  "use cache";

  return (
    <MDXRemote
      source={source}
      components={mdxComponents}
      options={{ mdxOptions: { rehypePlugins: [[rehypePrettyCode, prettyCodeOptions]] } }}
    />
  );
}
