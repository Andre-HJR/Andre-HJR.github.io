---
title: "指数族与位置–尺度族：把分布改写成统一的参数模型"
date: 2026-12-23 21:30:00
updated: 2026-12-23 21:30:00
categories:
  - "读书"
  - "统计推断"
tags:
  - "统计推断"
  - "概率论"
  - "指数族"
  - "自然参数"
  - "位置–尺度族"
  - "充分统计量"
  - "读书笔记"
description: "指数族把二项、泊松、Gamma、正态写进同一个 h(x)c(θ)exp(Σwᵢ(θ)tᵢ(x)) 模板，自然参数与充分统计量随之显形；位置–尺度族则用 Z=(X−μ)/σ 把形状、平移、伸缩分开，为误差模型与枢轴量铺路。"
permalink: "statistics/inference/ch03-03-exponential-location-scale.html"
mathjax: true
order: 11
toc: true
series_key: "si-ch01-04"
series_order: 11
series_title: "统计推断 · 第 1–4 章读书笔记"
series_hub: "/statistics/inference/"
series_hub_cta: "回到统计推断概念地图"
series_category: "统计推断"
series_nav_label: "统计推断 · 第 1–4 章"
series_route_anchor: "#route"
series_start_cta: "回到统计推断阅读路线"
series_finish_href: "/statistics/inference/#concept-map"
series_finish_cta: "回到概念地图，把四章连成一张图"
series_source: "原书 §3.4–3.5 · pp. 111–120"
---

到这一步，我们已经见过二十来个分布。若靠背密度公式来掌握它们，很快就会不堪重负。原书在 3.4 与 3.5 节提供了两种“降维”的视角：**指数族**用统一的代数形式把一大类分布装进同一个模板；**位置–尺度族**则用“标准形状 + 平移 + 伸缩”的几何图像来组织它们。后者还会在第 6、7 章的充分统计量、完备性与无偏估计中收到巨大的回报。

> **阅读坐标**
>
> 对应原书第三章 §3.4–3.5（Exponential Families；Location and Scale Families），pp. 111–120。指数族的定义见原书 Definition 3.4.1（式 3.4.1）；原书还区分了“满秩/满指数族”并给出自然参数空间。本节把重点放在模板、自然参数化与两种族的统计含义上。

<a id="exponential-family"></a>

## 指数族的模板

> **定义** 若一族密度（或 pmf）可以写成
>
> $$
> f(x\mid\theta)=h(x)\,c(\theta)\exp\left\{\sum_{i=1}^{k}w_i(\theta)t_i(x)\right\},
> \qquad x\in\mathcal X,
> $$
>
> 其中 $h(x)\ge0$、$c(\theta)\ge0$、$w_i(\theta)$ 与 $t_i(x)$ 都是实值函数，且**支撑集 $\{x:h(x)>0\}$ 不依赖 $\theta$**，就称它为**指数族**。

写成指数族时，有三件事必须检查：

1. 支撑集是否依赖 $\theta$？（$\mathrm{Uniform}(0,\theta)$ 就因为支撑随 $\theta$ 变而不是指数族。）
2. 能否把所有与 $x$ 有关、但不含未知参数的部分放进 $h(x)$，把所有只含 $\theta$ 的部分放进 $c(\theta)$？
3. 剩下的交叉项能否写成“$\theta$ 的函数 × $x$ 的函数”的**和**？

下面把常见分布逐个对进模板（取自然形式 $\eta=w(\theta)$）：

| 分布 | $w(\theta)$ | $t(x)$ |
| --- | --- | --- |
| Bernoulli(p) | $\log\frac p{1-p}$ | $x$ |
| Binomial(n,p) | $\log\frac p{1-p}$ | $x$ |
| Poisson(λ) | $\log\lambda$ | $x$ |
| Exponential(β) | $-1/\beta$ | $x$ |
| Gamma，α 已知 | $-1/\beta$ | $x$ |
| 正态，$\sigma^2$ 已知 | $\mu/\sigma^2$ | $x$ |
| 正态，两参数未知 | $\mu/\sigma^2,\ -1/(2\sigma^2)$ | $x,\ x^2$ |

它们的分解分别是

$$
\begin{aligned}
\mathrm{Bernoulli}(p):\quad & p^x(1-p)^{1-x}=(1-p)\exp\Big\{x\log\frac p{1-p}\Big\},\\
\mathrm{Binomial}(n,p):\quad & \binom n x(1-p)^n\exp\Big\{x\log\frac p{1-p}\Big\},\\
\mathrm{Poisson}(\lambda):\quad & \frac{e^{-\lambda}}{x!}\exp\{x\log\lambda\},\\
\mathrm{Exponential}(\beta):\quad & \frac1\beta\exp\{-x/\beta\},\\
\mathrm{Gamma}(\alpha,\beta),\ \alpha\text{ 已知}:\quad & \frac{x^{\alpha-1}}{\Gamma(\alpha)\beta^\alpha}\exp\{-x/\beta\}.
\end{aligned}
$$

正态的两参数版本把 $\sigma^2$ 也当作未知参数：

