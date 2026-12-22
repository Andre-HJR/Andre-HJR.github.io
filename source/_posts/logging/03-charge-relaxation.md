---
title: "导体里的电荷从哪里来：弛豫、界面与位移电流"
date: 2026-12-21 21:14:00
updated: 2026-12-21 21:14:00
categories:
  - "读书"
  - "感应测井原理"
tags:
  - "感应测井"
  - "电磁场"
  - "电荷守恒"
  - "读书笔记"
description: "电荷守恒加上欧姆定律，会让导体中的自由电荷以飞秒到纳秒量级弛豫；而界面上的电荷却能稳定存在。位移电流正是从两条定律的矛盾中长出来的。"
permalink: "logging/ch01-03-charge-relaxation.html"
mathjax: true
order: 3
toc: true
series_key: "pil-ch01"
series_order: 3
series_title: "感应测井原理 · 第一章读书笔记"
series_hub: "/logging/"
series_category: "感应测井原理"
series_source: "原书 §1.3 · pp. 52–66"
---

前两篇讨论的是不随时间变化的场。一旦场开始振荡或关断，新的问题就出现了：**导体内部还能积累多少电荷？界面上的电荷还来得及重新分布吗？** 原书用电荷守恒这一条公设同时回答了这两个问题，并顺带指出了经典安培定律在时变情形下的缺口。

> **阅读坐标**
>
> 对应原书第一章 §1.3，pp. 52–66。这一节原书用符号 $\delta$ 表示体电荷密度；为避免和变分符号、趋肤深度混淆，本笔记统一用 $\rho$ 表示自由体电荷密度，用 $\delta$ 表示趋肤深度。

<a id="charge-conservation"></a>

## 电荷守恒：从闭合面到界面

取任意闭合曲面 $S$，包围体积 $V$，内部总电荷为 $Q$。单位时间穿出 $S$ 的净电荷通量，只能来自 $V$ 内电荷的减少：

$$
\oint_S\mathbf J\cdot d\mathbf S=-\frac{dQ}{dt},
\qquad
Q=\int_V\rho\,dV.
$$

对固定体积应用高斯散度定理，得到微分形式

$$
\nabla\cdot\mathbf J=-\frac{\partial\rho}{\partial t}.
$$

若界面上有面电荷 $\Sigma$，法向从侧 1 指向侧 2，把高斯定理用于一个跨界面的小扁盒可得

$$
\hat{\mathbf n}\cdot(\mathbf J_2-\mathbf J_1)
=-\frac{\partial\Sigma}{\partial t}.
$$

这就是原书列出的电荷守恒的四种形式中的三个：积分、微分、界面版本；第四个形式用于节点电流，即基尔霍夫电流定律。稳恒时所有时间导数为零，于是 $\nabla\cdot\mathbf J=0$、$J_n^{(1)}=J_n^{(2)}$；这正是上一篇所依赖的稳恒条件。

<a id="volume-relaxation"></a>

## 体电荷的弛豫：为什么均匀导体内部留不住电荷

现在允许场随时间变化，但暂设介质性质与时间无关，并且本构关系是欧姆定律 $\mathbf J=\sigma\mathbf E$。把它代入电荷守恒：

$$
\nabla\cdot(\sigma\mathbf E)
=\sigma\nabla\cdot\mathbf E+\mathbf E\cdot\nabla\sigma
=-\frac{\partial\rho}{\partial t}.
$$

再用 $\rho=\varepsilon_0\nabla\cdot\mathbf E$，得到原书的核心方程

$$
\frac{\partial\rho}{\partial t}
+\frac{\rho}{\tau_0}
=-\mathbf E\cdot\nabla\sigma,
\qquad
\boxed{\ \tau_0=\frac{\varepsilon_0}{\sigma}=\varepsilon_0\rho_{\rm r}\ }.
$$

这里 $\rho_{\rm r}$ 是电阻率。若介质均匀，或电场恰好处处垂直于 $\nabla\sigma$，右端为零，方程只剩衰减项：

$$
\rho(t)=\rho_0e^{-t/\tau_0}.
$$

