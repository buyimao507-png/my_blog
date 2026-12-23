import { Comments } from "@/components/comments";
import { getComments } from "@/lib/comments";

/**
 * 服务端读取评论后渲染评论区。
 * 读取 KV 是未缓存的异步数据，所以调用方必须把它放在 <Suspense> 里。
 */
export async function PostComments({ slug }: { slug: string }) {
  const initialComments = await getComments(slug);
  return <Comments slug={slug} initialComments={initialComments} />;
}
