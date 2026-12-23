---
title: "随机变量函数的分布：先求 CDF，后求密度"
date: 2026-12-23 21:12:00
updated: 2026-12-23 21:12:00
categories:
  - "读书"
  - "统计推断"
tags:
  - "统计推断"
  - "概率论"
  - "变量变换"
  - "分布函数"
  - "概率积分变换"
  - "读书笔记"
description: "已知 X 的分布，如何求 Y=g(X) 的分布？万能的起点是 F_Y(y)=P(g(X)≤y)。单调时写出反函数并乘导数绝对值，非单调时对每个反解分支求和，连续情形还得到概率积分变换。"
permalink: "statistics/inference/ch02-01-transform-cdf.html"
mathjax: true
order: 5
toc: true
series_key: "si-ch01-04"
series_order: 5
series_title: "统计推断 · 第 1–4 章读书笔记"
series_hub: "/statistics/inference/"
series_hub_cta: "回到统计推断概念地图"
series_category: "统计推断"
series_nav_label: "统计推断 · 第 1–4 章"
series_route_anchor: "#route"
series_start_cta: "回到统计推断阅读路线"
series_finish_href: "/statistics/inference/#concept-map"
series_finish_cta: "回到概念地图，把四章连成一张图"
series_source: "原书 §2.1 · pp. 47–54"
---

有了分布函数与密度，接下来的自然问题是：**如果对 $X$ 做一个变换 $Y=g(X)$，$Y$ 的分布是什么？** 原书没有先给“密度变换公式”，而是回到分布函数的定义——这是一个值得学习的选择：一套流程同时处理单调、非单调、离散与混合情形，而且不会漏掉雅可比因子或重根。

> **阅读坐标**
>
> 对应原书第二章 §2.1（Distributions of Functions of a Random Variable），pp. 47–54。原书在这一节用 $Y=\sin^2X$、$Y=X^2$ 等例子说明非单调情形，并在最后引出概率积分变换。

<a id="cdf-method"></a>

## 万能起点：对每个 y 求 P(g(X) ≤ y)

对任意实函数 $g$ 和任意 $y$，事件 $\{g(X)\le y\}$ 是实数轴上的一个集合。把 $X$ 的分布放进去：

$$
F_Y(y)=P(Y\le y)=P(g(X)\le y)
=\int_{\{x:\,g(x)\le y\}}f_X(x)\,dx
\quad\text{或}\quad
\sum_{\{x:\,g(x)\le y\}}f_X(x).
$$

对连续的 $Y$，再对 $y$ 求导得到密度：$f_Y(y)=F_Y'(y)$（在 $F_Y$ 可导处）。对离散的 $Y$，直接把 $g$ 的每个原像的概率相加：

$$
P(Y=y)=\sum_{x\in g^{-1}(y)}P(X=x).
$$

原书把这套做法称为 **cdf 方法**。它的好处是：

- 不需要 $g$ 单调，也不要求 $g$ 可逆；
- 不需要先猜 $Y$ 属于哪个“知名分布”；
- 积分区域 $\{x:g(x)\le y\}$ 直接来自定义，出现多个分支时不会漏。

> **💡 先写事件，再算积分**
>
> 常见错误是直接把 $g(x)$ 塞进密度：$f_Y(y)=f_X(g^{-1}(y))$。这会漏掉导数因子，也会在非单调时只留下一个根。请记住：**密度的换元不是把函数代进去，而是把一个事件的概率搬过去。**

<a id="monotone"></a>

## 单调变换：反函数乘上导数

设 $g$ 在其支撑上严格单调、可导，记反函数 $x=g^{-1}(y)=h(y)$，并设 $h'(y)\neq0$。

若 $g$ 严格递增，则 $\{g(X)\le y\}=\{X\le h(y)\}$，于是

$$
F_Y(y)=F_X(h(y)).
$$

两边对 $y$ 求导，用链式法则：

$$
f_Y(y)=f_X(h(y))\,h'(y),\qquad y\in g(\text{support}).
$$

若 $g$ 严格递减，则 $\{g(X)\le y\}=\{X\ge h(y)\}$，得到 $F_Y(y)=1-F_X(h(y))$，求导后多一个负号。若定义域外 $f_Y(y)=0$，两种情形可统一写成

$$
\boxed{\,f_Y(y)=f_X\!\big(g^{-1}(y)\big)\left|\frac{d}{dy}g^{-1}(y)\right|\,}.
$$

用 $X\sim\mathrm{Uniform}(0,1)$ 试一下：取 $Y=-\log X$（严格递减，$h(y)=e^{-y}$），

$$
f_Y(y)=f_X(e^{-y})\cdot|-e^{-y}|=1\cdot e^{-y},\qquad y>0,
$$

即 $Y\sim\mathrm{Exponential}(1)$。反过来若 $Y=a+bX$，则 $h(y)=(y-a)/b$，$|h'|=1/|b|$，

$$
f_Y(y)=\frac{1}{|b|}f_X\!\left(\frac{y-a}{b}\right),
$$

这正是后面位置–尺度族的变换规则。对正态分布取 $a=0,b=\sigma$，就得到标准化的密度公式。

<a id="nonmonotone"></a>

## 非单调变换：把支撑切成单调段

