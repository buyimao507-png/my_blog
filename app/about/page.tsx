import type { Metadata } from "next";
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
      <p>一个在新加坡重新出发的中国人。</p>
      <p>
        辞去过去稳定的工作，把自己放进全新的环境里。这里记录异乡的日常、思考与碎碎念——写下来，才留得住。
      </p>
      <p>人生是旷野，愿你我步履不停。</p>
    </div>
  );
}
