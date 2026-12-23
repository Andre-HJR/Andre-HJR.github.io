---
title: "期望：加权平均之外的积分与矩"
date: 2026-12-23 21:15:00
updated: 2026-12-23 21:15:00
categories:
  - "读书"
  - "统计推断"
tags:
  - "统计推断"
  - "概率论"
  - "期望"
  - "LOTUS"
  - "指示变量"
  - "读书笔记"
description: "期望不是“把数加起来除以个数”，而是以分布为权的积分。LOTUS 让我们不必先求 g(X) 的分布；线性性、单调性与 E[1_A]=P(A) 则把期望变成概率论里最顺手的计算器。"
permalink: "statistics/inference/ch02-02-expectation.html"
mathjax: true
order: 6
toc: true
series_key: "si-ch01-04"
series_order: 6
series_title: "统计推断 · 第 1–4 章读书笔记"
series_hub: "/statistics/inference/"
series_hub_cta: "回到统计推断概念地图"
series_category: "统计推断"
series_nav_label: "统计推断 · 第 1–4 章"
series_route_anchor: "#route"
series_start_cta: "回到统计推断阅读路线"
series_finish_href: "/statistics/inference/#concept-map"
series_finish_cta: "回到概念地图，把四章连成一张图"
series_source: "原书 §2.2 · pp. 55–58"
---

分布函数 $F$ 或密度 $f$ 是随机变量的完整信息；但很多时候我们只想要一个数：这个分布“平均在哪里”。**期望值**就是这样的摘要——它不是把若干观测值加起来除以个数，而是以分布为权重的积分。把它当作积分以后，线性性、指示变量与 LOTUS 都会变成顺手工具。

> **阅读坐标**
>
> 对应原书第二章 §2.2（Expected Values），pp. 55–58。原书在此定义 $E[g(X)]=\int g(x)f_X(x)\,dx$（连续）或 $\sum_xg(x)f_X(x)$（离散），并要求绝对可积；本节还引入期望的线性性质与计算期望的积分/求和技巧。

<a id="expectation"></a>

## 定义：以分布为权的积分

> **定义** 对随机变量 $X$ 及其分布，若 $g$ 是可测函数且
>
> $$
> \int_{-\infty}^{\infty}|g(x)|\,f_X(x)\,dx<\infty,
> $$
>
> 则定义**期望**
>
> $$
> E[g(X)]=\int_{-\infty}^{\infty}g(x)f_X(x)\,dx
> $$
>
> （离散时把积分换成 $\sum_x g(x)f_X(x)$）。若上述绝对积分发散，则称期望不存在。

“存在”指的是**绝对可积**。这意味着正、负部分的贡献都不能是无穷大。例如标准 Cauchy 分布的密度 $f(x)=\frac{1}{\pi(1+x^2)}$ 满足

$$
\int_{-\infty}^{\infty}\frac{|x|}{\pi(1+x^2)}\,dx
=\frac{2}{\pi}\int_0^\infty\frac{x}{1+x^2}\,dx=\infty,
$$

所以 $E[X]$ **不存在**。虽然它的密度关于 0 对称，按“截断后取极限”的主值式积分为 0，但那个 0 不是期望——因为正负两部分各自都是 $\infty$，不能相减。同理，$t$ 分布自由度 $\nu\le2$ 时方差不存在，自由度 $\nu\le1$ 时均值不存在。

期望是“一阶矩”，也只是分布的一个泛函。它未必存在；存在时也未必能代表“典型值”（Cauchy 没有均值，重尾分布的中位数更稳健）。原书特别提醒：判定期望之前，先确认积分（级数）绝对收敛。

<a id="lotus"></a>

## LOTUS：不用先求 g(X) 的分布

若为了求 $E[g(X)]$ 先把 $Y=g(X)$ 的分布求出，再算 $\int y f_Y(y)dy$，当然可以，但太绕。**无意识统计学家定律**（LOTUS）说：直接用 $X$ 的密度即可。

> **定理** 若 $X$ 有密度（或 pmf）$f_X$，则
>
> $$
> E[g(X)]=\int g(x)f_X(x)\,dx
> \qquad\text{或}\qquad
> \sum_xg(x)f_X(x),
> $$
>
> 只要右端绝对收敛。

证明的思路是把 $Y=g(X)$ 的分布写出来，再用换元公式（上一篇的单调/非单调变换）整理回去；积分区域上 $g$ 的每个原像都被计入，恰好还原成对 $X$ 的积分。**对离散、连续、混合的 $X$，对单调、非单调的 $g$，LOTUS 都成立**；使用时不需要 $g$ 可逆。

例如 $X\sim N(0,1)$ 时

$$
E[X^2]=\int x^2\cdot\frac{1}{\sqrt{2\pi}}e^{-x^2/2}\,dx=1,
$$

而完全不需要先知道 $X^2\sim\chi^2_1$。同样的换元也给出 $\Gamma$ 分布的各阶矩；第 3 章会把 $X^2$ 的分布正式算出来。

