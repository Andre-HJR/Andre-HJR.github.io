---
title: "分层模型、混合分布、协方差与相关"
date: 2026-12-23 21:42:00
updated: 2026-12-23 21:42:00
categories:
  - "读书"
  - "统计推断"
tags:
  - "统计推断"
  - "概率论"
  - "分层模型"
  - "混合分布"
  - "协方差"
  - "相关系数"
  - "读书笔记"
description: "先把隐变量抽出来再抽数据，就得到分层模型；给每个观测先选一个分量，就得到混合分布。两者都把条件分布平均成边际。协方差与相关系数则刻画变量如何一起变化——但相关为零不等于独立。"
permalink: "statistics/inference/ch04-03-hierarchical-mixtures-covariance.html"
mathjax: true
order: 15
toc: true
series_key: "si-ch01-04"
series_order: 15
series_title: "统计推断 · 第 1–4 章读书笔记"
series_hub: "/statistics/inference/"
series_hub_cta: "回到统计推断概念地图"
series_category: "统计推断"
series_nav_label: "统计推断 · 第 1–4 章"
series_route_anchor: "#route"
series_start_cta: "回到统计推断阅读路线"
series_finish_href: "/statistics/inference/#concept-map"
series_finish_cta: "回到概念地图，把四章连成一张图"
series_source: "原书 §4.4–4.5 · pp. 162–176"
---

联合分布不只有“写出一个 $f(x,y)$”这一种组织方式。原书在 4.4 节介绍了两种非常有用的构造：**分层模型**（先抽一个参数，再按这个参数抽数据）与**混合分布**（先随机选一个分量，再从该分量抽数据）。两者的边际分布都是“条件分布对隐变量取平均”，但故事不同。4.5 节则把“两个变量一起变”量化为协方差与相关系数，并提醒我们它只捕捉**线性**关联。

> **阅读坐标**
>
> 对应原书第四章 §4.4–4.5（Hierarchical Models and Mixture Distributions；Covariance and Correlation），pp. 162–176。原书用 Beta-Binomial 模型演示分层结构的均值与方差，并给出条件期望/条件方差的恒等式。

<a id="hierarchical"></a>

## 分层模型：先抽参数，再抽数据

**层次模型**由两层条件分布组成：

$$
X\mid\Theta=\theta\ \sim\ f_{X\mid\Theta}(x\mid\theta),
\qquad
\Theta\sim\pi(\theta).
$$

联合分布是 $f_{X,\Theta}(x,\theta)=f_{X\mid\Theta}(x\mid\theta)\pi(\theta)$，而**边际分布**是

$$
f_X(x)=\int f_{X\mid\Theta}(x\mid\theta)\,\pi(\theta)\,d\theta.
$$

这个积分把未知参数“积掉”，留下对数据的预测分布。若 $X_1,\ldots,X_n$ 给定 $\Theta$ 后条件独立，则它们通过共同的 $\Theta$ **边际相关**——这正是分层模型区别于普通 iid 模型的地方。

**例：Beta-Binomial。** 设

$$
X\mid P=p\ \sim\ \mathrm{Binomial}(n,p),
\qquad P\sim\mathrm{Beta}(\alpha,\beta).
$$

则对 $x=0,1,\ldots,n$，

$$
P(X=x)=\binom n x\frac{B(\alpha+x,\ \beta+n-x)}{B(\alpha,\beta)}.
$$

这就是 **Beta-Binomial 分布**。它的均值与方差可由全期望、全方差公式（下文）算出：

$$
E X=n\frac{\alpha}{\alpha+\beta},
\qquad
\mathrm{Var}(X)=n\frac{\alpha\beta(\alpha+\beta+n)}
{(\alpha+\beta)^2(\alpha+\beta+1)}.
$$

与二项分布 $np(1-p)$ 相比，方差多了一个因子 $\frac{\alpha+\beta+n}{\alpha+\beta+1}>1$（当 $n>1$ 时）——这正是**过度离散**（overdispersion）。从应用角度看，$P$ 可以被理解为“这一批观测共享的成功率”，批次之间 $P$ 有波动，于是同一批观测不再独立（可交换但不独立）。

<a id="mixtures"></a>

## 混合分布：先选分量，再抽样本

**混合分布**的密度是几个分布的凸组合：

$$
f(x)=\sum_{i=1}^{k}w_i\,f_i(x),
\qquad w_i\ge0,\quad \sum_iw_i=1.
$$

