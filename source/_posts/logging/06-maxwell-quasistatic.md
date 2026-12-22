---
title: "麦克斯韦方程组与准静态近似：测井理论的方程骨架"
date: 2026-12-21 21:20:00
updated: 2026-12-21 21:20:00
categories:
  - "读书"
  - "感应测井原理"
tags:
  - "感应测井"
  - "电磁场"
  - "麦克斯韦方程组"
  - "读书笔记"
description: "把前面的实验定律合并成四个麦克斯韦方程，再删去位移电流得到准静态扩散方程。趋肤深度 δ 与“场按扩散而非波动传播”的图景，就在这里出现。"
permalink: "logging/ch01-06-maxwell-quasistatic.html"
mathjax: true
order: 6
toc: true
series_key: "pil-ch01"
series_order: 6
series_title: "感应测井原理 · 第一章读书笔记"
series_hub: "/logging/"
series_category: "感应测井原理"
series_source: "原书 §1.5 · pp. 92–106"
---

到这里，原书手里的零件已经齐了：库仑定律给出电荷与电场，毕奥–萨伐尔给出电流与磁场，电荷守恒修补了安培定律，法拉第把时变磁场接回电场。§1.5 做的是收束：把这套规律写成麦克斯韦方程组，然后指出**感应测井实际使用的不是完整的波动方程，而是删掉位移电流后的准静态（准静止）扩散方程**。

> **阅读坐标**
>
> 对应原书第一章 §1.5，pp. 92–106。原书采用线性、各向同性介质的本构关系，并取时间因子 $e^{i\omega t}$ 表示谐波场；本笔记沿用这些约定。公式为 SI 制。

<a id="maxwell"></a>

## 四个方程：积分、微分与界面

麦克斯韦方程组的积分形式为

$$
\begin{aligned}
\oint_L\mathbf E\cdot d\mathbf l
&=-\frac{d}{dt}\int_S\mathbf B\cdot d\mathbf S, &
\oint_L\mathbf H\cdot d\mathbf l
&=\int_S\left(\mathbf J+\frac{\partial\mathbf D}{\partial t}\right)\cdot d\mathbf S,\\
\oint_S\mathbf D\cdot d\mathbf S&=Q, &
\oint_S\mathbf B\cdot d\mathbf S&=0.
\end{aligned}
$$

对线性、各向同性、静止介质，本构关系为

$$
\mathbf D=\varepsilon\mathbf E,\qquad
\mathbf B=\mu\mathbf H,\qquad
\mathbf J=\sigma\mathbf E.
$$

这里 $\varepsilon=\varepsilon_r\varepsilon_0$ 是介电常数，$\mu=\mu_r\mu_0$ 是磁导率，$\sigma$ 是电导率；在导电介质中 $\mathbf J$ 通常指欧姆传导电流密度。相应的微分形式为

$$
\boxed{\
\begin{aligned}
\nabla\times\mathbf E&=-\frac{\partial\mathbf B}{\partial t},
&\nabla\times\mathbf H&=\mathbf J+\frac{\partial\mathbf D}{\partial t},\\
\nabla\cdot\mathbf D&=\rho, &
\nabla\cdot\mathbf B&=0.
\end{aligned}\ }
$$

四行分别对应：法拉第感应定律、安培–麦克斯韦定律、高斯电场定律、无磁荷的高斯磁场定律。其中第三式从库仑定律推出，但原书说明它对任意快速变化的场仍成立；第二式的位移电流项则使得前两式与电荷守恒相容。

### 遇到界面时，微分形式要换成跃变条件

地层模型通常由电导率分片均匀的区域组成。$\sigma$ 在界面处突变，$\mathbf J=\sigma\mathbf E$ 也随之不连续，微分方程的经典意义需要重新说明。把积分形式应用于跨界面、厚度趋于零的小扁盒和窄回路，得到