若 $g$ 在 $X$ 的支撑上不是单调的，就按 $y$ 把原像分开。对给定的 $y$，设方程 $g(x)=y$ 有 $k$ 个实根 $x_1(y),\ldots,x_k(y)$，且每个根附近 $g$ 单调可导、$g'(x_i)\ne0$。把 $\{g(X)\le y\}$ 分成这些根附近的若干段，对每段分别用单调情形，然后相加：

$$
f_Y(y)=\sum_{i=1}^{k}f_X\!\big(x_i(y)\big)\left|\frac{dx_i}{dy}\right|
=\sum_{i=1}^{k}\frac{f_X(x_i(y))}{|g'(x_i(y))|},
\qquad y\in\text{range}.
$$

注意 $k$ 可能随 $y$ 变化（在临界值附近会出现或消失两根），积分区域要分段处理。

**例：$X\sim\mathrm{Uniform}(0,2\pi)$，$Y=\sin^2X$。** 对 $0<y<1$，方程 $\sin^2x=y$ 在 $(0,2\pi)$ 内有四个根：

$$
x_1=\arcsin\sqrt y,\quad x_2=\pi-\arcsin\sqrt y,\quad
x_3=\pi+\arcsin\sqrt y,\quad x_4=2\pi-\arcsin\sqrt y.
$$

四处的 $|\sin2x_i|=2\sqrt{y(1-y)}$ 相同，故

$$
f_Y(y)=4\cdot\frac{1}{2\pi}\cdot\frac{1}{2\sqrt{y(1-y)}}
=\frac{1}{\pi\sqrt{y(1-y)}},\qquad 0<y<1.
$$

这是 **[0,1] 上的反正弦分布**，在两端发散。它是“非单调变换必须对每个根求和”的典型例子：如果只保留一个根，密度会少四倍。原书用这个例子配图说明 $y=\sin^2x$ 的两个波峰怎样把四个 $x$ 区间折叠成同一个 $y$。

<figure class="reading-figure">
  <img src="/images/statistics/inference/ch02-01-transform.svg" alt="左图是标准正态 X 的密度，右图是 Y=X² 的卡方一自由度密度；中间箭头表示 Y=X²，并注明两个原像 ±√y 各贡献一份密度。" width="900" height="400">
  <figcaption><span>图 1</span> 从 $X\sim N(0,1)$ 到 $Y=X^2\sim\chi^2_1$：$Y$ 的密度是 $X$ 的两个原像 $\pm\sqrt y$ 处密度之和，再乘上换元导数。非单调变换的“多根求和”在这里一目了然。</figcaption>
</figure>

<a id="pit"></a>

## 概率积分变换：任何连续 cdf 都可以“变成均匀”

把上面的想法倒过来，能得到一个非常有力的结论。若 $X$ 的 cdf $F_X$ 连续，定义

$$
U=F_X(X).
$$

则 $U\sim\mathrm{Uniform}(0,1)$。证明只需看分布函数：对 $0\le u\le1$，

$$
P(U\le u)=P(F_X(X)\le u)=P(X\le F_X^{-1}(u))=F_X(F_X^{-1}(u))=u,
$$

最后一步要求 $F_X$ 在 $(0,1)$ 上有定义良好的反函数（连续、严格递增的 $F_X$ 满足；有平坦段时可用广义反函数或随机化处理）。反过来，若 $U\sim\mathrm{Uniform}(0,1)$，$F$ 是任一连续 cdf，则

$$
X=F^{-1}(U)\quad\Longrightarrow\quad X\sim F.
$$

这就是**逆变换抽样**的理论依据。它也说明：任何连续的分布都可以通过 $F_X$ 变成同一把“均匀标尺”上的数。若 $F_X$ 有跳跃（离散），$F_X(X)$ 不再严格均匀，但有一个下界关系 $P(F_X(X)\le u)\le u$；对离散分布做检验或抽样时，需要额外处理这些跳跃点。

> **⭐ 放回统计推断**
>
> 概率积分变换是统计三大“生成器”之一：
>
> - **模拟**：只要会生成 $U(0,1)$ 与反函数（或数值反解），就能从任意连续分布抽样——第 5 章的直接抽样法会用到。
> - **枢轴量**：$F_\theta(X)$ 在 $\theta$ 真值下服从均匀分布，这为构造置信区间提供了枢轴量的雏形。
> - **抽样分布**：第 5 章要推导统计量的分布（$\chi^2$、$t$、$F$、样本均值、样本方差、顺序统计量），用的正是这一篇的单调/非单调换元与密度求和；只是变换从一维升级到“$n$ 个变量一起变”。

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **先求 $F_Y(y)=P(g(X)\le y)$**，再求导得密度；对离散 $Y$ 把原像概率相加。这是所有变换问题的通用入口。
2. **单调时乘上反函数导数的绝对值**；非单调时把支撑切成单调段，对每个根 $x_i(y)$ 求和 $f_X(x_i)/|g'(x_i)|$。
3. **概率积分变换**：$F_X$ 连续时 $F_X(X)\sim\mathrm{Uniform}(0,1)$，反过来用 $F^{-1}(U)$ 可从均匀分布生成任意连续分布。

下一篇不再求整个分布，而是只问一个数：**这个分布的平均值是多少？** 期望把随机变量“积分掉”，而不用知道它的分布。

> **继续阅读** → [06｜期望：加权平均之外的积分](/statistics/inference/ch02-02-expectation.html)，或回到[本章概念地图](/statistics/inference/#concept-map)。
