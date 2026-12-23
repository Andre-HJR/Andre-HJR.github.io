---
title: "多元分布与不等式：从多项分布到 Cauchy–Schwarz、Jensen"
date: 2026-12-23 21:45:00
updated: 2026-12-23 21:45:00
categories:
  - "读书"
  - "统计推断"
tags:
  - "统计推断"
  - "概率论"
  - "多项分布"
  - "多元正态"
  - "Cauchy–Schwarz"
  - "Jensen 不等式"
  - "读书笔记"
description: "多项分布数 n 次试验落入 k 类的次数，多元正态则由均值向量与协方差矩阵完全刻画。第 4.7 节把均值、方差、凸性与 Lp 范数串成一组不等式：Cauchy–Schwarz、Hölder、Minkowski 与 Jensen。"
permalink: "statistics/inference/ch04-04-multivariate-inequalities.html"
mathjax: true
order: 16
toc: true
series_key: "si-ch01-04"
series_order: 16
series_title: "统计推断 · 第 1–4 章读书笔记"
series_hub: "/statistics/inference/"
series_hub_cta: "回到统计推断概念地图"
series_category: "统计推断"
series_nav_label: "统计推断 · 第 1–4 章"
series_route_anchor: "#route"
series_start_cta: "回到统计推断阅读路线"
series_finish_href: "/statistics/inference/#concept-map"
series_finish_cta: "回到概念地图，把四章连成一张图"
series_source: "原书 §4.6–4.7 · pp. 177–191"
---

最后一篇把随机向量从二维推广到 $n$ 维，并介绍两个会在全书反复出现的多元分布：**多项分布**（计数的多元版本）与**多元正态分布**（均值向量 + 协方差矩阵）。之后是 4.7 节的不等式，它们把条件期望、协方差与函数空间的范数联系起来，是后面证明一致最优、渐近效率与信息下界的基本工具。

> **阅读坐标**
>
> 对应原书第四章 §4.6–4.7（Multivariate Distributions；Inequalities），pp. 177–191。4.7 节分“数值不等式”与“函数不等式”两部分：Cauchy–Schwarz、Hölder、Minkowski 与 Jensen 都在其中。

<a id="multinomial"></a>

## 多项分布：二项的多元版本

独立重复 $n$ 次试验，每次的结果落入 $k$ 个类别之一，落入第 $j$ 类的概率为 $p_j$，$\sum_{j=1}^kp_j=1$。记 $X_j$ 为 $n$ 次中落入第 $j$ 类的次数，则 $(X_1,\ldots,X_k)\sim\mathrm{Multinomial}(n;p_1,\ldots,p_k)$，其联合 pmf 为

$$
P(X_1=x_1,\ldots,X_k=x_k)
=\frac{n!}{x_1!\cdots x_k!}p_1^{x_1}\cdots p_k^{x_k},
$$

其中 $x_j\ge0$、$\sum_jx_j=n$，其余情形概率为 0。它的多项式系数正是第 1.2 节的占位计数。

它的 MGF 为

$$
M_X(t)=\big(p_1e^{t_1}+\cdots+p_ke^{t_k}\big)^n.
$$

几个常用事实（都可以由“把每一类合并/拆分”或求导得到）：

- **边缘**：$X_j\sim\mathrm{Binomial}(n,p_j)$；
- **均值与方差**：$E X_j=np_j$，$\mathrm{Var}(X_j)=np_j(1-p_j)$；
- **协方差**：$i\ne j$ 时 $\mathrm{Cov}(X_i,X_j)=-np_ip_j$。由于 $\sum_jX_j=n$ 是确定的，一个类别变多必然使其他类别平均变少——所以协方差为负。协方差矩阵退化（奇异），秩至多 $k-1$。
- **合并类别**：把若干类合并，仍服从多项分布（类数减少）。
- **两个类别**时退化为二项；**泊松极限**：只保留固定的 $m$ 个稀有类别、其余合并为“其他”，当 $n\to\infty$、$np_j\to\lambda_j$（$j\le m$）且“其他”的概率趋于 0 时，$(X_1,\ldots,X_m)$ 趋于相互独立的 $\mathrm{Poisson}(\lambda_j)$。这类“多项—泊松”关系在列联表的对数线性模型中很重要。

