---
title: "二维变换：雅可比、卷积与和的分布"
date: 2026-12-23 21:39:00
updated: 2026-12-23 21:39:00
categories:
  - "读书"
  - "统计推断"
tags:
  - "统计推断"
  - "概率论"
  - "变量变换"
  - "雅可比"
  - "卷积"
  - "MGF"
  - "读书笔记"
description: "把 (X,Y) 换成 (U,V) 时，联合密度要乘上逆变换的雅可比行列式的绝对值。沿这条规则推出卷积、商与积的密度；若只关心和，独立情形的 MGF 相乘往往比积分更省事。"
permalink: "statistics/inference/ch04-02-bivariate-transformations.html"
mathjax: true
order: 14
toc: true
series_key: "si-ch01-04"
series_order: 14
series_title: "统计推断 · 第 1–4 章读书笔记"
series_hub: "/statistics/inference/"
series_hub_cta: "回到统计推断概念地图"
series_category: "统计推断"
series_nav_label: "统计推断 · 第 1–4 章"
series_route_anchor: "#route"
series_start_cta: "回到统计推断阅读路线"
series_finish_href: "/statistics/inference/#concept-map"
series_finish_cta: "回到概念地图，把四章连成一张图"
series_source: "原书 §4.3 · pp. 156–161"
---

一个随机变量的函数 $Y=g(X)$ 的分布已经处理过；现在让变换作用在**一对**随机变量上。原书 4.3 节的核心公式看起来只有一行：二维换元的联合密度等于旧密度乘上逆变换雅可比行列式的绝对值。把这一行用好，卷积、比值分布、和的分布都会变成直接积分；而对于“和”，MGF 方法常常更短。

> **阅读坐标**
>
> 对应原书第四章 §4.3（Bivariate Transformations），pp. 156–161。原书先给出一对一变换的一般公式，再以和的卷积、商的分布与独立 Gamma 的比为例子。

<a id="jacobian"></a>

## 二维换元：逆变换雅可比乘上旧密度

设 $(X,Y)$ 有联合密度 $f_{X,Y}$，变换

$$
(U,V)=(g_1(X,Y),g_2(X,Y))
$$

把 $(X,Y)$ 的支撑一对一地映到 $(U,V)$ 的支撑 $B$ 上。设逆变换为

$$
x=h_1(u,v),\qquad y=h_2(u,v),
$$

且 $h_1,h_2$ 有连续偏导。定义**雅可比行列式**

$$
J(u,v)=\det
\begin{pmatrix}
\dfrac{\partial x}{\partial u} & \dfrac{\partial x}{\partial v}\\[8pt]
\dfrac{\partial y}{\partial u} & \dfrac{\partial y}{\partial v}
\end{pmatrix}
=\frac{\partial x}{\partial u}\frac{\partial y}{\partial v}
-\frac{\partial x}{\partial v}\frac{\partial y}{\partial u}.
$$

则 $(U,V)$ 的联合密度是

$$
\boxed{\,f_{U,V}(u,v)
=f_{X,Y}\big(h_1(u,v),h_2(u,v)\big)\,|J(u,v)|\,\mathbf 1_B(u,v).\,}
$$

这里的 $|J|$ 就是“面积缩放因子”：$(x,y)$ 平面上的小矩形 $dx\,dy$ 在 $(u,v)$ 平面上的面积是 $|J|\,du\,dv$（或反过来）。如果变换不是一对一的，就要把它分成若干一一部分，分别换元后**相加**——这与一维非单调时对多个根求和是同一回事。

**例：独立指数变量之和与比。** 设 $X,Y\stackrel{\text{iid}}{\sim}\mathrm{Exponential}(1)$，则 $f_{X,Y}(x,y)=e^{-x-y}$，$x,y>0$。令

$$
U=X+Y,\qquad V=\frac{X}{X+Y}.
$$

逆变换为 $x=uv$，$y=u(1-v)$，$u>0$、$0<v<1$，雅可比

$$
\left|\det\begin{pmatrix}v&u\\1-v&-u\end{pmatrix}\right|=u.
$$

代入公式：

$$
f_{U,V}(u,v)=e^{-uv}\cdot e^{-u(1-v)}\cdot u
=e^{-u}u,\qquad u>0,\ 0<v<1.
$$

