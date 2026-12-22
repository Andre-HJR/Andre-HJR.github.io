---
title: "变化的磁场如何产生电场：法拉第定律与涡旋电场"
date: 2026-12-21 21:16:00
updated: 2026-12-21 21:16:00
categories:
  - "读书"
  - "感应测井原理"
tags:
  - "感应测井"
  - "电磁场"
  - "法拉第定律"
  - "读书笔记"
description: "磁通量变化产生的是有旋的感应电场。用长螺线管和交变磁偶极子看清它的方向、量级与 90° 相位差，就理解了感应测井一次场的来源。"
permalink: "logging/ch01-04-faraday.html"
mathjax: true
order: 4
toc: true
series_key: "pil-ch01"
series_order: 4
series_title: "感应测井原理 · 第一章读书笔记"
series_hub: "/logging/"
series_category: "感应测井原理"
series_source: "原书 §1.4.1–1.4.2 · pp. 67–76"
---

电场并非只能由电荷产生。法拉第发现：**穿过某个曲面的磁通量随时间变化时，沿曲面边界会出现电动势**。这句话把电场和磁场从两套彼此独立的静场，变成了可以相互激发的伙伴。对感应测井来说，这一步尤其关键：发射线圈里的交变电流先制造一次磁场，再靠法拉第定律把能量“送”进地层。

> **阅读坐标**
>
> 对应原书第一章 §1.4 的开头及 §1.4.1–§1.4.2，pp. 67–76。原书讨论的是固定积分回路；这里不包含导体或接收线圈整体运动产生的动生电动势。公式取 SI 单位。

<a id="faraday-law"></a>

## 法拉第定律的积分、微分和界面形式

设 $S$ 是以闭合路径 $L$ 为边界的曲面，穿过它的磁通量为

$$
\psi=\int_S\mathbf B\cdot d\mathbf S,
\qquad \mathbf B=\mu\mathbf H.
$$

磁通量变化时，沿 $L$ 的感应电动势为

$$
\mathcal E
=\oint_L\mathbf E\cdot d\mathbf l
=-\frac{d\psi}{dt}.
$$

把 $\psi$ 的定义代入，并注意积分回路固定，

$$
\boxed{\
\oint_L\mathbf E\cdot d\mathbf l
=-\int_S\frac{\partial\mathbf B}{\partial t}\cdot d\mathbf S\ }.
$$

这就是法拉第定律的积分形式，也是原书所称的**第一个麦克斯韦方程** 的积分形式。负号是楞次定律的数学表达：感应电动势的方向总是反抗磁通量的变化。曲面的法向 $d\mathbf S$ 与路径方向 $d\mathbf l$ 必须按右手螺旋关系统一选取，否则正负号没有意义。

当场的分量在空间上可微时，用斯托克斯定理把左边化为 $\int_S(\nabla\times\mathbf E)\cdot d\mathbf S$，得到微分形式

$$
\nabla\times\mathbf E=-\frac{\partial\mathbf B}{\partial t}.
$$

如果积分路径横跨电导率等性质突变的界面，只要把回路压扁到紧贴界面，磁通面积趋于零，右边为零，因此切向电场连续：

$$
\hat{\mathbf n}\times(\mathbf E_2-\mathbf E_1)=\mathbf 0.
$$

原书把这三个写法并列为同一物理定律的三种“语言”。**最重要的是：时变磁场产生的是有旋电场，它的流线可以闭合；这类感应电场的环流不为零，因而不能用一个单值静电位来全局描述。**

<a id="two-sources"></a>

### 电场现在有两个来源

一般时变场中，可以把总电场写成

$$
\mathbf E=\mathbf E^{\rm C}+\mathbf E^{\rm ind},
$$

其中 $\mathbf E^{\rm C}$ 是电荷按库仑定律产生的部分，$\mathbf E^{\rm ind}$ 是磁场变化产生的感应部分。因为 $\oint\mathbf E^{\rm C}\cdot d\mathbf l=0$，取环流后电荷项消失：

$$
\oint_L\mathbf E^{\rm ind}\cdot d\mathbf l
=\oint_L\mathbf E\cdot d\mathbf l
=-\frac{d\psi}{dt}.
$$