列联表、词频、骰子点数的频数都是多项分布的直接应用；第 8 章的拟合优度检验与独立性检验，就是在检验关于这些 $p_j$ 的假设。

<a id="mvnormal"></a>

## 多元正态：均值向量和协方差矩阵决定一切

设 $X=(X_1,\ldots,X_n)^\top$，均值向量 $\mu=E X\in\mathbb R^n$，协方差矩阵

$$
\Sigma=\mathrm{Cov}(X)=E\big[(X-\mu)(X-\mu)^\top\big].
$$

若 $\Sigma$ 正定，且 $X$ 的联合密度为

$$
f(x)=\frac{1}{(2\pi)^{n/2}|\Sigma|^{1/2}}
\exp\left\{-\frac12(x-\mu)^\top\Sigma^{-1}(x-\mu)\right\},
$$

就称 $X$ 服从**多元正态分布**，记作 $X\sim N_n(\mu,\Sigma)$。其 MGF 为

$$
M_X(t)=\exp\left\{\mu^\top t+\frac12t^\top\Sigma t\right\}.
$$

当 $\Sigma$ 奇异时，没有通常的密度，但可以由 MGF 或“标准正态的线性变换”来定义（退化正态）。本书绝大多数应用取 $\Sigma$ 正定；二维情形写作

$$
f(x,y)=\frac{1}{2\pi\sigma_X\sigma_Y\sqrt{1-\rho^2}}
\exp\left\{-\frac{1}{2(1-\rho^2)}
\left[z_X^2-2\rho z_Xz_Y+z_Y^2\right]\right\},
$$

其中 $z_X=(x-\mu_X)/\sigma_X$、$z_Y=(y-\mu_Y)/\sigma_Y$。

多元正态的三条核心性质：

1. **线性变换封闭**：$X\sim N_n(\mu,\Sigma)$ 时，$AX+b\sim N_m(A\mu+b,\ A\Sigma A^\top)$。特别地，任何线性组合 $a^\top X$ 都是一维正态；反之，若所有线性组合都是正态，$X$ 就是多元正态。
2. **协方差为零 ⇔ 独立**（仅对联合正态成立）：若把 $X$ 分成 $(X_1,X_2)$ 且 $\mathrm{Cov}(X_1,X_2)=0$，联合密度分解为两个正态密度的乘积。这一条极大简化了独立性的检验——在正态模型里只需看相关系数。
3. **条件分布仍为正态**：
   $$
   X_1\mid X_2=x\sim N\!\left(\mu_1+\Sigma_{12}\Sigma_{22}^{-1}(x-\mu_2),\ 
   \Sigma_{11}-\Sigma_{12}\Sigma_{22}^{-1}\Sigma_{21}\right).
   $$
   条件均值关于 $x$ 是线性的，条件方差不依赖 $x$——这是线性回归、多元回归与 Kalman 滤波的概率基础。第 11 章的回归模型正是用这一公式/联合正态的语言写出的。

此外，第 5 章会见到：若 $Z_1,\ldots,Z_\nu$ iid $N(0,1)$，则 $\sum Z_i^2\sim\chi^2_\nu$；把 $n$ 维正态样本做正交变换可把平方和分解成 $\bar X$ 与 $(n-1)S^2$ 两部分并证明它们独立；$t$、$F$ 的抽样分布也来自这些线性变换。这里不展开，先记住“多元正态 = 线性代数 + 一维正态”。

> **其他多元分布：Dirichlet 等**。把 Beta 分布推广到 $k$ 维，就是定义在单纯形 $\{x_j>0,\ \sum_jx_j=1\}$ 上的
>
> $$
> f(x)=\frac{\Gamma(\alpha_1+\cdots+\alpha_k)}
> {\prod_j\Gamma(\alpha_j)}\prod_{j=1}^k x_j^{\alpha_j-1}.
> $$
>
> 它是多项分布概率向量的共轭先验（第 7 章的 Bayes 估计）；$k=2$ 时就是 Beta($\alpha_1,\alpha_2$)。除此之外，本书还讨论了多元 Beta、矩阵正态等，视需要再查原书。

