---
title: "条件概率、贝叶斯与独立性：信息怎样更新概率"
date: 2026-12-23 21:06:00
updated: 2026-12-23 21:06:00
categories:
  - "读书"
  - "统计推断"
tags:
  - "统计推断"
  - "概率论"
  - "条件概率"
  - "Bayes 公式"
  - "独立性"
  - "读书笔记"
description: "条件概率把“已知某个事件发生”变成一个新的概率模型；Bayes 公式是它的重新定向，独立性则把联合概率分解为乘积。互斥、独立与条件独立是三件容易混淆的事。"
permalink: "statistics/inference/ch01-03-conditional-independence.html"
mathjax: true
order: 3
toc: true
series_key: "si-ch01-04"
series_order: 3
series_title: "统计推断 · 第 1–4 章读书笔记"
series_hub: "/statistics/inference/"
series_hub_cta: "回到统计推断概念地图"
series_category: "统计推断"
series_nav_label: "统计推断 · 第 1–4 章"
series_route_anchor: "#route"
series_start_cta: "回到统计推断阅读路线"
series_finish_href: "/statistics/inference/#concept-map"
series_finish_cta: "回到概念地图，把四章连成一张图"
series_source: "原书 §1.3 · pp. 20–26"
---

前面两篇讨论的都是“无条件”的概率：样本空间、事件域、公理与计数。现实中我们几乎总是在**已知一些信息**之后才谈概率——已知今天的湿度，明天下雨的概率是多少；已知试验呈阳性，真正患病的概率是多少。条件概率就是把“已知”写进模型的办法，而 Bayes 公式则是条件概率的重新定向。

> **阅读坐标**
>
> 对应原书第一章 §1.3（Conditional Probability and Independence），pp. 20–26。核心定义是 $P(A\mid B)=P(A\cap B)/P(B)$（$P(B)>0$）；本节还包含全概率公式、Bayes 公式、独立性与条件独立的概念。

<a id="conditioning"></a>

## 条件概率是一个新的概率测度

> **定义** 若 $P(B)>0$，定义
>
> $$
> P(A\mid B)=\frac{P(A\cap B)}{P(B)}.
> $$

“在 $B$ 发生的前提下 $A$ 发生的概率”，可以理解为把样本空间从 $S$ 缩到 $B$，并把所有落在 $B$ 内的概率按 $P(B)$ 重新归一化。固定 $B$ 后，集合函数 $A\mapsto P(A\mid B)$ 确实满足前面三条公理：

- 非负：分子分母都非负；
- 规范：$P(S\mid B)=P(B)/P(B)=1$；
- 可列可加：若 $A_1,A_2,\ldots$ 两两不交，则 $(A_i\cap B)$ 也两两不交，于是 $P(\bigcup_i(A_i\cap B))=\sum_iP(A_i\cap B)$，两边同除 $P(B)$。

所以**条件概率仍然是概率**，前面推出的加法公式、单调性、连续性、Bonferroni 不等式全部可以照搬。只是它的“全集”从 $S$ 变成了 $B$，落在 $B$ 外的集合条件概率为零。

由此立刻得到两条常用法则：

**乘法公式**：$P(A\cap B)=P(A\mid B)P(B)=P(B\mid A)P(A)$。

**链式法则**：对 $P(A_1\cap\cdots\cap A_n)>0$ 的事件，

$$
P(A_1\cap\cdots\cap A_n)
=P(A_1)\,P(A_2\mid A_1)\,P(A_3\mid A_1\cap A_2)\cdots P(A_n\mid A_1\cap\cdots\cap A_{n-1}).
$$

这是“不放回抽样”的通用计算方式：每次的样本空间都缩小。例如有 $r$ 个红球、$b$ 个蓝球，不放回依次抽出两红：

$$
P(R_1\cap R_2)=\frac{r}{r+b}\cdot\frac{r-1}{r+b-1}.
$$

