---
title: "不等式与恒等式：Markov、Chebyshev 与尾部求和"
date: 2026-12-23 21:33:00
updated: 2026-12-23 21:33:00
categories:
  - "读书"
  - "统计推断"
tags:
  - "统计推断"
  - "概率论"
  - "Markov 不等式"
  - "Chebyshev 不等式"
  - "Chernoff 界"
  - "Stein 恒等式"
  - "读书笔记"
description: "不知道精确分布时，均值、方差和矩也能给出概率的界：Markov、Chebyshev、Chernoff 各用一阶、二阶或整个 MGF。反过来，尾部求和、分部积分与 Stein 恒等式把期望改写为更好算的积分。"
permalink: "statistics/inference/ch03-04-inequalities-identities.html"
mathjax: true
order: 12
toc: true
series_key: "si-ch01-04"
series_order: 12
series_title: "统计推断 · 第 1–4 章读书笔记"
series_hub: "/statistics/inference/"
series_hub_cta: "回到统计推断概念地图"
series_category: "统计推断"
series_nav_label: "统计推断 · 第 1–4 章"
series_route_anchor: "#route"
series_start_cta: "回到统计推断阅读路线"
series_finish_href: "/statistics/inference/#concept-map"
series_finish_cta: "回到概念地图，把四章连成一张图"
series_source: "原书 §3.6 · pp. 121–126"
---

前三节都在“认识分布”。可实际推断中，我们往往连近似分布都不想算，只想用一两个矩得到概率的界。第 3.6 节由两类结论组成：**概率不等式**告诉你“尾部最大能有多大”，**恒等式**则把期望改写成更容易计算的积分。它们的分量要到第 5 章（大数定律）与第 7 章之后（渐近界、正态理论）才完全显现。

> **阅读坐标**
>
> 对应原书第三章 §3.6（Inequalities and Identities），pp. 121–126；其中 §3.6.1 为概率不等式，§3.6.2 为恒等式。Markov 与 Chebyshev 是原书重点；Chernoff 界与 Stein 恒等式在此一并整理，便于和第 5、7 章衔接。

<a id="markov"></a>

## Markov 不等式：非负随机变量的尾部界

> **定理（Markov）** 若 $g(X)\ge0$，则对任意 $t>0$，
>
> $$
> P\big(g(X)\ge t\big)\le\frac{E[g(X)]}{t}.
> $$

证明只有一行：在事件 $\{g(X)\ge t\}$ 上 $g(X)\ge t$，在其余地方 $g(X)\ge0$，所以

$$
g(X)\ge t\,\mathbf 1_{\{g(X)\ge t\}}\quad\Longrightarrow\quad
E[g(X)]\ge t\,P(g(X)\ge t).
$$

相除即得。取不同的 $g$，立刻得到一族有用的界：

- $g(x)=|x|$：$P(|X|\ge t)\le E|X|/t$；
- $g(x)=x$：$P(X\ge t)\le E X/t$（$X\ge0$）；
- $g(x)=\exp\{sX\}$：$P(X\ge t)\le e^{-st}M_X(s)$，$s>0$（**Chernoff 界**）。

Markov 的弱点是松：它只利用一阶矩，且在 $g$ 的分布重尾时几乎无信息。但它的优点是**不需要任何分布假设**，并且在 $t$ 远大于均值时，常常能把概率压到很小。

<a id="chebyshev"></a>

## Chebyshev 不等式：把中心与离散度组合

在 Markov 中取 $g(x)=(x-\mu)^2$，$t=(\sigma k)^2$（$k>0$）：

$$
P(|X-\mu|\ge k\sigma)\le\frac{\sigma^2}{k^2\sigma^2}=\frac1{k^2},
$$

或等价地

$$
P(|X-\mu|<k\sigma)\ge1-\frac1{k^2}.
$$

任何方差有限的分布，至少 $1-1/k^2$ 的概率质量落在均值两侧 $k$ 个标准差内（$k=2$ 时至少 75%，$k=3$ 时至少 88.9%）。对比正态的 95%/99.7%：Chebyshev 的界显然保守，但**对所有方差有限的分布一致成立**，这正是它的价值。

