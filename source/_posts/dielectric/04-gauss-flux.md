---
title: "电通量与高斯定律：只数曲面内的电荷"
date: 2026-12-22 06:26:00
updated: 2026-12-22 06:26:00
categories:
  - "读书"
  - "介电测井理论"
tags:
  - "介电测井"
  - "电磁场"
  - "高斯定律"
  - "读书笔记"
description: "电场穿过闭合曲面的净通量，只由曲面内部的净电荷决定。积分、微分和界面三种写法，把“源在哪里”说清楚。"
permalink: "dielectric/ch01-04-gauss-flux.html"
mathjax: true
order: 4
toc: true
series_key: "pdt-ch01"
series_order: 4
series_title: "介电测井理论 · 第一章读书笔记"
series_hub: "/dielectric/"
series_category: "介电测井理论"
series_source: "原书 §1.5 · pp. 14–17"
---

上一篇说静电场“没有旋涡”；这一篇说它有“源”。衡量源的工具不是环流，而是电场穿过曲面的**通量**。原书用立体角证明：对一个点电荷，穿出闭合曲面的净通量只取决于电荷在不在曲面内。叠加之后，就是静电场第二方程——高斯定律。

> **阅读坐标**
>
> 对应原书第一章 §1.5，pp. 14–17。原书称它为“电场的第二方程”；后续讲麦克斯韦方程组时，它对应高斯电场定律。

<a id="flux"></a>

## 通量：数一数“穿出”的场线

取一个有向面元 $d\mathbf S=\hat{\mathbf n}\,dS$，法向 $\hat{\mathbf n}$ 从背面指向前方。电场穿过它的通量元定义为

$$
d\Phi_E=\mathbf E\cdot d\mathbf S
=E\,dS\cos(\mathbf E,\hat{\mathbf n}).
$$

- 场线与面元同向穿出：正；
- 反向穿入：负；
- 场线贴着曲面掠过：零。

因此有限曲面上的通量是

$$
\Phi_E=\int_S\mathbf E\cdot d\mathbf S.
$$

通量是标量，但带符号；对闭合曲面，习惯取外法向为正，即“向外穿出”为正。它不是“电场的总量”，而是电场在曲面法向上的积分：同样的强场，若平行于曲面掠过，对通量没有贡献。

<a id="solid-angle"></a>

## 为什么闭合面只数内部电荷

把点电荷 $dq$ 放在 $q$，观察曲面上一点 $p$。穿过面元 $dS(p)$ 的通量元为

$$
d\Phi_E
=\frac{dq}{4\pi\varepsilon_0}
\frac{\mathbf L_{qp}\cdot d\mathbf S(p)}{L_{qp}^{\,3}}
=\frac{dq}{4\pi\varepsilon_0}\,d\omega_q(p),
$$

其中 $d\omega_q(p)$ 是面元 $dS(p)$ 对源点 $q$ 张开的立体角。于是总通量只取决于整个曲面从 $q$ 看过去的立体角：

$$
\Phi_E=\frac{dq}{4\pi\varepsilon_0}\oint_S d\omega_q.
$$

分两种情况：

1. **电荷在闭合曲面内部。** 整个闭合曲面从电荷处看包围了全部方向，立体角为 $4\pi$。于是

$$
\Phi_E=\frac{dq}{\varepsilon_0}.
$$

2. **电荷在闭合曲面外部。** 曲面被电场线的“进入部分”和“穿出部分”分成两块，它们从 $q$ 看立体角等大反号，净立体角为零。于是

$$
\Phi_E=0.
$$

外部电荷当然会在曲面上产生电场，曲面局部也有进有出的通量；只是正负相消，**净通量为零**。这说明：闭合面的净通量“数”的是内部有多少未被抵消的正电荷，而不是曲面附近有多强的场。

<a id="gauss-law"></a>

## 高斯定律的积分与微分形式

对内部任意电荷分布叠加，设闭合曲面 $S$ 包围体积 $V$，内部总电荷为 $e$，则

$$
\boxed{
\oint_S\mathbf E\cdot d\mathbf S
=\frac{e}{\varepsilon_0}
=\frac{1}{\varepsilon_0}\int_V\rho\,dV\ }.
$$

这就是原书的**第二方程积分形式**。它有几个值得注意的特点：

- 曲面形状任意、大小任意，也可以穿过不同介质；净通量只由内部总电荷决定。
- 内部电荷如何分布、如何移动，只改变曲面上的局部通量分布，不改变总通量。
- 若内部正负电荷等量，净通量为零，但空间中的电场并不一定为零。通量只计净电荷。

为了得到逐点的源密度，在 $\mathbf E$ 可微的区域应用高斯散度定理：