也可以写成“隐标签”$Z$ 的分层形式：$Z$ 以概率 $w_i$ 取 $i$，给定 $Z=i$ 时 $X\sim f_i$——但这里的 $Z$ 是**每个观测各自**的标签，而不是共享的总体参数。例如：两个不同均值、不同方差的正态的混合，

$$
f(x)=0.3\,N(-2,0.5^2)+0.7\,N(2,1^2),
$$

呈现双峰或偏斜的形状，即使每个分量都是单峰正态。

混合分布的矩由分量矩加权得到：

$$
E[X]=\sum_iw_i\mu_i,\qquad
\mathrm{Var}(X)=\sum_iw_i\big(\sigma_i^2+\mu_i^2\big)-\Big(\sum_iw_i\mu_i\Big)^2
=\sum_iw_i\sigma_i^2+\mathrm{Var}(\mu_Z),
$$

其中 $\mu_Z$ 是“按权重 $w_i$ 取值 $\mu_i$ 的离散随机变量”。也就是说：**混合的方差 = 分量内方差的平均 + 分量均值之间的方差**。若用一个正态看双峰的混合数据，就会同时高估方差、又漏掉双峰结构——这就是“混合”与“层次”要分开建模的原因。

| 对比 | 层次模型 | 混合分布 |
| --- | --- | --- |
| 隐变量 | 参数 $\theta$，常被所有观测共享 | 分量标签 $Z_i$，每个观测独立抽取 |
| 生成 | $\theta\sim\pi$，再 $X_i\mid\theta$ 独立 | $Z_i\sim w$，再 $X_i\mid Z_i$ 独立 |
| 边际 | $\int f(x\mid\theta)\pi(\theta)d\theta$ | $\sum_i w_i f_i(x)$ |
| 典型用途 | Bayes 先验、随机效应、过度离散 | 异质总体、聚类、去噪、密度估计 |

> **💡 数学上同形，解释上不同**
>
> 如果把层次模型中的 $\theta$ 在**每个观测**上都重新抽一次，边际就是混合模型；如果把混合模型中的 $Z$ 换成**整批共享**的 $\theta$，就得到层次结构。判断公式时两者都靠“对隐变量取条件平均”；判断模型时，要问“这个隐变量是一个总体的参数，还是每个样本的标签”。

<a id="covariance"></a>

## 协方差：共同线性变化的度量

> **定义** 当 $E X^2<\infty$、$E Y^2<\infty$ 时，
>
> $$
> \mathrm{Cov}(X,Y)=E\big[(X-E X)(Y-E Y)\big]=E[XY]-E[X]E[Y].
> $$

协方差满足双线性性：

$$
\mathrm{Cov}(aX+b,\ cY+d)=ac\,\mathrm{Cov}(X,Y),
$$

$$
\mathrm{Cov}(X+Y,Z)=\mathrm{Cov}(X,Z)+\mathrm{Cov}(Y,Z),
\qquad
\mathrm{Cov}(X,X)=\mathrm{Var}(X),
$$

$$
\mathrm{Var}(X\pm Y)=\mathrm{Var}(X)+\mathrm{Var}(Y)\pm2\mathrm{Cov}(X,Y).
$$

由最后一条：$X,Y$ 独立 $\Rightarrow$ $\mathrm{Cov}(X,Y)=0$（因为 $E[XY]=EX\,EY$）。**反之不成立**：取 $X\sim N(0,1)$，$Y=X^2$，则

$$
\mathrm{Cov}(X,Y)=E[X^3]-E X\cdot E X^2=0-0=0,
$$

但 $Y$ 完全由 $X$ 决定，显然不独立。再取离散例子：$X$ 在 $\{-1,0,1\}$ 上等概率取值、$Y=X^2$，则

$$
E[XY]=E[X^3]=\tfrac13(-1+0+1)=0,\qquad E[X]E[Y]=0,
$$

同样得到 $\mathrm{Cov}(X,Y)=0$，但 $Y$ 由 $X$ 完全决定。协方差为 0 只说明**没有线性关系**；它可能是非线性关系，也可能只是尾部/高阶依赖。

<a id="correlation"></a>

## 相关系数：无量纲的线性强度

若 $\mathrm{Var}(X)>0$、$\mathrm{Var}(Y)>0$，定义

$$
\rho(X,Y)=\frac{\mathrm{Cov}(X,Y)}{\sigma_X\sigma_Y}.
$$

它满足 $|\rho|\le1$（由第 4.7 节的 Cauchy–Schwarz 不等式直接得到），且

- $\rho=0$：称**不相关**（uncorrelated）；
- $\rho>0$：正线性关联；$\rho<0$：负线性关联；
- $|\rho|=1$：当且仅当 $Y=aX+b$ 几乎处处成立（$a$ 与 $\rho$ 同号）——完全线性关系，**没有残余散点**。

