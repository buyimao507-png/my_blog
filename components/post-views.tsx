import { ViewCounter } from "@/components/view-counter";
import { getViewStore } from "@/lib/views";

/**
 * 服务端读取浏览量并渲染计数器。
 * 读取 KV 是未缓存的异步数据，所以调用方必须把它放在 <Suspense> 里。
 */
export async function PostViews({ slug }: { slug: string }) {
  const initialViews = await getViewStore().get(slug);
  return <ViewCounter slug={slug} initialViews={initialViews} />;
}
