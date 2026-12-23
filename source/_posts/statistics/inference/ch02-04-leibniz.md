---
title: "积分号下求导：Leibniz 法则、控制函数与反例"
date: 2026-12-23 21:21:00
updated: 2026-12-23 21:21:00
categories:
  - "读书"
  - "统计推断"
tags:
  - "统计推断"
  - "概率论"
  - "Leibniz 法则"
  - "控制收敛"
  - "积分号下求导"
  - "读书笔记"
description: "把 d/dθ 搬进积分号不是形式操作。Leibniz 法则给出移动上下限时的边界项，控制函数保证极限与积分可交换；漏边界、导数积分不收敛是两类典型反例，而这些条件会在 MGF 求矩与 Fisher 信息里反复出现。"
permalink: "statistics/inference/ch02-04-leibniz.html"
mathjax: true
order: 8
toc: true
series_key: "si-ch01-04"
series_order: 8
series_title: "统计推断 · 第 1–4 章读书笔记"
series_hub: "/statistics/inference/"
series_hub_cta: "回到统计推断概念地图"
series_category: "统计推断"
series_nav_label: "统计推断 · 第 1–4 章"
series_route_anchor: "#route"
series_start_cta: "回到统计推断阅读路线"
series_finish_href: "/statistics/inference/#concept-map"
series_finish_cta: "回到概念地图，把四章连成一张图"
series_source: "原书 §2.4 · pp. 68–75"
---

上一篇用 $M^{(n)}(0)=E[X^n]$ 从矩母函数里“读出”矩，这一步实际上是

$$
\frac{d}{d\theta}\int h(x,\theta)\,dx\quad\stackrel{?}{=}\quad\int\frac{\partial h(x,\theta)}{\partial\theta}\,dx.
$$

在微积分里我们习惯直接交换，但在统计里 $h$ 常常是密度、积分区间是整个实轴或随参数移动的支撑，交换的合法性就会成为问题。这一篇把交换的条件、边界项与反例讲清楚；它们是 MGF 求导、似然得分的均值为零、Fisher 信息等结论的共同底座。

> **阅读坐标**
>
> 对应原书第二章 §2.4（Differentiating Under an Integral Sign），pp. 68–75。原书给出积分号下求导的充分条件与若干例子；本节把 Leibniz 法则的“移动边界”版本与控制收敛版本并排整理。

<a id="leibniz"></a>

## 移动边界的 Leibniz 法则

设 $h(x,\theta)$ 连续可微，上下限 $a(\theta),b(\theta)$ 可导。则

$$
\frac{d}{d\theta}\int_{a(\theta)}^{b(\theta)}h(x,\theta)\,dx
=h(b(\theta),\theta)\,b'(\theta)
-h(a(\theta),\theta)\,a'(\theta)
+\int_{a(\theta)}^{b(\theta)}\frac{\partial h(x,\theta)}{\partial\theta}\,dx.
\tag{Leibniz}
$$

三项各有来源：

1. **上限移动**带来的 $h(b(\theta),\theta)b'(\theta)$：新增的那一薄条；
2. **下限移动**带来的 $-h(a(\theta),\theta)a'(\theta)$：少掉的那一薄条；
3. **固定区域内部**对 $\theta$ 的偏导积分。

当 $a,b$ 为常数（例如 $\pm\infty$）时，前两项消失，退化为我们最常用的“把导数搬进积分”。

> **⚠️ 常见错误：把支撑的指示函数当作没看见**
>
> 例如 $g(\theta)=\int_\theta^1 1\,dx=1-\theta$，正确导数是 $-1$。若把被积函数写成“常数 1 在 $[\theta,1]$ 上”并对里面的 1 直接求偏导，会得到 0。错在哪？指示函数 $\mathbf 1_{\{x\ge\theta\}}$ 也依赖 $\theta$，对它求导会产生边界项 $\delta(x-\theta)$。用 Leibniz 公式，$a(\theta)=\theta,b=1$：边界项为 $-1\cdot1=-1$，恰好补回。**含参数的积分区域，不能当作“对 θ 不变”处理。**

<a id="dominated"></a>

