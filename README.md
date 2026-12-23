# 拾记

一个干净、极简的中文个人博客，基于 Next.js App Router、React 和 Tailwind CSS。

## 功能

- Markdown / MDX 文章，支持 Frontmatter（`title`、`date`、`description`、`tags`，可选 `category`、`cover`）
- 文章列表、详情页、标签与分类页、关于页，详情页带上一篇/下一篇导航
- 阅读时长估算（按中英文字数计算）
- 明暗主题切换，跟随系统偏好并记忆选择
- 代码块语法高亮（Shiki，双主题）
- 封面与正文图片通过 `next/image` 优化
- 动态 OG 分享图（`next/og`）
- 每页 SEO metadata、Open Graph / Twitter 标签、全站与按标签的 `rss.xml`、`sitemap.xml`、`robots.txt`

## 开始

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。

## 写文章

在 `src/content/blog/` 下新建 `.mdx`（或 `.md`）文件，文件名即 URL slug：

```mdx
---
title: 文章标题
date: 2026-12-31
description: 一句话摘要，会显示在列表和 SEO 描述里。
tags:
  - 标签一
  - 标签二
category: 随笔
cover: /images/cover-sample.png
---

正文从这里开始。

![图片说明](/images/cover-sample.png)
```

`cover` 和正文图片都放在 `public/images/` 下，用 `/images/...` 引用，会自动读取尺寸并交给 `next/image` 优化。

标签页、分类页、RSS 和 sitemap 都会根据内容自动更新。

## 脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 生产构建 |
| `npm run start` | 运行生产构建 |
| `npm run lint` | ESLint |
| `npm run og:font` | 按现有文章字符重新生成 OG 图的中文字体子集 |
| `npm run og:cover` | 生成示例封面图 `public/images/cover-sample.png` |

## 配置

站点名称、描述和 URL 位于 `lib/site.ts`。部署时设置环境变量 `NEXT_PUBLIC_SITE_URL` 为正式域名，RSS、sitemap 和 canonical 链接会使用它。

订阅源：全站 `/rss.xml`，每个标签另有 `/tags/<标签>/rss.xml`。