它恰好分解成

$$
f_{U,V}(u,v)=\underbrace{\big(u e^{-u}\big)}_{\Gamma(2,1)}\cdot
\underbrace{1}_{U(0,1)},
$$

所以 $U\sim\mathrm{Gamma}(2,1)$，$V\sim\mathrm{Uniform}(0,1)$，且 $U\perp V$。这是一个经典结论的雏形：两个独立 Gamma 变量的和仍是 Gamma，而它们的比与和独立（Beta 分布来自更一般的版本）。

<a id="convolution"></a>

## 卷积：独立随机变量之和的密度

现在只关心 $Z=X+Y$。若 $X\perp Y$，取变换 $U=X+Y$、$V=X$，逆变换 $x=v$、$y=u-v$，雅可比绝对值为 1。于是

$$
f_{U,V}(u,v)=f_X(v)f_Y(u-v).
$$

对 $v$ 积分掉（这是“边缘化”）：

$$
\boxed{\,f_{X+Y}(u)=\int_{-\infty}^{\infty}f_X(v)f_Y(u-v)\,dv
=(f_X*f_Y)(u).\,}
$$

这就是**卷积**公式。离散版本是

$$
P(X+Y=u)=\sum_v p_X(v)p_Y(u-v).
$$

用卷积可以做很多事：

- **两个独立 $U(0,1)$ 之和**：$f_Z(z)=z$（$0\le z\le1$），$=2-z$（$1<z\le2$），即三角分布。也可以先用 CDF 法得到同样的结果。
- **两个独立 $\mathrm{Gamma}(\alpha_1,\beta)$ 与 $\mathrm{Gamma}(\alpha_2,\beta)$ 之和**（相同尺度 $\beta$）仍为 $\mathrm{Gamma}(\alpha_1+\alpha_2,\beta)$。卷积积分是 Beta 函数的一个练习；MGF 方法则一行完成（见下）。特别地，独立 $\chi^2_{\nu_1}+\chi^2_{\nu_2}\sim\chi^2_{\nu_1+\nu_2}$。
- **离散**：两个独立 Poisson 之和仍为 Poisson（卷积或 MGF）；两个独立二项（相同 $p$）之和是二项，前提是两次试验独立。

如果只要求 $X/Y$ 的分布，可以取 $(U,V)=(X/Y,Y)$，逆变换 $x=uv$、$y=v$，$|J|=|v|$，再对 $v$ 积分：

$$
f_{X/Y}(u)=\int_{-\infty}^{\infty}|v|\,f_{X,Y}(uv,v)\,dv.
$$

独立时被积函数化为 $|v|f_X(uv)f_Y(v)$。由它可以得到“独立标准正态之比服从 Cauchy 分布”这个漂亮结论（留给读者做积分练习；这正是 $t_1$ 的分布）。

<a id="mgf-method"></a>

## MGF 方法：让和变成乘积

若 $X\perp Y$，并且 MGF 在 0 的邻域存在，则

$$
M_{X+Y}(t)=E[e^{t(X+Y)}]=E[e^{tX}]\,E[e^{tY}]=M_X(t)M_Y(t).
$$

积的 MGF 如果又认得出是某个已知分布的 MGF，由唯一性（第 2.3 节）就知道 $X+Y$ 的分布。例：

- $X_i\sim\mathrm{Poisson}(\lambda_i)$ 独立 $\Rightarrow \sum_iX_i\sim\mathrm{Poisson}(\sum_i\lambda_i)$；
- $X_i\sim N(\mu_i,\sigma_i^2)$ 独立 $\Rightarrow \sum_iX_i\sim N(\sum_i\mu_i,\sum_i\sigma_i^2)$；
- $X_i\sim\mathrm{Gamma}(\alpha_i,\beta)$ 独立（相同尺度）$\Rightarrow \sum_iX_i\sim\mathrm{Gamma}(\sum_i\alpha_i,\beta)$；
- $X_i\sim\mathrm{Binomial}(n_i,p)$ 独立 $\Rightarrow \sum_iX_i\sim\mathrm{Binomial}(\sum_i n_i,p)$（$\sum$ 的 MGF 是 $(1-p+pe^t)^{\sum n_i}$）。