## 固定区间：用可积控制函数保证交换

先看最常见的固定区间情形：

$$
G(\theta)=\int_{-\infty}^{\infty}h(x,\theta)\,dx.
$$

> **充分条件（积分号下求导）** 设对每个 $x$，$h(x,\theta)$ 在 $\theta_0$ 的某邻域内对 $\theta$ 可导；并且在同一个邻域内存在**不依赖 $\theta$ 的可积函数** $g(x)$，使
>
> $$
> \left|\frac{\partial h(x,\theta)}{\partial\theta}\right|\le g(x),
> \qquad \int g(x)\,dx<\infty.
> $$
>
> 则 $G$ 在 $\theta_0$ 可导，且 $G'(\theta_0)=\int\frac{\partial h(x,\theta_0)}{\partial\theta}\,dx$。

证明的骨架是**控制收敛定理**：对 $\theta_n\to\theta_0$，由中值定理

$$
\frac{h(x,\theta_n)-h(x,\theta_0)}{\theta_n-\theta_0}
=\frac{\partial h}{\partial\theta}(x,\xi_{n,x}),
$$

绝对值被可积的 $g(x)$ 一致控制。于是可以先取极限 $n\to\infty$，再让积分限趋于无穷——极限与积分交换合法。这里的 $g$ 就是“控制函数”。

**这三个条件缺一不可**：

- 对每个 $x$ 可导：否则左端没有意义；
- 控制函数可积：把 $\theta$ 换一点时，被积函数的“尖峰”不能被推到无穷；
- **邻域一致的**控制：只在 $\theta_0$ 一点有界还不够。证明对以 $\theta_0$ 为端点的差商取极限时需要邻近点的控制。

找到控制函数的常用办法：在 0 的某个邻域内把 $e^{tX}$ 型的被积函数用 $e^{t_0|X|}$ 或 $1+|X|^k$ 控制；对 Gamma、Binomial 等具体分布的 MGF，也可直接在其存在域内验证。**充分条件不唯一**：有时不能直接找到控制函数，但可以用别的方法（如单调收敛、解析延拓）证明同一结论。

<figure class="reading-figure">
  <img src="/images/statistics/inference/ch02-04-leibniz.svg" alt="积分号下求导的两张卡片：固定上下限时用可积控制函数交换导数与积分；上下限依赖参数时 Leibniz 公式多出两个边界项；下方列出漏边界与导数积分不收敛两个反例。" width="900" height="430">
  <figcaption><span>图 1</span> 两个公式、三类检查：固定区间靠控制函数，移动边界要加边界项，支撑依赖参数时常规正则条件失效。下方两个反例分别对应“漏边界”与“导数积分不收敛”。</figcaption>
</figure>

<a id="counterexample"></a>

## 两个反例：条件不是装饰

**反例 1：导数积分根本不收敛。** 令

$$
G(\theta)=\int_0^\infty\frac{\sin(\theta x)}{x}\,dx=\frac{\pi}{2},\qquad \theta>0.
$$

$G$ 是常数，$G'(\theta)=0$。若把求导推进积分，得到

$$
\int_0^\infty\frac{\partial}{\partial\theta}\frac{\sin(\theta x)}{x}\,dx
=\int_0^\infty\cos(\theta x)\,dx,
$$

它作为通常的（非绝对）积分并不收敛。问题在于 $\partial h/\partial\theta=\cos(\theta x)$ 无法被任何可积函数控制（其在 $x\to\infty$ 不衰减）。在 $\theta=0$ 处 $G$ 不连续（$G(0)=0$，$\lim_{\theta\downarrow0}G(\theta)=\pi/2$），当然也不可导——所有这些都说明“可微性在 0 处失效，不能越过它做交换”。

**反例 2：漏掉移动的支撑。** 就是前面 $G(\theta)=\int_\theta^1dx=1-\theta$ 的例子：固定区间公式给出 0，正确结果是 $-1$，差了一个边界项。许多“非正则”统计模型（参数决定支撑范围，如 $U(0,\theta)$）的麻烦正来自此：似然函数在 $x$ 的支撑边界不连续/不可微，Fisher 信息的常规推导会失效；这类模型的 MLE 通常是样本最大值而不是求导方程的解。

