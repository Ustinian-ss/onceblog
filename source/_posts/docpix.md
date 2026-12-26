---
title: docpix：把 34 个文档操作装进本地服务，引擎全部独立进程
date: 2026-12-23 10:30:00
cover: /images/posts/docpix/home.webp
categories:
  - 开源项目
tags:
  - FastAPI
  - Python
  - PDF
  - 工具
  - 开源
---
> 图片互转、PDF 合并拆分加密、Office 互转、Markdown 转 PDF、扫描件 OCR —— 一个本机跑的服务，产物留在自己的目录里。上传即转，不联网，不上云。

<!--more-->

<div class="shot-tabs" data-shot-tabs>
  <div class="shot-tabs__bar" role="tablist" aria-label="docpix 界面截图">
    <button class="shot-tabs__btn is-active" type="button" role="tab" aria-selected="true" data-shot="pdf">PDF</button>
    <button class="shot-tabs__btn" type="button" role="tab" aria-selected="false" data-shot="ocr">OCR</button>
    <button class="shot-tabs__btn" type="button" role="tab" aria-selected="false" data-shot="jobs">任务</button>
    <button class="shot-tabs__btn" type="button" role="tab" aria-selected="false" data-shot="dark">深色模式</button>
  </div>
  <div class="shot-tabs__panel is-active" data-shot-panel="pdf" role="tabpanel"><img src="/images/posts/docpix/pdf.webp" alt="" loading="lazy"></div>
  <div class="shot-tabs__panel" data-shot-panel="ocr" role="tabpanel" hidden><img src="/images/posts/docpix/ocr.webp" alt="" loading="lazy"></div>
  <div class="shot-tabs__panel" data-shot-panel="jobs" role="tabpanel" hidden><img src="/images/posts/docpix/jobs.webp" alt="" loading="lazy"></div>
  <div class="shot-tabs__panel" data-shot-panel="dark" role="tabpanel" hidden><img src="/images/posts/docpix/dark.webp" alt="" loading="lazy"></div>
  <p class="shot-tabs__note">六个标签页：图片 / PDF / 转换 / OCR / 任务 / 系统。截图来自本机实际界面（首页见封面），支持文件夹拖入与深色模式。</p>
</div>

## 一、定位先说清楚

docpix 是一个**本地优先**的文档/图片转换服务：FastAPI 后端 + 零构建的原生前端，浏览器打开 `http://127.0.0.1:8765` 就能用；所有转换引擎都以**独立进程**方式调用。

这个决定的直接结果：

- 主程序保持 **MIT**，不把 GPL/AGPL 引擎链接进本体
- 引擎缺哪个，对应功能提示缺失，其余功能照常运行
- 单文件 exe 解压即用，运行数据写在 exe 旁边的 `var/`、`.cache/`、`.tmp/`，不写 C 盘

## 二、34 个操作，真正的难点是「链路」

功能表本身很直白：

| 分类 | 能力 |
|---|---|
| 图片（14 个操作） | 格式互转、缩放/压缩/裁剪/旋转、水印、清 EXIF/GPS、拼接、生成 ICO、批量重命名、画质增强、纯色背景抠图 |
| PDF（20 个操作） | 合并拆分取页删页重排、压缩、加解密、页码水印、转图片、图片转 PDF、抽文本、改元数据、线性化、修复、填表单、加批注 |
| 文档转换 | 任意源格式到目标格式，由链路规划器自动拼步骤 |
| OCR | 扫描件 PDF 转可搜索 PDF、图片转文本，10 种语言 |

单个引擎的能力都有限，docpix 在中间加了一个「链路规划器」`app/convert.py`，把用户需求翻译成引擎步骤序列。几个典型链路：

| 需求 | 实际链路 | 原因 |
|---|---|---|
| `md → pdf` | `pandoc(md→html)` → `office(html→pdf)` | Pandoc 不能直接产 PDF |
| `pdf → md` | `office(pdf→docx)` → `pandoc(docx→md)` | Pandoc 读不了 PDF |
| `csv → xlsx` | `office(csv→xlsx)` | Pandoc 没有 spreadsheet writer |
| `pdf → png` | `pypdfium2` 渲染 | 不用 Poppler |
| `png → pdf` | `images_to_pdf` | 不用 Ghostscript |

