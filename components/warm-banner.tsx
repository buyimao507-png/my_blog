type WarmBannerProps = {
  title: string;
  subtitle: string;
  count: number;
};

/** 首页顶部的低饱和暖色几何 Banner，纯 CSS 绘制，不额外下发图片。 */
export function WarmBanner({ title, subtitle, count }: WarmBannerProps) {
  return (
    <section
      aria-label="站点简介"
      className="warm-banner rounded-3xl px-6 py-10 sm:px-10 sm:py-14"
    >
      <div className="flex max-w-xl flex-col gap-4">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line-strong/70 bg-surface/60 px-3 py-1 text-xs tracking-wide text-muted backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
          {count} 篇文章 · 持续更新
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {title}
        </h1>
        <p className="max-w-md text-[15px] leading-7 text-muted">{subtitle}</p>
      </div>
    </section>
  );
}
