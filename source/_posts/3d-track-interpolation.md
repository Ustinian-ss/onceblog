---
title: 359° 到 1° 走哪边：一个 3D 轨迹插值教学演示
date: 2026-12-23 12:30:00
cover: /images/posts/3d-track-interpolation/cover.png
categories:
  - 开源项目
tags:
  - Python
  - Tkinter
  - 自动驾驶
  - 3D标注
  - 开源
---
> 自动驾驶 3D 标注里有个看似简单、实际全是坑的操作：只标几个关键帧，中间每一帧的 3D 框自动算出来。这个演示把「怎么算」摊开给你看 —— 俯视图、相机视图、参数曲线三块画面，勾一下复选框就能看到错误做法长什么样。

<!--more-->

## 一、要解决的事

3D 标注任务通常是逐帧的：一辆车从远处开过来，标第 0 帧、第 30 帧、第 60 帧，然后让工具把中间帧补全。手动一帧一帧标，既慢又容易抖；插值做对了，轨迹会平滑地穿过关键帧。

演示的输入就三个关键帧，输出是 61 帧完整的 3D 框序列：

- 第 0 帧：`x=-22, y=-5, yaw=350°`
- 第 30 帧：`x=0, y=-5, yaw=0°`
- 第 60 帧：`x=16, y=6, yaw=40°`

朝向特意从 `350°` 跨过 `0°` 到 `40°`，就是为了暴露下面这个坑。

## 二、核心数据结构：七个参数

```python
class Box3D:
    # x, y, z: 中心点（米）
    # l, w, h: 长宽高（米）
    # yaw: 朝向角（度）
    def __init__(self, x, y, z, l, w, h, yaw): ...
```

参数顺序跟行业里常见的 3D 框约定一致。插值时：

- 位置 `x, y, z` 按 `t` 线性插值
- **尺寸 `l, w, h` 默认保持不变** —— 同一个物体的尺寸是固定的，插出来尺寸在变通常意味着标注错了（界面里留了「尺寸也插值」开关，专门演示这个错误）
- `yaw` 不能直接线性插值

## 三、第一个坑：角度会绕圈

`350°` 到 `0°`，实际只差 `10°`（或 `-10°`，取最短）。但如果直接做 `350 + (0-350)*t`，框会从 350° 一路转到 0°，中间把整个圆绕一圈。

所以每个角度先归一化到 `[-180, 180)`：

```python
def norm_angle_180(deg):
    return (deg + 180.0) % 360.0 - 180.0

# 插值
d   = norm_angle_180(box_b.yaw - box_a.yaw)   # 最短角度差
yaw = box_a.yaw + d * t
```

这一步看起来只有两行，但它是整个演示里最重要的两个函数之一。取消勾选界面上的「朝向角度归一化」，右侧 yaw 曲线会立刻变成一条斜线 —— 那就是错误标注的样子，框在画面里疯狂打转。

配套还写了一个 **yaw 跳变检测**。只比较相邻帧角度差是抓不到环绕问题的：错误插值出来的曲线本身是连续的，错的是它整体绕了一大圈。所以要两步：

1. 找相邻帧角度突变（归一化后差值 > 30°）
2. 用同一组关键帧再跑一遍**正确归一化**的结果，逐帧比对（偏差 > 5° 计数）

冒烟测试里，关闭归一化能检出 29 处异常。

<div class="demo-card" data-yaw-demo>
  <div class="demo-card__head">
    <strong>交互演示：350° 到 0° 走哪边</strong>
    <span class="demo-card__hint">拖动滑块，对比归一化与直接线性插值</span>
  </div>
  <div class="demo-card__body">
    <canvas id="yawCanvas" class="yaw-demo__canvas" width="800" height="300" aria-label="角度插值对比示意"></canvas>
    <div class="yaw-demo__controls">
      <input id="yawRange" type="range" min="0" max="100" value="50" aria-label="插值进度">
      <p class="yaw-demo__readout" id="yawReadout"></p>
    </div>
  </div>
  <div class="demo-card__foot">示意图：同一组关键帧 350° → 0°，正确归一化只走 10°，直接线性插值会绕 350°。</div>
</div>

