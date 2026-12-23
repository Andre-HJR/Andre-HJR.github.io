---
title: "从样本空间到概率空间：公理、连续性与 Bonferroni"
date: 2026-12-23 21:00:00
updated: 2026-12-23 21:00:00
categories:
  - "读书"
  - "统计推断"
tags:
  - "统计推断"
  - "概率论"
  - "概率公理"
  - "σ-域"
  - "读书笔记"
description: "概率不是给事件“凭感觉打分”。从样本空间与集合运算出发，先搭好 σ-域，再放上可列可加的测度 P；连续性、Bonferroni 不等式与容斥公式都是这三条公理的推论。"
permalink: "statistics/inference/ch01-01-probability-axioms.html"
mathjax: true
order: 1
toc: true
series_key: "si-ch01-04"
series_order: 1
series_title: "统计推断 · 第 1–4 章读书笔记"
series_hub: "/statistics/inference/"
series_hub_cta: "回到统计推断概念地图"
series_category: "统计推断"
series_nav_label: "统计推断 · 第 1–4 章"
series_route_anchor: "#route"
series_start_cta: "回到统计推断阅读路线"
series_finish_href: "/statistics/inference/#concept-map"
series_finish_cta: "回到概念地图，把四章连成一张图"
series_source: "原书 §1.1–1.2.2 · pp. 1–12"
---

《Statistical Inference》没有一上来就谈估计量。前四章做的是同一件事：**把“用数据推断总体”背后的概率语言搭完整**。这一篇从最底层开始——先圈出所有可能的结果，再规定哪些集合可以被赋概率，最后写下三条公理，看看它们能推出什么。

> **阅读坐标**
>
> 对应 George Casella 与 Roger L. Berger, *Statistical Inference*（2nd ed., Duxbury, 2002）第一章 §1.1–1.2.2，原书 pp. 1–12。以下为中文读书笔记，符号沿用原书：样本空间记为 $S$，事件域记为 $\mathcal B$，概率测度记为 $P$。

<a id="sample-space"></a>

## 样本空间与事件：先把“结果”圈出来

一个随机试验的所有可能结果组成**样本空间** $S$；每个结果称为样本点，我们关心的是 $S$ 的子集，也就是**事件**。比如掷两枚硬币，可以用四种等可能结果描述；也可以只记录正面个数，用 $\{0,1,2\}$ 作为样本空间。**选哪一个样本空间，本身就是一个建模决定**。

集合运算把事件翻译成逻辑：

| 事件语言 | 集合记号 | 含义 |
| --- | --- | --- |
| $A$ 不发生 | $A^c$ | 补集 |
| $A$ 或 $B$ 至少一个发生 | $A\cup B$ | 并 |
| $A$ 与 $B$ 同时发生 | $A\cap B$ | 交 |
| $A$ 发生而 $B$ 不发生 | $A\setminus B=A\cap B^c$ | 差 |
| $A$ 与 $B$ 互斥 | $A\cap B=\varnothing$ | 不可能同时发生 |

由定义直接得到德摩根律 $(A\cup B)^c=A^c\cap B^c$、$(A\cap B)^c=A^c\cup B^c$，以及分配律。若 $A_1,A_2,\ldots$ 两两不交且 $\bigcup_i A_i=S$，则称它们构成 $S$ 的一个**划分**：任何事件都可以按这个划分切成互不重叠的碎片。

<a id="sigma-field"></a>

## 为什么需要 σ-域

若样本空间可数，给每个子集都赋概率没有问题。但当 $S$ 不可数（例如 $[0,1]$ 上的所有实数）时，“所有子集”太大了：可以构造出无法与可列可加性相容的集合。于是我们退一步，只在一个**对补与可列并封闭**的集合类上赋概率。

> **定义（σ-域）** 称 $\mathcal B$ 为 $S$ 上的 σ-域（σ-algebra），若
>
> 1. $S\in\mathcal B$；
> 2. $A\in\mathcal B\Rightarrow A^c\in\mathcal B$；
> 3. $A_1,A_2,\ldots\in\mathcal B\Rightarrow\bigcup_{i=1}^{\infty}A_i\in\mathcal B$。

由德摩根律，σ-域对**可列交**也封闭。$\mathcal B$ 中的元素称为**可测集**，在概率语境里就是“可以谈概率的事件”。

几个常见例子：

- **平凡 σ-域** $\{\varnothing,S\}$：只关心“必然”与“不可能”。
- **幂集** $2^S$：当 $S$ 有限或可数时，可把每个子集都当作事件，$\mathcal B=2^S$。
- **Borel σ-域** $\mathcal B^1$：包含实轴上所有开区间的最小的 σ-域。它包含区间、开集、闭集以及由它们经可列次并、交、补得到的集合。本书中连续型随机变量所在的概率空间，默认就取在 Borel σ-域上。