$$
f(x\mid\mu,\sigma^2)
=\frac1{\sqrt{2\pi}}\exp\left\{\frac{\mu}{\sigma^2}x-\frac{1}{2\sigma^2}x^2-\frac{\mu^2}{2\sigma^2}-\log\sigma\right\}.
$$

所以可以取 $h(x)=1/\sqrt{2\pi}$、$c(\mu,\sigma^2)=\sigma^{-1}e^{-\mu^2/(2\sigma^2)}$，两个自然参数是 $(\mu/\sigma^2,-1/(2\sigma^2))$，对应的充分统计量是 $(X,X^2)$。这也解释了为什么正态两参数家族的联合充分统计量是 $(\sum X_i,\sum X_i^2)$。

<figure class="reading-figure">
  <img src="/images/statistics/inference/ch03-03-exponential-family.svg" alt="指数族模板 f(x|θ)=h(x)c(θ)exp(Σwᵢ(θ)tᵢ(x))，以及 Bernoulli、Binomial、Poisson、Exponential、Gamma、Normal 六种分布对应的自然参数 w(θ) 与充分统计量 t(x)。" width="900" height="420">
  <figcaption><span>图 1</span> 指数族模板与六种常见分布的对照。$w(\theta)$ 是自然参数，$t(x)$ 是充分统计量；支撑集不依赖 $\theta$ 是前提，所以 $U(0,\theta)$ 不在其中。</figcaption>
</figure>

<a id="natural-parameter"></a>

## 自然参数、充分统计量与求导得矩

把 $w_i(\theta)$ 记为新参数 $\eta_i$，就得到**自然参数化**：

$$
f(x\mid\eta)=h(x)\,c^*(\eta)\exp\left\{\sum_{i=1}^k\eta_i t_i(x)\right\},
\qquad
\mathcal H=\left\{\eta:\int h(x)e^{\sum\eta_it_i(x)}dx<\infty\right\}.
$$

$\mathcal H$ 称为**自然参数空间**。同一个分布族可以有不同的 $(w,t)$ 写法（例如把 $t_2=2x^2$ 也可以），但“最小”的表示要求 $t_i$ 线性无关，且自然参数空间有非空开集。原书把这样的族称为**满指数族**（full exponential family）。

指数族最深刻的三条性质，都可以从“归一化”与求导推出：

**（1）充分统计量显形。** 若 $X_1,\ldots,X_n$ 是 iid 来自该族，联合密度为

$$
\prod_{i=1}^nf(x_i\mid\theta)
=h^{\otimes}(x)c(\theta)^n\exp\left\{\sum_{j=1}^kw_j(\theta)\sum_{i=1}^nt_j(x_i)\right\}.
$$

给定 $\theta$，$x$ 只能通过 $T(X)=(\sum t_1(X_i),\ldots,\sum t_k(X_i))$ 进入似然。**这就是第 6 章“充分统计量”的现成来源**：二项数据的 $\sum X_i$、正态数据的 $(\sum X_i,\sum X_i^2)$、Gamma 数据的 $\sum X_i$ 都在这里一次给出。原书第 6 章会证明（在正则条件下）它们还是最小充分统计量。

**（2）MGF 与矩由导数给出。** 对自然参数化的密度做归一化：$\int h(x)e^{\sum\eta_it_i(x)}dx=1/c^*(\eta)$。两边对 $\eta_i$ 求导（需要 $\eta$ 在自然参数空间内部），可得

$$
E_\eta[t_i(X)]=-\frac{\partial}{\partial\eta_i}\log c^*(\eta),
$$

$$
\mathrm{Cov}_\eta\big(t_i(X),t_j(X)\big)
=-\frac{\partial^2}{\partial\eta_i\partial\eta_j}\log c^*(\eta)
\qquad i,j=1,\ldots,k.
$$

记 $A(\eta)=-\log c^*(\eta)$（自然参数化下的累积量函数），则上面两式就是 $E_\eta[t_i(X)]=\partial A/\partial\eta_i$、$\mathrm{Cov}_\eta(t_i,t_j)=\partial^2A/\partial\eta_i\partial\eta_j$。以 Poisson 为例：$\eta=\log\lambda$，$c^*(\eta)=e^{-e^\eta}$，$A(\eta)=e^\eta=\lambda$，于是 $E X=\partial A/\partial\eta=\lambda$，$\mathrm{Var}(X)=\partial^2A/\partial\eta^2=\lambda$；一阶导给均值、二阶导给方差，均值与方差相等就是 Poisson 的指数族身份。

**（3）自然参数域内的 MGF 存在。** 在 $\eta$ 的内点附近，$\int e^{\sum(\eta_i+s_i)t_i}h\,dx<\infty$，所以 $t(X)$ 的 MGF 在一个开邻域内有限；第 2 章关于“由 MGF 唯一确定分布、并可逐阶求导”的结论全部可用。这也解释了指数族参数的矩常常可以用简洁的导数表达。

