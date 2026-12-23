---
type: concept
title: 系统架构
description: 解释 Hexo 博客的核心架构，包括源文件处理、主题系统、静态文件生成以及部署流程。
tags: ["architecture", "hexo", "static-site"]
verified:
  - by: openwiki/0.7.2
    at: 2026-10-11T03:39:23.039Z
sources:
  - id: openwiki-source-96432c8187f1a2124a5afef3
    resource: repo://_config.yml
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-9024b293f8b1b5fb1aa3796a
    resource: repo://public/css/style.css
  - id: openwiki-source-d85db9feecf57beff619c54b
    resource: repo://public/index.html
  - id: openwiki-source-72438075c3eeb391c0bc622a
    resource: repo://public/robots.txt
  - id: openwiki-source-081155d46b331267578d3705
    resource: repo://public/sitemap.xml
  - id: openwiki-source-8a2452055b2e711ad15f1275
    resource: repo://themes/landscape/languages/default.yml
  - id: openwiki-source-1cb370be5403994f8e2ae849
    resource: repo://themes/landscape/layout/layout.ejs
  - id: openwiki-source-c41588b49ea188fcef919cfd
    resource: repo://themes/landscape/source/css/style.styl
  - id: openwiki-source-55831e92f29f8b3e9d43f58b
    resource: repo://vercel.json
generated: { by: "openwiki/0.7.2", at: "2026-10-11T03:39:23.039Z" }
---

Hexo 是一个基于 Node.js 的静态站点生成器。它的工作流程可以划分为四个主要部分：源文件、主题系统、生成过程和部署。下面分别说明每个部分的职责及其之间的关系。

## 源文件（Source）

源文件存放在 `source/` 目录中，主要包括：

- Markdown 文章（`source/_posts/`）
- 页面（如 `source/about.md`）
- 资源文件（图片、CSS、JS 等）
- 配置文件（如 `source/robots.txt`, `source/404.md`）

Hexo 会读取这些文件，解析 Front‑matter（YAML 头部），并将其作为数据传递给主题的模板引擎。

## 主题系统（Theme）

主题决定站点的外观和布局。本站使用官方的 **Landscape** 主题，位于 `themes/landscape/`。主题目录结构如下：

- `_config.yml`：主题特定的配置（可覆盖站点全局配置）
- `layout/`：EJS 模板，定义页面的骨架（如索引、文章、归档等）
- `source/`：主题专属的静态资源（CSS、JS、图片、语言文件等）
- `languages/`：多语言文本，支持 i18n

Hexo 在生成过程中会先合并站点配置 (`_config.yml`) 与主题配置，然后使用主题的 `layout/` 模板渲染内容。

## 生成过程（Generate）

运行 `hexo generate`（或 npm 脚本 `vercel-build`）时，Hexo 会：

1. 获取所有源文件及其元数据。
2. 调用已安装的生成器插件（如 `hexo-generator-archive`, `hexo-generator-tag` 等）根据元数据创建额外页面（归档、标签、分类等）。
3. 使用主题的模板将每篇文章和页面渲染为 HTML。
4. 复制主题和站点的静态资源（CSS、JS、图片等）到输出目录。
5. 将所有生成的文件写入 `public/` 目录。

`public/` 目录即为完整的静态站点，可直接被任何 HTTP 服务器托管。

## 部署（Deploy）

本站使用 Vercel 进行自动化部署。关键配置如下：

- `vercel.json` 指定 `buildCommand: "pnpm run vercel-build"`，该命令实际上执行 `hexo generate`。
- `outputDirectory: "public"` 告诉 Vercel 将 `public/` 目录作为部署产出。
- 生成后的静态文件由 Vercel 的边缘网络提供服务，实现全球低延迟访问。

下面的 Mermaid 图示展示了从源文件到部署的完整流程：

```mermaid
flowchart TD
    A[source/ 内容] --> B(Hexo 生成)
    C[themes/landscape/] --> B
    B --> D[public/ 静态文件]
    D --> E[Vercel 部署]
    E --> F[线上访问]
```

## 关键文件与目录

| 路径 | 作用 |
|------|------|
| `_config.yml` | 站点全局配置（语言、URL、路径等） |
| `package.json` | 定义 Hexo 核心及生成器依赖，提供 `build`、`vercel-build` 等 npm 脚本 |
| `themes/landscape/_config.yml` | 主题特定配置 |
| `themes/landscape/layout/` | EJS 模板文件 |
| `public/` | 生成的静态站点输出目录 |
| `vercel.json` | Vercel 部署配置 |

通过上述结构，Hexo 实现了内容与呈现的解耦：作者只需专注于 Markdown 内容，主题负责样式与布局，生成器负责派生页面，而部署平台则负责分发静态文件。