> **⚠️ 不要把 $P(A\mid B)$ 与 $P(B\mid A)$ 混为一谈**
>
> 前者是“在 $B$ 的条件下 $A$”，后者是“在 $A$ 的条件下 $B$”，它们的分子相同、分母不同，可以差很多倍。后面会看到，统计里的似然 $L(\theta)=P(x\mid\theta)$ 是数据给定参数的条件概率，而 Bayes 推断要的是参数给定数据的后验——两者之间正好隔着 Bayes 公式和先验。

<a id="bayes"></a>

## 全概率公式与 Bayes 公式

设 $B_1,\ldots,B_k$ 是 $S$ 的一个划分（两两不交、并为 $S$），且 $P(B_i)>0$。对任意事件 $A$，

$$
P(A)=\sum_{i=1}^k P(A\cap B_i)=\sum_{i=1}^k P(A\mid B_i)P(B_i).
\tag{全概率}
$$

这不过是用划分把 $A$ 切成互不重叠的碎片。若已知 $A$ 已发生，反过来问它来自哪个 $B_j$：

$$
P(B_j\mid A)
=\frac{P(A\cap B_j)}{P(A)}
=\frac{P(A\mid B_j)P(B_j)}{\sum_{i=1}^kP(A\mid B_i)P(B_i)}.
\tag{Bayes}
$$

把 $B_j$ 看作“假设”，$A$ 看作“证据”，各项的名字就出来了：$P(B_j)$ 是**先验**，$P(A\mid B_j)$ 是**似然**，乘积 $P(A\cap B_j)$ 是假设与证据一起出现的联合概率，归一化常数 $P(A)$ 把总概率拉回 1，结果是**后验** $P(B_j\mid A)$。

一个数值例子：某病的患病率是 $1\%$，检测的灵敏度 $P(+\mid D)=0.99$，特异度 $P(-\mid D^c)=0.95$，于是假阳性率 $P(+\mid D^c)=0.05$。若某人检测为阳性，

$$
P(D\mid +)=\frac{0.99\times0.01}{0.99\times0.01+0.05\times0.99}
=\frac{0.0099}{0.0099+0.0495}\approx 0.167.
$$

尽管检测很准，阳性结果对应的患病概率只有约 $16.7\%$——因为**健康的人基数大**。这就是“基础率谬误”的公式版本：直觉容易忽略先验，而 Bayes 公式不允许。

> **⭐ 放回统计推断**
>
> 在第 7 章，统计模型把 $\theta$ 当作未知参数，样本 $x$ 的密度记为 $f(x\mid\theta)$。把它看成 $\theta$ 的函数就是**似然函数**；若再给 $\theta$ 一个先验 $\pi(\theta)$，Bayes 公式给出
>
> $$
> \pi(\theta\mid x)\propto f(x\mid\theta)\,\pi(\theta).
> $$
>
> 这与上面的“先验 × 似然 → 后验”完全同构，只是把求和换成了积分。因此这一节不只是概率论复习，而是 Bayes 推断的语法基础。

<figure class="reading-figure">
  <img src="/images/statistics/inference/ch01-03-bayes-flow.svg" alt="Bayes 更新流程：先验 P(Bⱼ) 乘以似然 P(A|Bⱼ) 得到联合概率，再除以证据概率 P(A) 归一化，得到后验 P(Bⱼ|A)。" width="900" height="420">
  <figcaption><span>图 1</span> Bayes 公式的四步读法：先验 → 先验 × 似然 → 归一化 → 后验。第 7 章的 $\pi(\theta\mid x)\propto f(x\mid\theta)\pi(\theta)$ 是同一流程的连续版本。</figcaption>
</figure>

<a id="independence"></a>

## 独立性：一个乘积条件

> **定义** 若
>
> $$
> P(A\cap B)=P(A)P(B),
> $$
>
> 则称事件 $A$ 与 $B$ 独立。