**对和分布，优先考虑 MGF**：它避开卷积积分，并且顺带给出均值、方差。但使用前要确认两点：各变量的 MGF 在 $t$ 的邻域有限，且独立。若独立性不成立，$M_{X+Y}=M_XM_Y$ 一般不成立；若 MGF 不存在（如重尾），只能回到卷积或特征函数。

<a id="examples"></a>

## 例：三个“和”的入口，一个结果

以“两个独立的 $U(0,1)$ 之和”为例，三条路径彼此呼应：

1. **CDF 法**：$F_Z(z)=P(X+Y\le z)$ 是单位正方形与直线 $x+y=z$ 下方区域的面积，分 $0\le z\le1$ 与 $1<z\le2$ 两段，求导得 $z$ 与 $2-z$。
2. **卷积**：$f_Z(z)=\int_0^1\mathbf 1_{\{0<z-x<1\}}dx$，积分区间的长度正好给出三角形状。
3. **对称性**：$Z$ 与 $2-Z$ 同分布（把 $X,Y$ 换成 $1-X,1-Y$），所以密度关于 $z=1$ 对称，只需算一半。

三条路径指向同一个答案：**在动手积分之前，先找对称性、选方便的坐标**。这也是第 5 章推导抽样分布（$Z$ 变换、$t$、$F$、顺序统计量）时反复使用的策略：例如 $(n-1)S^2/\sigma^2\sim\chi^2_{n-1}$ 与 $\bar X\perp S^2$ 的证明，就是把正交变换的雅可比算清。

> **⭐ 放回统计推断**
>
> - **抽样分布**：设 $X_1,\ldots,X_n$ 独立标准正态。正交变换的雅可比为 1，把 $\sum X_i^2$ 分解成 $\bar X$ 的平方项与 $\sum(X_i-\bar X)^2$ 后，立刻看出 $\bar X\sim N(0,1/n)$、$\sum(X_i-\bar X)^2\sim\chi^2_{n-1}$ 且二者独立——这是第 5 章关于正态样本均值与方差的核心定理。
> - **t 与 F**：$T=Z/\sqrt{V/\nu}$ 的密度就是上面“商”的公式；$F=(V_1/\nu_1)/(V_2/\nu_2)$ 同理。
> - **回归**：第 11 章的 $\hat\beta$ 是 $Y$ 的线性组合，其抽样分布用本节的正态线性组合与独立平方和分解。
> - **顺序统计量**：$(X_{(1)},\ldots,X_{(n)})$ 的联合密度由“$n!$ 个排列 + 雅可比”得到，下文第 5 章会正式使用。

<figure class="reading-figure">
  <img src="/images/statistics/inference/ch04-02-jacobian.svg" alt="左图是 (x,y) 平面上的单位正方形，右图是经线性变换后在 (u,v) 平面上的平行四边形；底与高的缩放使面积乘以雅可比行列式的绝对值。" width="900" height="400">
  <figcaption><span>图 1</span> 雅可比的面积含义：线性变换 $(u,v)=(2x+y,\ x+y)$ 把左图的单位正方形映成右图的平行四边形，面积从 1 变成 $|J|=1$（矩阵行列式为 1）；一般地面积缩放因子就是逆变换的 $|J|$。密度乘上 $|J|$ 正是“单位面积的概率质量守恒”。</figcaption>
</figure>

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **二维一对一换元**：$f_{U,V}(u,v)=f_{X,Y}(x(u,v),y(u,v))\,|J(u,v)|$，其中 $J=\det\frac{\partial(x,y)}{\partial(u,v)}$；多对一时分区相加。
2. **卷积**：独立时 $f_{X+Y}(u)=\int f_X(v)f_Y(u-v)\,dv$（离散用求和）；商与积可用同样的换元再边缘化。
3. **MGF 方法**：独立时 $M_{X+Y}=M_XM_Y$；“和的 MGF 相乘”把卷积化为代数运算；Poisson、Gamma、Normal、二项的可加性都由此而来。

下一篇不再只算一个变换，而是回到“联合分布”的统计含义：分层模型、混合分布、协方差与相关。

> **继续阅读** → [15｜分层模型、混合分布、协方差与相关](/statistics/inference/ch04-03-hierarchical-mixtures-covariance.html)，或回到[本章概念地图](/statistics/inference/#concept-map)。