将它用到样本均值 $\bar X$（设 $X_i$ iid，$E X_i=\mu$，$\mathrm{Var}(X_i)=\sigma^2$）：

$$
P(|\bar X-\mu|\ge\varepsilon)\le\frac{\sigma^2}{n\varepsilon^2}\longrightarrow0\qquad(n\to\infty).
$$

这就是**弱大数定律**的 Chebyshev 证明——第 5 章会正式陈述并给出更精细的证明（先有辛钦弱大数定律，再有强大数定律与中心极限定理）。它要求仅有的条件就是方差有限，代价是收敛速度 $O(1/n)$。

<a id="chernoff"></a>

## Chernoff 界：用整个 MGF 换指数级小尾部

对任意 $s>0$，用 Markov 于 $e^{sX}$：

$$
P(X\ge a)=P(e^{sX}\ge e^{sa})
\le e^{-sa}E[e^{sX}]=e^{-sa}M_X(s).
$$

对 $s<0$ 同理得到下尾：$P(X\le a)\le e^{-sa}M_X(s)$。两式对所有合法的 $s$ 都成立，因此取上确界（下确界）得到最好的界：

$$
P(X\ge a)\le\inf_{s>0}e^{-sa}M_X(s).
$$

**例：标准正态。** $M_Z(s)=e^{s^2/2}$，故 $P(Z\ge a)\le e^{-sa+s^2/2}$，在 $s=a$ 取最小值得 $e^{-a^2/2}$。$a=2$ 时界为 $e^{-2}=0.135$，而真概率 $\approx0.0228$——紧度一般，但指数型衰减在极值理论、大偏差与机器学习泛化界里是标准工具。

**例：泊松尾。** $X\sim\mathrm{Poisson}(\lambda)$，$M_X(s)=\exp\{\lambda(e^s-1)\}$，故 $P(X\ge a)\le \inf_{s>0}\exp\{\lambda(e^s-1)-as\}$。求导并令其为零得 $s=\log(a/\lambda)$（当 $a>\lambda$ 时为正），从而 $P(X\ge a)\le e^{-\lambda}(e\lambda/a)^a$。这是泊松尾部的经典 Chernoff 界。

> **💡 小结：三个不等式对应三份知识**
>
> Markov 只需要“知道均值”；Chebyshev 需要“知道均值与方差”；Chernoff 需要“知道 MGF”。知道得越多，界越紧，但适用的分布越少（MGF 未必存在）。这种“信息—紧度”的权衡在统计的每个角落都会出现。

<a id="tail-sum"></a>

## 尾部求和：把期望写成尾概率的积分

对非负随机变量 $X$，有恒等式

$$
E[X]=\int_0^\infty P(X>t)\,dt.
\tag{tail sum}
$$

为什么？$X=\int_0^\infty\mathbf 1_{\{X>t\}}\,dt$ 对每个样本点成立，两边取期望并用 Tonelli 定理（被积函数非负，可交换期望与积分）即可。更一般地，对 $p>0$，

$$
E[X^p]=\int_0^\infty p\,t^{p-1}P(X>t)\,dt,
$$

因为 $X^p=\int_0^X pt^{p-1}dt=\int_0^\infty pt^{p-1}\mathbf 1_{\{X>t\}}dt$。同一条思路也适用于取正部的函数 $g(X)^+$：

$$
E[g(X)^+]=\int_0^\infty P(g(X)>t)\,dt,
\qquad
E[g(X)]=E[g(X)^+]-E[g(X)^-].
$$

这个恒等式有时比直接积分更容易。例如 $X=\mathrm{Exponential}(\beta)$ 时 $P(X>t)=e^{-t/\beta}$，于是 $E[X]=\int_0^\infty e^{-t/\beta}dt=\beta$ 一行即出；对标准正态的绝对值，$E|Z|=2\int_0^\infty(1-\Phi(t))dt=\sqrt{2/\pi}$。

<a id="stein"></a>

## 分部积分与 Stein 恒等式

设 $Z\sim N(0,1)$，密度 $\varphi$。如果 $g$ 可微且 $E|g'(Z)|<\infty$，则

