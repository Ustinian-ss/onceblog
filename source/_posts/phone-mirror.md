---
title: PhoneMirror：把 scrcpy 塞进一个 exe，双击就能投屏
date: 2026-12-23 11:30:00
cover: /images/posts/phone-mirror/ui.webp
categories:
  - 开源项目
tags:
  - Windows
  - C#
  - scrcpy
  - 工具
  - 开源
---
> scrcpy 本身很好用，难的是让不写命令行的人也能用：插上 USB、点一下「开启无线」，之后填个 IP 就能投屏。于是把 scrcpy 运行时、adb、一个 WinForms 面板全压进了一个 exe。

<!--more-->

<div class="demo-card">
  <div class="demo-card__head"><strong>单文件 exe 的启动流程</strong><span class="demo-card__hint">从双击到出画面，中间只有四步</span></div>
  <div class="demo-card__body">
    <div class="flow-steps">
      <span>PhoneMirror.exe</span>
      <i>→</i>
      <span>读取内置 payload.zip</span>
      <i>→</i>
      <span>SHA256 校验</span>
      <i>→</i>
      <span>解压到 <code>%LOCALAPPDATA%</code></span>
      <i>→</i>
      <span>拉起 adb / scrcpy</span>
    </div>
  </div>
  <div class="demo-card__foot">界面截图见文首封面（本机 IP 与本机路径已打码）。</div>
</div>

## 一、问题不在投屏，在流程

用 scrcpy 投屏的完整流程大概是：装 adb → 开 USB 调试 → `adb devices` → `adb tcpip 5555` → 拔线 → `adb connect 手机IP:5555` → `scrcpy --video-bit-rate=...`。每一步对熟人都是一行命令，对普通用户是一道坎，尤其是 Android 11+ 的无线调试配对——配对端口和连接端口还不是同一个。

PhoneMirror 把这一串包成面板：左边设备列表和无线连接，右边投屏参数和启停按钮，底下是实时日志。

## 二、单文件是怎么做到的

免安装的关键在于**运行时内置**：

1. `vendor/scrcpy/` 放一份 scrcpy 5.0.1 的 Windows 运行时（scrcpy.exe、adb.exe、DLL、scrcpy-server）
2. `build.ps1` 用 `Compress-Archive` 打成 `payload.zip`
3. 编译时用 `csc /resource:payload.zip,payload.zip` 把它嵌进 exe

程序启动时从自身资源里读 `payload.zip`，算 SHA256，解压到 `%LOCALAPPDATA%\PhoneMirror\runtime-<hash>\`。目录名带哈希的好处是换 scrcpy 版本后自动重新解压，不会用到旧文件；也能防止半途失败的解压被复用。

编译不依赖 SDK：直接调用 `C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe`，源码是 C# 5 语法，只用 .NET Framework 4 自带的 WinForms 和压缩库。产出的 exe 约 11 MB。

整个程序不写注册表，想清理直接删掉 `%LOCALAPPDATA%\PhoneMirror`。

## 三、面板上有什么

| 分组 | 操作 |
|---|---|
| 设备列表 | 刷新设备 / 读取手机 IP，同时列出 USB 和无线设备 |
| 无线连接 | 连接 / 断开、配对（填 IP:端口 + 6 位配对码）、USB 一键 `tcpip 5555` |
| 投屏 | 分辨率（720/1080/1440/原生）、码率（4M/8M/16M）、声音开关、开始/停止 |
| 日志 | adb 与 scrcpy 的标准输出/错误实时打到面板 |

几个细节：

- 填 IP 时默认补 `:5555`，省得每次都写端口
- 选设备用序列号传给 `-s`，多台设备同时在线不会连错
- 声音打开时传 `--audio-codec=opus --audio-bit-rate=128K`
- 停止投屏会结束 scrcpy 进程，不影响 adb

## 四、验证到哪一步

README 里分得很清楚：

**已验证**

- exe 自检（`PhoneMirror.exe --selftest`）：运行时解压、`adb devices` 正常返回
- 同参数的 scrcpy 5.0.1 命令实测可用：`-e` / `-d` 两种选设备方式退出码 0，录制文件里 Opus 音轨和 H.264 视频轨都在
- 面板在 1080p 屏渲染正常，设备列表能显示无线设备

**未验证**

- 面板按钮没有做自动化点击测试（逻辑是 adb/scrcpy 命令的薄封装，命令本身验证过）
- 声音是否真的从电脑喇叭出声需要人耳确认

## 五、已知限制

- 手机和电脑要在同一网段；手机重启或换网络后无线 adb 会掉，重新连一次
- 设备显示 `offline` / `unauthorized`，通常是手机上没点「允许 USB 调试」
- 部分 App 禁止被采集音频，勾了声音也听不到
- 面板是 WinForms，只支持 Windows；内置的 scrcpy 是 5.0.1，Android 16 实测可用

## 六、仓库

- 源码：<https://github.com/Ustinian-ss/phone-mirror>
- 直接下载 `dist/PhoneMirror.exe` 双击即可
- 源码只有 `src/PhoneMirror.cs` 一个文件，约 640 行；构建命令 `pwsh -File build.ps1`
- 本项目 MIT；内置的 scrcpy 为 Apache-2.0，许可证在 `vendor/scrcpy/LICENSE.txt`
