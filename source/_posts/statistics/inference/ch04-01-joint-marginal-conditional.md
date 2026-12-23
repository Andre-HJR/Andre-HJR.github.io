---
title: "联合、边缘与条件：把高维分布拆回一维"
date: 2026-12-23 21:36:00
updated: 2026-12-23 21:36:00
categories:
  - "读书"
  - "统计推断"
tags:
  - "统计推断"
  - "概率论"
  - "联合分布"
  - "条件分布"
  - "独立性"
  - "读书笔记"
description: "一次观测常常不止一个数。联合分布记录 (X,Y) 的全部概率信息；对另一个变量求和或积分得到边缘分布，固定一个变量得到条件分布，独立时联合恰能分解为两个边缘的乘积。"
permalink: "statistics/inference/ch04-01-joint-marginal-conditional.html"
mathjax: true
order: 13
toc: true
series_key: "si-ch01-04"
series_order: 13
series_title: "统计推断 · 第 1–4 章读书笔记"
series_hub: "/statistics/inference/"
series_hub_cta: "回到统计推断概念地图"
series_category: "统计推断"
series_nav_label: "统计推断 · 第 1–4 章"
series_route_anchor: "#route"
series_start_cta: "回到统计推断阅读路线"
series_finish_href: "/statistics/inference/#concept-map"
series_finish_cta: "回到概念地图，把四章连成一张图"
series_source: "原书 §4.1–4.2 · pp. 139–155"
---

前三章都围绕一个随机变量 $X$。但真实数据通常是成组的：一个人的身高与体重、一次试验的处理与响应、一个总体的两个测量值。第 4 章把语言从一条数轴推广到**随机向量** $(X,Y)$（或 $n$ 维向量）。这一篇先处理最基础的三件事：联合分布、边缘分布与条件分布——它们是后面协方差、回归与分层模型的共同入口。

> **阅读坐标**
>
> 对应原书第四章 §4.1–4.2（Joint and Marginal Distributions；Conditional Distributions and Independence），pp. 139–155。原书用离散表格与连续密度两种形式并行叙述，并把“条件期望”作为条件分布的函数来定义。

<a id="joint"></a>

## 联合分布：把 (X,Y) 看成一个取值于平面的随机对象

> **定义** $(X,Y)$ 的**联合累积分布函数**为
>
> $$
> F_{X,Y}(x,y)=P(X\le x,\ Y\le y),\qquad x,y\in\mathbb R.
> $$

它的性质与一维时平行：对每个变量单调、分别右连续，$\lim_{x\to-\infty}F=0$、$\lim_{x,y\to\infty}F=1$；矩形概率由二维差分给出：

$$
P(a_1<X\le b_1,\ a_2<Y\le b_2)
=F(b_1,b_2)-F(a_1,b_2)-F(b_1,a_2)+F(a_1,a_2).
$$

**离散情形**：若 $(X,Y)$ 只取可数多个点，联合**概率质量函数**是

$$
p_{X,Y}(x,y)=P(X=x,Y=y),\qquad p\ge0,\qquad \sum_x\sum_y p(x,y)=1.
$$

**连续情形**：若存在非负函数 $f_{X,Y}$ 使

$$
F_{X,Y}(x,y)=\int_{-\infty}^{x}\int_{-\infty}^{y}f_{X,Y}(u,v)\,du\,dv,
$$

则称 $f_{X,Y}$ 为联合密度，且对可测集 $A\subset\mathbb R^2$，

$$
P\big((X,Y)\in A\big)=\iint_A f_{X,Y}(u,v)\,du\,dv,\qquad \iint_{\mathbb R^2}f_{X,Y}=1.
$$

**例：三角形上的均匀分布。** 令 $(X,Y)$ 的联合密度为

$$
f(x,y)=
\begin{cases}
2,&0<y<x<1,\\[2pt]
0,&\text{其他}.
\end{cases}
$$

它的支撑是底为 1、高为 1 的三角形，面积为 $1/2$，密度 2 恰好让总概率为 1。联合密度不要求“概率值 ≤1”：密度可以大于 1，关键是面积为 1。

<a id="marginal"></a>

## 边缘分布：把不需要的那个变量积分掉

从联合分布中“忘掉 $Y$”，得到 $X$ 的**边缘分布**：

