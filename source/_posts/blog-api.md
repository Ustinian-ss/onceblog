---
title: 用 FastAPI 写博客后端：功能是三层，剩下的都是边界
date: 2026-12-23 11:00:00
cover: /images/posts/blog-api/swagger.webp
categories:
  - 开源项目
tags:
  - FastAPI
  - Python
  - JWT
  - 后端
  - 开源
---
> 文章、分类、标签、评论、用户，这套 CRUD 用 FastAPI 写出来并不长。真正花时间的是另一件事：草稿谁看得见、令牌从哪传、Markdown 里的 `<script>` 怎么办、匿名评论带不带名字。这篇记录这些边界最后落在了哪里。

<!--more-->

## 一、分层

项目就是常见的四层，没有花活：

```
app/
├─ api/v1/        路由：auth / users / posts / categories / tags / comments
├─ services/      业务逻辑
├─ repositories/  数据访问
├─ models/        SQLAlchemy 2.0 模型
├─ schemas/       Pydantic 校验
└─ core/          JWT、密码哈希、异常
```

技术栈：FastAPI 0.115 + SQLAlchemy 2.0 + Alembic，开发用 SQLite，生产可切 PostgreSQL；认证用 JWT（access 15 分钟、refresh 7 天）+ bcrypt；Markdown 渲染后用 `nh3` 做 XSS 清理。

接口集中在 `/api/v1` 下，六组路由：认证、用户、文章、分类、标签、评论。`DEBUG=False` 时自动关闭 `/docs` 和 `/redoc`。

## 二、认证：三个看起来无关紧要的决定

**没有 Authorization 头要返回 401，不是 422。** FastAPI 默认会把缺少凭据当成参数校验失败，返回 422，前端很难区分「你格式不对」和「你需要登录」。现在统一成 401。

**刷新令牌只接受请求体，不走 query。** 令牌放 URL 里会进访问日志、浏览器历史和 Referer，这一点没什么可商量的。refresh 接口从 JSON body 读 `refresh_token`，同时保留了旧参数形式的兼容测试，确保 query 里的令牌不会再被接受。

**默认密钥必须 fail-fast。** `DEBUG=False` 且 `SECRET_KEY` 还是默认值时，应用直接拒绝启动。因为一旦带着默认密钥上线，任何人都能伪造 JWT —— 这种问题不应该靠部署文档提醒，而应该启动时就炸。

## 三、可见性：草稿和隐私字段

草稿是最容易漏的一类权限：

- 匿名访问草稿 → 404 / 403，而不是把内容吐出来
- 登录用户只能在自己的「草稿列表」里看到草稿
- 匿名请求草稿列表被拒绝

序列化层同样做了收口：公开用户档案、文章作者、评论输出都不带邮箱。`schemas` 里分开了 `UserOut` 和 `UserPublic`，不是靠前端「不显示」。

## 四、评论与内容

评论支持两种身份：

- 登录用户直接评论，输出里不带邮箱
- 匿名用户必须填昵称，不填直接拒绝

回复用 `parent_id` 嵌套，评论计数只统计**已审核**的评论，审核是单独的管理员接口。

文章内容走 Markdown → HTML，再经过 `nh3` 清理。测试里直接塞 `<script>` 和事件属性验证 sanitize 生效。中文标题生成 slug 时保留可读性，并且**重名自动加后缀**，否则第二篇同名文章会直接冲突。

## 五、权限矩阵

分类、标签的写操作和用户列表都只允许管理员；普通用户只能管理自己的资料与文章。这部分不是零散地在每个路由里判断，而是做成了依赖注入的鉴权依赖，路由签名上一眼能看出来需要什么权限。

## 六、测试：用内存 SQLite 跑真实请求

测试用 `TestClient` 跑完整的请求链路，数据库换成内存 SQLite，关键是 `StaticPool` 共享同一个连接 —— 之前的写法每个线程各建一个空库，导致「表不存在」之类的假失败。

目前 32 个用例，全绿；相对最早期的 10 个，新增的主要是安全边界：

- 缺失/格式错误的认证头
- 草稿隔离
- XSS 清理
- refresh 令牌位置
- 管理员权限
- 邮箱不泄露
- 匿名评论校验
- 中文 slug 与重名

依赖也锁得很死：`python-jose==3.4.0` 是特意升的，修了 ECDSA 算法混淆和 JWE 解压 DoS 两个 CVE；bcrypt 固定在 4.0.1，避免 passlib 的兼容问题。

## 七、怎么跑

```bash
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

- 根路径：`/api/v1`，健康检查 `GET /health`，文档 `http://127.0.0.1:8000/docs`
- 测试：`pytest`
- 数据库文件 `*.db`、`uploads/`、`.venv/` 都不入库

<div class="shot-tabs" data-shot-tabs>
  <div class="shot-tabs__bar" role="tablist" aria-label="接口示例">
    <button class="shot-tabs__btn is-active" type="button" role="tab" aria-selected="true" data-shot="login">POST /auth/login</button>
    <button class="shot-tabs__btn" type="button" role="tab" aria-selected="false" data-shot="posts">GET /posts/</button>
    <button class="shot-tabs__btn" type="button" role="tab" aria-selected="false" data-shot="refresh">POST /auth/refresh</button>
  </div>
  <div class="shot-tabs__panel is-active" data-shot-panel="login" role="tabpanel">
    <div class="api-example">
      <pre class="demo-code"><code>POST /api/v1/auth/login
Content-Type: application/json

{
  "username": "demo",
  "password": "demo-password"
}</code></pre>
      <pre class="demo-code"><code>200 OK

{
  "access_token": "eyJ...",
  "refresh_token": "eyJ...",
  "token_type": "bearer"
}</code></pre>
    </div>
  </div>
  <div class="shot-tabs__panel" data-shot-panel="posts" role="tabpanel" hidden>
    <div class="api-example">
      <pre class="demo-code"><code>GET /api/v1/posts/?page=1&amp;page_size=10</code></pre>
      <pre class="demo-code"><code>200 OK

{
  "items": [ { "id": 1, "slug": "hello", "title": "Hello" } ],
  "total": 1,
  "page": 1,
  "page_size": 10,
  "total_pages": 1
}</code></pre>
    </div>
  </div>
  <div class="shot-tabs__panel" data-shot-panel="refresh" role="tabpanel" hidden>
    <div class="api-example">
      <pre class="demo-code"><code>POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refresh_token": "eyJ..."
}</code></pre>
      <pre class="demo-code"><code>200 OK

{
  "access_token": "eyJ...",
  "refresh_token": "eyJ...",
  "token_type": "bearer"
}</code></pre>
    </div>
  </div>
  <p class="shot-tabs__note">字段示意：响应结构与 OpenAPI 一致，令牌已截断；刷新令牌只从请求体读取。</p>
</div>

## 八、已知边界

- 没有内置限流和验证码，公网部署前请加反向代理限流
- 默认 SQLite，生产建议切 PostgreSQL
- 设计文档 `blog_system_architecture.md` 里有完整的 ER 图、接口设计与部署架构

## 九、仓库

- 源码：<https://github.com/Ustinian-ss/blog-api>
- 许可证 MIT
