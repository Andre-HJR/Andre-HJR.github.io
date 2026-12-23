# HJR 技术笔记

> 把复杂的技术，写成可复用的笔记。

[Andre-HJR](https://github.com/Andre-HJR) 的个人技术博客，使用 **Hexo 8 + NexT 8（Gemini 方案）** 重新构建，以简体中文为主要语言。站点发布地址：[https://andre-hjr.github.io/](https://andre-hjr.github.io/)。

内容涵盖 C 语言、C#、Rust、DSP、ESP32、Flutter、Fortran、射频工程、Scala，以及从统计缺失数据视角整理的半监督学习笔记；另设「读书 PART」，按书归档正在精读的技术书，目前上架《感应测井原理》《介电测井理论》与《统计推断》。

## 重构概览

本站由原来的 **Sphinx / reStructuredText 文档站（HJR Docs）** 重构而来：

- **116 篇内容**：原有 83 篇文章完整迁移为 Markdown，发布日期、更新日期取自原 Git 历史；新增 14 篇中文读书笔记——《Principles of Induction Logging》第一章 7 篇、《Principles of Dielectric Logging Theory》第一章 7 篇；另新增 Rust 语言专栏「异步编程」板块 3 篇——《Async Rust》第 1–3 章整理笔记，以及《Statistical Inference》第 1–4 章 16 篇中文读书笔记。
- **保留旧文章 URL**：例如 `/c/01-introduction.html`、`/c/11-project-xtf-core.html`、`/statistics/ssl/01-introduction.html`，以及 `/c/`、`/csharp/` 等专栏入口。
- **全新中文界面**：首页、10 个技术专栏目录页、读书 PART 与书内章节导读、项目页、归档、标签与「关于」页；主题内置菜单、搜索、阅读进度等文案统一为中文。
- **「关于」页结合 GitHub 公开资料**：展示公开显示名、所在地、加入年份、公开/原创仓库数量与代表项目，所有数字注明快照时间（2026-12-19）。
- **不改写技术内容**：reStructuredText 的标题、列表、表格、提示框、代码块、公式与行内代码按原意转为 Markdown；仅修正公式分组、日期时区等渲染问题，并人工润色了文章摘要。
- **更适合中文技术阅读**：青瓷绿 + 暖纸色视觉系统、舒适的行宽、三档响应式布局、跟随系统的深色模式、宽表格横向滚动与公式溢出保护。
- **构建期 MathJax**：公式在 `hexo generate` 时渲染为内联 SVG，不依赖浏览器端 MathJax/KaTeX CDN。
- **本地全文搜索**：NexT 搜索入口（右上角或菜单的「搜索」，桌面可按 `Ctrl/Cmd + K`），索引文件为 `search.xml`，无第三方服务。
- **资源自托管**：样式、脚本、Font Awesome 图标字体与头像均从本站加载，不请求外部字体、统计或追踪脚本。
- **读书笔记有自己的导航**：专栏总览 `/categories/` 下方设有「读书 PART」，顶部导航「读书」进入 `/reading/` 书架。三本书分别以 `/logging/`、`/dielectric/`、`/statistics/inference/` 为导读：前两本均为单章 7 篇（5 步主线、7 站阅读路线、四视角概念地图、8 张速查卡）；新上架的《统计推断》覆盖原书第 1–4 章共 16 篇，按四章分组，配有 5 步概率链、四视角概念地图、12 张速查卡、下一程预告与 PDF 页码定位说明。每本书的每篇笔记都有顶部进度条和底部前后篇导航；介电测井导读另设五站“从静电场走向介电测井”路线，明确区分第一章已讲内容与后续复介电常数、Maxwell–Wagner 等章节预告。
- **Rust 语言专栏与异步编程板块**：`/rust/` 以「异步编程」为第一个学习板块，按“I/O 并发 → Future 与 Waker → 自建任务队列”编排 3 篇系列笔记，保留原书章节坐标、原创示意图、顶部进度条与底部前后篇导航。

## 技术栈

| 组件 | 版本 / 说明 |
| --- | --- |
| Node.js | `>= 20.19.0`（开发与 CI 使用 Node 24） |
| 包管理器 | pnpm `11.28.5` |
| 静态站点 | Hexo `8.1.2`、`hexo-renderer-marked`、`hexo-server` |
| 主题 | NexT `8.29.1`（Gemini），源码位于 `themes/next/` 以便定制 |
| 公式 | `hexo-filter-mathjax 0.11.1`（服务端 SVG） |
| 搜索 / SEO | `hexo-generator-searchdb`、`hexo-generator-sitemap` |
| 验收 | `tools/verify-site.mjs` + `playwright-core`（调用本机 Chrome/Chromium） |

## 本地开发

```bash
# 1. 安装依赖（hexo-util 的构建许可已写入 pnpm-workspace.yaml）
pnpm install

# 2. 启动本地预览，默认 http://localhost:4000
pnpm run server

# 3. 生产构建，生成 public/
pnpm run build

# 4. 验收：静态检查 + 无头浏览器检查
pnpm run check
```

说明：

- `pnpm run clean` 清理 `public/` 与缓存数据库。
- `pnpm run check -- --static-only` 只做静态检查，不启动浏览器。
- 浏览器检查会自动寻找本机 Chrome/Edge；Linux 下可用 `CHROME_PATH=/usr/bin/google-chrome pnpm run check` 指定路径。若找不到浏览器，脚本会跳过浏览器部分并提示，不影响静态检查结果。
- 首次在有网络的机器上安装依赖后即可离线开发与构建；生成的页面运行时不需要外网资源。

## 目录结构

```text
.
├── .github/workflows/deploy.yml   # push main → 构建并部署 GitHub Pages
├── _config.yml                    # Hexo 站点配置、搜索/公式/站点地图
├── _config.next.yml               # NexT 主题配置（配色、菜单、代码块、深色模式等）
├── package.json / pnpm-lock.yaml
├── pnpm-workspace.yaml            # pnpm 11 构建许可与依赖提升设置
├── scripts/
│   ├── fix-search-urls.js         # 修正 Hexo 8 下搜索索引的双斜杠 URL
│   └── protect-math.js            # 渲染前保护公式，防止被 Markdown 误解析
├── tools/verify-site.mjs          # 构建产物自动化验收
├── source/
│   ├── _posts/                    # 116 篇 Markdown 笔记（83 篇旧文 + 14 篇测井读书笔记 + 3 篇 Rust 异步笔记 + 16 篇统计推断笔记）
│   ├── _data/
│   │   ├── sections.yml           # 10 个技术专栏的标题、简介、配色、图标字与可选学习板块
│   │   ├── reading.yml            # 读书 PART 的书架、封面文案与三层用法
│   │   ├── induction.yml          # 《感应测井原理》第一章：路线、概念图与速查表
│   │   ├── dielectric.yml         # 《介电测井理论》第一章：路线、速查表与后续章节路线
│   │   ├── inference.yml          # 《统计推断》第 1–4 章：四章分组路线、概念地图、速查表与下一程预告
│   │   ├── projects.yml           # 7 个精选开源项目（GitHub 仓库 + README 整理）
│   │   └── github.yml             # GitHub 公开资料快照
│   ├── about/index.md             # /about/，使用 layout: about
│   ├── projects/index.md          # /projects/，使用 layout: projects
│   ├── categories/index.md        # /categories/，使用 layout: columns
│   ├── reading/index.md           # /reading/，读书 PART 书架，使用 layout: reading
│   ├── logging/index.md           # /logging/，感应测井第一章导读，使用 layout: logging
│   ├── dielectric/index.md        # /dielectric/，介电测井第一章导读，使用 layout: dielectric
│   ├── statistics/inference/index.md  # /statistics/inference/，统计推断第 1–4 章导读，使用 layout: inference
│   ├── tags/index.md              # /tags/
│   ├── c| csharp| rust| ...       # 各专栏 /<section>/ 的落地页数据
│   ├── css/site.css               # 站点定制视觉（不修改主题构建链）
│   ├── js/site.js                 # 宽表格滚动容器等渐进增强
│   └── images/                    # GitHub 头像、Open Graph 封面、自定义图标；logging/、dielectric/、rust/、statistics/inference/ 为原创示意图
└── themes/next/                   # 基于 NexT 8.29.1 的内置主题源码
```

## 日常写作

```bash
pnpm run new "文章标题"
```

新文章会生成在 `source/_posts/`。一篇适合本博客的完整 front matter 示例：

```yaml
---
title: "文章标题"
date: 2026-12-20 09:00:00
updated: 2026-12-20 09:00:00
categories:
  - "C 语言"
tags:
  - "C 语言"
  - "指针"
description: "用于首页/目录卡片与 SEO 的一段中文摘要。"
permalink: "c/新文章.html"
mathjax: false      # 含公式时改为 true
order: 13           # 在所属专栏目录中的排序
toc: true
---
```

- 普通技术文章默认只写一个分类，且它必须与 `source/_data/sections.yml` 的 `category` 一致，才会出现在对应专栏目录页。层级分类按父级到子级逐行写出：Rust 异步文章使用 `Rust 语言` → `异步编程`，并设置 `section_group: "async"`，由 `sections.yml` 中 Rust 专栏的 `groups` 渲染成「异步编程」学习板块；读书笔记使用 `读书` → `感应测井原理`、`读书` → `介电测井理论` 或 `读书` → `统计推断`。`sections.yml` 登记 10 个技术专栏，读书笔记由 `reading.yml`、各书的导读页与 `_data` 文件单独组织。
- 新增或调整读书笔记时，文章分别放在 `source/_posts/logging/`、`source/_posts/dielectric/` 或 `source/_posts/statistics/inference/`；Rust 异步系列放在 `source/_posts/rust/`。它们使用 `series_key`、`series_order`、`series_category`、`series_title`、`series_hub`、`series_source` 等 front matter 字段，顶部进度导航与底部前后篇导航共用同一套模板，按系列自动读取（两位数篇目会自动补成两位编号）；Rust 系列与统计推断系列另用 `series_hub_cta`、`series_nav_label`、`series_route_anchor`、`series_start_cta`、`series_finish_href`、`series_finish_cta` 等可选字段定制文案与锚点。新书还需在 `reading.yml` 中加入书架卡片，并更新对应 `_data` 文件的路线、概念链接与篇数。
- 若希望保持文章地址稳定，请显式写 `permalink`；旧文地址均沿用原 Sphinx 的 `.html` 路径。
- **公式**：行内写 `$...$`，块级写 `$$ ... $$`，并将 front matter 的 `mathjax` 设为 `true`。`scripts/protect-math.js` 会在 Markdown 解析前保护公式，随后由 `hexo-filter-mathjax` 渲染为 SVG。标题里不要写 `$...$`（公式占位符会进入标题锚点与目录）；过长的行内公式在移动端可能溢出，优先拆成行间公式或改写为更短的式子。
- **代码块**：使用带语言标注的围栏代码块（如 ```` ```c ````）；NexT 自动提供复制按钮。若在代码块上方加 `<p class="code-caption">文件名</p>`，会显示为带青绿色圆点的文件名标题。
- **提示框**：沿用迁移后的引用块格式，如 `> **💡 提示**`、`> **⚠️ 注意**`、`> **⭐ 重点**`，视觉上呈现为青绿边线的 callout。
- **表格**：普通 GFM 表格即可，页面加载后 `source/js/site.js` 会把宽表格包进可横向滚动区域。

### 更新个人资料

- GitHub 统计、所在地与显示名：编辑 `source/_data/github.yml`，同时更新 `profile.snapshot`。这些是 2026-12-19 的公开数据快照，不是实时请求。
- 首页/项目页展示的项目：编辑 `source/_data/projects.yml`。`featured: true` 控制项目页与关于页（6 个），`home_featured: true` 控制首页（3 个）。
- 「关于」页的叙述文字位于 `themes/next/layout/about.njk`；新增或调整关注方向时请同步修改。

## 主题定制说明

`themes/next/` 是随仓库发布的 NexT 8.29.1 定制副本（并非运行时从 npm 安装的只读主题）。相对上游的主要改动：

| 文件 | 作用 |
| --- | --- |
| `layout/index.njk` | 全新首页：Hero、主题插画、10 个技术专栏卡片、精选项目、最近更新、关于 CTA |
| `layout/docs.njk` / `columns.njk` | 技术专栏目录页（支持 `groups` 分组学习板块，Rust 的「异步编程」板块由此渲染）/ 专栏总览（含独立的「读书 PART」书架） |
| `layout/reading.njk` / `layout/logging.njk` / `layout/dielectric.njk` / `layout/inference.njk` | 读书 PART 独立书架 / 感应测井第一章导读：物理链、路线、概念地图、速查表 / 介电测井第一章导读：静电场主线、四视角概念图、后续章节路线 / 统计推断第 1–4 章导读：四章分组路线、概率链、概念地图、12 张速查卡与下一程预告 |
| `layout/projects.njk`、`about.njk` | 项目页与中文「关于」页 |
| `layout/archive.njk` | 更简洁的中文归档页头部 |
| `layout/_partials/site/project-card.njk` | 首页、项目页、关于页共用的项目卡片 |
| `layout/_partials/site/reading-card.njk` | 专栏总览与读书 PART 共用的书籍卡片；按分类动态统计篇数，以 `--book-accent` 区分主题色 |
| `layout/_partials/post/chapter-context.njk` / `chapter-pager.njk`、`layout/_macro/post.njk` | 读书系列与 Rust 异步系列共用的文章顶部进度导航、底部上一篇/下一篇；按 `series_key`、`series_hub` 条件渲染，可选文案字段不影响普通文章 |
| `layout/_partials/head/head-unique.njk`、`layout/_layout.njk` | 加载 `site.css` 与 `site.js` |
| `languages/zh-CN.yml` | 中文导航与按钮文案（「专栏」「项目」「文章」等） |
| `scripts/events/lib/vendors.js` | 只自托管实际使用的 Font Awesome 与搜索运行时，不输出无用的大型第三方包 |

样式优先写在站点自己的 `source/css/site.css`，避免直接改主题的 Stylus 源。升级 NexT 时，建议在独立分支对比上述模板文件的差异后再合并。

## 部署到 GitHub Pages

部署由 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 完成：

1. 推送到 `main` 分支（或在 Actions 页手动运行工作流）。
2. `pnpm install --frozen-lockfile` → `pnpm run build` 生成 `public/`。
3. `actions/upload-pages-artifact` 上传静态产物，`actions/deploy-pages` 发布。

仓库的 **Settings → Pages → Build and deployment → Source** 需选择 **GitHub Actions**。工作流无需 `gh-pages` 分支，也不需要提交 `public/`。

## 验收脚本

`pnpm run check` 当前覆盖：

- 116 篇源笔记都有固定链接且生成成功；10 个技术专栏页的条目数量与文章分类一致。
- 「读书 PART」与两级分类：`/reading/` 书架和 `/categories/` 内嵌的读书区都展示《感应测井原理》《介电测井理论》与《统计推断》；14 篇测井笔记与 16 篇统计推断笔记分别属于 `读书 / 感应测井原理`、`读书 / 介电测井理论`、`读书 / 统计推断`，各书的章节导读、顶部进度条、底部前后篇、概念深链均逐项校验。介电测井额外校验 5 步主线、五站后续章节路线与 3 幅原创 SVG；统计推断额外校验四章分组、5 步概率链、4 张概念地图卡、12 张速查卡、4 个下一程预告、PDF 页码说明与 16 幅原创 SVG。
- Rust 语言专栏：`/rust/` 展示「异步编程」板块、3 篇系列笔记、三步学习路线与原书来源；3 篇笔记归入 `Rust 语言 / 异步编程`，系列前后导航、3 幅原创 SVG、搜索索引与站点地图均逐项校验。
- 首页、项目页、关于页关键内容与 GitHub 公开链接；所有页面为 `zh-CN` 且标题为中文。
- 303 个 HTML、343 个站内链接/资源引用、2786 个 MathJax 容器；无缺失资源、无公式错误节点、无未渲染的 Markdown 加粗标记、无未还原占位符。
- 搜索索引 116 条且 URL 正确；站点地图 302 个地址全部存在；`robots.txt` 指向站点地图。
- 浏览器验证（1440px 桌面、390px 移动端、浅色/深色模式）：无控制台/请求错误、无横向溢出、图标与四组原创 SVG 全部加载、从「读书」→三本书的章节导读→正文→下一篇→概念地图的导航可点击、从 Rust 专栏进入「异步编程」板块→正文→下一篇→返回板块的导航可点击、中文搜索「测井」有结果且可打开、代码块复制成功、移动端公式不溢出。

## 迁移备注

- 重构前的 Sphinx 配置与全部 `.rst` 源文件位于 Git 历史中重构前的提交 `8ae098b`，可随时用 `git show 8ae098b:<路径>` 找回。
- 原 `conf.py` 中的 Sphinx 插件（MyST、sphinx-design、sphinx-copybutton 等）不再使用；对应能力由上述 Hexo 插件、NexT 与站点定制样式替代。
- NexT 主题遵循其原始 AGPL-3.0 许可（见 `themes/next/LICENSE.md`）；文章与个人资料内容的权利归原作者所有。
