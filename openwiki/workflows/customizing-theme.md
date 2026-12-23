---
type: workflow
title: 工作流：自定义主题
description: 在本项目中，我们直接修改 themes/landscape/ 目录来自定义 Landscape 主题。由于我们维护着修改版，这种做法是可接受的，但需注意主题更新时的冲突解决。
tags: [theme, customization, landscape, workflow]
verified:
  - by: openwiki/0.7.2
    at: 2026-10-11T03:39:23.039Z
sources:
  - id: openwiki-source-9b30d0a95bcade5a01a99bf2
    resource: repo://themes/landscape/_config.yml
  - id: openwiki-source-e7b56d9d93894df226fa063a
    resource: repo://themes/landscape/layout/_partial/header.ejs
  - id: openwiki-source-1cb370be5403994f8e2ae849
    resource: repo://themes/landscape/layout/layout.ejs
  - id: openwiki-source-a3ecd1fa2cb67f8393d334a2
    resource: repo://themes/landscape/README.md
  - id: openwiki-source-d8d592f4199d929df1adad1d
    resource: repo://themes/landscape/source/css/_extend.styl
  - id: openwiki-source-c41588b49ea188fcef919cfd
    resource: repo://themes/landscape/source/css/style.styl
generated: { by: "openwiki/0.7.2", at: "2026-10-11T03:39:23.039Z" }
---

# 工作流：自定义主题

本文档说明了在 OpenWiki 项目中如何自定义 Landscape 主题。鉴于本项目维护着 Landscape 主题的修改版，我们选择直接在 `themes/landscape/` 目录下进行修改，而不是使用 Hexo 推荐的 `_config.landscape.yml` 覆盖方式。

## 为什么直接修改主题目录

Landscape 主题的官方文档[^1]建议不要直接修改主题的 `_config.yml`，而是将其复制到博客根目录作为 `_config.landscape.yml` 进行修改，以避免在主题更新时丢失自定义内容。然而，本项目出于以下原因选择了直接修改主题目录：

1. 我们需要对主题的布局、样式和脚本进行深度定义，而不仅仅是配置变量。
2. 我们维护着主题的一个分支（fork），并在项目中直接使用该修改版。
3. 通过直接修改，我们可以更容易地跟踪和管理所有更改（通过 git 历史）。

## 常见自定义位置

以下是在 `themes/landscape/` 目录下经常被修改的文件和目录：

### 配置文件
- `_config.yml`：主题的主要配置文件。我们在此修改如菜单、链接、页眉页脚等设置。
  > 注意：尽管官方建议使用 `_config.landscape.yml`，但我们在此直接修改，因为我们将此文件视为我们分支的一部分。

### 布局和模板
- `layout/`：包含所有 EJS 模板文件。常见修改包括：
  - `layout.ejs`：基础布局结构。
  - `_partial/`：部分模板（如头部、页脚、侧边栏等）。
  - `_widget/`：侧边栏小部件模板。

### 静态资源
- `source/css/`：样式文件。我们推荐在 `_extend.styl` 中添加自定义样式，以便在更新主题时更容易合并（尽管我们直接修改，但这样做仍能保持核心样式的更新可追溯性）。
- `source/js/`：JavaScript 文件。
- `source/images/`：图片资源。

### 示例：自定义样式
在 `themes/landscape/source/css/_extend.styl` 中添加自定义 Stylus 代码：
```styl
// 自定义主题色
$theme-color = #3498db

// 修改导航栏背景
.topbar
  background-color $theme-color
```

## 主题更新时的风险和应对策略

由于我们直接修改了主题目录，当上游 Landscape 主题有更新时，直接覆盖会丢失我们的修改。因此，我们需要谨慎处理主题更新：

1. **在更新前备份**：更新主题前，请确保提交所有更改到 git。
2. **使用合并策略**：
   - 如果我们是通过 git submodule 或直接克隆的方式引入主题，则可以使用 `git pull` 并手动解决冲突。
   - 在本项目中，我们维护着主题的修改版，因此更新时应：
     a. 检查上游主题的更新（例如，查看 hexojs/hexo-theme-landscape 的释放说明）。
     b. 将更新合并到我们的分支中，并解决出现的冲突。
     c. 测试合并后的站点以确保功能正常。
3. **记录修改**：请在提交信息中说明修改的原因和目的，以便将来合并时参考。

## 建议的开发流程

1. **功能分支**：对于任何主题自定义，请在功能分支上进行修改。
2. **提交规范**：提交信息应遵循约定式提交（例如，`feat(theme): 添加自定义页眉` 或 `fix(theme): 修复移动端菜单`）。
3. **审查流程**：所有对主题的修改应通过拉取请求（PR）进行审查，以确保质量和一致性。
4. **更新主题**：当需要更新上游主题时：
   - 创建一个更新分支。
   - 获取上游最新代码（例如，`git fetch upstream && git merge upstream/main`）。
   - 解决冲突并运行测试。
   - 提交合并结果并发起 PR。

[^1]: Landscape 主题 README: https://github.com/hexojs/hexo-theme-landscape/blob/master/README.md#configuration

> **重要提示**：虽然我们目前直接修改主题目录，但如果自定义仅限于配置和少量样式，请考虑迁移到官方推荐的 `_config.landscape.yml` 和 `_extend.styl` 方式，以减少维护负担。