这不意味着电荷对感应没有影响。原书专门提醒：库仑场仍然会重新安排导体中的电流，而这些电流又会产生交变磁场，从而影响感应电场。**“库仑场自身的环流为零”与“电荷对感应场没有作用”是两件不同的事。**

> **⭐ 感应测井为什么可以只用感应电场**
>
> 当轴上的发射线圈处在轴对称井眼中时，一次磁场是轴对称的，其变化产生的感应电场沿环向闭合。环向电场与柱形井壁相切，法向分量为零，因此界面上不积累电荷（见[第 03 篇](/logging/ch01-03-charge-relaxation.html#relaxation-in-logging)）。在这种理想模型中，$\mathbf E=\mathbf E^{\rm ind}$，总电场的来源完全由法拉第定律给出。偏心、井眼不规则或倾斜地层会打破这种纯粹性。

<a id="solenoid"></a>

## 例一：长螺线管——磁场为零的地方也可以有电场

考虑一个无限长、半径为 $a$ 的圆柱形螺线管。理想模型中，管内是均匀轴向磁场 $B_z(t)$，管外为零。由轴对称性，感应电场只有环向分量，电场线是一系列以轴为中心的圆，大小只依赖半径 $r$。沿半径 $r$ 的圆应用法拉第定律：

$$
E_\phi\,2\pi r=-\frac{d}{dt}
\int_S B_z\,dS.
$$

于是

$$
E_\phi(r,t)=
\begin{cases}
\displaystyle -\frac{r}{2}\frac{dB_z}{dt}, & r<a,\\[8pt]
\displaystyle -\frac{a^2}{2r}\frac{dB_z}{dt}, & r>a.
\end{cases}
$$

取 $B_z=B_0\sin\omega t$，只关心幅值，管内 $E_\phi\propto r$，随半径线性增大；管外 $E_\phi\propto1/r$，随半径减小。

这里最值得记住的并不是两个分段公式，而是结论：**管外虽然没有磁场，却有感应电场。** 法拉第定律把电场与穿过回路的磁通量变化率联系起来，而不是与回路所在处的磁场直接联系。对测井而言，这意味着即使接收线圈所在处没有“当场”的一次磁场，只要它能被一次磁场的变化所包围，仍会有感应电动势；至于测井接收的是哪一种场，要由具体模型和测量量决定。

<a id="dipole-field"></a>

## 例二：交变磁偶极子的感应电场

现在把源换成位于原点、磁矩 $\mathbf M(t)=M(t)\hat{\mathbf z}$ 的磁偶极子。忽略位移电流时，它产生的磁场在每一时刻都可按静磁偶极子公式计算：

$$
H_R(t)=\frac{M(t)}{2\pi R^3}\cos\theta,
\qquad
H_\theta(t)=\frac{M(t)}{4\pi R^3}\sin\theta.
$$

由轴对称性，感应电场只有环向分量 $E_\phi$。取垂直于 $z$ 轴、以轴为中心的圆，对圆面应用法拉第定律，可得

$$
\boxed{\
E_\phi^{\rm ind}(R,\theta,t)
=-\frac{\mu_0}{4\pi R^2}
\frac{dM(t)}{dt}\sin\theta\ }.
$$

所以完整的**一次场** （还没有考虑周围导电介质产生的二次场）为

$$
\mathbf H^{(p)}:\quad
H_R=\frac{2M}{4\pi R^3}\cos\theta,\quad
H_\theta=\frac{M}{4\pi R^3}\sin\theta,
\qquad
E_\phi^{(p)}=-\frac{\mu_0\dot M}{4\pi R^2}\sin\theta.
$$

这个表达式包含三个直观信息：

- **只有变化的磁矩才产生感应电场。** 直流磁偶极子只产生静磁场；$M$ 恒定时 $\dot M=0$，$E_\phi=0$。
- **电场随距离按 $1/R^2$ 衰减，磁场按 $1/R^3$ 衰减。** 在远区，感应电场比磁场“伸得更远”。这正是把一次场与二次场分开讨论时，不能只盯着磁场的原因。
- **轴上电场为零。** $\theta=0$ 时 $\sin\theta=0$；中心在轴上、半径为零的圆不包围磁通，环向电场自然消失。随半径增大，磁力线开始从反面穿过回路，磁通减小，电场也随之减小。

<a id="phase-shift"></a>

### 90° 相位差：电感抗的源头

设发射电流与磁矩按正弦变化：

$$
M(t)=M_0\sin\omega t.
$$

那么一次磁场也按 $\sin\omega t$ 变化，而感应电场是

$$
E_\phi^{(p)}
=-\frac{\mu_0\omega M_0}{4\pi R^2}\sin\theta\,\cos\omega t
=\frac{\mu_0\omega M_0}{4\pi R^2}\sin\theta\,
\sin\left(\omega t-\frac{\pi}{2}\right).
$$

**感应电场与源电流、一次磁场相差 $\pi/2$。** 在一次磁场达到峰值的时刻，它的变化率为零，感应电场为零；在一次磁场过零、变化最快的时刻，感应电场达到峰值。原书把这一结果称为 H. Doll 感应测井理论的基本关系之一：理想低电导极限下，驱动地层涡流的是与发射电流相差 90° 的电场，所以由它引起的二次磁场在接收线圈中表现为**正交分量**。后面的[第 05 篇](/logging/ch01-05-induction-loop.html#low-frequency)会从一个导电环精确看到这一点。

如果磁矩不是正弦，而是先保持不变、再线性下降、最后恒定为零，那么在线性下降的时间段里 $\dot M$ 是常数，感应电场也是一个常数平台；变化结束后电场立即消失。这说明感应电场追踪的是磁矩的**变化率波形**，不是它的瞬时值。

<figure class="reading-figure reading-figure--formula">
  <div class="phase-strip" role="img" aria-label="正弦磁矩与感应电场相位关系示意">
    <div class="phase-strip__row"><span>磁矩 / 一次磁场</span><svg viewBox="0 0 520 70" aria-hidden="true"><line x1="20" y1="35" x2="500" y2="35"/><path d="M20 35 C55 -5 90 -5 125 35 S195 75 230 35 S300 -5 335 35 S405 75 440 35 S490 12 500 35" fill="none"/></svg></div>
    <div class="phase-strip__row phase-strip__row--e"><span>感应电场</span><svg viewBox="0 0 520 70" aria-hidden="true"><line x1="20" y1="35" x2="500" y2="35"/><path d="M20 35 C55 75 90 75 125 35 S195 -5 230 35 S300 75 335 35 S405 -5 440 35 S490 12 500 35" fill="none"/></svg></div>
    <div class="phase-strip__ticks" aria-hidden="true"><span>0</span><span>π/2</span><span>π</span><span>3π/2</span><span>2π</span></div>
  </div>
  <figcaption><span>图 2</span> 正弦激励下的相位关系：一次磁场过零、变化最快时，感应电场达到峰值；二者相差 90°。曲线为示意，纵轴未标定量。</figcaption>
</figure>

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **时变磁场产生有旋电场。** $\nabla\times\mathbf E=-\partial\mathbf B/\partial t$，感应电场的环流等于磁通量变化率的负值，且切向电场跨界面连续。
2. **感应电场不等于“没有磁场的地方就没有电场”。** 长螺线管外 $B=0$，但 $E_\phi\neq0$；关键是回路包围的磁通是否在变化。
3. **交变磁偶极子的一次电场与源相差 90°。** $E_\phi^{\rm ind}\propto-\dot M\sin\theta/R^2$，它是驱动地层感应电流的“泵”；在良导体中，这些电流随后产生可被接收线圈测量的二次磁场。

下一篇把这套场论装进一个最简单的测量电路：一个薄导电环。它会同时展示相位、频率、电感、电阻和早期屏蔽，几乎是整部感应测井理论的微缩模型。

> **继续阅读** → [05｜一个导电环讲清感应测井](/logging/ch01-05-induction-loop.html)，或回到[本章概念地图](/logging/#concept-map)。