<a id="cauchy-schwarz"></a>

## Cauchy–Schwarz：从二次判别式到一个界

> **定理（Cauchy–Schwarz）** 若 $E X^2<\infty$、$E Y^2<\infty$，则
>
> $$
> \big(E[XY]\big)^2\le E[X^2]\,E[Y^2],
> $$
>
> 等号当且仅当 $X$ 与 $Y$ 几乎处处成比例（$P(aX+bY=0)=1$ 对某不全为零的 $a,b$）。

证明是二次函数的判别式：对任意 $t\in\mathbb R$，$0\le E[(X-tY)^2]=E X^2-2tE[XY]+t^2E Y^2$；这是 $t$ 的非负二次式，所以判别式 $\le0$，即 $(E[XY])^2\le EX^2\,EY^2$。这类“从非负性得到不等式”的套路，在证明其他不等式时同样管用。

直接推论：$\big|\mathrm{Cov}(X,Y)\big|^2\le\mathrm{Var}(X)\mathrm{Var}(Y)$，所以 $|\rho|\le1$；等号成立（$|\rho|=1$）等价于 $Y$ 是 $X$ 的仿射函数。它是第 4.5 节说“相关衡量线性强度”的严格依据。

把 Cauchy–Schwarz 用到随机向量的分量上，还给出协方差矩阵的半正定性：对任意 $a\in\mathbb R^n$，$a^\top\Sigma a=\mathrm{Var}(a^\top X)\ge0$。

<a id="holder"></a>

## Hölder、Minkowski：把 Lp 范数串起来

对 $p>1$，定义 $\|X\|_p=(E|X|^p)^{1/p}$。它有与欧氏范数相似的性质：

**Hölder 不等式**：若 $p,q>1$，$1/p+1/q=1$，则

$$
E|XY|\le\|X\|_p\,\|Y\|_q=(E|X|^p)^{1/p}(E|Y|^q)^{1/q}.
$$

$p=q=2$ 时就是 Cauchy–Schwarz。证明的关键是 Young 不等式 $ab\le a^p/p+b^q/q$（$a,b\ge0$），再令 $a=|X|/\|X\|_p$、$b=|Y|/\|Y\|_q$ 并取期望。

**Minkowski 不等式**：对 $p\ge1$，

$$
\|X+Y\|_p\le\|X\|_p+\|Y\|_p,
$$

即 $L^p$ 范数的三角不等式。它可由 Hölder 证明：$E|X+Y|^p\le E(|X|+|Y|)|X+Y|^{p-1}$ 后对第二项用 Hölder。

由这些不等式还能得到 $L^p$ 范数对 $p$ 的单调性：$r\le p\Rightarrow\|X\|_r\le\|X\|_p$（在适当的概率空间上），以及协方差、相关系数的各种界。

<a id="jensen"></a>

## Jensen：凸函数的期望 vs 期望的函数

> **定理（Jensen）** 若 $g$ 是凸函数，$E|X|<\infty$、$E|g(X)|<\infty$，则
>
> $$
> g(E X)\le E[g(X)].
> $$

证明靠支撑线：在 $\mu=E X$ 处取 $g$ 的一条切线 $\ell(x)=g(\mu)+g'(\mu)(x-\mu)$；凸性保证 $g(x)\ge\ell(x)$ 对所有 $x$ 成立，取期望即得（$E\ell(X)=g(\mu)$，因为 $E[X-\mu]=0$）。若 $g$ 严格凸且 $X$ 非常数，则不等式严格成立。

几个常用的特例：

- $g(x)=x^2$：$(E X)^2\le E X^2$，即 $\mathrm{Var}\ge0$；
- $g(x)=1/x$（$x>0$）：$E(1/X)\ge1/E X$；
- $g(x)=-\log x$ 凸 ⇒ $\log E X\ge E\log X$（算术—几何平均不等式）；
- $g(x)=|x|^p$（$p\ge1$）凸：$\big|E X\big|^p\le E|X|^p$。

