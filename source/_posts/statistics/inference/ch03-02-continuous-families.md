---
title: "连续分布族：Gamma、正态、Beta 与它们的亲戚"
date: 2026-12-23 21:27:00
updated: 2026-12-23 21:27:00
categories:
  - "读书"
  - "统计推断"
tags:
  - "统计推断"
  - "概率论"
  - "连续分布"
  - "Gamma 分布"
  - "正态分布"
  - "t 分布"
  - "读书笔记"
description: "Gamma 是连续分布的母机：它在 α=1 时给出指数，在 β=2 时给出卡方；正态的平方落入卡方，与独立的卡方相除得到 t 与 F，Gamma 之比得到 Beta。记住血缘图，比孤立背密度公式省力得多。"
permalink: "statistics/inference/ch03-02-continuous-families.html"
mathjax: true
order: 10
toc: true
series_key: "si-ch01-04"
series_order: 10
series_title: "统计推断 · 第 1–4 章读书笔记"
series_hub: "/statistics/inference/"
series_hub_cta: "回到统计推断概念地图"
series_category: "统计推断"
series_nav_label: "统计推断 · 第 1–4 章"
series_route_anchor: "#route"
series_start_cta: "回到统计推断阅读路线"
series_finish_href: "/statistics/inference/#concept-map"
series_finish_cta: "回到概念地图，把四章连成一张图"
series_source: "原书 §3.3 · pp. 98–110"
---

离散分布靠“计数”生成，连续分布则更多来自**变换**与**极限**：指数是 Gamma 的特例，卡方是 Gamma 的另一个特例，$t$ 与 $F$ 由正态和卡方组合，Beta 来自两个 Gamma 的比。原书 3.3 节把密度一个个写出来，读的时候更该抓住这张血缘图。

> **阅读坐标**
>
> 对应原书第三章 §3.3（Continuous Distributions），pp. 98–110。参数化沿用原书：$\mathrm{Gamma}(\alpha,\beta)$ 的尺度参数为 $\beta$；$\chi^2_\nu=\mathrm{Gamma}(\nu/2,2)$；$t_\nu$ 与 $F_{\nu_1,\nu_2}$ 由相互独立的标准正态与卡方构造。原书还简要介绍了对数正态、Weibull、Cauchy、Laplace 等。

<a id="uniform-gamma"></a>

## 均匀、Gamma 与它们的特例

**均匀分布** $\mathrm{Uniform}(a,b)$ 的密度为 $f(x)=1/(b-a)$（$a<x<b$），$E X=(a+b)/2$，$\mathrm{Var}(X)=(b-a)^2/12$。$\mathrm{Uniform}(0,1)$ 是所有连续模拟的起点（概率积分变换的逆变换），也是 Beta(1,1)。

**Gamma 分布** $\mathrm{Gamma}(\alpha,\beta)$（$\alpha>0,\beta>0$）：

$$
f(x)=\frac{1}{\Gamma(\alpha)\beta^\alpha}x^{\alpha-1}e^{-x/\beta},\qquad x>0,
$$

其中 $\Gamma(\alpha)=\int_0^\infty t^{\alpha-1}e^{-t}\,dt$。Gamma 函数的递推关系

$$
\Gamma(\alpha)=(\alpha-1)\Gamma(\alpha-1),\qquad \Gamma(n)=(n-1)!,\qquad \Gamma\!\left(\tfrac12\right)=\sqrt\pi
$$

让很多积分一步算出。它的数字特征是

$$
E X=\alpha\beta,\qquad \mathrm{Var}(X)=\alpha\beta^2,\qquad
M_X(t)=(1-\beta t)^{-\alpha},\quad t<\frac1\beta.
$$

$\alpha$ 控制形状（$\alpha=1$ 是单调指数衰减；$\alpha>1$ 出现单峰），$\beta$ 是尺度。两个重要特例：

- **指数分布** $\mathrm{Exponential}(\beta)=\mathrm{Gamma}(1,\beta)$：$f(x)=\beta^{-1}e^{-x/\beta}$，$E=\mathrm{Var}=\beta$。它是连续情形唯一**无记忆**的分布：$P(X>s+t\mid X>s)=P(X>t)$，与几何分布在离散侧的角色相对应。
- **卡方分布** $\chi^2_\nu=\mathrm{Gamma}(\nu/2,2)$：$\nu$ 称为自由度，
  $$
  f(x)=\frac{1}{\Gamma(\nu/2)2^{\nu/2}}x^{\nu/2-1}e^{-x/2},\quad x>0;\qquad E X=\nu,\quad \mathrm{Var}(X)=2\nu.
  $$
  第 5 章将证明：$Z_1,\ldots,Z_\nu$ 独立标准正态时 $\sum_{i=1}^\nu Z_i^2\sim\chi^2_\nu$。这一条把正态和卡方连在一起，也是样本方差分布的来源。

