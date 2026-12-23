---
type: concept
title: 集成：RSS 和站点地图
description: 说明 Hexo 如何通过 feed 和 sitemap 插件生成 Atom 订阅与站点地图，以及它们在公开站点中的访问路径。
tags: ["rss", "sitemap", "hexo", "seo"]
verified:
  - by: openwiki/0.7.2
    at: 2026-10-11T03:39:23.039Z
sources:
  - id: openwiki-source-96432c8187f1a2124a5afef3
    resource: repo://_config.yml
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-2400805b2f4dc8b93eef96e3
    resource: repo://public/atom.xml
  - id: openwiki-source-081155d46b331267578d3705
    resource: repo://public/sitemap.xml
  - id: openwiki-source-55831e92f29f8b3e9d43f58b
    resource: repo://vercel.json
generated: { by: "openwiki/0.7.2", at: "2026-10-11T03:39:23.039Z" }
---

## 概述

本站使用 Hexo 的官方插件 `hexo-generator-feed` 和 `hexo-generator-sitemap` 自动生成 RSS/Atom 订阅 feed 与搜索引擎站点地图。两者均在 `hexo generate` 阶段写入 `public/` 目录，随后由 Vercel 边缘网络分发。

## RSS/Atom 订阅

在站点配置 `_config.yml` 中的 `feed` 区块控制生成行为：

- `enable: true` 打开插件
- `type: atom` 生成 Atom 格式（亦可选择 rss2）
- `path: atom.xml` 输出文件名
- `limit: 20` 仅保留最近 20 篇文章
- `content: true` 全文输出（否则仅摘要）
- `content_limit: 140` 并按空格截断至 140 字符
- `content_limit_delim: ' '` 截断使用的分隔符

生成的 `public/atom.xml` 遵循 Atom 1.0 规范，包含：

- `<feed>` 元素：站点标题、副标题、更新时间、作者、生成器信息以及自链接
- 多个 `<entry>` 元素：每篇文章的标题、永久链接、全局唯一 ID、发布/更新时间、HTML 摘要、分类目录与标签以及（因 `content: true`）完整正文

该订阅可通过 `https://jingtaiblog.vercel.app/atom.xml` 直接订阅。

## 站点地图（Sitemap）

站点地图的开关同样在 `_config.yml` 中：

```yaml
sitemap:
  path: sitemap.xml
```

生成的 `public/sitemap.xml` 采用标准的 Sitemap 协议（http://www.sitemaps.org/schemas/sitemap/0.9），每条 `<url>` 记录包含：

- `<loc>`：完整 URL
- `<lastmod>`：最后修改日期（仅日期）
- `<changefreq>`：预估更新频率（如 hourly、daily、weekly、monthly、yearly、never）
- `<priority>`：相对重要性（0.0–1.0），首页通常为 1.0，文章为 0.6，分类/标签页也为 0.6

该文件可通过 `https://jingtaiblog.vercel.app/sitemap.xml` 提交给 Google Search Console、Bing Webmaster Tools 等服务。

## 生成与部署流程

运行 `hexo generate`（或通过 npm 脚本 `vercel-build`）时：

1. Hexo 读取源 Markdown 与站点配置
2. 调用 `hexo-generator-feed` 生成 `atom.xml`
3. 调用 `hexo-generator-sitemap` 生成 `sitemap.xml`
4. 将所有静态资源（HTML、CSS、JS、图片、喂食、站点地图）写入 `public/` 目录
5. Vercel 通过 `vercel.json` 中的 `outputDirectory: "public"` 将该目录部署为静态站点

因此，订阅与站点地图随内容更新而自动刷新，无需额外运维。

下面的 Mermaid 图展示了从源文件到公开订阅/站点地图的完整流程：

```mermaid
flowchart TD
    A[source/ Markdown] --> B(Hexo 生成)
    C[themes/landscape/] --> B
    B --> D[public/ atom.xml]
    B --> E[public/ sitemap.xml]
    D --> F[Vercel 部署]
    E --> F
    F --> G[线上访问 atom.xml / sitemap.xml]
```

## 相关页面

- 系统架构：[../architecture.md]
- 搜索集成：[./search.md]