$$
f_X(x)=\int_{-\infty}^{\infty}f_{X,Y}(x,y)\,dy,
\qquad
p_X(x)=\sum_yp_{X,Y}(x,y),
\qquad
F_X(x)=F_{X,Y}(x,\infty).
$$

在本例中：

$$
f_X(x)=\int_0^x2\,dy=2x,\quad 0<x<1;
\qquad
f_Y(y)=\int_y^12\,dx=2(1-y),\quad 0<y<1.
$$

两个边缘都是 Beta 型分布（$X\sim\mathrm{Beta}(2,1)$，$Y\sim\mathrm{Beta}(1,2)$）。注意**边缘分布不决定联合分布**：同一个 $f_X$ 与 $f_Y$ 可以搭配出无数个联合密度，只要它们积分一致；联合里还含有“$X$ 与 $Y$ 如何一起变化”的信息。下一站的条件分布与后面的协方差，正是把这部分信息提取出来的工具。

> **⚠️ 联合分布缺失时，边缘只给出下界**
>
> 例如只知 $X$ 与 $Y$ 都是边际标准正态，它们的联合分布可以从“独立”到“$Y=X$”（完全正相关）再到“$Y=-X$”（完全负相关）。边缘没有给出的，是依赖结构（copula）。所以“知道每个边际”与“知道联合”是两种不同的知识；后面说“独立同分布”时，乘积结构正是额外加上的核心假设。

<a id="conditional"></a>

## 条件分布：固定一个变量之后的分布

已知 $X=x$，$Y$ 的概率结构由条件分布描述。离散时直接定义：

$$
p_{Y\mid X}(y\mid x)=\frac{p_{X,Y}(x,y)}{p_X(x)},\qquad p_X(x)>0.
$$

连续时类似：

$$
f_{Y\mid X}(y\mid x)=\frac{f_{X,Y}(x,y)}{f_X(x)},\qquad f_X(x)>0.
$$

对固定的 $x$，$f_{Y\mid X}(\cdot\mid x)$ 是一个普通的密度（关于 $y$ 积分为 1）；但注意它只在**使 $f_X(x)>0$ 的 $x$** 上有定义——分母为零的那些 $x$（在连续情形通常是零概率的集合）没有条件密度，而我们本来也不会观测到它们。这也就是条件分布只“几乎处处”唯一的原因。

**例（续）**。固定 $x\in(0,1)$，由于 $f_X(x)=2x$，

$$
f_{Y\mid X}(y\mid x)=\frac{2}{2x}=\frac1x,\quad 0<y<x.
$$

即 $Y\mid X=x\sim\mathrm{Uniform}(0,x)$：知道 $X=x$ 后，$Y$ 只能从 $(0,x)$ 中取，且均匀分布。$X$ 越大，条件支撑与条件方差也越大——这就“看见”了两个变量之间的依赖方向。把条件密度与边缘密度相乘还原联合：

$$
f_{X,Y}(x,y)=f_{Y\mid X}(y\mid x)f_X(x).
$$

**条件期望**是条件分布的均值：

$$
E[g(Y)\mid X=x]=\int g(y)f_{Y\mid X}(y\mid x)\,dy
\quad\text{（或对 pmf 求和）},
$$

当 $X$ 是随机变量时，$E[Y\mid X]$ 是 $X$ 的函数 $h(X)$，自身也是一个随机变量。它的期望回到边际：

$$
E[Y]=E\big[E[Y\mid X]\big]
=\int E[Y\mid X=x]\,f_X(x)\,dx
$$

（连续情形），其离散版本为 $E[Y]=\sum_x E[Y\mid X=x]p_X(x)$。这就是**全期望公式**，是第 4.4 节分层模型与第 7 章 Bayes 估计的基本工具。

在本例中，$E[Y\mid X=x]=x/2$，所以

$$
E[Y]=E[X/2]=\frac12\cdot E[X]=\frac12\cdot\frac{2}{3}=\frac13,
$$

与直接对联合密度积分 $\iint 2y$ 的结果一致。

<a id="independence"></a>

## 独立性：联合恰好分解

> **定义** 随机变量 $X$ 与 $Y$ **独立**，若对任意 $x,y$，
>
> $$
> F_{X,Y}(x,y)=F_X(x)F_Y(y).
> $$

对于离散或绝对连续的情形，这等价于各自质量/密度在（几乎）所有点上的乘积：