当 $P(A)>0$、$P(B)>0$ 时，这等价于 $P(A\mid B)=P(A)$ 或 $P(B\mid A)=P(B)$：知道一个事件发生，不改变另一个事件的概率。**独立不是互斥**：互斥说的是 $A\cap B=\varnothing$；若 $A,B$ 互斥且都有正概率，则 $P(A\cap B)=0\ne P(A)P(B)$，它们反倒不独立。空事件与任何事件独立，$S$ 与任何事件独立。

独立的几个初等推论（由定义直接展开即可）：

- 若 $A,B$ 独立，则 $A,B^c$、$A^c,B$、$A^c,B^c$ 也分别独立；例如 $P(A\cap B^c)=P(A)-P(A\cap B)=P(A)(1-P(B))$。
- 若 $A$ 与 $B_i$ 独立、且各 $B_i$ 构成划分，则 $A$ 与 $\bigcup_iB_i$ 的任意“由 $B_i$ 拼出的事件”独立。这条在 $A$ 与整组事件独立时成立，不能只凭“$A$ 与每个 $B_i$ 单独独立”就下结论——那只是下面要说的**两两独立**。

<a id="mutual"></a>

## 两两独立 ≠ 相互独立

对事件组 $A_1,\ldots,A_n$，**相互独立**要求对任意指标子集 $I\subset\{1,\ldots,n\}$、$|I|\ge2$，都有

$$
P\!\left(\bigcap_{i\in I}A_i\right)=\prod_{i\in I}P(A_i).
$$

不是只检查两两，也不是只检查全部 $n$ 个的乘积；要检查所有子集。**两两独立**只要求 $|I|=2$ 的情形。

经典反例：抛两枚公平硬币，令 $A=\{$第一枚正面$\}$，$B=\{$第二枚正面$\}$，$C=\{$两枚结果相同$\}$。可验证

$$
P(A\cap B)=P(A\cap C)=P(B\cap C)=\tfrac14=\tfrac12\cdot\tfrac12,
$$

所以三者两两独立。但 $A\cap B$ 发生时 $C$ 必然发生，$P(A\cap B\cap C)=\tfrac14\ne\tfrac18=P(A)P(B)P(C)$，因此它们不相互独立。这也解释了为什么“每个单独看都没有影响”不足以保证整组独立。

> **条件独立**是另一个概念：在给定 $C$ 之后，$P(A\cap B\mid C)=P(A\mid C)P(B\mid C)$。独立性可以因条件化而产生或消失——两个本不相关的事件，在控制一个共同原因后可能相关（Berkson 悖论）；两个相关的变量，给定共同原因后可能独立。所以“是否条件独立”必须连同**条件**一起陈述。

若 $X_1,\ldots,X_n$ 相互独立且同分布（**iid**，independent and identically distributed），意思是每个变量共享同一分布，且对任意取值区间 $I_1,\ldots,I_n$，

$$
P(X_1\in I_1,\ldots,X_n\in I_n)=\prod_{i=1}^n P(X_1\in I_i).
$$

iid 样本是第 5 章之后绝大多数理论的起点；后面常见的似然 $\prod_{i=1}^n f(x_i\mid\theta)$ 正是这条乘积式在密度上的版本。

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **条件概率是一个重新归一化的概率测度。** 乘法公式、链式法则、全概率公式与 Bayes 公式都从它出发；它们是同一个事件的两种“读法”，不是四套孤立的技巧。
2. **Bayes 公式 = 先验 × 似然 → 后验。** 把它当作统计推断里“参数—数据”关系的预演；第 7 章的 Bayes 估计就建立在这个模板上。
3. **独立是乘积条件，互斥不是独立，两两独立也不等于相互独立。** 独立随机变量把联合分布分解成乘积，这一步会在联合分布、抽样分布与似然函数中反复使用。

下一篇把“事件”换成“数”：随机变量把样本空间映射到实数轴，分布函数与密度则是它的概率画像。

> **继续阅读** → [04｜随机变量与分布函数：从概率测度到累积概率](/statistics/inference/ch01-04-random-variable-cdf.html)，或回到[本章概念地图](/statistics/inference/#concept-map)。
