---
title: "电荷如何塑造电场：库仑定律、通量与边界"
date: 2026-12-21 21:10:00
updated: 2026-12-21 21:10:00
categories:
  - "读书"
  - "感应测井原理"
tags:
  - "感应测井"
  - "电磁场"
  - "库仑定律"
  - "读书笔记"
description: "从库仑定律出发，把电通量、高斯定律、电位和电导率界面上的面电荷串成一条线：电场既要看“源”，也要看介质边界。"
permalink: "logging/ch01-01-electric-field.html"
mathjax: true
order: 1
toc: true
series_key: "pil-ch01"
series_order: 1
series_title: "感应测井原理 · 第一章读书笔记"
series_hub: "/logging/"
series_category: "感应测井原理"
series_source: "原书 §1.1 · pp. 5–34"
---

这是《Principles of Induction Logging》第一章的第一篇读书笔记。原书没有从“仪器”讲起，而是先回到场本身：**电荷怎样产生电场，电流怎样产生磁场，变化的场又怎样彼此激发**。这一篇先处理第一个问题，并为后面理解井眼、地层界面上的电荷做准备。

> **阅读坐标**
>
> 对应 A. A. Kaufman 与 Yu. A. Dashevsky, *Principles of Induction Logging*（Elsevier, 2003）第一章 §1.1，原书 pp. 5–34。以下为中文读书笔记，公式统一采用 SI 记号；推导顺序和物理重点参考原书，并非逐字翻译。

<a id="charge-models"></a>

## 先把电荷“铺开”：四种电荷密度

库仑定律最初描述的是两个**点电荷**。但在测井问题里，电荷可能分布在岩石体积内，也可能集中在井壁或地层界面上。原书用四种理想化模型描述它们：

| 分布 | 记号 | 基本关系 | SI 单位 |
| --- | --- | --- | --- |
| 体电荷 | $\rho$ | $dq=\rho\,dV$ | C/m³ |
| 面电荷 | $\Sigma$ | $dq=\Sigma\,dS$ | C/m² |
| 线电荷 | $\lambda$ | $dq=\lambda\,dl$ | C/m |
| 点电荷 | $q$ | 集中于一点 | C |

这些写法都是“把某一方向压薄”的极限：例如薄层厚度 $h\to0$ 时，保持 $\rho h=\Sigma$ 不变。层越薄，体积密度必然越奇异，但它产生的场在远处仍可以用面密度表示。

这一步对测井很关键。**地层界面不是数学上的零厚度，而是相对于观测尺度足够薄**；因此我们关心的不是界面上每个原子的位置，而是净面电荷密度 $\Sigma$ 及其产生的宏观场。

<a id="coulomb"></a>

## 库仑定律与叠加原理

设在源点 $\mathbf r'$ 附近有电荷元 $dq$，在场点 $\mathbf r$ 观察它产生的电场。记

$$
\mathbf R=\mathbf r-\mathbf r',\qquad R=|\mathbf R|,\qquad \hat{\mathbf R}=\frac{\mathbf R}{R}.
$$

库仑定律给出的电场元为

$$
d\mathbf E(\mathbf r)
=\frac{1}{4\pi\varepsilon_0}\frac{dq}{R^2}\hat{\mathbf R}.
$$

其中真空介电常数 $\varepsilon_0\approx 8.854\times10^{-12}\ \mathrm{F/m}$，而 $1/(4\pi\varepsilon_0)\approx 8.988\times10^{9}\ \mathrm{N\,m^2/C^2}$。对任意电荷分布，叠加原理给出