$$
p_{X,Y}(x,y)=p_X(x)p_Y(y),
\qquad
f_{X,Y}(x,y)=f_X(x)f_Y(y).
$$

在例子中 $f(x,y)=2$，而 $f_X(x)f_Y(y)=4xy$，二者不相等，所以 $X,Y$ 不独立（当然，它们有确定的次序 $Y<X$）。独立性的直接推论：

- 条件分布等于边缘：$f_{Y\mid X}(y\mid x)=f_Y(y)$（对 $f_X(x)>0$ 的 $x$）；
- 期望乘积：若 $E|g(X)|<\infty$、$E|h(Y)|<\infty$，则 $E[g(X)h(Y)]=E[g(X)]E[h(Y)]$；
- 函数保持独立：$g(X)$ 与 $h(Y)$ 独立；
- 联合 MGF 分解：$M_{X,Y}(s,t)=M_X(s)M_Y(t)$；
- 不相关：$\mathrm{Cov}(X,Y)=E[XY]-EX\,EY=0$（下一节定义；反之不成立）。

**独立同分布**（iid）就是“独立 + 同分布”：$X_1,\ldots,X_n$ 共享同一个分布函数，且任意子集的联合是乘积。它在统计中的意义是“从同一个总体中独立重复测量”；第 5 章的样本均值、样本方差、顺序统计量以及第 6 章以后的似然都以此为前提。

> **⭐ 放回统计推断**
>
> - **似然函数**：iid 样本下 $f(x_1,\ldots,x_n\mid\theta)=\prod_{i=1}^n f(x_i\mid\theta)$，这个乘积形式是第 6–8 章推导 MLE、充分统计量与检验的基础。
> - **回归与条件期望**：第 4.4 节会用全期望与全方差公式计算分层模型（如 Beta-Binomial）的均值与方差；一般地，$E[Y\mid X]$ 是给定 $X$ 时对 $Y$ 的“平均响应”，而给定 $X$ 时使均方误差最小的预测正是 $E[Y\mid X]$（见后续章节）。
> - **独立性检验**：第 8 章列联表的齐性/独立性检验，本质上是在检验 $p_{ij}=p_{i\cdot}p_{\cdot j}$ 是否成立。
> - **条件分布不可由 $f_X=0$ 的点定义**，这一点提醒我们：条件推断（如回归函数）几乎处处有定义就够了；不要在一个零概率的 $x$ 上纠缠。

<figure class="reading-figure">
  <img src="/images/statistics/inference/ch04-01-joint-slices.svg" alt="三角形支撑 0<y<x<1 上的联合均匀密度：对固定 x=0.7 的竖直线段，条件分布 Y|X=x 是（0，x）上的均匀分布，密度 1/x；图上还标出了边缘密度 f_X(x)=2x。" width="900" height="420">
  <figcaption><span>图 1</span> 联合均匀分布 $f(x,y)=2$（$0<y<x<1$）的几何读法：固定 $x$ 的竖直截面给出 $Y\mid X=x\sim U(0,x)$，密度高度为 $1/x$；把截面“压”到 $x$ 轴上再按 $2x$ 归一化，就是边缘 $f_X(x)=2x$。</figcaption>
</figure>

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **联合分布是完整模型**：$F(x,y)$ 或 $f(x,y)$ 给出 $(X,Y)$ 的全部概率；边缘是把另一个变量求和/积分，联合不决定于边缘。
2. **条件分布 = 联合 ÷ 边缘**：$f_{Y\mid X}(y\mid x)=f(x,y)/f_X(x)$（$f_X(x)>0$），只在几乎处处的 $x$ 上有定义；条件期望 $E[Y\mid X]$ 是 $X$ 的函数，且 $E[Y]=E[E[Y\mid X]]$。
3. **独立 ⇔ 联合分解为边缘乘积**；它让期望乘积、函数独立、MGF 分解同时成立，也是 iid 与似然乘积的根据。独立蕴含不相关，反之不成立（下一节会给出反例）。

下一篇处理“$(X,Y)$ 做变换后的联合分布”：二维换元、雅可比行列式、卷积，以及用 MGF 绕开积分的加法。

> **继续阅读** → [14｜二维变换：雅可比、卷积与和的分布](/statistics/inference/ch04-02-bivariate-transformations.html)，或回到[本章概念地图](/statistics/inference/#concept-map)。
