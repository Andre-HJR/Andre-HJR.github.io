---
title: "离散分布族：从伯努利试验到泊松极限"
date: 2026-12-23 21:24:00
updated: 2026-12-23 21:24:00
categories:
  - "读书"
  - "统计推断"
tags:
  - "统计推断"
  - "概率论"
  - "离散分布"
  - "二项分布"
  - "泊松分布"
  - "读书笔记"
description: "伯努利、二项、几何、负二项、超几何与泊松，是离散建模的六块积木。把它们的 pmf、均值、方差、MGF 与彼此之间的极限关系摆在一张表上，二项到泊松、无放回近似有放回就不再是死记。"
permalink: "statistics/inference/ch03-01-discrete-families.html"
mathjax: true
order: 9
toc: true
series_key: "si-ch01-04"
series_order: 9
series_title: "统计推断 · 第 1–4 章读书笔记"
series_hub: "/statistics/inference/"
series_hub_cta: "回到统计推断概念地图"
series_category: "统计推断"
series_nav_label: "统计推断 · 第 1–4 章"
series_route_anchor: "#route"
series_start_cta: "回到统计推断阅读路线"
series_finish_href: "/statistics/inference/#concept-map"
series_finish_cta: "回到概念地图，把四章连成一张图"
series_source: "原书 §3.2 · pp. 85–97"
---

前两章是通用工具：概率公理、随机变量、期望、MGF。从第 3 章开始，原书把工具箱里的“有名有姓”的分布摆出来，并且不是按字母顺序，而是按**生成方式**组织：先伯努利试验，再数成功的次数、等待成功的时间、从有限总体抽样，最后看小概率事件的极限。这一篇只做离散的一半。

> **阅读坐标**
>
> 对应原书第三章 §3.2（Discrete Distributions），pp. 85–97。原书的参数化：二项 $\mathrm{Binomial}(n,p)$、泊松 $\mathrm{Poisson}(\lambda)$、几何与负二项用 $p$（成功概率），Gamma 与指数用尺度参数 $\beta$。下文沿用这些约定。

<a id="bernoulli-binomial"></a>

## 伯努利与二项：把 n 次成败加起来

**伯努利分布**：一次试验只有成功（1）与失败（0），

$$
P(X=1)=p,\quad P(X=0)=1-p,\qquad E X=p,\quad \mathrm{Var}(X)=p(1-p),\quad M_X(t)=1-p+pe^t.
$$

它是最小的非平凡离散分布，是后面一切计数的原子。

**二项分布**：做 $n$ 次相互独立的伯努利试验，记成功次数为 $X$，则 $X\sim\mathrm{Binomial}(n,p)$：

$$
P(X=x)=\binom n x p^x(1-p)^{n-x},\qquad x=0,1,\ldots,n.
$$

它有三个等价的说法，对应三种计算路径：

1. **计数**：$x$ 次成功、$n-x$ 次失败，并选出哪 $x$ 次成功——即 $\binom n x$；
2. **求和**：$X=X_1+\cdots+X_n$，$X_i\stackrel{\text{iid}}{\sim}\mathrm{Bernoulli}(p)$；
3. **MGF**：$M_X(t)=(1-p+pe^t)^n$。

由线性性立得 $E X=np$；由独立性（或把 MGF 求两次导）得 $\mathrm{Var}(X)=np(1-p)$。它的众数在 $\lfloor(n+1)p\rfloor$ 附近，分布的形状随 $p$ 接近 0 或 1 而偏斜——这正是下一站泊松近似的动机。

<a id="geometric-nb"></a>

## 几何与负二项：等待第 r 次成功

**几何分布**：独立重复伯努利试验，第一次成功出现在第 $X$ 次试验，则

$$
P(X=x)=p(1-p)^{x-1},\quad x=1,2,\ldots;\qquad
E X=\frac1p,\quad \mathrm{Var}(X)=\frac{1-p}{p^2},
$$

$$
M_X(t)=\frac{pe^t}{1-(1-p)e^t},\qquad t<-\log(1-p).
$$

它最独特的性质是**无记忆**：

$$
P(X>s+t\mid X>s)=P(X>t),\qquad s,t\ge0.
$$

即已经失败了 $s$ 次之后，再等 $t$ 次的分布与从头开始一样——几何分布是唯一具有这个性质的离散分布。原书也提醒另一种计数约定：记录第一次成功前的**失败次数** $Y=X-1$，则 $P(Y=y)=p(1-p)^y$，$y=0,1,\ldots$，均值 $(1-p)/p$。两种说法只是平移，做题时先确认题目用的是“次数”还是“失败数”。

**负二项分布**：在第 $r$ 次成功之前累计有 $X$ 次失败，则

$$
P(X=x)=\binom{x+r-1}{x}p^r(1-p)^x,\quad x=0,1,\ldots,
\qquad
E X=\frac{r(1-p)}{p},\quad \mathrm{Var}(X)=\frac{r(1-p)}{p^2}.
$$

$r=1$ 时就是上面的“失败次数”几何分布；把 $r$ 次独立几何等待（以试验次数计）加在一起，就是“第 $r$ 次成功时的试验次数”，记 $X_{\text{总}}=X+r\sim\mathrm{NB}$，$E X_{\text{总}}=r/p$。负二项也常被称为**帕斯卡分布**。它也可以看成泊松—Gamma 混合的离散版本（第 4 章会再见到）：当计数均值本身随机时，负二项常用来刻画“过度离散”的计数数据。

<a id="hypergeometric"></a>

## 超几何：无放回抽样的成功数

设总体有 $N$ 个个体，其中 $M$ 个“成功”、$N-M$ 个“失败”。不放回地抽 $n$ 个，抽到的成功数为 $X$，则

