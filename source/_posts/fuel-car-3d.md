---
title: 燃油车 3D 拆解：用程序化建模搭一个内燃机实验室
date: 2026-12-23 10:00:00
cover: /images/posts/fuel-car-3d/overview.webp
categories:
  - 开源项目
tags:
  - Three.js
  - WebGL
  - 3D
  - 可视化
  - 开源
---
> 没有模型文件、没有贴图、没有网络请求：一辆 2.0T 前置后驱轿车的整车爆炸拆解、动力传递路径、四冲程循环和混动对比，全部由代码生成。双击 `index.html` 就能打开。

<!--more-->

## 一、为什么不用现成模型

做汽车科普常见的路径是「找一台车模 → 绑骨骼 → 做爆炸动画」。这条路的成本其实很高：模型授权不清、零件命名混乱、改一个结构要回建模软件，而且动辄几十 MB 的贴图包很难做到「打开就能看」。

这个项目反过来：**几何、材质、标注、逻辑全部用 JavaScript 生成**。整车只需要一个可离线打开的文件。

代价是车身造型必须用参数化方式推导。做法是给车顶、车宽、座舱各画一条纵断面曲线，在长度方向取 38 个截面，每个截面套一个圆角矩形轮廓，再放样成网格。这样得到的是「像一辆常见的三厢轿车」而不是概念车，也方便按章节单独拆出每一层。

渲染侧用 Three.js r169 + WebGL2：`ACESFilmicToneMapping`、`PCFSoftShadowMap`、`UnrealBloomPass` + `SMAAPass`，不依赖任何外部资源。

## 二、五个章节，一条因果链

| 章节 | 看什么 |
|---|---|
| 整车解构 | 覆盖件、座舱、车轮、车身、底盘分层炸开，滑杆连续控制拆解程度 |
| 动力传递 | 车身退成线框幽灵，露出 2.0T、8AT、传动轴、后桥与悬架，脉冲从飞轮流向后轮 |
| 发动机总成 | 发动机单独放上展台，半透明缸体/缸盖，DOHC、气门、活塞、曲轴、涡轮、正时系统可点选 |
| 四冲程做功 | 720° 循环、1-3-4-2 点火顺序，右侧四缸状态表实时显示行程、相位、压力、温度 |
| 动力形式 | 同一副底盘切 ICE / HEV / PHEV，电池包体积变化，演示能量回收与后桥差速锁 |

章节之间靠镜头补间和图层显隐衔接，键盘 `1`~`5` 直接跳转，`E` 一键拆解，`R` 复位，点击任意部件或标注打开右侧部件档案。所有标注都挂在一个统一的标注系统上，每帧按投影位置更新屏幕坐标。

<figure class="post-figure">
  <img src="/images/posts/fuel-car-3d/exploded.webp" alt="" loading="lazy">
  <figcaption>整车一键拆解：覆盖件、座舱、车轮、车身、底盘分成多层，底部滑杆连续控制爆炸程度</figcaption>
</figure>

<div class="post-figure-row">
  <figure class="post-figure">
    <img src="/images/posts/fuel-car-3d/engine.webp" alt="" loading="lazy">
    <figcaption>发动机总成：半透明缸体/缸盖，DOHC、气门、活塞、曲轴与涡轮可点选</figcaption>
  </figure>
  <figure class="post-figure">
    <img src="/images/posts/fuel-car-3d/cycle.webp" alt="" loading="lazy">
    <figcaption>四冲程做功：720° 循环 + 四缸状态表实时显示行程、相位、压力、温度</figcaption>
  </figure>
</div>

## 三、四冲程不是「循环播放动画」

这里最容易做假：随便放一段活塞上下运动的循环，看起来也像那么回事。但真要经得起看，几件事必须对得上。

**曲轴 720°，凸轮轴 360°。** 四冲程的完整循环需要曲轴转两圈，所以各缸的相位不是简单的 `angle`，而是从预设偏置里取：

```js
const PISTON_PHASE = [0, 180, 180, 0];
const CYCLE_PHASE  = [360, 540, 180, 0];
const CRANK_R = 0.08;
const ROD_L   = 0.285;
```

**活塞位置用曲柄连杆公式算，而不是线性插值：**