时间常数 $\tau_0$ 只由介电常数和电导率决定。原书给出的量级是：电阻率 $\rho_{\rm r}=100\ \Omega\cdot\mathrm m$ 时，

$$
\tau_0\approx 8.85\times10^{-10}\ \mathrm s\approx 0.9\ \mathrm{ns}.
$$

而对良导体，这个时间更短。换言之，若在均匀导体内部放入一团净自由电荷，它会在远短于测井仪器任何采样时刻的时间内被周围载流子重新分布或输运走。在电测井常用的激励方式下，初始体电荷又近似为零，因此**在均匀区域，准静态阶段几乎没有净体电荷**。

但如果 $\mathbf E\cdot\nabla\sigma\neq0$，右端是一个持续工作的“源项”。当观测时间远大于 $\tau_0$，或谐波角频率满足 $\omega\tau_0\ll1$ 时，可以把方程中的 $\partial\rho/\partial t$ 忽略，得到准静态近似

$$
\rho(t)\simeq-\frac{\varepsilon_0}{\sigma}\,
\mathbf E(t)\cdot\nabla\sigma
=-\varepsilon_0\tau_0\,\mathbf E(t)\cdot\nabla\sigma.
$$

注意这里并没有说电荷为零。它说的是：**电荷来得及瞬时跟随电场，其分布几乎就是同一时刻的稳恒分布**。原书还分别用指数衰减场 $\mathbf E=\mathbf E_0e^{-t/\tau}$ 和正弦场 $\mathbf E=\mathbf E_0\sin\omega t$ 验证：只要 $\tau_0$ 远小于场变化的时间尺度，按准静态解出的电荷密度总与瞬时电场“同步”。

<a id="surface-relaxation"></a>

## 界面电荷：小得很快，却不能被忽略

界面情形更微妙。记两侧电导率为 $\sigma_1,\sigma_2$，界面上面电荷密度为 $\Sigma$。联立界面上的电荷守恒与法向场跃变，可以写成

$$
\frac{\partial\Sigma}{\partial t}
+\frac{\Sigma}{\tau_{0s}}
=(\sigma_1-\sigma_2)E_n^{\rm av},
\qquad
\tau_{0s}=\frac{2\varepsilon_0}{\sigma_1+\sigma_2}.
$$

在准静态近似下忽略 $\partial\Sigma/\partial t$，就有

$$
\Sigma\simeq\tau_{0s}(\sigma_1-\sigma_2)E_n^{\rm av}
=2\varepsilon_0\frac{\sigma_1-\sigma_2}{\sigma_1+\sigma_2}E_n^{\rm av},
$$

正好回到第一篇由稳恒电流得到的界面公式。相应地，法向传导电流在准静态近似下保持连续：

$$
J_n^{(1)}\simeq J_n^{(2)}.
$$

原书在这里特别强调了一个容易误解的点：$\partial\Sigma/\partial t$ 很小，**不等于 $\Sigma$ 本身等于零**。只要两侧电导率不同且存在法向电场，面电荷就会存在；它必须存在，才能让法向电流连续、让电场在界面处发生跃变。准静态只允许我们忽略“面电荷还在积累”的那一小段瞬态，而不是忽略已经积累好的那层面电荷。

<figure class="reading-figure">
  <img src="/images/logging/ch01-conductivity-interface.svg" alt="电流从左侧高电导介质流向右侧低电导介质时，界面积累正电荷，法向电流连续而法向电场发生跃变。" width="900" height="380">
  <figcaption><span>图 1</span> 电流由高电导侧流向低电导侧的界面示意：$J_n$ 连续，$E_n$ 跃变，界面上的正电荷由 $\Sigma=2\varepsilon_0(\rho_2-\rho_1)E_n^{\rm av}/(\rho_2+\rho_1)$ 给出。</figcaption>
</figure>

<a id="relaxation-in-logging"></a>

### 放回测井：什么时候电荷项会出现