任何一步失败都把引擎的原始报错带回来，前端用中文提示条展示。

## 三、许可证这条线是设计出来的

为了守住 MIT，项目**刻意排除**了 Ghostscript（AGPL-3.0）、PyMuPDF（AGPL-3.0）和 Poppler（GPL-2.0）；`tests/test_engines.py` 里有一条用例直接扫描源码，防止这些依赖被误引入。

Pandoc 是 GPL-2.0+，docpix 只把它当独立进程调用，不链接、不随仓库分发。其余组件的许可清单放在 `THIRD_PARTY_NOTICES.md`。

同样地，README 里给能力边界写得很直白：

- 「画质增强」是 Pillow 的降噪/放大/自动对比度/锐化，不是 AI 超分
- 「抠背景」按四角采样，只对近似纯色的背景有效，不是智能抠图
- 没有做 PDF 数字签名，用「批注」满足标注需求
- 中文 PDF 表单值能存进去，但外观流画不出来，需要阅读器自行重绘

不上 `rembg` 这类模型的原因是体积：权重加依赖会把安装包从约 150 MB 推到 300 MB 以上，与「轻量、离线、解压即用」冲突。

## 四、Windows 上最坑的两个问题

**原子替换被读侧挡住。** 任务记录用「临时文件 + `os.replace`」写 `meta.json`，而前端和接口几乎一直在轮询读它。Windows 的 `os.replace` 遇到目标文件正被打开会直接 `PermissionError`，且不会自愈。之前的现象是产物已经生成、任务却永远停在 `running / 0%`。修法三件套：

1. 替换带退避重试
2. 临时文件名带 `pid-线程号`，避免同一任务两次写入互踩
3. 失败至少留一条 warning 日志

压测结果：一边读一边写，修复前 18552 次写入失败 13597 次（73%），修复后 0 失败。

**打包后的 `sys.executable` 是自己。** 冻结成 exe 后，`ocr.py` 里调 `ocrmypdf` 用的 `[sys.executable, "-m", "ocrmypdf"]` 会变成再启动一个 docpix.exe。解法是在入口里把 `-m <模块>` 解释成 `runpy.run_module(..., run_name="__main__")`，并把 `multiprocessing.freeze_support()` 放在第一件事 —— ocrmypdf 在 Windows 走 spawn，不这么做会再开一个 Web 服务抢端口。

另外打包时还要手工收集三处静态分析看不见的库：惰性导入的 `pillow_heif`、装在 site-packages 根目录的 libheif DLL、ctypes 按路径加载的 `pdfium.dll`。漏一个不会在构建时报错，只在使用 HEIC 或 PDF 预览时才炸。

## 五、测试与发布

- 单元测试覆盖转换链路规划、图片/PDF 操作、存储安全（路径穿越、文件名清洗、过期清理）、前后端契约（比对 `capability_summary()` 与前端操作表）和真实上传→任务→下载闭环
- CI 在 Ubuntu 跑 lint、在 Windows 跑 `pytest -m "not engines"`；Linux 测试作为兼容性预警不阻断
- `requirements.lock` 锁定已验证的依赖组合，打包时和当前环境不一致会告警
- 发版前另有一套手工端到端脚本：生成素材 → 对 exe 冒烟（图片、HEIC、两跳链路、PDF 预览、两条 OCR 链路）→ 无头 Edge 点界面

界面共 6 个标签页（图片 / PDF / 转换 / OCR / 任务 / 系统），支持深色模式与整个文件夹拖入，任务产物可在线预览、打包下载成 zip。任务记录保留 6 小时，产物保留 24 小时；上传上限单文件 2 GB。

## 六、仓库

- 源码：<https://github.com/Ustinian-ss/docpix>
- 当前版本 v1.2.0，Releases 提供 Windows exe 压缩包（约 68 MB）
- 许可证 MIT