$$
\oint_S\mathbf E\cdot d\mathbf S
=\int_V(\nabla\cdot\mathbf E)\,dV
=\frac{1}{\varepsilon_0}\int_V\rho\,dV.
$$

由于体积 $V$ 任意，得到微分形式

$$
\boxed{\ \nabla\cdot\mathbf E=\frac{\rho}{\varepsilon_0}\ }.
$$

在直角坐标中，$\nabla\cdot\mathbf E=\partial E_x/\partial x+\partial E_y/\partial y+\partial E_z/\partial z$。它看起来有导数，但描述的不是场变化得多快，而是某点的电场“向外发散”的局部强度与源密度成正比：正电荷是源（散度为正），负电荷是汇（散度为负），无电荷处散度为零。

<a id="interface"></a>

## 穿过电荷面：法向电场的跃变

在面电荷附近，$E_n$ 不连续，微分形式不能直接用于界面。原书取一个很矮的小圆柱盒，上下底面分别贴在面电荷两侧、面积均为 $dS$，侧面高度趋于零。侧壁通量消失，只剩两条底面贡献：

$$
E_n^{(2)}\,dS-E_n^{(1)}\,dS=\frac{\sigma\,dS}{\varepsilon_0}.
$$

所以

$$
\boxed{\ E_n^{(2)}-E_n^{(1)}=\frac{\sigma}{\varepsilon_0}\ },
\qquad
\hat{\mathbf n}\ \text{由侧 1 指向侧 2}.
$$

若 $\sigma>0$，场线从面电荷两侧向外发出：在法向正方向一侧，$E_n$ 比另一侧大 $\sigma/\varepsilon_0$。若某处没有面电荷，法向电场连续。注意高斯定律的微分形式与界面形式都不能离开“场由总电荷产生”这一前提。

<a id="three-forms"></a>

## 第二方程的三种写法

| 形式 | 数学表达 | 描述的对象 |
| --- | --- | --- |
| 积分 | $\displaystyle\oint_S\mathbf E\cdot d\mathbf S=\dfrac{e}{\varepsilon_0}$ | 闭合曲面内的净电荷 |
| 微分 | $\nabla\cdot\mathbf E=\dfrac{\rho}{\varepsilon_0}$ | 正则点附近的体电荷密度 |
| 界面 | $E_n^{(2)}-E_n^{(1)}=\dfrac{\sigma}{\varepsilon_0}$ | 面电荷两侧法向场的跃变 |

与第一方程并排看，静电场的基本特征就是：**有源（散度由电荷给出）、无旋（旋度为零）**。前者管电场的“起点和终点”，后者管电场沿路径累积是否与路径无关。

<a id="dielectric-bridge"></a>

## 从“总电荷”到介电常数：后面会发生什么

本章的高斯定律写成总电荷 $e$ 或 $\rho$，因此既包括人们能直接控制的自由电荷，也包括介质极化后出现的束缚电荷。把一块电介质放进平行板电容器后，极化介质两个表面上会出现正、负束缚面电荷；它们产生的场与外场部分抵消，使介质内部的总场小于真空中的场。仅按本章公式，就要把这些束缚电荷一并计入 $e$ 或 $\sigma$。

后续章节将引入极化强度 $\mathbf P$，把束缚电荷的贡献整理成

$$
\mathbf D=\varepsilon_0\mathbf E+\mathbf P,
\qquad
\oint_S\mathbf D\cdot d\mathbf S=Q_{\rm free}.
$$

这样一来，已知自由电荷就能更方便地求场，而介质极化的复杂性被收进本构关系 $\mathbf P$ 与 $\varepsilon$ 中。对介电测井来说，**同样的发射电荷在含极化介质的空间中产生怎样不同的总场，正是测量要反推的信息**；高斯定律则始终是判断“哪些电荷在包围面内、场通量如何分配”的出发点。

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **闭合曲面的电场通量只由内部净电荷决定。** $\oint_S\mathbf E\cdot d\mathbf S=e/\varepsilon_0$；外部电荷对净通量贡献为零，但不能推出它在曲面上没有场。
2. **局部源密度由散度给出。** $\nabla\cdot\mathbf E=\rho/\varepsilon_0$，只适用于场可微的正则点。
3. **面电荷使法向电场跃变。** $E_n^{(2)}-E_n^{(1)}=\sigma/\varepsilon_0$；高斯定律对总电荷成立，介质的束缚电荷会在后续通过电极化强度进入本构关系。

> **继续阅读** → [05｜电位、泊松方程与拉普拉斯方程](/dielectric/ch01-05-potential-poisson.html)，或回到[本章概念地图](/dielectric/#concept-map)。