| 场量 | 跨界面条件 | 物理原因 |
| --- | --- | --- |
| 切向电场 $\mathbf E_t$ | $\hat{\mathbf n}\times(\mathbf E_2-\mathbf E_1)=\mathbf0$ | 磁通面积趋于零，法拉第定律的界面形式 |
| 切向磁场 $\mathbf H_t$ | $\hat{\mathbf n}\times(\mathbf H_2-\mathbf H_1)=\mathbf0$（无法向自由面电流） | 安培环路包围的电流面积趋于零 |
| 法向磁感应 $\mathbf B_n$ | $B_n^{(1)}=B_n^{(2)}$ | 无磁荷，磁通管连续 |
| 法向电位移 $\mathbf D_n$ | $D_n^{(2)}-D_n^{(1)}=\Sigma$ | 界面上存在自由面电荷 |

在下面讨论的导电准静态近似里，$J_n^{(1)}=J_n^{(2)}$ 经常比 $\mathbf D$ 的条件更直接有用。注意这些是同一组方程的“表面版本”，不是新的独立物理假设。

### 只有方程还不够

原书特意用一段篇幅说明定解条件。理想化点源或偶极子会在源点给出无穷大的场，所以方程只在源以外的区域使用；在包围源的小曲面附近，总场必须趋近给定源产生的一次场。此外，无穷远处场必须适当衰减；若求瞬变场，在阶跃时刻还要满足由法拉第定律积分得到的初始条件（[第 05 篇](/logging/ch01-05-induction-loop.html#early-time)已给出导电环版本）。因此一个边值问题的完整描述是：**场方程 + 源条件 + 无穷远条件 + 界面条件（+ 瞬变问题的初值）**。

<a id="homogeneous-wave"></a>

## 从一阶方程组到二阶方程

在研究由均匀介质组成的区域内部，$\sigma,\mu,\varepsilon$ 为常数，体积内没有自由电荷，因此 $\nabla\cdot\mathbf E=0$、$\nabla\cdot\mathbf H=0$。对第一式取旋度并代入第二式，利用

$$
\nabla\times\nabla\times\mathbf E
=\nabla(\nabla\cdot\mathbf E)-\nabla^2\mathbf E
=-\nabla^2\mathbf E,
$$

得到

$$
\boxed{\
\nabla^2\mathbf E
-\mu\sigma\frac{\partial\mathbf E}{\partial t}
-\mu\varepsilon\frac{\partial^2\mathbf E}{\partial t^2}=0\ },
$$

对 $\mathbf H$ 也有完全相同形式的方程。这是有耗介质中的**电报方程**。它保留了三个物理效应：空间扩散（拉普拉斯项）、欧姆损耗（一阶时间导数）、位移电流所支持的波动（二阶时间导数）。后面所有近似，都可以看成在这三项之间做取舍。

<a id="three-regimes"></a>

## 三种 regime：静场、准静态与全波

| 情形 | 保留/删去的项 | 关键方程或结论 | 适用图像 |
| --- | --- | --- | --- |
| 静场 $\partial_t=0$ | 无时间导数 | $\nabla\times\mathbf E=0$，$\nabla\times\mathbf H=\mathbf J$ | 电场由电荷决定，磁场由稳恒电流决定，两者解耦 |
| 准静态 $\partial\mathbf D/\partial t$ 可略 | 保留法拉第感应，删去安培定律中的位移电流 | $\nabla\times\mathbf E=-\partial\mathbf B/\partial t$，$\nabla\times\mathbf H=\mathbf J$ | 磁场由瞬时电流决定；电场由电荷与变化磁场共同决定；场按扩散进入导体 |
| 完整谐波场 | 全保留 | $k^2=i\sigma\mu\omega-\omega^2\varepsilon\mu$ | 既有扩散又有波传播，位移电流不可忽略时使用 |

对于静态场，原书展示了一个很有用的分离：先由电荷问题求出 $\mathbf E$，再算 $\mathbf J=\sigma\mathbf E$，最后由 $\nabla\times\mathbf H=\mathbf J$ 或毕奥–萨伐尔求 $\mathbf H$。磁准静态场中，磁场一侧几乎仍像静磁场，只是源电流随时间变；电场一侧则多出了法拉第项：

$$
\mathbf E=\mathbf E^{\rm C}+\mathbf E^{\rm ind}.
$$

两部分通过“电流产生磁场、变化磁场产生电场”的循环相互耦合。

### 准静态到底忽略了什么

在安培定律中忽略 $\partial\mathbf D/\partial t$，物理上意味着：

1. 在导电介质里，传导电流密度远大于位移电流密度，即 $\omega\varepsilon\ll\sigma$；
2. 源的频率或观测时间尺度远慢于电磁场以光速穿过研究区域所需的时间，**场的传播延迟可以忽略**，发射线圈的电流一改变，周围磁场就按瞬时值重排。

作为数量级检查，取 $f=20\ \mathrm{kHz}$、$\varepsilon_r\approx10$、$\rho_{\rm r}=100\ \Omega\cdot\mathrm m$，则 $\omega\varepsilon/\sigma\approx10^{-3}\ll1$。当地层更导电或频率更低时，这个比值更小。原书把**介电测井** 列为例外：它正是有意利用高频下的位移电流与介电常数信息，因此必须回到完整方程。

> **⭐ 扩散不是波动**
>
> 删去二阶时间导数后，齐次导电区域内的场方程为
>
> $$
> \nabla^2\mathbf E=\mu\sigma\frac{\partial\mathbf E}{\partial t},
> \qquad
> \nabla^2\mathbf H=\mu\sigma\frac{\partial\mathbf H}{\partial t}.
> $$
>
> 这是扩散方程，与热传导在数学上同类：扰动会传播进介质，但幅度随距离衰减，且没有无耗波动方程那样有限速度的波前。感应测井的“趋肤效应”“传播效应”“早期—晚期扩散”，都应在扩散而非波动的语言里理解。

<a id="phasor"></a>

## 谐波场与复振幅

稳态正弦场可以用复振幅表示。取

$$
\mathbf E(\mathbf r,t)=\Re\{\hat{\mathbf E}(\mathbf r)e^{i\omega t}\},
\qquad
\mathbf H(\mathbf r,t)=\Re\{\hat{\mathbf H}(\mathbf r)e^{i\omega t}\}.
$$

时间导数 $\partial_t$ 变成乘以 $i\omega$，于是准静态谐波方程为

$$
\nabla\times\hat{\mathbf E}=-i\omega\mu\hat{\mathbf H},
\qquad
\nabla\times\hat{\mathbf H}=\sigma\hat{\mathbf E}.
$$

（在分区均匀介质内部还可写 $\nabla\cdot\hat{\mathbf E}=0$、$\nabla\cdot\hat{\mathbf H}=0$。）消去其中一个场，得到同一形式的**亥姆霍兹方程**

$$
\nabla^2\hat{\mathbf E}-k^2\hat{\mathbf E}=0,
\qquad
\nabla^2\hat{\mathbf H}-k^2\hat{\mathbf H}=0,
\qquad
k^2=i\sigma\mu\omega.
$$

完整方程中则有 $k^2=i\sigma\mu\omega-\omega^2\varepsilon\mu$；准静态把它中的 $-\omega^2\varepsilon\mu$ 项删掉。复振幅把幅值和相位一起编码：解出一个复数场后，模给出振幅，辐角给出相对参考信号的相位。对多个频率求解再作傅里叶合成，就能得到任意时间波形。

<a id="skin-depth"></a>

## 趋肤深度：扩散在多长的距离上完成

准静态波数可以写成

$$
k=(i\sigma\mu\omega)^{1/2}
=\frac{1+i}{\delta},
\qquad
\boxed{\
\delta=\sqrt{\frac{2}{\omega\mu\sigma}}
=\sqrt{\frac{\rho_{\rm r}}{\pi f\mu}}\ }.
$$

$\delta$ 称为**趋肤深度** （原书用 $h$ 表示）。在良导体或准静态近似下，平面场向内传播的形式含因子 $e^{-z/\delta}$：每深入一个 $\delta$，振幅衰减为原来的 $e^{-1}$，相位也累积约 1 rad。它不是“场只能存在到 δ”，而是一个特征尺度。$\delta$ 随频率升高、电导率升高或磁导率升高而减小。

对非磁性介质取 $\mu=\mu_0=4\pi\times10^{-7}\ \mathrm{H/m}$，有便捷的工程估算

$$
\delta\approx503\sqrt{\frac{\rho_{\rm r}}{f}}\ \mathrm m
\qquad(\rho_{\rm r}\text{ 取 }\Omega\cdot\mathrm m,\ f\text{ 取 Hz}).
$$

例如取 $f=20\ \mathrm{kHz}$（这里仅作数量级示例）：

| 地层电阻率 $\rho_{\rm r}$ | 趋肤深度 $\delta$ |
| ---: | ---: |
| $1\ \Omega\cdot\mathrm m$ | $\approx3.6\ \mathrm m$ |
| $10\ \Omega\cdot\mathrm m$ | $\approx11.3\ \mathrm m$ |
| $100\ \Omega\cdot\mathrm m$ | $\approx35.6\ \mathrm m$ |

这组数字传达了两个测井直觉：高电导率地层把电流和场压缩在更薄的靠近源/界面的层里；频率越高，这种压缩越强。它与[第 05 篇](/logging/ch01-05-induction-loop.html#early-time)的阶跃结果是同一件事的两面：**高频的趋肤电流层，就是早期瞬变中的表面屏蔽电流。**

<figure class="reading-figure">
  <img src="/images/logging/ch01-skin-depth.svg" alt="不同趋肤深度下，归一化场振幅随深度指数衰减的三条曲线；曲线与 e 的负一次方水平线交点对应各自趋肤深度。" width="900" height="390">
  <figcaption><span>图 4</span> 扩散进入导体时振幅按 $e^{-z/\delta}$ 衰减的示意。频率越高或电导率越高，$\delta$ 越小，曲线下降越陡；纵轴为归一化振幅。</figcaption>
</figure>

<a id="potentials"></a>

## 原书为什么还要引入两种矢势

直接解三个分量的场方程并不总是最方便。原书在 §1.5 末尾重提磁矢势，并区分两种辅助势：

- **磁型矢势** $\mathbf A^*$：定义 $\mathbf E=\nabla\times\mathbf A^*$，适合由不接地线圈或磁偶极子作一次源的感应问题。取规范 $\nabla\cdot\mathbf A^*=-i\omega\mu\varphi$ 后，$\mathbf A^*$ 满足与场相同的亥姆霍兹方程，电场和磁场都可由它求导得到。
- **电型矢势** $\mathbf A$：定义 $\mathbf H=\nabla\times\mathbf A$，适合有接地电极、由导线注入电流的问题。取规范 $U=(1/\sigma)\nabla\cdot\mathbf A$ 后，$\mathbf A$ 也满足同一亥姆霍兹方程，而

$$
\mathbf H=\nabla\times\mathbf A,\qquad
\mathbf E=-i\omega\mu\mathbf A+\frac1\sigma\nabla(\nabla\cdot\mathbf A).
$$

“磁型”和“电型”只是辅助势的定义与规范选择，并不意味着存在磁荷或两种不同的电场。原书最后的提醒很重要：若场同时由感应电流和电荷产生，一般需要两种势共同描述；但感应测井理论中最核心的情形，可以由**磁型矢势** $\mathbf A^*$ 推出。初读时完全可以先跳过势函数的具体分量公式，只保留这个判断：**发射线圈是磁偶极子，轴上的纯感应问题用 $\mathbf A^*$ 最自然。**

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **麦克斯韦方程组的积分形式普适，微分形式要求场可微。** 地层界面处应使用切向/法向跃变条件，而不能在界面上直接对突变分量求导。
2. **准静态 = 保留法拉第感应，删去位移电流。** 方程从电报方程退化为扩散方程；磁场只由瞬时传导电流决定，电场有电荷与感应两个来源，传播延迟被忽略。
3. **复波数与趋肤深度把扩散定量化。** $k^2\simeq i\sigma\mu\omega$，$k=(1+i)/\delta$，$\delta=\sqrt{2/(\omega\mu\sigma)}$；高频或高电导率使场集中在源和界面附近。

最后一篇转向“我们究竟测到什么”。复振幅的实部与虚部、模与相位、频率响应与阶跃瞬变，看起来是六种曲线，其实受到同一组解析关系约束。

> **继续阅读** → [07｜相位、频谱与时间响应](/logging/ch01-07-response-relations.html)，或回到[本章概念地图](/logging/#concept-map)。
