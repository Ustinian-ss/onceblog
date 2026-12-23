---
type: concept
title: 核心概念
description: 介绍 Hexo 的关键概念：front-matter、生成器、助手函数、布局、插件，以及它们在此博客中的应用。
tags: [Hexo, front-matter, generator, helper, layout, plugin]
verified:
  - by: openwiki/0.7.2
    at: 2026-10-11T03:39:23.039Z
sources:
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-d81992884c7299bbf5c4f45b
    resource: repo://source/_posts/2026-06-29-%E4%B8%AA%E4%BA%BA%E8%87%AA%E7%94%A8%E4%B8%AD%E8%BD%AC%E7%AB%99.md
  - id: openwiki-source-baed74582412344adbddb302
    resource: repo://themes/landscape/layout/index.ejs
  - id: openwiki-source-1cb370be5403994f8e2ae849
    resource: repo://themes/landscape/layout/layout.ejs
  - id: openwiki-source-26bc95bfa38283f570b8903b
    resource: repo://themes/landscape/layout/page.ejs
  - id: openwiki-source-9f5ac2692ea92e3e0b1d9da9
    resource: repo://themes/landscape/layout/post.ejs
generated: { by: "openwiki/0.7.2", at: "2026-10-11T03:39:23.039Z" }
---

Hexo 是一个基于 Node.js 的静态博客框架。理解其核心概念有助于更好地配置和扩展博客。

## Front-Matter（前置元数据）

Front-Matter 是 Markdown 文件开头的 YAML 块，用于定义文章的元数据，如标题、日期、标签、分类等。Hexo 会解析这些数据以生成文章并进行分类、排序等操作。

例如，一篇文章的 Front-Matter 如下：

```yaml
---
title: 文章标题
date: 2026-06-29 00:00:00
updated: 2026-07-04 00:00:00
categories:
  - AI 工具
tags:
  - AI
  - 中转
  - API
---
```

在此博客中，所有文章（如 `source/_posts/` 下的文件）都采用这种格式。Front-Matter 中的字段会被主题和插件使用，例如在文章列表页显示标题和日期，或根据标签生成标签页。

## 生成器（Generator）

生成器是 Hexo 插件的一种，负责根据源数据（文章、标签、分类等）生成静态文件。Hexo 核心提供了多种内置生成器，同时也可以通过安装插件来扩展。

在本博客的 `package.json` 中，我们可以看到已安装的生成器插件：

- `hexo-generator-index`：生成首页和分页存档。
- `hexo-generator-archive`：生成归档页。
- `hexo-generator-tag`：生成标签页。
- `hexo-generator-category`：生成分类页。
- `hexo-generator-sitemap`：生成站点地图。
- `hexo-generator-searchdb`：生成搜索数据库（供客户端搜索使用）。

这些生成器在 `hexo generate`（或 `hexo g`）时被调用，读取源文件（Markdown 文章）和 Front-Matter 数据，然后输出对应的 HTML 文件到 `public/` 目录。

## 助手函数（Helper）

助手函数是 Hexo 提供的可在模板中使用的方法，用于生成 URL、渲染部分内容、格式化日期等。主题开发者也可以自定义助手函数。

在本博客的 Landscape 主题中，我们可以在布局文件（如 `themes/landscape/layout/layout.ejs`）中看到助手函数的使用：

- `<%= config.title %>`：输出站点标题（来自 `_config.yml`）。
- `<%= url_for() %>`：生成站点根 URL。
- `<%- partial('_partial/head') %>`：嵌入另一个模板文件（部分）。
- `<%- url_for(theme.menu[i]) %>`：根据主题配置生成菜单链接。

Hexo 内置的助手函数包括 `url_for`, `partial`, `date`, `strip_html` 等。主题可以通过 `helpers` 目录添加自定义助手函数，但 Landscape 主题在此未使用自定义助手函数（其 `layout/` 目录下没有 `helpers` 子目录）。

## 布局（Layout）

布局是定义页面结构的模板文件，通常使用 EJS（Embedded JavaScript）语法。Hexo 根据文章的 `layout` 属性（Front-Matter 中可选，默认是 `post`）选择对应的布局文件。如果未找到，则使用 `layout.ejs` 作为主布局。

在 Landscape 主题中，布局文件位于 `themes/landscape/layout/` 目录：

- `layout.ejs`：主布局，定义了页面的基本骨架（头部、主体、底部等），并通过 `<%- body %>` 插入具体内容。
- `index.ejs`：首页布局，通常仅包含 `<%- body %>`（因为主布局已经包含头尾）。
- `post.ejs`：文章布局，同上。
- `archive.ejs`、`category.ejs`、`tag.ejs`：分别用于归档、分类、标签页。
- `categories-index.ejs` 和 `tags-index.ejs`：分类和标签索引页。

此外，布局还可以包含部分（partials），如 `themes/landscape/layout/_partial/` 和 `_widget/` 目录下的文件，用于重用页眉、页脚、侧边栏等组件。

## 插件（Plugin）

Hexo 的插件机制允许通过 npm 安装扩展来添加新功能。插件可以是生成器、渲染器、服务器等。

在本博客的 `package.json` 中，我们看到的依赖项实际上是 Hexo 插件：

- 渲染器：`hexo-renderer-ejs`（EJS 模板），`hexo-renderer-marked`（Markdown 渲染），`hexo-renderer-stylus`（Stylus CSS 预处理）。
- 服务器：`hexo-server`（本地预览服务器）。
- 其他：`hexo-theme-landscape`（主题本身也是一种插件）。

安装插件后，Hexo 会自动加载它们。例如，`hexo-generator-index` 负责生成首页，`hexo-renderer-marked` 将 Markdown 转换为 HTML。

## 在此博客中的应用

本博客基于 Hexo 8.1.2 和 Landscape 主题，实际应用了上述概念：

1. **Front-Matter**：每篇文章的元数据（如标题、日期、标签）定义在文章文件开头，用于生成页面内容和分类。
2. **生成器**：通过 `hexo generate` 调用各生成器插件，产生首页、文章页、归档页、标签页、分类页、站点地图和搜索数据库。
3. **助手函数**：在布局文件中使用 `url_for` 生成链接，使用 `partial` 包含头部、底部等可复用部分。
4. **布局**：主题提供了多种布局文件，文章默认使用 `post.ejs`（实际仅包含 `<%- body %>`，因为主布局 `layout.ejs` 提供了完整框架），页面使用 `page.ejs`，依此类推。
5. **插件**：博客功能依赖于多个官方和社区插件，如渲染器处理 Markdown 和 EJS，生成器处理数据生成，主题提供视觉和布局。

理解这些概念有助于自定义博客：例如，修改 Front-Matter 字段以添加自定义元数据，或创建自定义生成器以生成特殊页面，或通过助手函数添加模板逻辑，或更改布局文件调整页面结构，或安装新插件扩展功能。
