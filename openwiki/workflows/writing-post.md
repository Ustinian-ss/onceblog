---
type: workflow
title: 工作流：编写文章
description: 逐步指南：创建新博客文章，包括前置元数据要求、使用 <!--more--> 生成摘要，以及将文件放置在 source/_posts/ 目录。
tags: [Hexo, writing, front-matter, workflow]
verified:
  - by: openwiki/0.7.2
    at: 2026-10-11T03:39:23.039Z
sources:
  - id: openwiki-source-23775c3de52f3ab95a13cb8b
    resource: repo://README.md
  - id: openwiki-source-3f6797643d33850f30962288
    resource: repo://source/_posts/2026-06-29-README.md
generated: { by: "openwiki/0.7.2", at: "2026-10-11T03:39:23.039Z" }
---

## 前置条件

确保您已安装 Hexo 并初始化了博客项目。本工作流假设您位于博客项目根目录。

## 步骤 1：创建新文章草稿

使用 Hexo 命令创建新文章：

```bash
hexo new "文章标题"
```

此命令将在 `source/_posts/` 目录中生成一个以 `YYYY-MM-DD-文章标题.md` 格式命名的 Markdown 文件。

## 步骤 2：编辑前置元数据（Front-Matter）

打开新创建的文件，确保其包含以下必需字段：

```yaml
---
title: 文章标题
date: YYYY-MM-DD HH:MM:SS
categories:
  - 分类名称
tags:
  - 标签1
  - 标签2
---
```

- `title` 和 `date` 是必需的
- 建议添加 `categories` 和 `tags` 以便于分类和检索
- `date` 格式应为 `YYYY-MM-DD HH:MM:SS`

## 步骤 3：编辑文章内容

在 Front-Matter 之后（即 `---` 行之后），开始编辑文章的正文内容。

## 步骤 4：控制首页摘要（可选）

如果希望控制文章在首页上的摘要显示长度，可以在正文中插入 `<!--more-->` 标记：

- `<!--more-->` 之上的内容将作为文章摘要显示在首页
- 如果未插入 `<!--more-->`，则全文将显示在首页

示例：

```markdown
## 这是文章开头

这是摘要内容。

<!--more-->

这是正文的剩余部分，仅在文章详情页显示。
```

## 步骤 5：保存并生成

保存文件后，可以使用以下命令生成静态站点：

```bash
hexo generate
```

或简写：

```bash
hexo g
```

生成的文件将位于 `public/` 目录中。

## 验证

- 确认文件位于 `source/_posts/` 目录
- 检查文件名是否符合 `YYYY-MM-DD-标题.md` 格式
- 验证 Front-Matter 包含必需的 `title` 和 `date` 字段
- 确认 `<!--more-->` 标记（如果使用）位置正确