$\mathcal B^1$ 也说明“σ-域”不是总要写全：给出一个能生成它的集合族（例如所有开区间），取包含它的最小 σ-域即可。测度论里非 Borel 的集合虽然存在，但本书的分布模型不会把它们放进事件类。

> **⚠️ 别把“事件”与“样本点”混在一起**
>
> 概率 $P$ 的自变量是**事件**（集合），不是单个样本点。“$X=1$”对应的是由所有满足 $X(s)=1$ 的 $s$ 组成的集合。σ-域就是保证这种“反过来问 $X$ 的取值范围”总能得到合法事件的形式条件。

<figure class="reading-figure">
  <img src="/images/statistics/inference/ch01-01-axioms-chain.svg" alt="从样本空间 S 到 σ-域、概率测度 P、随机变量 X 与分布函数 F_X 的五步链条；下方列出由公理推出的补事件、单调性、连续性与 Bonferroni 不等式。" width="900" height="460">
  <figcaption><span>图 1</span> 概率对象的五级结构：先选样本空间与 σ-域，再放上归一化测度 $P$；随机变量 $X$ 把事件拉回实数轴，累积成分布函数 $F_X$。下方两行都是由三条公理推出的常用结论。</figcaption>
</figure>

<a id="axioms"></a>

## 三条公理把概率定成“归一化测度”

> **定义（概率函数）** 定义在 σ-域 $\mathcal B$ 上的集函数 $P$ 若满足
>
> 1. **非负性**：对任意 $A\in\mathcal B$，$P(A)\ge 0$；
> 2. **规范性**：$P(S)=1$；
> 3. **可列可加性**：若 $A_1,A_2,\ldots\in\mathcal B$ 两两不交，则
>    $P\!\left(\bigcup_{i=1}^{\infty}A_i\right)=\sum_{i=1}^{\infty}P(A_i)$，
>
> 就称 $P$ 为概率测度。

注意第 3 条写的是**可列**，不只是有限。“有限可加性”推不出可列可加性；而对极限事件的研究（大数定律、依分布收敛）恰恰离不开可列可加性。反过来，可列可加性在级数绝对收敛的意义下自动蕴含有限可加性：令后面的 $A_i=\varnothing$ 即可。

从公理出发，下面这些结论都要会推：

| 结论 | 公式 | 要点 |
| --- | --- | --- |
| 空集概率为零 | $P(\varnothing)=0$ | 在可列可加性中取 $A_1=S$，其余为空 |
| 补事件 | $P(A^c)=1-P(A)$ | $A$ 与 $A^c$ 构成划分 |
| 单调性 | $A\subset B\Rightarrow P(A)\le P(B)$ | $P(B)=P(A)+P(B\setminus A)$ |
| 加法公式 | $P(A\cup B)=P(A)+P(B)-P(A\cap B)$ | 把并拆成三个不交部分 |
| 容斥公式 | $P\!\left(\bigcup_{i=1}^{n}A_i\right)=\sum P(A_i)-\sum_{i<j}P(A_i\cap A_j)+\cdots+(-1)^{n+1}P\!\left(\bigcap_{i=1}^{n}A_i\right)$ | 对 $n$ 归纳 |
| Boole 不等式 | $P\!\left(\bigcup_{i=1}^{n}A_i\right)\le\sum_{i=1}^{n}P(A_i)$ | 容斥公式只留第一项 |
| Bonferroni 不等式 | $P\!\left(\bigcap_{i=1}^{n}A_i\right)\ge 1-\sum_{i=1}^{n}P(A_i^c)$ | 对补事件用 Boole |

一个常见的小练习：连续掷两枚公平硬币，求至少出现一个正面的概率。用加法公式 $P(H_1)+P(H_2)-P(H_1\cap H_2)=\tfrac12+\tfrac12-\tfrac14=\tfrac34$；而用容斥/等可能计数是 $3/4$，两条路给出同一个答案，说明公理与等可能赋值是相容的。

<a id="continuity"></a>

## 连续性：从有限走向可列

概率最重要的技术性质是它与极限交换。若事件序列单调上升，记 $A_n\uparrow A$（即 $A_1\subset A_2\subset\cdots$ 且 $A=\bigcup_n A_n$），则

$$
P(A)=\lim_{n\to\infty}P(A_n).
$$

