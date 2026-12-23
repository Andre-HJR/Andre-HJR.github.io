---
title: "矩与矩母函数：用生成函数读出一族分布"
date: 2026-12-23 21:18:00
updated: 2026-12-23 21:18:00
categories:
  - "读书"
  - "统计推断"
tags:
  - "统计推断"
  - "概率论"
  - "矩"
  - "矩母函数"
  - "MGF"
  - "读书笔记"
description: "原点矩、中心矩与标准化矩是分布的“形状数字”；矩母函数 M(t)=E[e^{tX}] 把整列矩打包进一个函数，在 0 处求导即可读出。存在域、唯一性与矩不存在的情形同样重要。"
permalink: "statistics/inference/ch02-03-moments-mgf.html"
mathjax: true
order: 7
toc: true
series_key: "si-ch01-04"
series_order: 7
series_title: "统计推断 · 第 1–4 章读书笔记"
series_hub: "/statistics/inference/"
series_hub_cta: "回到统计推断概念地图"
series_category: "统计推断"
series_nav_label: "统计推断 · 第 1–4 章"
series_route_anchor: "#route"
series_start_cta: "回到统计推断阅读路线"
series_finish_href: "/statistics/inference/#concept-map"
series_finish_cta: "回到概念地图，把四章连成一张图"
series_source: "原书 §2.3 · pp. 59–67"
---

期望给出分布的中心，但两个方差不同的分布可以拥有相同的均值。**矩**把这一列“形状数字”系统化：二阶矩给出离散程度，三阶给出偏斜，四阶给出尾部厚度。**矩母函数**则把这些数打包进一个函数，用微分一次全部取出——它的名字就来自这里。

> **阅读坐标**
>
> 对应原书第二章 §2.3（Moments and Moment Generating Functions），pp. 59–67。原书定义了原点矩、中心矩、矩母函数及其存在域，并给出求导公式与常见分布的 MGF。原书 2.6 节还讨论了“矩与分布是否一一对应”的细微之处。

<a id="moments"></a>

## 原点矩、中心矩与标准化矩

设 $k$ 为正整数。只要 $E|X|^k<\infty$，就可以定义：

| 名称 | 定义 | 用途 |
| --- | --- | --- |
| $k$ 阶**原点矩** | $\mu_k'=E[X^k]$ | 直接由 MGF 求导得到 |
| $k$ 阶**中心矩** | $\mu_k=E[(X-\mu)^k]$，$\mu=E[X]$ | 消除位置影响，描述形状 |
| 方差 | $\sigma^2=\mu_2=E[(X-\mu)^2]$ | 离散程度；同单位下取 $\sigma$ |
| 标准化的三阶矩（偏度） | $\mu_3/\sigma^3$ | 方向与不对称程度 |
| 标准化的四阶矩（峰度） | $\mu_4/\sigma^4$ | 尾部厚薄（正态为 3） |

几个常用换算由二项式展开得到：

$$
E[X^2]=\sigma^2+\mu^2,\qquad
\mu_2=E[X^2]-(E X)^2,
$$

$$
\mu_3=E[X^3]-3\mu E[X^2]+2\mu^3,\qquad
\mu_4=E[X^4]-4\mu E[X^3]+6\mu^2E[X^2]-3\mu^4.
$$

若 $E|X|^k<\infty$，则对任意 $0<j\le k$ 都有 $E|X|^j<\infty$：因为 $|x|^j\le1+|x|^k$。但**高阶矩存在并不意味着低阶中心矩都“形状良好”**——所有矩都存在仍可能遇到重尾，此时中心矩的数值可能不稳健。

> **⚠️ “所有矩都存在”不等于“分布被矩唯一确定”**
>
> 存在两两不同的分布具有完全相同的各阶矩。它们的矩母函数在某邻域内并不有限；仅凭 $E[X^k]$（$k=1,2,\ldots$）的相等不能推出分布相同。原书 Miscellanea 2.6 专门讨论了矩母函数的唯一性条件。下一小节会说明：**只要 MGF 在 0 的一个邻域内有限，它就能唯一确定分布**；这比“所有矩存在”强。

<a id="mgf"></a>

