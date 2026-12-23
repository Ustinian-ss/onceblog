---
type: integration
title: 集成：本地搜索
description: 说明 Hexo 如何通过 hexo-generator-searchdb 插件生成 search.xml 索引，以及 Landscape 主题的前端 JavaScript 如何加载、解析并使用该索引实现即时文章搜索。
tags: ["search", "hexo", "frontend"]
verified:
  - by: openwiki/0.7.2
    at: 2026-10-11T03:39:23.039Z
sources:
  - id: openwiki-source-96432c8187f1a2124a5afef3
    resource: repo://_config.yml
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
generated: { by: "openwiki/0.7.2", at: "2026-10-11T03:39:23.039Z" }
---

## 概述

本站点的本地搜索由 Hexo 插件 `hexo-generator-searchdb` 在站点生成阶段创建一个静态 XML 索引文件（`public/search.xml`），前端 JavaScript 在用户打开搜索对话框时获取该文件、将其解析为 JSON 数组，并在用户输入关键词时进行不区分大小写的子串匹配，从而在不依赖任何后端服务的情况下提供即时搜索体验。

## 插件与配置

### 安装依赖

`hexo-generator-searchdb` 已在项目的 `package.json` 中声明为依赖：

```json
{
  "dependencies": {
    "hexo-generator-searchdb": "^1.5.0"
  }
}
```

### Hexo 配置

在站点根目录的 `_config.yml` 中，通过 `search:` 节点控制索引的生成方式：

```yaml
# Search
search:
  path: search.xml          # 生成的文件相对 public 目录的路径
  field: post               # 仅索引文章（post）类型
  content: true             # 索引文章全文内容（包括 HTML）
  format: html              # 内容以 HTML 形式存储在索引中
```

- `path` 确定生成的文件为 `search.xml`，放置在 `public/` 目录。
- `field` 限制只处理 `post` 类型（不包括页面、标签等）。
- `content: true` 表示将文章的完整内容加入索引，使得搜索可以匹配正文中的关键词。
- `format: html` 指出内容以 HTML 形式保存，前端在解析后会直接使用该字符串进行匹配。

## 生成的搜索索引

运行 `hexo generate`（或 `npm run build`）时，`hexo-generator-searchdb` 插件会遍历所有符合条件的文章，并产生类似以下结构的 XML 文件：

```xml
<?xml version="1.0" encoding="utf-8"?>
<search>
  <entry>
    <title>文章标题</title>
    <url>/2024/01/01/article-title/</url>
    <content><![CDATA[<p>文章正文 HTML...</p>]]></content>
  </entry>
  <!-- 更多 entry 元素 -->
</search>
```

每个 `<entry>` 包含：
- `<title>`：文章标题。
- `<url>`：文章的相对 URL（已在 Hexo 中完成路径处理）。
- `<content>`：文章的完整 HTML 内容，包裹在 CDATA 中以避免 XML 转义问题。

该文件会被写入 `public/search.xml`，因而可以通过站点的根 URL 直接访问（例如 `https://jingtaiblog.vercel.app/search.xml`）。

## 前端实现

搜索交互由主题（Landscape）提供的 JavaScript 实现，位于 `themes/landscape/layout/_partial/after-footer.ejs`。主要流程如下：

1. **打开搜索对话框**  
   页面中的导航栏按钮（类名 `nav-search-btn`）点击后会展示遮罩和对话框，并聚焦到输入框。

2. **加载索引**  
   对话框打开时，脚本会计算索引文件的 URL（`<%- url_for(config.search ? config.search.path : 'search.xml') %>`），随后使用 `fetch` 获取 `search.xml` 的原始文本。为避免重复请求，获取到的数据会被缓存到变量 `searchData` 中。

3. **XML 解析**  
   通过 `DOMParser` 将 XML 文本解析为文档对象，然后遍历所有 `<entry>` 节点，提取 `<title>`、`<url>` 和 `<content>` 的文本内容，构建如下形式的 JSON 数组：
   ```javascript
   [
     { title: "文章标题", url: "/2024/01/01/article-title/", content: "<p>文章正文...</p>" },
     // ...
   ]
   ```
   **注意**：在实际代码中，`content` 会先移除 HTML 标签并截取前 300 个字符（见下面的实现细节）。

