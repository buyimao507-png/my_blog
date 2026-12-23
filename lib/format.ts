/** 日期与阅读时长格式化：不依赖 node 模块，客户端组件也可直接使用。 */

export function formatDate(date: string): string {
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return date;
  return `${year}年${Number(month)}月${Number(day)}日`;
}