<a id="normal"></a>

## 正态分布：位置–尺度族的中心

$X\sim N(\mu,\sigma^2)$ 的密度是

$$
f(x)=\frac{1}{\sqrt{2\pi}\sigma}\exp\left\{-\frac{(x-\mu)^2}{2\sigma^2}\right\},\quad x\in\mathbb R,
$$

其 MGF 为 $M_X(t)=\exp\{\mu t+\tfrac12\sigma^2t^2\}$，故 $E X=\mu$、$\mathrm{Var}(X)=\sigma^2$。密度关于 $\mu$ 对称；曲线在 $\mu\pm\sigma$ 处有拐点。标准化 $Z=(X-\mu)/\sigma\sim N(0,1)$ 后，问题都化成标准正态的 cdf $\Phi(z)=\int_{-\infty}^z\varphi(u)\,du$；$\Phi$ 没有闭式，但数值表与软件都能给出，且 $\Phi(-z)=1-\Phi(z)$。

正态的三个“闭包”性质会在后面反复使用：

- **线性**：$X_i$ 独立正态时，$\sum a_iX_i\sim N(\sum a_i\mu_i,\sum a_i^2\sigma_i^2)$；
- **独立和**：MGF 相乘即得；
- **抽样**：后面会看到 $\bar X$ 与 $S^2$ 独立，且 $(n-1)S^2/\sigma^2\sim\chi^2_{n-1}$。

为什么正态无处不在？第 5 章的**中心极限定理**给出答案：大量独立同分布、方差有限的变量的和，经标准化后趋于标准正态。但请注意：正态不是“任何数据的自然分布”；它只是“和的极限”。对重尾数据，$t$ 分布更合适。

<a id="beta"></a>

## Beta：有界区间上的弹性形状

$\mathrm{Beta}(\alpha,\beta)$ 定义在 $(0,1)$ 上：

$$
f(x)=\frac{\Gamma(\alpha+\beta)}{\Gamma(\alpha)\Gamma(\beta)}x^{\alpha-1}(1-x)^{\beta-1},\quad 0<x<1,
$$

其中 $B(\alpha,\beta)=\Gamma(\alpha)\Gamma(\beta)/\Gamma(\alpha+\beta)$ 是 Beta 函数。其矩为

$$
E X=\frac{\alpha}{\alpha+\beta},\qquad
\mathrm{Var}(X)=\frac{\alpha\beta}{(\alpha+\beta)^2(\alpha+\beta+1)}.
$$

几点重要特例与联系：

- $\alpha=\beta=1$ 时是 $\mathrm{Uniform}(0,1)$；$\alpha=\beta$ 时密度关于 $1/2$ 对称；
- 若 $X\sim\mathrm{Gamma}(\alpha,1)$ 与 $Y\sim\mathrm{Gamma}(\beta,1)$ 独立，则
  $$
  \frac{X}{X+Y}\sim\mathrm{Beta}(\alpha,\beta),\qquad\text{且与 }X+Y\sim\mathrm{Gamma}(\alpha+\beta,1)\text{ 独立};
  $$
- 第 5 章的顺序统计量：$n$ 个 iid $\mathrm{Uniform}(0,1)$ 的第 $k$ 小值 $\sim\mathrm{Beta}(k,n+1-k)$，所以 Beta 是排序数据的自然分布；
- 在 Bayes 统计中，Beta 是二项成功概率 $p$ 的共轭先验：先验 Beta($\alpha,\beta$) 加二项数据 $x$ 得后验 Beta($\alpha+x,\beta+n-x$)——第 7、9 章会用到。

<a id="t-f"></a>

## t 与 F：由正态和卡方拼出来的抽样分布

**Student's $t$ 分布**：若 $Z\sim N(0,1)$、$V\sim\chi^2_\nu$ 且二者独立，则

$$
T=\frac{Z}{\sqrt{V/\nu}}\sim t_\nu,
$$

密度为

$$
f_T(t)=\frac{\Gamma((\nu+1)/2)}{\sqrt{\nu\pi}\,\Gamma(\nu/2)}
\left(1+\frac{t^2}{\nu}\right)^{-(\nu+1)/2},\qquad t\in\mathbb R.
$$

它关于 0 对称，尾部比标准正态厚。$\nu>1$ 时 $E T=0$；$\nu>2$ 时 $\mathrm{Var}(T)=\nu/(\nu-2)$（$\nu\le2$ 时方差无穷）。$\nu=1$ 就是 **Cauchy 分布**（均值不存在）；$\nu\to\infty$ 时 $t_\nu$ 的密度逐点收敛到标准正态。$t$ 分布是第 5 章“用样本标准差代替未知 $\sigma$”的必然产物：$T=\frac{\bar X-\mu}{S/\sqrt n}\sim t_{n-1}$。