## 矩母函数：把整列矩打包

> **定义** 随机变量 $X$ 的**矩母函数**（moment generating function, MGF）为
>
> $$
> M_X(t)=E[e^{tX}],
> $$
>
> 定义域为使该期望有限的那些 $t$ 组成的集合。

几点基本事实：

- $M_X(0)=E[1]=1$；
- 定义域是一个包含 0 的区间（可能是 $\{0\}$，可能是有界区间，也可能是整个实轴）；
- $M_X(t)$ 是非负函数、在 $t<0$ 与 $t>0$ 上可能不同；
- 若 $M_X(t)$ 在 0 的某个邻域 $(-t_0,t_0)$ 内有限，则可逐阶求导（第 2.4 节的积分号下求导会给出依据）：
  $$
  M_X^{(n)}(0)=E[X^n],\qquad n=1,2,\ldots
  $$
- 由 $e^{tX}=\sum_{n=0}^\infty\frac{t^nX^n}{n!}$ 在 $|t|<t_0$ 上一致收敛（对 $X$ 有界时；一般情形加控制函数），也可得到 $M_X(t)=\sum_{n=0}^{\infty}\frac{E[X^n]}{n!}t^n$，即 MGF 的**泰勒展开系数就是矩**。这就是“矩母函数”名字的来源。

常用分布的 MGF 值得背下来（参数化沿用原书）：

| 分布 | $M_X(t)$ | 有限域 | 均值、方差 |
| --- | --- | --- | --- |
| $\mathrm{Bernoulli}(p)$ | $1-p+pe^t$ | 全体实数 | $p,\ p(1-p)$ |
| $\mathrm{Binomial}(n,p)$ | $(1-p+pe^t)^n$ | 全体实数 | $np,\ np(1-p)$ |
| $\mathrm{Poisson}(\lambda)$ | $\exp\{\lambda(e^t-1)\}$ | 全体实数 | $\lambda,\ \lambda$ |
| $\mathrm{Exponential}(\beta)$ | $\dfrac{1}{1-\beta t}$ | $t<1/\beta$ | $\beta,\ \beta^2$ |
| $\mathrm{Gamma}(\alpha,\beta)$ | $(1-\beta t)^{-\alpha}$ | $t<1/\beta$ | $\alpha\beta,\ \alpha\beta^2$ |
| $\mathrm{Normal}(\mu,\sigma^2)$ | $\exp\{\mu t+\sigma^2t^2/2\}$ | 全体实数 | $\mu,\ \sigma^2$ |
| $\chi^2_\nu$ | $(1-2t)^{-\nu/2}$ | $t<1/2$ | $\nu,\ 2\nu$ |

$\chi^2_\nu$ 就是 $\mathrm{Gamma}(\nu/2,2)$，可直接查表。对 $\mathrm{Binomial}$ 求导：

$$
M_X'(0)=n(1-p+pe^t)^{n-1}pe^t\big|_{t=0}=np,
$$

$$
M_X''(0)=n(n-1)p^2+np=:\ E[X^2],
$$

所以 $\mathrm{Var}(X)=E[X^2]-(EX)^2=n(n-1)p^2+np-n^2p^2=np(1-p)$。由此可见 MGF 是**求矩的机器**：计算方差只需两次求导，不用做任何级数求和。

<figure class="reading-figure">
  <img src="/images/statistics/inference/ch02-03-mgf.svg" alt="矩母函数 M_X(t)=E[e^{tX}] 在 0 处的各阶导数分别给出 E[X]、E[X²]、E[X³]；前提是 M 在 0 的邻域内有限。" width="900" height="400">
  <figcaption><span>图 1</span> 矩母函数“生成”矩的方式：在 $t=0$ 处逐阶求导。前提是 $M_X(t)$ 在 0 的某个邻域内有限；否则导数与矩都可能不存在。</figcaption>
</figure>

<a id="uniqueness"></a>

## 唯一性：MGF 是分布的“指纹”

> **定理（MGF 唯一性）** 若 $M_X(t)=M_Y(t)$ 对某个包含 0 的开区间内的所有 $t$ 成立，则 $X$ 与 $Y$ 有相同的分布，即 $F_X=F_Y$。