4. **关键词匹配与结果渲染**  
   用户在输入框中输入关键词时，脚本会对 `searchData` 中的每条记录执行以下检查：
   - 将关键词与 `title` 和处理后的 `content` 进行不区分大小写的子串匹配（使用 `String.prototype.toLowerCase().indexOf`）。
   - 对匹配到的记录，生成带有高亮的 HTML 片段（将匹配的关键词用 `<mark>` 包裹）。
   - 将所有匹配片段插入到 `.search-results` 容器中；若无匹配则显示 “未找到相关内容” 提示。

5. **交互细节**  
   - 键盘支持：↑↓ 在结果之间切换，Enter 打开选中结果，Esc 关闭对话框。
   - 点击关闭按钮或遮罩也会关闭对话框。
   - 输入框失焦时自动收起搜索层。
   - 支持全局快捷键 `Ctrl+K`（或 `Cmd+K`）打开/关闭搜索对话框。

### 关键代码摘录（after-footer.ejs）

```javascript
var searchData = null;
var searchUrl = '<%- url_for(config.search ? config.search.path : 'search.xml') %>';

// 获取并缓存索引数据
function loadData(){
  if (searchData) return Promise.resolve(searchData);
  return fetch(searchUrl).then(function(r){ return r.text(); }).then(function(xml){
    var parser = new DOMParser();
    var doc = parser.parseFromString(xml, 'text/xml');
    var entries = doc.querySelectorAll('entry');
    searchData = [];
    entries.forEach(function(e){
      searchData.push({
        title: e.querySelector('title').textContent,
        url: e.querySelector('url').textContent,
        // 移除 HTML 标签并截取前 300 字符作为搜索内容
        content: (e.querySelector('content').textContent || '').replace(/<[^>]+>/g, '').substring(0, 300)
      });
    });
    return searchData;
  }).catch(function(){ searchData = []; return searchData; });
}

function esc(s){
  return String(s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function highlight(text, kw){
  var safe = esc(text);
  if (!kw) return safe;
  var idx = safe.toLowerCase().indexOf(kw);
  if (idx === -1) return safe;
  return safe.substring(0, idx) + '<mark>' + safe.substring(idx, idx + kw.length) + '</mark>' + safe.substring(idx + kw.length);
}

function render(hits, kw){
  meta.textContent = hits.length ? '找到 ' + hits.length + ' 条结果' : '';
  if (!hits.length){ results.innerHTML = ''; empty.style.display = 'block'; return; }
  empty.style.display = 'none';
  results.innerHTML = hits.map(function(item, i){
    return '<a class="search-result-item" href="' + esc(item.url) + '" data-index="' + i + '">' +
      '<strong>' + highlight(item.title, kw) + '</strong>' +
      '<p>' + highlight(item.content.substring(0, 110), kw) + '</p>' +
      '</a>';
  }).join('');
  activeIndex = -1;
}

function doSearch(q){
  var kw = q.trim().toLowerCase();
  if (!searchData || !kw){ results.innerHTML = ''; empty.style.display = 'none'; meta.textContent = ''; activeIndex = -1; return; }
  var hits = searchData.filter(function(item){
    return item.title.toLowerCase().indexOf(kw) > -1 || item.content.toLowerCase().indexOf(kw) > -1;
  });
  render(hits, kw);
}

// 打开/关闭搜索对话框的事件绑定（略）
```

## 触发方式

- **导航栏按钮**：在 `themes/landscape/layout/layout.ejs` 的顶栏（`.topbar-btn.nav-search-btn`）和 `themes/landscape/layout/_partial/header.ejs` 的主导航（`.main-nav-link.nav-search-btn`）均提供搜索图标，点击后调用相同的打开逻辑。
- **快捷键**：主题内置全局 `Ctrl+K`（或 `Cmd+K`）快捷键，用于打开或关闭搜索对话框。

## 小结

通过 `hexo-generator-searchdb` 插件将文章索引化为静态的 `search.xml`，再由前端 JavaScript 负责获取、解析和匹配，实现了不依赖后端服务的全站本地搜索。该方案在保持搜索结果实时性的同时，充分利用了静态站点的优势，适用于中小型博客或文档站点。