相关系数只对仿射变换敏感：$\rho(aX+b,cY+d)=\operatorname{sign}(ac)\rho(X,Y)$；它把协方差标准化到 $[-1,1]$，因此不同量纲的变量也能比较“线性关联的强弱”。但一定要记住它的边界：**$\rho$ 衡量线性关系**。$Y=X^2$ 的 $\rho=0$，却有完美函数关系；对重尾数据，单个异常点就能显著改变 $\rho$。

对分层/混合模型，还有两个极其好用的**条件恒等式**（由全期望公式与全方差公式得到）：

$$
\mathrm{Var}(Y)=E\big[\mathrm{Var}(Y\mid X)\big]+\mathrm{Var}\big(E[Y\mid X]\big),
\tag{全方差}
$$

$$
\mathrm{Cov}(X,Y)=\mathrm{Cov}\big(E[X\mid Z],\,E[Y\mid Z]\big)
+E\big[\mathrm{Cov}(X,Y\mid Z)\big].
$$

第一条在分层模型里最常用：总方差 = 层内平均方差 + 层间均值方差。比如 Beta-Binomial 的方差，就是

$$
\mathrm{Var}(X)=E[\mathrm{Var}(X\mid P)]+\mathrm{Var}(E[X\mid P])
=nE[P(1-P)]+n^2\mathrm{Var}(P).
$$

> **⭐ 放回统计推断**
>
> - **偏差–方差分解**：$\mathrm{MSE}(\hat\theta)=E[(\hat\theta-\theta)^2]=\mathrm{Var}(\hat\theta)+[\mathrm{Bias}(\hat\theta)]^2$，其结构就是上面的“条件平均 + 条件方差”思想。
> - **线性模型**：第 11–12 章的最小二乘与回归都围绕协方差矩阵；独立同方差误差下 $\mathrm{Var}(\hat\beta)=\sigma^2(X^\top X)^{-1}$。
> - **Bayes 与分层模型**：全期望/全方差公式是计算后验预测、经验 Bayes 收缩估计和混合模型边际似然的工具；EM 算法（后续）也把“混合”当作隐标签的缺失数据问题。
> - **相关 ≠ 因果**：$\rho$ 只度量线性共变；判断因果需要设计、条件化或干预，而不是一个 $\rho$ 的数值。

<figure class="reading-figure">
  <img src="/images/statistics/inference/ch04-03-hierarchy-mixture.svg" alt="左侧层次模型：先抽共享参数 θ，再在给定 θ 下抽多个观测 X1、X2、X3；右侧混合模型：每个观测先独立抽标签 Zi，再从对应的分量分布抽 Xi。" width="900" height="400">
  <figcaption><span>图 1</span> 两种“先隐后显”的生成方式：层次模型的参数 $\theta$ 被所有观测共享（导致边际相关与过度离散）；混合模型的标签 $Z_i$ 对每个观测独立重抽（导致多峰或异质总体）。它们的边际公式形式相同，统计解释不同。</figcaption>
</figure>

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **层次模型**：$X\mid\theta\sim f(x\mid\theta)$，$\theta\sim\pi(\theta)$，边际 $f_X=\int f_{X\mid\theta}\pi$；Beta-Binomial 是标准示例，$E X=n\alpha/(\alpha+\beta)$ 且比二项多出过度离散。
2. **混合分布**：$f=\sum_i w_i f_i$；均值按权重平均，方差 = 分量内方差的平均 + 分量均值的方差；其隐标签与层次模型的共享参数在解释上不同。
3. **协方差/相关**：$\mathrm{Cov}(X,Y)=E[XY]-EX\,EY$ 只度量线性共变；独立 ⇒ 不相关但反之不成立；$|\rho|\le1$，$|\rho|=1$ 当且仅当几乎处处仿射；全方差公式 $\mathrm{Var}(Y)=E[\mathrm{Var}(Y\mid X)]+\mathrm{Var}(E[Y\mid X])$ 是最常用的分层计算工具。

下一篇收束第 4 章：把联合分布推广到 $n$ 维（多项分布、多元正态），并系统整理 Cauchy–Schwarz、Hölder、Minkowski 与 Jensen 这些函数空间中的不等式。

> **继续阅读** → [16｜多元分布与不等式：从多项分布到 Jensen](/statistics/inference/ch04-04-multivariate-inequalities.html)，或回到[本章概念地图](/statistics/inference/#concept-map)。
