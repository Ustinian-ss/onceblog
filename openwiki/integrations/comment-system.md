---
type: integration
title: 集成：评论系统
description: 配置 Valine 评论系统（LeanCloud 集成），包括在主题配置中启用、获取 appId/appKey 以及故障排除。
tags: [comment, valine, leancloud]
verified:
  - by: openwiki/0.7.2
    at: 2026-10-11T03:39:23.039Z
sources:
  - id: openwiki-source-9b30d0a95bcade5a01a99bf2
    resource: repo://themes/landscape/_config.yml
  - id: openwiki-source-24140a86c53060fd452d1e03
    resource: repo://themes/landscape/layout/_partial/after-footer.ejs
  - id: openwiki-source-7aff1cdb803be64fa516a491
    resource: repo://themes/landscape/layout/_partial/article.ejs
generated: { by: "openwiki/0.7.2", at: "2026-10-11T03:39:23.039Z" }
---

## 概述

本文档介绍如何在基于 Landscape 主题的 Hexo 博客中集成 Valine 评论系统。Valine 是一个基于 LeanCloud 的快速、简洁且高效的无后端评论系统。

## 前置条件

- 已经安装并配置好 Hexo 博客（使用 Landscape 主题）。
- 拥有 LeanCloud 账号（可在 [LeanCloud 官网](https://leancloud.cn) 注册）。

## 配置步骤

### 1. 在 LeanCloud 上创建应用并获取凭证

1. 登录 [LeanCloud 控制台](https://leancloud.cn/dashboard/applist.html)。
2. 创建一个新的应用，记下其 **App ID** 和 **App Key**。
3. 在应用的设置中，确保已开启 **数据存储** 服务（Valine 依赖此服务存储评论数据）。

### 2. 在主题配置中启用 Valine

编辑博客根目录下的 `_config.landscape.yml`（或主题下的 `_config.yml`），找到 `valine` 配置项：

```yaml
# valine comment system. https://valine.js.org
valine:
  enable: false # if you want use valine,please set this value is true
  appId:  # leancloud application app id
  appKey:  # leancloud application app key
  notify: false # valine mail notify (true/false) https://github.com/xCss/Valine/wiki
  verify: false # valine verify code (true/false)
  pageSize: 10 # comment list page size
  avatar: mm # gravatar style https://valine.js.org/#/avatar
  lang: zh-cn # i18n: zh-cn/en
  placeholder: Just go go # valine comment input placeholder(like: Please leave your footprints )
  guest_info: nick,mail,link #valine comment header info
```

修改以下字段：
- `enable`: 设置为 `true` 以启用 Valine。
- `appId`: 填入从 LeanCloud 获取的 App ID。
- `appKey`: 填入从 LeanCloud 获取的 App Key。
- 根据需要调整其他可选项（如 `notify`, `verify`, `avatar`, `lang` 等）。

> **证据**：主题配置文件中定义了 Valine 的相关选项（见 `/themes/landscape/_config.yml` 第 86-96 行），并且在模板中只有当 `theme.valine.enable` 为真且 `appId`、`appKey` 均非空时才会加载 Valine 脚本（见 `/themes/landscape/layout/_partial/after-footer.ejs` 第 498 行）。

### 3. 验证配置

保存配置后，重新生成并部署博客：
```bash
hexo clean
hexo g
hexo d
```

访问任意文章页面，应能看到 Valine 评论框。若评论框未出现，请参考下方的故障排除部分。

## 故障排除

| 现象 | 可能原因 | 解决方案 |
|------|----------|----------|
| 评论框不显示 | `valine.enable` 未设置为 `true` 或 `appId`/`appKey` 为空 | 检查主题配置，确保 `enable: true` 且 `appId`、`appKey` 已正确填写 |
| 控制台报错：Valine is not defined | 主题未正确加载 Valine 脚本 | 确认 `theme.valine.enable`、`theme.valine.appId`、`theme.valine.appKey` 均满足条件（见后足部模板的条件判断） |
| 评论无法提交或提交后不显示 | LeanCloud 应用未开启数据存储服务或权限设置问题 | 在 LeanCloud 控制台中检查该应用的 **数据存储** 服务是否已开启，以及安全域名是否已添加博客域名 |
| 评论显示异常（如头像不显示） | 自定义头像或语言配置不正确 | 检查 `avatar`、`lang` 等配置项是否取值正确，参考 [Valine 官方文档](https://valine.js.org/) |

## 参考链接

- [Valine 官方文档](https://valine.js.org)
- [LeanCloud 控制台](https://leancloud.cn/dashboard/applist.html)
- [Landscape 主题 Valine 配置说明](https://github.com/theme-landscape/hexo-theme-landscape#comment-system)

> **注意**：本文档基于 Landscape 主题的 Valine 集成实现。若使用其他主题，请参照该主题的文档进行配置。