上述例子有一个统一的“信息论”版本（Kullback–Leibler 散度非负）：若 $f,g$ 是概率密度，则

$$
D(f\|g)=\int f(x)\log\frac{f(x)}{g(x)}\,dx\ge0,
$$

由 Jensen 应用于 $Y=\log(g(X)/f(X))$（$X\sim f$）即得 $E_f[-\log(g/f)]\ge-\log E_f[g/f]=0$。这条不等式是第 8 章 Neyman–Pearson 引理、第 7 章 Fisher 信息下界等证明的起点。

> **⭐ 放回统计推断**
>
> - **期望与凸性**：$\mathrm{Var}(\hat\theta)\ge0$、MSE 分解、Jensen 的“凸损失下 $E[L(\hat\theta)]\ge L(E\hat\theta)$”都用到 Jensen；在决策理论里它就是“随机化会损失凸损失下的性能”的严格版本。
> - **信息不等式**：Cauchy–Schwarz 给出 $\mathrm{Cov}$ 的界；把 Cauchy–Schwarz 用于得分函数 $S(\theta)$ 与估计量，就得到**Cramér–Rao 下界**（第 7 章）；Hölder 用于 $L^p$ 收敛与矩的一致可积性。
> - **多元正态**：它是线性模型、判别分析、多元统计检验（Hotelling $T^2$、Wilks $\Lambda$）的分布基础；条件正态公式是回归与预测的标准语言。
> - **多元分布**：多项分布是列联表、多项回归（multinomial logit）与词袋模型的基本分布；$\chi^2$ 检验统计量的渐近分布正是在多项分布的 CLT 上建立的。
> - **不等式是界的语言**：Chebyshev 给大数定律、Jensen 给信息不等式、Hölder 给 $L^p$ 收敛——第 5 章以后几乎每一条概率极限定理的证明，都能在第 3.6 与第 4.7 节找到它的初等原型。

<figure class="reading-figure">
  <img src="/images/statistics/inference/ch04-04-jensen.svg" alt="凸函数 g(x)=x² 上取两点 a、b 及其连线；在均值 E[X] 处，曲线上 g(E[X]) 的高度低于弦上 E[g(X)]，表现为 g(E[X])≤E[g(X)]。" width="900" height="400">
  <figcaption><span>图 1</span> Jensen 不等式的几何图像：凸函数曲线在弦的下方。$E[g(X)]$ 是弦中点高度，$g(E[X])$ 是曲线上对应点高度，两者之差为凸性溢价。</figcaption>
</figure>

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **多项分布**是二项计数的多元版本：$E X_j=np_j$，$\mathrm{Cov}(X_i,X_j)=-np_ip_j$（$i\neq j$），协方差矩阵退化；**多元正态** $N_n(\mu,\Sigma)$ 由均值向量与协方差矩阵完全决定，线性变换封闭、分量为零协方差即独立、条件分布仍正态。
2. **Cauchy–Schwarz** $(E[XY])^2\le EX^2EY^2$ 给出 $|\rho|\le1$；**Hölder** 与 **Minkowski** 是 $L^p$ 范数的基本不等式。
3. **Jensen**：凸函数的期望不小于期望的函数值；它给出 $(EX)^2\le EX^2$、KL 散度非负、信息不等式等一长串结论。

到这里，《统计推断》的前四章走完了：**从集合与概率公理出发，经随机变量、分布、期望、变换与常见分布族，最后把模型扩展到联合、条件、协方差与多元不等式**。这四章没有估计量、没有检验、没有 $p$ 值，却是它们共同的地基：第 5 章的抽样分布会用到这里的变换与 MGF，第 6 章的充分性会用到指数族，第 7 章的估计会用到条件期望、Jensen 与 Fisher 信息。

> **继续阅读** → 回到[统计推断 · 第 1–4 章概念地图](/statistics/inference/#concept-map)，或从读书 PART 重新挑选一本书。