```js
const pistonY = CRANK_R * Math.cos(phi)
  + Math.sqrt(ROD_L * ROD_L - CRANK_R * CRANK_R * sinPhi * sinPhi);
```

连杆再按照实际曲柄销与活塞销的两个端点重算位置，所以连杆的摆动角度是自然出来的。

**点火顺序取 1-3-4-2。** 每个缸当前处于进气、压缩、做功还是排气，由 `(angle + CYCLE_PHASE[i]) mod 720` 落在哪个区间决定。缸内压力和温度也不是随机数，而是按各行程的窗口函数生成曲线（进气接近大气压、压缩上升、做功骤升后回落、排气下降），四缸状态表直接读这些数据。

**配气机构同步。** 凸轮轴按曲轴的一半角速度转，气门升程在对应行程窗口内开合。活塞、气门、火花塞、曲轴在同一个 720° 相位下被统一驱动。

<figure class="post-figure">
  <img src="/images/posts/fuel-car-3d/engine-exploded.webp" alt="" loading="lazy">
  <figcaption>发动机爆炸视图：缸体、缸盖、配气、曲柄连杆与涡轮分层展开</figcaption>
</figure>

## 四、混动切换共用同一副底盘

ICE / HEV / PHEV 三种形式不是三套独立场景，而是**同一套底盘 + 一个 P2 电机 + 一个可缩放电池包**：

- 纯燃油：无动力电池，P2 电机不参与，高压线束收起
- 油电混动：约 1.5 kWh 电池包，体积小，布置在后排座椅下方
- 插电混动：约 18 kWh 电池包，体积明显变大，车身侧面露出充电口

能量回收打开时，原本从飞轮向后轮流动的橙色脉冲在制动阶段掉头变绿；差速锁打开时，左右后轮的转速差被强制归零。这些状态都在同一个每帧循环里更新，没有另做动画片段。

<div class="shot-tabs" data-shot-tabs>
  <div class="shot-tabs__bar" role="tablist" aria-label="三种动力形式">
    <button class="shot-tabs__btn is-active" type="button" role="tab" aria-selected="true" data-shot="ice">纯燃油 ICE</button>
    <button class="shot-tabs__btn" type="button" role="tab" aria-selected="false" data-shot="hev">油电混动 HEV</button>
    <button class="shot-tabs__btn" type="button" role="tab" aria-selected="false" data-shot="phev">插电混动 PHEV</button>
  </div>
  <div class="shot-tabs__panel is-active" data-shot-panel="ice" role="tabpanel"><img src="/images/posts/fuel-car-3d/hybrid-ice.webp" alt="" loading="lazy"></div>
  <div class="shot-tabs__panel" data-shot-panel="hev" role="tabpanel" hidden><img src="/images/posts/fuel-car-3d/hybrid-hev.webp" alt="" loading="lazy"></div>
  <div class="shot-tabs__panel" data-shot-panel="phev" role="tabpanel" hidden><img src="/images/posts/fuel-car-3d/hybrid-phev.webp" alt="" loading="lazy"></div>
  <p class="shot-tabs__note">点击切换：同一副底盘，电池包体积随动力形式变化；PHEV 页同时展示了能量回收与后桥差速锁。</p>
</div>

## 五、一个细节：诚实标注边界

项目在 README 里写明了两件事：需要 WebGL2 的浏览器；以及 README 里列出的参数（2.0T、185 kW、370 N·m、8 速自动、4720 mm 车长、2850 mm 轴距）是设定值，不是某一款真实车型的拆解数据。它更像一座按工程逻辑搭出来的展陈，而不是维修手册。

另外也照顾了 `prefers-reduced-motion`：系统开启减少动态效果时会收敛镜头运动。

## 六、仓库

- 源码：<https://github.com/Ustinian-ss/fuel-car-3d>
- 本地打开：下载后双击 `index.html`，或 `npm install && npm run build` 重新打包 `app.js`
- 源码按职责拆在 `src/`：`main.js`（场景与交互）、`vehicle.js`（车身放样）、`engine.js`（发动机与四冲程）、`hybrid.js`（混动模块）、`data.js`（章节与部件档案）
- `preview/` 里是各章节截图；许可证 MIT
