---
type: operations
title: 更新 Landscape 主题
description: 学习如何在保留本地自定义的同时更新 Hexo Landscape 主题，包括使用 git 合并更改和处理冲突的步骤。
tags: ["theme", "update", "git", "hexo", "landscape"]
verified:
  - by: openwiki/0.7.2
    at: 2026-10-11T03:39:23.039Z
sources:
  - id: openwiki-source-a3ecd1fa2cb67f8393d334a2
    resource: repo://themes/landscape/README.md
generated: { by: "openwiki/0.7.2", at: "2026-10-11T03:39:23.039Z" }
---

# 操作：更新主题

## 前提条件

- 你已经通过 git 将 Landscape 主题克隆到 `themes/landscape` 目录。
- 你对主题进行了本地修改（如更改布局、样式或配置），并且这些修改已经提交到 git（或至少你有办法保存它们）。

## 更新步骤

1. 提交你的本地更改（如果尚未提交）：
   ```bash
   cd themes/landscape
   git add .
   git commit -m "保存本地自定义更改"
   ```

2. 从上游拉取最新更改：
   ```bash
   git pull
   ```

3. 解决合并冲突（如果有）：
   - 如果在拉取过程中出现冲突，git 会标记冲突文件。
   - 手动编辑这些文件以解决冲突，保留你需要的自定义并整合上游更改。
   - 标记已解决的文件：
     ```bash
     git add <解决冲突的文件>
     ```
   - 完成合并：
     ```bash
     git commit
     ```

4. 验证更新：
   - 检查你的网站是否仍然按预期工作。
   - 查看主题的 changelog 或发布说明以了解可能影响你自定义的重大更改。

## 替代方法：使用 npm 安装（不推荐进行文件修改）

如果你是通过 npm 安装的主题，并且只做了配置更改（使用 `_config.landscape.yml`），则可以安全地更新：
   ```bash
   npm install hexo-theme-landscape@latest
   ```
但是，如果你直接修改了 `node_modules/hexo-theme-landscape` 中的文件，更新将会覆盖这些更改。在这种情况下，建议：
   - 将你的更改移动到一个 fork 的主题仓库，然后通过 git 安装。
   - 或，对于配置以外的文件更改，考虑使用 Hexo 的覆盖机制（如果主题支持）或创建一个子主题。

## 最佳实践

- 始终通过 git 安装主题，以便能够合并更新。
- 将配置更改保存在 `_config.landscape.yml` 中（放在博客根目录），这样更新主题时不会被覆盖。
- 对于布局、样式或脚本的更改，如果主题不提供官方的覆盖方式，考虑将主题 fork 并在你的 fork 上进行更改，然后从你的 fork 更新。

## 相关操作

- [依赖管理](../operations/dependency-management.md)：了解如何管理 Hexo 项目的依赖。
- [自定义主题](../workflows/customizing-theme.md)：学习如何安全地自定义 Landscape 主题。

## 证据

- 主题的更新说明（通过 git）：`themes/landscape/README.md` 中的 "Update" 部分展示了 `git pull` 命令（L47-L50）。
- 主题的更新说明（通过 npm）：同上部分展示了 `npm install hexo-theme-landscape@latest` 命令（L41-L43）。
- 主题关于配置文件的建议：`themes/landscape/README.md` 中的 "Configuration" 部分指出不建议直接修改默认配置文件，而应使用 `_config.landscape.yml`（L54-L56）。