原书接着用轴对称的接地电流电极与井壁作例子：电极表面、电极供电线表面以及井壁都会出现电荷。对感应测井而言，判断标准是 $\mathbf E\cdot\nabla\sigma$：

- 在**理想的轴上双线圈模型** 中，一次场和地层中的感应电流都沿环向。电导率只沿径向突变，而环向电场没有径向分量，所以 $\mathbf E\cdot\nabla\sigma=0$，在柱形界面上没有电荷积累，场可以只用磁矢势描述。
- 当仪器偏心、井眼不规则、地层倾斜，或使用横向线圈时，电场会切割界面，面电荷出现；此时感应电场积分求出的场还需加上电荷产生的库仑场，问题变成两种来源的叠加。

这也是为什么原书要先用整整一节讨论“导体里的电荷”：**电导率反差不仅改变电流大小，还会重新安排电荷；电荷又反过来改变总电场。**

<a id="displacement-current"></a>

## 安培定律的缺口与位移电流

现在把磁场也放进时变情形。由稳恒电流的毕奥–萨伐尔定律得到的局域关系是

$$
\nabla\times\mathbf H=\mathbf J.
$$

对它取散度，左边恒为零，于是要求 $\nabla\cdot\mathbf J=0$。但电荷守恒说

$$
\nabla\cdot\mathbf J=-\frac{\partial\rho}{\partial t},
$$

一旦电荷密度随时间变化，两者立刻矛盾。原书的做法是在安培关系右边补一个待定矢量 $\mathbf X$：

$$
\nabla\times\mathbf H=\mathbf J+\mathbf X.
$$

取散度并要求满足电荷守恒，同时利用高斯定律

$$
\nabla\cdot\mathbf D=\rho,
\qquad
\mathbf D=\varepsilon\mathbf E,
$$

可令

$$
\mathbf X=\frac{\partial\mathbf D}{\partial t}
\equiv\dot{\mathbf D}.
$$

于是得到安培–麦克斯韦定律（原书所称的第二个麦克斯韦方程）：

$$
\boxed{\
\nabla\times\mathbf H
=\mathbf J+\frac{\partial\mathbf D}{\partial t}\ }
$$

及其积分形式

$$
\oint_L\mathbf H\cdot d\mathbf l
=\int_S\left(\mathbf J+\frac{\partial\mathbf D}{\partial t}\right)\cdot d\mathbf S.
$$

$\partial\mathbf D/\partial t$ 被称为**位移电流密度**。它并不是电荷的定向输运，而是时变电场的贡献，让电流的“账面”在电荷积累时仍然守恒。在绝缘介质或真空中，$\mathbf J=0$，正是这一项让变化的电场能够激发磁场，并使电磁波存在。

> **⭐ 测井里为什么常把它删掉**
>
> 在导电地层中，感应测井使用中低频交流电，传导电流通常远大于位移电流，即 $\omega\varepsilon\ll\sigma$。于是 $\partial\mathbf D/\partial t$ 可以略去，安培定律重新变成 $\nabla\times\mathbf H\simeq\mathbf J$。这不是说电场可以随意变化，而是说磁场在每一时刻几乎只由当时的传导电流决定；场以“扩散”的方式进入地层，而不是以明显的波动方式传播。下一篇从法拉第定律补全电场一侧，然后在 §1.5 把这一近似写成完整的方程组。

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **电荷不会在均匀导体内部久留。** 体电荷按 $\tau_0=\varepsilon_0\rho_{\rm r}$ 弛豫；典型地层电阻率下只有纳秒甚至更短。
2. **界面电荷却可以持续存在。** 非均匀介质中，电荷在弛豫时间之后仍跟随瞬时场；准静态近似下 $J_n$ 连续而 $E_n$ 跃变。
3. **位移电流修补了时变场的电荷守恒。** 完整安培定律是 $\nabla\times\mathbf H=\mathbf J+\partial\mathbf D/\partial t$；忽略后一项就是把测井问题放进准静态框架。

> **继续阅读** → [04｜变化的磁场如何产生电场](/logging/ch01-04-faraday.html)，或回到[本章概念地图](/logging/#concept-map)。