> **⚠️ 支撑集不能依赖参数**
>
> 是不是“指数族”的关键，不在密度长得像不像 exp，而在**是否能把参数从指示函数里剥出来**。$U(0,\theta)$ 的密度写成 $\frac1\theta\mathbf 1_{(0,\theta)}(x)$，指示函数随 $\theta$ 变，无法塞进 $h(x)c(\theta)e^{\cdots}$；这就是所谓**非正则**参数模型。它的 MLE、顺序统计量与 Fisher 信息的性质都与正则指数族很不一样（第 7 章会处理）。

<a id="location-scale"></a>

## 位置–尺度族：平移加伸缩

> **定义** 若一族分布可以写成
>
> $$
> F(x;\mu,\sigma)=F_0\!\left(\frac{x-\mu}{\sigma}\right),\qquad \mu\in\mathbb R,\ \sigma>0,
> $$
>
> 就称为**位置–尺度族**，其中 $F_0$ 是某个固定的**标准分布**。

等价地，$X=\mu+\sigma Z$，其中 $Z\sim F_0$。若 $F_0$ 有密度 $f_0$，则

$$
f(x;\mu,\sigma)=\frac1\sigma f_0\!\left(\frac{x-\mu}{\sigma}\right).
$$

因此位置–尺度族的一切都可以从标准成员读出：

| 量 | 从标准成员读出 | 解释 |
| --- | --- | --- |
| 分位数 | $q_p=\mu+\sigma q_{0,p}$ | 所有分位数一起平移、伸缩 |
| 均值 | $E X=\mu+\sigma E Z$ | 只对存在均值的 $F_0$ |
| 方差 | $\mathrm{Var}(X)=\sigma^2\mathrm{Var}(Z)$ | 尺度只影响离散程度 |
| 标准化 | $Z=\frac{X-\mu}{\sigma}\sim F_0$ | 与 $\mu,\sigma$ 无关的量——枢轴量的原型 |

常见成员：$N(\mu,\sigma^2)$（$F_0=\Phi$）、$\mathrm{Cauchy}(\mu,\sigma)$（$F_0$ 为 $t_1$）、Logistic 分布的平移缩放、$\mathrm{Uniform}(a,b)$（取标准成员 $U(-\tfrac12,\tfrac12)$，$\mu=(a+b)/2$、$\sigma=b-a$）。指数分布 $\mathrm{Exponential}(\beta)$ 关于 $\beta$ 是**尺度族**而非位置–尺度族（支撑从 0 开始），Gamma($\alpha,\beta$) 当 $\alpha$ 固定时类似。

位置–尺度族的结构意味着：若我们不知道 $\mu,\sigma$，标准化的 $Z=(X-\mu)/\sigma$ 仍然是“无参数”的。第 7 章用这个性质定义**同变估计量**（equivariant estimator，如 $\bar X$ 对 $\mu$ 同变、$S$ 对 $\sigma$ 同变）；第 9 章构造枢轴量 $\frac{\bar X-\mu}{S/\sqrt n}$ 也靠它。正态模型下，这一结构给出了全书最重要的 pivot：
$\frac{\bar X-\mu}{S/\sqrt n}\sim t_{n-1}$。

> **⭐ 放回统计推断**
>
> - **指数族 → 数据简化与最优估计**：第 6 章用自然参数化找出最小充分统计量；第 7 章在指数族中寻找 UMVUE（Lehmann–Scheffé）、构造共轭先验（Beta–二项、Gamma–泊松、Normal–Normal 等）；广义线性模型也以自然参数连接均值与线性预测。
> - **位置–尺度族 → 枢轴量与无偏/同变估计**：第 7 章讨论同变估计时，位置–尺度族的标准形式使“平移多少、伸缩多少”可被严格定义；第 9 章构造置信区间时，$\frac{\bar X-\mu}{S/\sqrt n}$、$\frac{(n-1)S^2}{\sigma^2}$ 这类枢轴量的分布不依赖未知参数，靠的就是位置–尺度结构。
> - **样本量 $n$ 越大**，指数族给出的充分统计量就越有可能“压缩数据而不丢信息”；这一点会在第 6 章的充分性定理与第 7 章的克拉美–罗下界中反复出现。

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **指数族** $f=h(x)c(\theta)e^{\sum w_i(\theta)t_i(x)}$：$\sum t_i(X_i)$ 是天然充分统计量；自然参数化后可由 $\log c^*(\eta)$ 的导数得到均值、方差与协方差。
2. **判断指数族先看支撑集是否依赖参数**；$U(0,\theta)$ 不是指数族，这与它的 MLE、信息计算的非正则性直接相关。
3. **位置–尺度族** $X=\mu+\sigma Z$ 把位置、尺度与形状分开；标准化 $Z$ 与参数无关，是枢轴量、同变估计与误差模型的基础语言。

下一篇是第 3 章的收尾：当分布未知或太复杂时，怎样用不等式给出概率界，又怎样用恒等式把期望写成更好算的积分。

> **继续阅读** → [12｜不等式与恒等式：Markov、Chebyshev 与尾部求和](/statistics/inference/ch03-04-inequalities-identities.html)，或回到[本章概念地图](/statistics/inference/#concept-map)。