$$
E[Z\,g(Z)]=E[g'(Z)].
\tag{Stein}
$$

证明就是一次分部积分（注意 $z\varphi(z)=-\varphi'(z)$）：

$$
E[Zg(Z)]=\int_{-\infty}^{\infty}g(z)z\varphi(z)dz
=\Big[-g(z)\varphi(z)\Big]_{-\infty}^{\infty}
+\int_{-\infty}^{\infty}g'(z)\varphi(z)dz
=E[g'(Z)].
$$

边界项为零需要 $g\varphi$ 在无穷远处消失（通常由 $E|g'(Z)|<\infty$ 推出）。取 $g(z)=z$ 得 $E[Z^2]=1$；取 $g(z)=z^k$ 得 $E[Z^{k+1}]=kE[Z^{k-1}]$，可以递推所有正态矩。更一般的版本是：对任意可微 $g$，

$$
E\big[(Z^2-1)g(Z)\big]=E\big[g''(Z)\big],
$$

即二阶 Stein 恒等式。它的意义远不止求矩：**Stein 方法**把“分布之间的距离”转化为“对测试函数 $g$ 的 $E[Zg(Z)-g'(Z)]$ 有多小”的估计，是证明正态极限定理的主要工具之一；第 7 章之后的 **Stein 估计 / James–Stein** 与经验贝叶斯也以它命名（虽然机制不尽相同，但核心是同一类“把 zp 换成 g′”的恒等式）。

另一个常用恒等式是离散侧的尾部求和：若 $X$ 取非负整数，则 $E X=\sum_{k=1}^\infty P(X\ge k)$（第 2 章已用指示变量得到）；连续侧的版本即上面的积分式。二者是同一“层饼表示”的两种写法。

> **⭐ 放回统计推断**
>
> - **Chebyshev → 弱大数定律**：样本均值依概率收敛到 $\mu$；这是“用样本估计总体”最根本的合法性来源。
> - **Chernoff → 大偏差**：指数级的小概率界；在假设检验的功效分析、模型选择与泛化误差界里都会见到。
> - **Stein 恒等式 → 正态模型与收缩估计**：正态均值估计的 Stein 现象、经验 Bayes、以及用“得分”表示 Fisher 信息的技巧都用到它。
> - **尾部求和**把“求期望”化为“求生存函数的面积”，在生存分析（Kaplan–Meier 曲线下面积 = 限制均值）、保险精算与次序统计量中都有直接对应。

<figure class="reading-figure">
  <img src="/images/statistics/inference/ch03-04-tail-sum.svg" alt="指数分布的生存函数 e 的负 t 次方曲线；曲线下方从 0 到无穷的面积等于期望 β，阴影分成越来越窄的竖条示意 E[X]=∫P(X>t)dt。" width="900" height="380">
  <figcaption><span>图 1</span> 尾部求和恒等式的几何图像：对非负的 $X$，$E[X]$ 等于生存曲线 $P(X>t)$ 下方的面积。图中取 $\mathrm{Exponential}(1)$，面积恰为 1；把曲线切成竖直条，就是在用“$X$ 超过 $t$ 的概率”这一段段的厚度还原期望。</figcaption>
</figure>

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **Markov → Chebyshev → Chernoff** 是一条“用更多信息换更紧的界”的链：$P(g(X)\ge t)\le Eg(X)/t$；取 $g=(x-\mu)^2$ 得 Chebyshev，取 $g=e^{sX}$ 得 Chernoff。Chebyshev 立即给出弱大数定律的证明。
2. **尾部求和** $E[X]=\int_0^\infty P(X>t)dt$（以及 $p$ 次幂版本）把期望化为生存曲线的面积；非负指示变量与 Tonelli 定理是其依据。
3. **Stein 恒等式** $E[Zg(Z)]=E[g'(Z)]$ 是正态分布的分部积分；它给出矩的递推、正态极限定理的 Stein 方法，也开启了收缩估计与经验贝叶斯的大门。

第 3 章到此结束。下一篇开始把一条随机变量扩展成向量：**联合分布、边缘分布、条件分布与独立性**。

> **继续阅读** → [13｜联合、边缘与条件：把高维分布拆回一维](/statistics/inference/ch04-01-joint-marginal-conditional.html)，或回到[本章概念地图](/statistics/inference/#concept-map)。