这一结论是后面很多便利的来源：**要证明两个随机变量同分布，可以改为证明它们的 MGF 相同**。证明思路（分析工具）是对 “$e^{tX}$ 的期望” 做 Fourier/Laplace 反演，或利用矩母函数在邻域内解析并按矩的级数唯一展开。

它的两个推论非常有用：

- **独立和**：若 $X\perp Y$，则 $M_{X+Y}(t)=E[e^{tX}e^{tY}]=M_X(t)M_Y(t)$。密度卷积的复杂运算在 MGF 域变成乘法——这是第 4 章与第 5 章的常用技巧。例如 $X_i\sim N(\mu_i,\sigma_i^2)$ 独立，则 $\sum X_i\sim N(\sum\mu_i,\sum\sigma_i^2)$。
- **极限定理**：第 5 章的**中心极限定理**的标准证明，就是证明标准化和的 MGF 逐点收敛到 $e^{t^2/2}$，再引用唯一性定理推出依分布收敛。MGF 在这里充当了分布的连续“坐标”。

<a id="nonexistence"></a>

## 存在域：MGF 未必存在

“矩母函数”名字听起来像总能求出来，其实并非如此：

- **Cauchy 分布**、$t$ 分布：对任意 $t\neq0$，$E[e^{tX}]=\infty$，所以 $M_X(t)$ 只在 $t=0$ 有限。它的任何正阶矩都不存在。
- **Lognormal 分布**：$\log X\sim N(\mu,\sigma^2)$。它的**所有**正阶矩 $E[X^k]=e^{k\mu+k^2\sigma^2/2}$ 都有限，但 $E[e^{tX}]$ 对任意 $t>0$ 都发散。MGF 在 0 的右邻域不存在。因此“所有矩存在”不能用来推出“MGF 存在”，更不能推出“矩唯一确定分布”。
- **Gamma / 指数 / 卡方**：MGF 只在 $t<1/\beta$（或 $t<1/2$）上存在；这已足够用来求导：0 在定义域内部，仍能读出所有矩。
- 有些分布的 MGF 在 0 的邻域内有限，但并不是在整个实轴上有限；这不影响结论，只要邻域存在即可。

如果 MGF 不存在，可以退而求**特征函数** $\varphi_X(t)=E[e^{itX}]$——它对所有实 $t$ 都存在，且同样有唯一性。原书在 Miscellanea 中简要提及这一“永远存在的替代品”。不过，本书后面对正态、二项、泊松等常见分布使用 MGF 已足够。

> **⭐ 放回统计推断**
>
> 矩母函数在第 5 章会迎来高光时刻：
>
> - 用 $M_{\bar X}(t)=\left[M_X(t/n)\right]^n$ 推导正态样本均值的分布，以及用 MGF 收敛证明 **CLT**；
> - 通过 MGF 证明**泊松过程的独立增量之和**仍为泊松、Gamma 随机变量可加；
> - 第 3 章的**指数族**往往能写成“自然参数化”的形式，其累积量生成函数 $K(t)=\log M(t)$ 是广义线性模型与渐近理论的常用工具。
>
> 记住 MGF 的三种用法：**求矩、识别分布、把独立和变成乘积**。

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **矩是分布的摘要**：原点矩、中心矩、标准化矩各有分工；方差 $\sigma^2$、偏度、峰度是最常用的三个。
2. **MGF $M_X(t)=E[e^{tX}]$ 在 0 的邻域有限时**可逐阶求导，$M^{(n)}(0)=E[X^n]$，且 MGF 在邻域内相同即同分布；它把独立和化为乘积。
3. **MGF 可能不存在，也可能只在 $t<0$ 一侧有限**（Cauchy、对数正态）；“所有矩都存在”不足以推出唯一性。

下一篇补上 MGF 求导背后那块最技术、也最实用的一块：什么时候可以把导数搬到积分号里面去。

> **继续阅读** → [08｜积分号下求导：Leibniz 法则、控制函数与反例](/statistics/inference/ch02-04-leibniz.html)，或回到[本章概念地图](/statistics/inference/#concept-map)。