<a id="applications"></a>

## 回到统计：三个高频应用

**1. MGF 求矩。** 若 $M_X(t)=E[e^{tX}]$ 在 0 的邻域内有限，则对积分号下求导：$M_X'(t)=E[Xe^{tX}]$，再求一次得 $E[X^2e^{tX}]$，令 $t=0$ 就得到各阶矩。没有存在域内的控制函数，这个结论不成立：Lognormal 的 $E[e^{tX}]$ 在 $t>0$ 是无穷大，谈不上在 0 处求导。

**2. 得分的均值为零。** 设 $f(x;\theta)$ 是正则参数模型（支撑与 $\theta$ 无关、可在积分号下求导）。对 $\int f(x;\theta)\,dx=1$ 两边求导：

$$
0=\int\frac{\partial f(x;\theta)}{\partial\theta}\,dx
=\int\frac{\partial\log f(x;\theta)}{\partial\theta}\,f(x;\theta)\,dx
=E_\theta\!\left[\frac{\partial\log f(X;\theta)}{\partial\theta}\right].
$$

记 $S(\theta)=\partial\log f(X;\theta)/\partial\theta$ 为**得分**，则 $E_\theta[S(\theta)]=0$。再求一次导数，在同样的正则条件下：

$$
I(\theta)=E_\theta[S(\theta)^2]
=-E_\theta\!\left[\frac{\partial^2\log f(X;\theta)}{\partial\theta^2}\right],
$$

这就是 **Fisher 信息**。第 7 章的 Cramér–Rao 不等式与最大似然估计的渐近方差都会用到它；而这里“支撑是否依赖参数”正是区分正则与非正则模型的关键判据。

**3. 位置–尺度族的密度归一化。** 对 $f(x;\mu)=f_0(x-\mu)$，$\int f_0(x-\mu)dx=1$ 对所有 $\mu$ 成立；对 $\mu$ 求导得到 $\int f_0'(x-\mu)dx=0$，即 $E_{\mu}[f_0'(X-\mu)/f_0(X-\mu)]=0$。这类“把参数平移进被积函数再求导”的操作，在位置–尺度族的无偏估计与信息计算中反复出现。

> **⭐ 放回统计推断**
>
> 判断一个统计公式是否合法，问三个问题：
>
> 1. **对每个 $x$ 关于 $\theta$ 可导吗？**
> 2. **导数能被一个与 $\theta$ 无关的可积函数控制吗？**
> 3. **参数是否决定积分区域或支撑？** 若是，Leibniz 边界项/非正则性要单独处理。
>
> 这三个问题以后会以不同面貌出现：MGF 求导（$E[X^n]$）、Fisher 信息（得分）、UMP 检验中的单调似然比、指数族中 $E_\theta[T]=-\frac{c'(\theta)}{c(\theta)}$ 的推导。它们都只是“Leibniz + 控制收敛”的具体化身。

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **Leibniz 法则**：$\dfrac{d}{d\theta}\int_{a(\theta)}^{b(\theta)}h\,dx=h(b,\theta)b'-h(a,\theta)a'+\int\partial_\theta h\,dx$；移动的上下限必须加边界项。
2. **固定区间的交换条件**：对每个 $x$ 可导 + 存在与 $\theta$ 无关的可积控制 $g(x)$ 控制 $\partial_\theta h$；证明靠中值定理 + 控制收敛。
3. **两类反例**：导数积分不收敛（$\int\cos(\theta x)dx$）与漏边界（$\int_\theta^1dx$）；在统计中它们对应非正则模型、支撑依赖参数以及 MGF 存在域假设的破坏。

第一篇的概率工具与第二篇的积分工具到这里连起来了。下一篇进入分布本身：把二项、泊松、Gamma、正态这些每天见到的分布，按家族重新排一遍。

> **继续阅读** → [09｜离散分布族：从伯努利试验到泊松极限](/statistics/inference/ch03-01-discrete-families.html)，或回到[本章概念地图](/statistics/inference/#concept-map)。