**$F$ 分布**：若 $V_1\sim\chi^2_{\nu_1}$、$V_2\sim\chi^2_{\nu_2}$ 独立，则

$$
F=\frac{V_1/\nu_1}{V_2/\nu_2}\sim F_{\nu_1,\nu_2},
$$

取值为正，密度为

$$
f_F(y)=\frac{\Gamma((\nu_1+\nu_2)/2)}{\Gamma(\nu_1/2)\Gamma(\nu_2/2)}
\left(\frac{\nu_1}{\nu_2}\right)^{\nu_1/2}
y^{\nu_1/2-1}\left(1+\frac{\nu_1}{\nu_2}y\right)^{-(\nu_1+\nu_2)/2},\quad y>0.
$$

常用关系：$t_\nu^2\sim F_{1,\nu}$；$F_{\nu_1,\nu_2}$ 的倒数服从 $F_{\nu_2,\nu_1}$；当 $\nu_2>2$ 时 $E F=\nu_2/(\nu_2-2)$。$F$ 是第 8、11 章的方差分析、回归整体显著性与两样本方差比较的基准分布。

> **💡 其他连续分布：只需记住“怎么来的”**
>
> - **对数正态**：$X=e^Y$，$Y\sim N(\mu,\sigma^2)$。$E X=e^{\mu+\sigma^2/2}$，$\mathrm{Var}(X)=e^{2\mu+\sigma^2}(e^{\sigma^2}-1)$。右尾很重，且**所有矩存在但 MGF 在 0 右侧不存在**——第 2 章的反例。
> - **Weibull**：生存分析里最常用的寿命分布，$P(X>x)=e^{-(x/\beta)^\alpha}$；$\alpha=1$ 时退化为指数。
> - **Cauchy**：$t_1$，密度 $\frac{1}{\pi(1+x^2)}$，位置–尺度族，均值不存在。
> - **Laplace（双指数）**：$f(x)=\frac{1}{2\beta}e^{-|x|/\beta}$；它是对称的指数型，常用作稳健模型的误差分布。

> **⭐ 放回统计推断**
>
> 这张连续分布表是“抽样分布”一章的地图：
>
> - $\bar X$ 的正态性来自正态的线性闭包；$(n-1)S^2/\sigma^2\sim\chi^2_{n-1}$ 来自卡方构型；两者独立之后才有 $t$ 与 $F$。
> - Beta 分布出现在**顺序统计量**与**二项参数**的后验中；指数与 Gamma 出现在**寿命数据**、**泊松过程的等待时间**与**Bayes 先验**中。
> - 读后续章节时，凡是看到 $\chi^2$、$t$、$F$，都可以回头看这一节：它们不是三个孤立公式，而是正态 + 独立性 + 比值构造的三个产物。

<figure class="reading-figure">
  <img src="/images/statistics/inference/ch03-02-continuous-map.svg" alt="连续分布族血缘图：Gamma 特例化为指数与卡方；正态的平方得到卡方；正态除独立卡方的平方根得到 t；两个独立卡方之比得到 F；两个独立 Gamma 之比得到 Beta。" width="900" height="440">
  <figcaption><span>图 1</span> 连续分布族的血缘关系：$\mathrm{Exp}=\mathrm{Gamma}(1)$、$\chi^2_\nu=\mathrm{Gamma}(\nu/2,2)$、$t=Z/\sqrt{\chi^2/\nu}$、$F=(\chi^2/\nu_1)/(\chi^2/\nu_2)$、$\mathrm{Beta}=\mathrm{Gamma}/\mathrm{Gamma}$。构造里的随机变量都必须相互独立。</figcaption>
</figure>

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **Gamma 是连续分布母机**：$\mathrm{Gamma}(\alpha,\beta)$ 给出 $E=\alpha\beta$、$\mathrm{Var}=\alpha\beta^2$；$\alpha=1$ 为指数、$\beta=2$ 且 $\alpha=\nu/2$ 为 $\chi^2_\nu$。
2. **正态 + 独立 + 比值**得到 $t$ 与 $F$；$t_\nu^2\sim F_{1,\nu}$、$t_\nu\to N(0,1)$；$t$ 的厚尾提醒我们用样本标准差时的不确定性。
3. **Beta 在 $(0,1)$ 上形状灵活**：$\mathrm{Beta}(1,1)=U(0,1)$，Gamma 之比得 Beta，二项参数的共轭先验与顺序统计量都落在它身上。

有了这两张分布表，下一步是把它们**统一**起来：指数族用同一个公式覆盖二项、泊松、Gamma、正态；位置–尺度族用平移与缩放覆盖所有“同形状”的分布。

> **继续阅读** → [11｜指数族与位置–尺度族：把分布改写成一族统一的参数模型](/statistics/inference/ch03-03-exponential-location-scale.html)，或回到[本章概念地图](/statistics/inference/#concept-map)。