$$
P(X=x)=\frac{\binom M x\binom{N-M}{n-x}}{\binom N n},
\qquad
\max(0,n-N+M)\le x\le\min(n,M),
$$

其余为 0。它由“先选 $x$ 个成功者、再选 $n-x$ 个失败者，除以总选法”直接得到。均值为

$$
E X=n\frac MN,
$$

方差为

$$
\mathrm{Var}(X)=n\frac MN\left(1-\frac MN\right)\frac{N-n}{N-1}.
$$

因子 $\frac{N-n}{N-1}$ 是**有限总体修正**：$n=N$ 时方差为 0（全体都抽了，没有随机性），$n$ 相对 $N$ 很小时它趋于 1，超几何接近二项。更精确地说，若 $N\to\infty$ 且 $M/N\to p$，则对固定的 $n$，

$$
\frac{\binom{M}{x}\binom{N-M}{n-x}}{\binom N n}\longrightarrow\binom n x p^x(1-p)^{n-x}.
$$

所以“无放回”和“有放回”的差别，在于抽样比例 $n/N$ 是否可忽略；$N$ 很大时，不放回抽少量样本可用二项近似。

<a id="poisson"></a>

## 泊松：小概率事件的极限分布

**泊松分布**：$X\sim\mathrm{Poisson}(\lambda)$ 的 pmf 为

$$
P(X=x)=\frac{\lambda^x e^{-\lambda}}{x!},\qquad x=0,1,2,\ldots;\qquad
E X=\mathrm{Var}(X)=\lambda,\quad M_X(t)=\exp\{\lambda(e^t-1)\}.
$$

它同时是“计数分布”和“二项极限”，这是两个不同的入口：

- **计数入口（Poisson 过程）**：在时间和空间上独立、稀有的事件到达数；在长度为 $t$ 的区间内，平均到达 $\lambda t$ 次。计数在互不重叠区间上独立，且增量的分布只依赖区间长度。
- **极限入口（泊松定理）**：设 $X_n\sim\mathrm{Binomial}(n,p_n)$，且 $n p_n\to\lambda$（等价于 $p_n\to0$、$n\to\infty$），则对每个固定的 $x$，
  $$
  \binom n x p_n^x(1-p_n)^{n-x}\longrightarrow\frac{\lambda^x e^{-\lambda}}{x!}.
  $$
  直观：$n$ 很大、$p$ 很小，但乘积 $np\approx\lambda$ 适中；既不会有太多成功，也不至于一个都没有。推导可用
  $(1-p_n)^{n-x}\to e^{-\lambda}$ 与 $\binom n x p_n^x\approx(n p_n)^x/x!$。

另外，独立泊松的可加性用 MGF 一行证明：若 $X\perp Y$，则

$$
M_{X+Y}(t)=e^{\lambda_1(e^t-1)}e^{\lambda_2(e^t-1)}
=e^{(\lambda_1+\lambda_2)(e^t-1)}
\;\Longrightarrow\;
X+Y\sim\mathrm{Poisson}(\lambda_1+\lambda_2).
$$

> **⭐ 放回统计推断**
>
> 这些分布不是列表，而是后续统计模型的积木：
>
> - **二项**：$n$ 次独立伯努利试验的成功数；成功概率 $p$ 的 MLE 是 $\hat p=X/n$，似然 $p^x(1-p)^{n-x}$ 只通过 $x$ 依赖数据——第 6 章“充分统计量”的第一个例子。
> - **泊松**：计数数据、列联表、泊松过程；它的均值与方差相等（等离散），实际数据若方差远大于均值就要考虑负二项等过度离散模型。
> - **超几何**：捕获—再捕获、有限总体的抽样；它与二项的联系正是“有限总体修正”的来源。
> - **几何/负二项**：等待时间、过度离散计数；“无记忆性”是唯一性结论，在后面指数分布、可靠性模型里会再次出现。
>
> 到第 3.4 节你会看到二项、泊松、几何、负二项都属于**指数族**——这张零散的表会被一个统一的公式收进去。

<figure class="reading-figure">
  <img src="/images/statistics/inference/ch03-01-discrete-map.svg" alt="离散分布族关系图：伯努利相加得二项，二项在小 p 大 n 时趋于泊松；超几何在 N 大时趋于二项，伯努利等待时间得到几何、几何相加得到负二项。" width="900" height="420">
  <figcaption><span>图 1</span> 离散分布族之间的生成与极限关系。箭头上的条件才是“近似”真正成立的地方：$n p\to\lambda$ 给出二项到泊松，$N\to\infty$ 且 $M/N\to p$ 给出超几何到二项。</figcaption>
</figure>

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **二项 = 伯努利之和**：$E=n p$，$\mathrm{Var}=n p(1-p)$，$M=(1-p+pe^t)^n$；当 $n$ 大、$p$ 小且 $np\to\lambda$ 时趋于 $\mathrm{Poisson}(\lambda)$。
2. **几何与负二项计“等待”**：几何无记忆，$E=1/p$；负二项是 $r$ 次几何等待（或成功前失败数），$E=r(1-p)/p$、$\mathrm{Var}=r(1-p)/p^2$。
3. **超几何计“无放回抽取”**：$E=nM/N$，方差比二项多一个有限总体修正 $(N-n)/(N-1)$；$N\to\infty$、$M/N\to p$ 时回到二项。

下一篇走进连续分布：均匀、Gamma、正态与 Beta 这几个母族，以及它们生出的 $\chi^2$、$t$、$F$、指数与对数正态。

> **继续阅读** → [10｜连续分布族：Gamma、正态、Beta 与它们的亲戚](/statistics/inference/ch03-02-continuous-families.html)，或回到[本章概念地图](/statistics/inference/#concept-map)。