$$
\mathbf E(\mathbf r)
=\frac{1}{4\pi\varepsilon_0}\int_V
\rho(\mathbf r')\frac{\hat{\mathbf R}}{R^2}\,dV'
+\text{（面、线、点电荷的同类积分之和）}.
$$

电场被定义为“单位试验电荷所受的力”，单位为 V/m。原书特别强调：**如果只讨论由电荷产生的场，并且没有随时间变化的磁场，那么已知电荷分布，场就原则上确定**。但测井反问题恰好相反——我们通常不知道电荷如何分布，只知道地层的电导率等信息。因此需要从库仑定律继续推出不依赖显式电荷分布的场方程。

<a id="gauss"></a>

## 电通量、高斯定律与“界面跃变”

电通量定义为电场穿过曲面的通量：

$$
\Phi_E=\int_S \mathbf E\cdot d\mathbf S=\int_S\mathbf E\cdot\hat{\mathbf n}\,dS.
$$

单个点电荷对任意闭曲面的通量只取决于曲面是否把它包住：包住时为 $q/\varepsilon_0$，在外时为 0。对电荷分布叠加，就得到**高斯定律**

$$
\oint_S \mathbf E\cdot d\mathbf S
=\frac{Q_{\rm enc}}{\varepsilon_0},
\qquad
Q_{\rm enc}=\int_V\rho\,dV.
$$

利用高斯散度定理，在 $\mathbf E$ 可微的地方有微分形式

$$
\nabla\cdot\mathbf E=\frac{\rho}{\varepsilon_0}.
$$

这里最容易忽略的是第三个写法。测井模型中的电导率常常是分片常数，界面两侧的场法向分量并不连续；在界面上，$\nabla\cdot\mathbf E$ 甚至没有定义。对跨界面、厚度趋于零的小扁盒应用积分形式，得到**场跃变条件**

$$
\hat{\mathbf n}\cdot(\mathbf E_2-\mathbf E_1)
=\frac{\Sigma}{\varepsilon_0},
$$

其中 $\hat{\mathbf n}$ 从区域 1 指向区域 2。若界面上没有净面电荷，法向电场才连续；若存在面电荷，电场线会在界面处“折”一下。

> **⚠️ 读公式时别越界**
>
> 积分形式可以跨过带电界面使用；微分形式只适用于场分量可微开的点。后面推导电位方程时会再次遇到同一个限制。这也是为什么边界条件不是附加假设，而是场方程在界面上的“表面版本”。

<a id="conservative-field"></a>

## 静电场是无旋的：路径无关与电位

由库仑定律还可以得到：只由静电荷产生的电场，沿任意闭合路径的环流为零，

$$
\oint_L\mathbf E\cdot d\mathbf l=0,
\qquad
\nabla\times\mathbf E=\mathbf 0.
$$

因此两点之间的电压 $\int_a^b\mathbf E\cdot d\mathbf l$ 与路径无关，并且可以引入标量电位 $U$：

$$
\mathbf E=-\nabla U,
\qquad
\int_a^b\mathbf E\cdot d\mathbf l=U(a)-U(b).
$$

电位的最大优点是它是标量。把 $\mathbf E=-\nabla U$ 代入 $\nabla\cdot\mathbf E=\rho/\varepsilon_0$，得到**泊松方程**

$$
\nabla^2U=-\frac{\rho}{\varepsilon_0},
$$

在无体电荷的区域退化为拉普拉斯方程 $\nabla^2U=0$。原书同时提醒：穿过有面电荷的界面时，电位的法向导数有跃变，但电位本身连续，切向电场也连续：

$$
U_1=U_2,\qquad \hat{\mathbf n}\times(\mathbf E_2-\mathbf E_1)=\mathbf 0.
$$

这三句话可以并排记：**面电荷让 $E_n$ 跳，但让 $U$ 和 $E_t$ 保持连续。**

<a id="steady-current"></a>

## 把库仑定律带进导体：稳恒电流也会“安排”电荷

到这里似乎还只是静电学。原书的转折点是：在导电介质中，电流密度与电场之间由欧姆定律联系，

$$
\mathbf J=\sigma\mathbf E=\frac{\mathbf E}{\rho},
$$

其中 $\sigma$ 是电导率（S/m），$\rho=1/\sigma$ 是电阻率（Ω·m）。稳恒状态下电荷守恒要求

$$
\oint_S\mathbf J\cdot d\mathbf S=0
\quad\Longleftrightarrow\quad
\nabla\cdot\mathbf J=0,
$$

跨过界面则是法向电流连续：$J_n^{(1)}=J_n^{(2)}$。

在电导率连续变化但非均匀的介质里，假设电场来自电荷，则

$$
0=\nabla\cdot(\sigma\mathbf E)
=\sigma\nabla\cdot\mathbf E+\mathbf E\cdot\nabla\sigma,
$$

所以由 $\rho=\varepsilon_0\nabla\cdot\mathbf E$ 得到**体电荷密度**

$$
\rho=-\varepsilon_0\,
\frac{\mathbf E\cdot\nabla\sigma}{\sigma}
=+\varepsilon_0\,
\frac{\mathbf E\cdot\nabla\rho_{\rm r}}{\rho_{\rm r}},
$$

这里为区别电阻率与体电荷密度，把电阻率临时写作 $\rho_{\rm r}$。它说明：在均匀介质内部，稳恒电流下体电荷为零；但当地层电导率沿电场方向发生变化时，就会出现体电荷来维持电流的连续性。

### 界面上的面电荷

现在取一个电导率突变的界面，两侧电阻率分别为 $\rho_1,\rho_2$，法向从区域 1 指向区域 2。联立 $J_n^{(1)}=J_n^{(2)}$、$E_n^{(2)}-E_n^{(1)}=\Sigma/\varepsilon_0$，定义平均法向场 $E_n^{\rm av}=(E_n^{(1)}+E_n^{(2)})/2$，原书得到

$$
\Sigma=-2\varepsilon_0K_{12}E_n^{\rm av},
\qquad
K_{12}=\frac{\sigma_2-\sigma_1}{\sigma_2+\sigma_1}
=\frac{\rho_1-\rho_2}{\rho_1+\rho_2},
$$

等价地，

$$
\Sigma=2\varepsilon_0\,
\frac{\rho_2-\rho_1}{\rho_2+\rho_1}\,E_n^{\rm av},
\qquad |K_{12}|\leq1.
$$

例如电流从高电导侧流向低电导侧时，界面会积累正的面电荷；电荷层产生的附加电场在低电导侧与外场同向、在高电导侧与外场反向，从而保持两侧的法向电流相等，而法向电场不相等。**电荷不是因为“电导率不同”凭空出现，而是为了满足电流连续性被迫重新排列。**

> **⭐ 放回感应测井**
>
> 在理想的井轴对称、线圈位于井轴上的感应测井模型中，一次电场是环绕井轴的方位向涡旋电场，处处与柱形井壁相切，没有法向分量，因此这种界面上不出现面电荷，电场是“纯感应”的。一旦出现仪器偏心、井眼不规则、倾斜地层或横向线圈，界面就可能切割法向电场，电荷项重新登场。理解这一点，才能分清后续哪些模型可以只用磁矢势，哪些必须同时考虑电荷产生的库仑场。

<a id="takeaways"></a>

## 这一节要带走的三件事

1. **电荷是稳恒电场的源。** 库仑定律、叠加原理、电通量共同给出高斯定律的积分、微分和界面三种表述。
2. **由电荷产生的静电场是无旋的。** 因而可以用标量电位 $U$ 描述；切向电场与电位跨界面连续，法向电场在面电荷处跃变。
3. **导电介质中的电荷分布由电流连续性筛选。** 均匀介质内部没有稳恒体电荷；电导率非均匀处有体电荷，电导率突变处可以有面电荷。

下一节把问题从“电荷生电场”翻到“电流生磁场”：一条直导线、一个圆电流环和一个供欧姆电流的接地电极，会给出三种在测井里反复出现的场形。

> **继续阅读** → [02｜电流如何激发磁场](/logging/ch01-02-magnetic-field.html)，或回到[本章概念地图](/logging/#concept-map)。
