---
type: 部署
title: 操作：部署
description: 通过 Git 推送将博客部署到 Vercel，解释 vercel.json 构建命令以及 Vercel 平台设置。
tags: ["deployment", "vercel", "git", "hexo"]
verified:
  - by: openwiki/0.7.2
    at: 2026-10-11T03:39:23.039Z
sources:
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-23775c3de52f3ab95a13cb8b
    resource: repo://README.md
  - id: openwiki-source-55831e92f29f8b3e9d43f58b
    resource: repo://vercel.json
generated: { by: "openwiki/0.7.2", at: "2026-10-11T03:39:23.039Z" }
---

# 部署流程

本博客使用 Hexo 生成静态文件，并通过 Vercel 平台自动构建和部署。部署流程如下：

1. 开发者在本地提交更改并推送到 Git 仓库的 `main` 分支。
2. Vercel 检测到推送事件，触发自动构建。
3. 构建过程中执行 `vercel.json` 中定义的构建命令：`pnpm run vercel-build`。
4. 该命令实际上运行 `hexo generate`，生成静态文件到 `public` 目录。
5. Vercel 将 `public` 目录的内容部署为静态网站。

## 配置文件说明

### vercel.json

位于项目根目录的 `vercel.json` 文件定义了 Vercel 的构建行为：

```json
{
  "buildCommand": "pnpm run vercel-build",
  "outputDirectory": "public"
}
```

- `buildCommand`: 指定构建时执行的命令，这里是 `pnpm run vercel-build`。
- `outputDirectory`: 指定构建输出的目录，Vercel 会将该目录的内容作为部署产物。

### package.json 脚本

在 `package.json` 中定义了 `vercel-build` 脚本：

```json
"scripts": {
  ...
  "vercel-build": "hexo generate",
  ...
}
```

因此，实际的构建步骤是运行 `hexo generate`，将源文件（Markdown、主题等）转换为静态 HTML、CSS、JS 文件，放置在 `public` 目录。

## Vercel 平台设置

在 Vercel 控制台中，项目的根目录即为仓库根目录（因为 `vercel.json` 位于根目录），无需额外配置。构建命令和输出目录已通过 `vercel.json` 声明。

推送到 `main` 分支后，Vercel 会自动进行构建和部署，生成的预览 URL 形如 `https://<project>-.vercel.app`，生产环境则绑定到已配置的域名（本项目为 `https://jingtaiblog.vercel.app`）。

## 本地调试与构建

可以在本地执行以下命令预览或构建：

```bash
pnpm install          # 安装依赖
pnpm server           # 本地预览，默认端口 4000
pnpm build            # 等价于 hexo generate，生成 public/
```

> 注意：`pnpm build` 与 `pnpm run vercel-build` 作用相同，都是运行 `hexo generate`。

## 维护要点

- 确保 `vercel.json` 中的 `outputDirectory` 与 Hexo 默认生成目录一致（默认为 `public`）。
- 如果更改了 Hexo 的生成目录（在 `_config.yml` 中的 `public_dir`），需要同步更新 `vercel.json`。
- Vercel 平台不需要额外的安装步骤，因为构建环境会自动读取 `package.json` 并执行 `pnpm install`。
