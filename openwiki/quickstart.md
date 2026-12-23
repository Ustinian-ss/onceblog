---
type: tutorial
title: 快速开始
description: 一步步指南：安装依赖、本地预览、创建文章、构建与部署。
tags: ["setup", "development", "deployment"]
verified:
  - by: openwiki/0.7.2
    at: 2026-10-11T03:39:23.039Z
sources:
  - id: openwiki-source-23775c3de52f3ab95a13cb8b
    resource: repo://README.md
  - id: openwiki-source-55831e92f29f8b3e9d43f58b
    resource: repo://vercel.json
generated: { by: "openwiki/0.7.2", at: "2026-10-11T03:39:23.039Z" }
---

# 快速开始

本指南帮助你快速搭建开发环境、在本地预览博客、创建新文章以及部署更改。

## 前提条件

- 已安装 Node.js（建议 >=14）和 pnpm。
- 已克隆本仓库。

## 安装依赖

```bash
pnpm install
```

## 本地预览

```bash
pnpm server
```
访问 http://localhost:4000 查看站点。

## 创建新文章

```bash
hexo new "文章标题"
```
生成的草稿位于 `source/_posts/` 目录。

### Front‑matter 必填项

每篇文章的 Front‑matter 至少需要包含：

- `title`: 文章标题
- `date`: 创建日期（格式为 YYYY-MM-DD）

建议同时添加 `tags` 和 `categories` 以便分类。

### 首页摘要

在文章正文中插入 `<!--more-->` 标签，其上方的内容将作为首页摘要显示；若未插入，则全文会出现在首页。

## 构建静态站点

```bash
pnpm build
```
该命令等价于 `hexo generate`，会生成可部署的静态文件到 `public/` 目录。

## 部署到 Vercel

将更改推送到 `main` 分支后，Vercel 将自动触发构建。构建命令由 `vercel.json` 定义，实际执行 `pnpm run vercel-build`（即 `hexo generate`）。

## 常见问题

- 如果发现依赖缺失，重新运行 `pnpm install`。
- 本地预览端口被占用？可以修改 `hexo server` 的端口或使用 `pnpm server --port 4001`。