<figure class="reading-figure">
  <img src="/images/statistics/inference/ch02-02-expectation.svg" alt="Poisson(3) 的概率质量函数柱状图，虚线标出期望 E[X]=3；柱高表示各取值的概率，期望是分布的重心。" width="900" height="400">
  <figcaption><span>图 1</span> 期望是分布的重心：把每个取值 $k$ 按概率 $P(X=k)$ 加权。对 $\mathrm{Poisson}(3)$，加权和恰为 3，与虚线标出的 $E[X]$ 一致。</figcaption>
</figure>

<a id="properties"></a>

## 期望的基本性质

在期望存在的前提下：

1. **线性性**：对常数 $a,b$，
   $$
   E[a\,g(X)+b\,h(X)]=a\,E[g(X)]+b\,E[h(X)].
   $$
   它对随机向量同样成立；不需要 $g,h$ 独立。
2. **常数**：$E[c]=c$，$E[X-c]$ 只是平移。
3. **单调性**：若 $g(x)\le h(x)$ 对所有 $x$ 成立且两者期望存在，则 $E[g(X)]\le E[h(X)]$。
4. **绝对值不等式**：$\big|E[g(X)]\big|\le E\big|g(X)\big|$。
5. **无记忆的线性结构**：若 $X=\sum_{i=1}^n a_iX_i$，则 $E[X]=\sum_i a_iE[X_i]$——依然不需要独立。独立性要到方差或更高阶矩时才登场。

线性性 + 指示变量，是计算离散计数分布期望最快的办法。设 $X$ 是 $n$ 次独立试验中的成功次数，$X_i$ 是指示第 $i$ 次成功：

$$
X=\sum_{i=1}^n X_i,\qquad
E[X]=\sum_{i=1}^nE[X_i]=\sum_{i=1}^nP(\text{第 }i\text{ 次成功})=np.
$$

即使试验不独立、每次成功概率不同（如不放回抽样），这条加法照样成立：$X_i=\mathbf 1_{\{\text{第 }i\text{ 次成功}\}}$ 的期望仍是边际成功概率。超几何分布的均值因此也是 $n\cdot M/N$。

<a id="indicator"></a>

## 指示变量与尾部求和

设 $A$ 是事件，**指示变量** $\mathbf 1_A$ 在 $A$ 发生时取 1，否则取 0。于是

$$
E[\mathbf 1_A]=1\cdot P(A)+0\cdot P(A^c)=P(A).
$$

这个平凡的等式把“求概率”与“求期望”相互翻译：

- 事件 $A$ 的概率就是指示变量的均值；
- 反之，若一个随机变量能写成若干指示变量之和，它的期望就是这些事件概率之和。

对取非负整数值的 $X$，写成

$$
X=\sum_{k=1}^{\infty}\mathbf 1_{\{X\ge k\}}
\quad\Longrightarrow\quad
E[X]=\sum_{k=1}^{\infty}P(X\ge k).
$$

这就是**尾部求和公式**的离散第一步（第 3 章会把它推广为 $E[X]=\int_0^\infty P(X>t)\,dt$）。用它算几何分布（成功概率 $p$）：$P(X\ge k)=(1-p)^{k-1}$，于是

$$
E[X]=\sum_{k=1}^\infty(1-p)^{k-1}=\frac1p.
$$

也可以用连续指示变量视角：对任意非负 $X$，$X=\int_0^\infty\mathbf 1_{\{X>t\}}\,dt$，交换期望与积分即得尾部积分恒等式；交换的合法性由 Tonelli 定理保证（被积函数非负）。这一视角在第 3 章的不等式与恒等式里会正式使用。

> **⭐ 放回统计推断**
>
> 统计推断里几乎每个准则都是期望：
>
> - 估计量 $\delta(X)$ 的**偏差**是 $E_\theta[\delta(X)]-\theta$，**均方误差**是 $E_\theta[(\delta(X)-\theta)^2]$；它们都是对**抽样分布**取的期望。
> - 检验的**功效函数**是 $E_\theta[\varphi(X)]=P_\theta(\text{拒绝 }H_0)$，其中 $\varphi$ 是 0–1 指示变量。
> - 第 7 章的 **Rao–Blackwell 定理**与 **Lehmann–Scheffé 定理**，用条件期望把“粗糙”的估计量改进；条件期望的许多性质来自这里的线性性与单调性。
>
> 所以“期望是对分布的积分”不是形式主义：以后你每次写 $E_\theta[\cdots]$，下标 $\theta$ 提醒你，取期望的是数据在参数 $\theta$ 下的分布。

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **期望是以分布为权的（绝对收敛）积分**：$E[g(X)]=\int g f$ 或 $\sum g f$；绝对可积是前提，Cauchy 分布是均值不存在的标准反例。
2. **LOTUS**：**对 $g(X)$ 求期望无需先求 $g(X)$ 的分布**；线性性对任意随机变量成立，不需要独立。
3. **指示变量**把事件概率与期望互换：$E[\mathbf 1_A]=P(A)$，由此得到计数变量的期望与尾部求和公式。

下一篇把“一个数”升级成“一整列数”：方差、偏度、峰度等**矩**，以及把整列矩编码进一个函数的**矩母函数**。

> **继续阅读** → [07｜矩与矩母函数：用生成函数读出一族分布](/statistics/inference/ch02-03-moments-mgf.html)，或回到[本章概念地图](/statistics/inference/#concept-map)。