证明只需把 $A$ 拆成不交并：令 $B_1=A_1$，$B_n=A_n\setminus A_{n-1}$（$n\ge2$）。则 $\{B_n\}$ 两两不交，$\bigcup_{n=1}^\infty B_n=A$，且 $P(A_n)=\sum_{k=1}^n P(B_k)$。由可列可加性，

$$
P(A)=\sum_{n=1}^\infty P(B_n)=\lim_{n\to\infty}\sum_{k=1}^n P(B_k)=\lim_{n\to\infty}P(A_n).
$$

对单调下降序列 $A_n\downarrow A$，只需注意 $A_n\setminus A\uparrow A_1\setminus A$；在概率空间上 $P(A_1)\le1<\infty$，于是

$$
P(A_n)-P(A)\to P(A_1\setminus A)-P(A_1\setminus A)=0.
$$

这里有限性是自动的。若把概率换成一般的测度，下降连续性还需加上 $P(A_1)<\infty$ 的条件。

> **💡 为什么这件事重要**
>
> “$X_n\to X$ 几乎处处”“依概率收敛”这类陈述，最终都要化成事件 $A_n=\{|X_n-X|>\varepsilon\}$ 的尾部概率趋于 0。若没有上面对极限事件连续性的保证，后面的大数定律甚至无法表述。测度论里**单调类定理**正是为处理这类“先对生成集合族成立，再推广到 σ-域”的问题而生；本书不追求测度论的一般性，但这条连续性会在第 5 章反复出现。

一个直接推论：**事件的并（哪怕不可列）也可以用可列子并逼近**。若 $\{A_\alpha:\alpha\in\Lambda\}$ 是任意事件族，令 $A=\bigcup_\alpha A_\alpha$，则存在可列子族 $\alpha_1,\alpha_2,\ldots$ 使 $P(A)=\lim_n P(\bigcup_{k=1}^n A_{\alpha_k})$。因为概率测度是“可列可加”的，任何正概率的部分都必须落在某个可列子族中。

<a id="bonferroni"></a>

## Bonferroni：只知道单个概率时的界

很多统计问题里，$P(A_i)$ 容易算，但 $P(\bigcup_i A_i)$ 或 $P(\bigcap_i A_i)$ 很难。Boole 与 Bonferroni 给出不依赖联合结构的最坏情况界：

$$
P\!\left(\bigcup_{i=1}^{n}A_i\right)\le\sum_{i=1}^{n}P(A_i),
\qquad
P\!\left(\bigcap_{i=1}^{n}A_i\right)\ge 1-\sum_{i=1}^{n}P(A_i^c).
$$

后一个式子也可以写成：若每个“坏事件”$A_i^c$ 的概率都很小，则**所有好事件同时发生**的概率至少是 $1$ 减去坏概率之和。

完整版的 Bonferroni 不等式把容斥公式截断：保留奇数个交项是上界，保留偶数个交项是下界（当截断到第 $k$ 项时，$P(\bigcup A_i)$ 在 $k$ 为奇数时不超过、$k$ 为偶数时不低于截断和）。例如保留到二阶：

$$
P\!\left(\bigcup_i A_i\right)\ge\sum_i P(A_i)-\sum_{i<j}P(A_i\cap A_j).
$$

当单个事件概率给定时，这个下界有时比 0 更强，且不需要知道三阶及以上的交。

> **⭐ 放回统计推断**
>
> Bonferroni 与 Boole 看起来像初等不等式，却是统计里最常用的“保守保证”：后续用 $n$ 个置信区间同时覆盖、做多重比较、用 union bound 控制检验的一类错误率，都会看到 $P(\text{至少一个出错})\le\sum P(\text{第 }i\text{ 个出错})$。它们不要求独立，这正是其稳健之处。原书还提醒：$P(A)=0$ 的事件未必“不可能”，只是概率测度给它的权重为零；在连续分布里每个单点事件恰恰都是零概率，但取值仍然发生。

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **事件不是任意子集。** 在不可数样本空间上，先把事件限定为 σ-域中的可测集；可列并、补集与它们生成的交都在其中。
2. **概率是归一化的可列可加测度。** $P(\varnothing)=0$、补事件公式、单调性、加法公式与容斥都是三条公理的推论，而不是额外假设。
3. **连续性与 Bonferroni 是两件“跨界”工具。** 前者把可列可加性变成与极限交换的能力，后者把单个事件的概率拼成并/交的界——后面估计并控制错误率时几乎每次都要用。

下一篇离开测度，进入概率的计算：既然可数样本空间上的事件可以数，那么“等可能”时计算概率就变成**计数**。

> **继续阅读** → [02｜计数：排列、组合与占位模型](/statistics/inference/ch01-02-counting.html)，或回到[本章概念地图](/statistics/inference/#concept-map)。