<script>
(function () {
  var root = document.querySelector('[data-yaw-demo]');
  if (!root) return;
  var canvas = root.querySelector('#yawCanvas');
  var range = root.querySelector('#yawRange');
  var readout = root.querySelector('#yawReadout');
  var ctx = canvas.getContext('2d');

  function varColor(name, fallback) {
    try {
      var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return v || fallback;
    } catch (e) { return fallback; }
  }
  function toRad(deg) { return deg * Math.PI / 180; }

  function draw() {
    var t = (+range.value) / 100;
    var cssW = 800, cssH = 300;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    var muted = varColor('--text-muted', '#94a3b8');
    var text = varColor('--text-primary', '#e5e7eb');
    var cy = 160, r = 78;
    var dials = [
      { cx: 210, correct: true,  label: '归一化后（正确）', color: '#34d399' },
      { cx: 590, correct: false, label: '直接线性插值（错误）', color: '#f87171' }
    ];

    dials.forEach(function (d) {
      var yaw = d.correct ? 350 + 10 * t : 350 - 350 * t;
      var yawNorm = ((yaw % 360) + 360) % 360;

      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 2;
      ctx.strokeStyle = muted;
      ctx.beginPath();
      ctx.arc(d.cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(d.cx - r - 18, cy); ctx.lineTo(d.cx + r + 18, cy);
      ctx.moveTo(d.cx, cy - r - 18); ctx.lineTo(d.cx, cy + r + 18);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.strokeStyle = d.color;
      ctx.beginPath();
      if (d.correct) {
        ctx.arc(d.cx, cy, r, toRad(-350), toRad(-360), true);
      } else {
        ctx.arc(d.cx, cy, r, toRad(-350), toRad(0), false);
      }
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.lineCap = 'butt';

      var rad = -toRad(yaw);
      var mx = d.cx + r * Math.cos(rad);
      var my = cy + r * Math.sin(rad);
      ctx.beginPath();
      ctx.arc(mx, my, 7, 0, Math.PI * 2);
      ctx.fillStyle = d.color;
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = text;
      ctx.font = '600 16px "Microsoft YaHei UI", "PingFang SC", sans-serif';
      ctx.fillText(d.label, d.cx, 34);
      ctx.font = '12px "Microsoft YaHei UI", sans-serif';
      ctx.fillStyle = muted;
      ctx.fillText('350° → 0°', d.cx, cy - r - 26);
      ctx.font = '600 15px Consolas, "Courier New", monospace';
      ctx.fillStyle = d.color;
      ctx.fillText(yawNorm.toFixed(1) + '°', d.cx, cy + r + 32);
    });

    readout.textContent =
      't = ' + t.toFixed(2) + '\n' +
      '正确：350° + 10° × t → ' + (350 + 10 * t).toFixed(1) + '°（走最短 10°）\n' +
      '错误：350° − 350° × t → ' + (350 - 350 * t).toFixed(1) + '°（绕 350°）';
  }

  range.addEventListener('input', draw);
  if (window.MutationObserver) {
    new MutationObserver(draw).observe(document.documentElement, {
      attributes: true, attributeFilter: ['data-theme']
    });
  }
  draw();
})();
</script>

## 四、第二个坑：样条里的角度

勾选「曲线样条」后，每个参数走 Catmull-Rom 样条（取前后四个关键帧做控制点，曲线一定穿过中间两个）。对位置参数直接套公式就行，但 yaw 是角度，得先把四个控制点「展开」到同一圈：

```python
d0 = p1.yaw + norm_angle_180(p0.yaw - p1.yaw)
d2 = p1.yaw + norm_angle_180(p2.yaw - p1.yaw)
d3 = p1.yaw + norm_angle_180(p3.yaw - p1.yaw)
yaw = catmull_rom(d0, p1.yaw, d2, d3, t)
```

不展开的话，样条会在 360° 边界上剧烈摆动。两端的前后控制点不够时，用端点复制补齐。

## 五、三个视图各看什么

**① 俯视图 BEV。** 绿色虚线是整段轨迹，橙色圈是关键帧位置（标 K0/K30/K60），白色实框是当前帧，蓝箭头是朝向。坐标网格 10 米一格。

**② 相机视图。** 用简化针孔模型把 3D 框投到 1280×720 的模拟车载相机上：相机在原点上方 1.6 m，朝 +x 看，焦距固定 900 像素。八个顶点投影后连出 12 条棱，再画一圈虚线的外接矩形，并标上 `track_id=1`。还会每隔 4 帧画淡色的历史残影。目标跑到相机视野外时不会崩，而是显示提示文字。

**③ 参数曲线。** 位置 x、朝向 yaw、速度（米/帧）三张折线图，关键帧有竖虚线，红线是当前帧游标。底部会根据跳变检测结果给出告警。

## 六、零依赖的取舍

整个项目只有一个 `track_interpolation_demo.py`，约 790 行，只用 Python 标准库 `tkinter` 和 `math`。不想引入 matplotlib/numpy 的原因是这是个教学演示：双击就能跑，不需要先配环境。

界面操作：

| 操作 | 说明 |
|---|---|
| 空格 | 播放 / 暂停 |
| ← / → | 单帧步进 |
| 滑块 | 任意跳帧 |
| 四个复选框 | 曲线样条 / 尺寸也插值 / 朝向归一化 / 显示轨迹线 |

冒烟测试 `_smoke_test.py` 会真实创建窗口和控件、渲染全部 61 帧、遍历 8 种选项组合、检查越界钳制与播放循环，并覆盖目标出视野的情况。当前全部通过。

## 七、边界

- 这是教学演示，场景和关键帧是内置的，不读真实数据
- 针孔投影是简化模型（无畸变、焦距固定），只用来展示「世界坐标 → 相机坐标 → 像素」的过程
- BEV 只用 x/y；z 只在相机视图里参与

## 八、仓库

- 源码：<https://github.com/Ustinian-ss/3d-track-interpolation>
- 运行：`python track_interpolation_demo.py`，或 Windows 下双击 `双击运行.bat`（需要 Python 3.8+）
- 许可证 MIT
