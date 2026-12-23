#!/usr/bin/env node
/**
 * HJR 技术笔记 · 构建产物验收
 *
 * 1. 静态检查：文章与路由、栏目、About/GitHub 数据、搜索索引、站点地图、内链与资源。
 * 2. 浏览器检查（可选，本机有 Chrome/Chromium 时自动运行）：
 *    页面零报错、无横向溢出、搜索可用、代码可复制、公式已渲染、深色模式生效。
 *
 * 用法：pnpm run build && pnpm run check
 *       pnpm run check -- --static-only
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// 允许把验证指向独立构建目录，便于在不覆盖现有 public/ 的情况下检查改动。
const PUBLIC = process.env.SITE_DIR ? path.resolve(process.env.SITE_DIR) : path.join(ROOT, 'public');
const POST_SOURCE = path.join(ROOT, 'source', '_posts');
const STATIC_ONLY = process.argv.includes('--static-only');
const EXPECTED_SECTIONS = 10;
const RUST_PERMALINKS = [
  'rust/async/01-why-async.html',
  'rust/async/02-futures-tasks-waker.html',
  'rust/async/03-build-runtime-queues.html',
];
const LOGGING_PERMALINKS = [
  'logging/ch01-01-electric-field.html',
  'logging/ch01-02-magnetic-field.html',
  'logging/ch01-03-charge-relaxation.html',
  'logging/ch01-04-faraday.html',
  'logging/ch01-05-induction-loop.html',
  'logging/ch01-06-maxwell-quasistatic.html',
  'logging/ch01-07-response-relations.html',
];
const DIELECTRIC_PERMALINKS = [
  'dielectric/ch01-01-charge-coulomb.html',
  'dielectric/ch01-02-surface-voltage.html',
  'dielectric/ch01-03-curl-free-field.html',
  'dielectric/ch01-04-gauss-flux.html',
  'dielectric/ch01-05-potential-poisson.html',
  'dielectric/ch01-06-dipole-examples.html',
  'dielectric/ch01-07-double-layer-conductor.html',
];
const INFERENCE_PERMALINKS = [
  'statistics/inference/ch01-01-probability-axioms.html',
  'statistics/inference/ch01-02-counting.html',
  'statistics/inference/ch01-03-conditional-independence.html',
  'statistics/inference/ch01-04-random-variable-cdf.html',
  'statistics/inference/ch02-01-transform-cdf.html',
  'statistics/inference/ch02-02-expectation.html',
  'statistics/inference/ch02-03-moments-mgf.html',
  'statistics/inference/ch02-04-leibniz.html',
  'statistics/inference/ch03-01-discrete-families.html',
  'statistics/inference/ch03-02-continuous-families.html',
  'statistics/inference/ch03-03-exponential-location-scale.html',
  'statistics/inference/ch03-04-inequalities-identities.html',
  'statistics/inference/ch04-01-joint-marginal-conditional.html',
  'statistics/inference/ch04-02-bivariate-transformations.html',
  'statistics/inference/ch04-03-hierarchical-mixtures-covariance.html',
  'statistics/inference/ch04-04-multivariate-inequalities.html',
];
const failures = [];
let passed = 0;

function check(condition, message) {
  if (condition) {
    passed += 1;
  } else {
    failures.push(message);
    console.error(`  ✗ ${message}`);
  }
}

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

function walk(dir, extension, base = dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full, extension, base);
    return entry.name.endsWith(extension) ? [path.relative(base, full).split(path.sep).join('/')] : [];
  }).sort();
}

function unquote(value = '') {
  const trimmed = value.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    try { return JSON.parse(trimmed); } catch { /* fall through */ }
  }
  return trimmed.replace(/^'|'$/g, '');
}

function parseFrontMatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return {};
  const block = match[1];
  const scalar = key => {
    const found = block.match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'));
    return found ? unquote(found[1]) : '';
  };
  const list = key => {
    const found = block.match(new RegExp(`^${key}:[ \\t]*\\r?\\n((?:[ \\t]+-.*(?:\\r?\\n|$))+)`, 'm'));
    if (!found) return [];
    return found[1].split(/\r?\n/).map(line => line.match(/^\s+-\s+(.*)$/)).filter(Boolean).map(m => unquote(m[1]));
  };
  return {
    title: scalar('title'),
    date: scalar('date'),
    updated: scalar('updated'),
    permalink: scalar('permalink'),
    description: scalar('description'),
    layout: scalar('layout'),
    categoryName: scalar('category_name'),
    categories: list('categories'),
    tags: list('tags'),
    order: Number(scalar('order') || 0),
    series_key: scalar('series_key'),
    series_order: Number(scalar('series_order') || 0),
    series_title: scalar('series_title'),
    series_hub: scalar('series_hub'),
    series_hub_cta: scalar('series_hub_cta'),
    series_category: scalar('series_category'),
    series_nav_label: scalar('series_nav_label'),
    series_route_anchor: scalar('series_route_anchor'),
    series_start_cta: scalar('series_start_cta'),
    series_finish_href: scalar('series_finish_href'),
    series_finish_cta: scalar('series_finish_cta'),
    series_source: scalar('series_source'),
    section_group: scalar('section_group'),
    mathjax: scalar('mathjax') === 'true',
    content: raw.slice(match[0].length),
  };
}

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function countMatches(text, regex) {
  return [...text.matchAll(regex)].length;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
};

function startServer() {
  const server = http.createServer((request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
      let relative = pathname.replace(/^\/+/, '');
      if (!relative || relative.endsWith('/')) relative += 'index.html';
      let target = path.resolve(PUBLIC, relative);
      if (target !== PUBLIC && !target.startsWith(PUBLIC + path.sep)) {
        response.writeHead(403);
        response.end('Forbidden');
        return;
      }
      if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
      if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
        response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        response.end('Not found');
        return;
      }
      response.writeHead(200, {
        'Content-Type': MIME[path.extname(target).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      fs.createReadStream(target).pipe(response);
    } catch (error) {
      response.writeHead(500);
      response.end(String(error));
    }
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function browserChecks() {
  let chromium;
  try {
    ({ chromium } = await import('playwright-core'));
  } catch {
    console.log('  ℹ 未安装 playwright-core，跳过浏览器检查。');
    return 0;
  }
  const candidates = [
    process.env.CHROME_PATH,
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  const executablePath = candidates.find(candidate => fs.existsSync(candidate));
  if (!executablePath) {
    console.log('  ℹ 未找到本机 Chrome/Chromium，跳过浏览器检查（可用 CHROME_PATH 指定）。');
    return 0;
  }

  let browserPassed = 0;
  const bcheck = (condition, message) => {
    if (condition) browserPassed += 1;
    else {
      failures.push(message);
      console.error(`  ✗ ${message}`);
    }
  };
  const server = await startServer();
  const base = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await chromium.launch({ executablePath, headless: true });
    const openPage = async (context, route) => {
      const page = await context.newPage();
      const problems = [];
      page.on('console', message => {
        if (message.type() === 'error') problems.push(`console: ${message.text()}`);
      });
      page.on('pageerror', error => problems.push(`pageerror: ${error.message}`));
      page.on('requestfailed', request => problems.push(`requestfailed: ${request.url()}`));
      page.on('response', response => {
        if (response.status() >= 400) problems.push(`HTTP ${response.status()}: ${response.url()}`);
      });
      const response = await page.goto(base + route, { waitUntil: 'networkidle', timeout: 30000 });
      await page.evaluate(() => document.fonts.ready);
      return { page, problems, status: response ? response.status() : 0 };
    };

    // ---------------------------------------------------------- desktop
    const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
    const desktopRoutes = [
      '/', '/about/', '/projects/', '/categories/', '/reading/', '/archives/', '/tags/',
      '/c/', '/c/02-basic-syntax.html', '/c/11-project-xtf-core.html',
      '/rf/03-s-parameters.html', '/statistics/ssl/01-introduction.html',
      '/csharp/09-data-access.html', '/flutter/09-project-bt-mcu-controller.html',
      '/rust/', ...RUST_PERMALINKS.map(permalink => '/' + permalink),
      '/logging/', ...LOGGING_PERMALINKS.map(permalink => '/' + permalink),
      '/dielectric/', ...DIELECTRIC_PERMALINKS.map(permalink => '/' + permalink),
      '/statistics/inference/', ...INFERENCE_PERMALINKS.map(permalink => '/' + permalink),
    ];
    for (const route of desktopRoutes) {
      const { page, problems, status } = await openPage(desktop, route);
      const info = await page.evaluate(() => {
        const body = document.body;
        const icon = document.querySelector('.site-nav .fa-home, .fa');
        return {
          lang: document.documentElement.lang,
          title: document.title,
          width: document.documentElement.scrollWidth,
          viewport: window.innerWidth,
          textLength: body.innerText.trim().length,
          brokenImages: [...document.images].filter(image => !image.complete || image.naturalWidth === 0).map(image => image.getAttribute('src')),
          iconFont: icon ? getComputedStyle(icon, '::before').fontFamily : '',
          iconContent: icon ? getComputedStyle(icon, '::before').content : '',
          placeholder: /HJRMATHPLACEHOLDER|\u0000HJRTOKEN/.test(document.documentElement.innerHTML),
        };
      });
      bcheck(status === 200, `桌面 ${route} 返回 200（实际 ${status}）`);
      bcheck(problems.length === 0, `桌面 ${route} 无控制台/资源错误：${problems.join(' | ')}`);
      bcheck(info.lang === 'zh-CN' && info.title.length > 2, `桌面 ${route} 中文语言与标题正确`);
      bcheck(info.width <= info.viewport + 1, `桌面 ${route} 无页面横向溢出（${info.width} > ${info.viewport}）`);
      bcheck(info.textLength > 150 && !info.placeholder, `桌面 ${route} 正文已渲染且无占位符`);
      bcheck(info.brokenImages.length === 0, `桌面 ${route} 图片全部加载：${info.brokenImages.join(', ')}`);
      bcheck(/Font Awesome/i.test(info.iconFont) && info.iconContent !== 'none', `桌面 ${route} 本地图标字体生效（${info.iconFont}）`);
      await page.close();
    }

    // ---------------------------------------------------- reading PART entry
    {
      const page = await desktop.newPage();
      const problems = [];
      page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
      page.on('pageerror', error => problems.push(error.message));
      await page.goto(base + '/reading/', { waitUntil: 'networkidle' });
      const readingCard = page.locator('.reading-card');
      const shelfHrefs = await readingCard.evaluateAll(cards => cards.map(card => card.getAttribute('href')));
      bcheck(JSON.stringify(shelfHrefs) === JSON.stringify(['/logging/', '/dielectric/', '/statistics/inference/']), '读书 PART 书架展示《感应测井原理》《介电测井理论》《统计推断》三张卡片');
      bcheck(await page.locator('.reading-method__grid article').count() === 3, '读书 PART 说明对照原书、重建直觉、沿地图回看三种用法');
      await page.locator('.reading-card[href="/dielectric/"]').click();
      await page.waitForURL(url => url.pathname === '/dielectric/', { timeout: 10000 });
      const readingCrumb = page.locator('.chapter-breadcrumb a').filter({ hasText: '读书' });
      bcheck((await readingCrumb.getAttribute('href')) === '/reading/' && (await page.locator('.chapter-hero h1').innerText()).includes('介电测井理论'), '介电测井章节导读的面包屑与读书 PART 双向互通');
      await readingCrumb.click();
      await page.waitForURL(url => url.pathname === '/reading/', { timeout: 10000 });
      bcheck(await page.locator('#shelf').isVisible(), '从章节导读可返回读书书架');
      bcheck(problems.length === 0, `读书 PART 导航交互无运行时错误：${problems.join(' | ')}`);
      await page.close();
    }

    // ------------------------------------------- statistical inference navigation
    {
      const page = await desktop.newPage();
      const problems = [];
      page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
      page.on('pageerror', error => problems.push(error.message));
      await page.goto(base + '/statistics/inference/', { waitUntil: 'networkidle' });
      const lessonCards = page.locator('.chapter-lesson');
      bcheck(await lessonCards.count() === 16, '统计推断章节导读列出 16 篇读书笔记');
      bcheck(await page.locator('.si-chapter-head').count() === 4 && await page.locator('.atlas-card').count() === 4 && await page.locator('.glossary-card').count() === 12 && await page.locator('.si-next__card').count() === 4, '统计推断导读按四章分组，并展示四视角概念地图、十二个速查概念与后续四章预告');
      bcheck((await lessonCards.first().getAttribute('href')) === '/' + INFERENCE_PERMALINKS[0], '统计推断第一张阅读路线卡指向第 01 篇');
      await lessonCards.first().click();
      await page.waitForURL(url => url.pathname === '/' + INFERENCE_PERMALINKS[0], { timeout: 10000 });
      bcheck(await page.locator('.chapter-context__steps a.is-current').getAttribute('aria-current') === 'page' && (await page.locator('.chapter-context__steps a.is-current').innerText()) === '01' && (await page.locator('.chapter-context__copy small').innerText()).includes('统计推断'), '统计推断文章顶部标出当前篇目 01 与系列名称');
      bcheck((await page.locator('.chapter-pager__card--next').getAttribute('href')) === '/' + INFERENCE_PERMALINKS[1], '统计推断第 01 篇底部提供下一站：第 02 篇');
      await page.locator('.chapter-pager__card--next').click();
      await page.waitForURL(url => url.pathname === '/' + INFERENCE_PERMALINKS[1], { timeout: 10000 });
      bcheck((await page.locator('.chapter-pager__card--prev').getAttribute('href')) === '/' + INFERENCE_PERMALINKS[0], '统计推断第 02 篇底部可返回上一篇');
      bcheck((await page.locator('.chapter-context__steps a').nth(9).innerText()) === '10', '统计推断顶部系列导航对两位数篇目使用两位编号');
      await page.locator('.chapter-context__hub').click();
      await page.waitForURL(url => url.pathname === '/statistics/inference/', { timeout: 10000 });
      bcheck(await page.locator('#concept-map').isVisible() && await page.locator('#glossary').isVisible(), '统计推断文章顶部“本章概念地图”可返回章节导读及概念地图');
      bcheck(problems.length === 0, `统计推断章节导航交互无运行时错误：${problems.join(' | ')}`);
      await page.close();
    }

    // --------------------------------------------- dielectric chapter navigation
    {
      const page = await desktop.newPage();
      const problems = [];
      page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
      page.on('pageerror', error => problems.push(error.message));
      await page.goto(base + '/dielectric/', { waitUntil: 'networkidle' });
      const lessonCards = page.locator('.chapter-lesson');
      bcheck(await lessonCards.count() === 7, '介电测井理论章节导读列出 7 篇读书笔记');
      bcheck(await page.locator('.atlas-card').count() === 4 && await page.locator('.glossary-card').count() === 8 && await page.locator('.dielectric-trail__steps .chapter-chain__step').count() === 5, '介电测井导读展示四视角概念地图、八个速查概念与五站后续章节路线');
      bcheck((await lessonCards.first().getAttribute('href')) === '/' + DIELECTRIC_PERMALINKS[0], '介电测井第一张阅读路线卡指向第 01 篇');
      await lessonCards.first().click();
      await page.waitForURL(url => url.pathname === '/' + DIELECTRIC_PERMALINKS[0], { timeout: 10000 });
      bcheck(await page.locator('.chapter-context__steps a.is-current').getAttribute('aria-current') === 'page' && (await page.locator('.chapter-context__steps a.is-current').innerText()) === '01' && (await page.locator('.chapter-context__copy small').innerText()).includes('介电测井理论'), '介电测井文章顶部标出当前篇目 01 与系列名称');
      bcheck((await page.locator('.chapter-pager__card--next').getAttribute('href')) === '/' + DIELECTRIC_PERMALINKS[1], '介电测井第 01 篇底部提供下一站：第 02 篇');
      await page.locator('.chapter-pager__card--next').click();
      await page.waitForURL(url => url.pathname === '/' + DIELECTRIC_PERMALINKS[1], { timeout: 10000 });
      bcheck((await page.locator('.chapter-pager__card--prev').getAttribute('href')) === '/' + DIELECTRIC_PERMALINKS[0], '介电测井第 02 篇底部可返回上一篇');
      await page.locator('.chapter-context__hub').click();
      await page.waitForURL(url => url.pathname === '/dielectric/', { timeout: 10000 });
      bcheck(await page.locator('#concept-map').isVisible() && await page.locator('#glossary').isVisible(), '介电测井文章顶部“本章概念地图”可返回章节导读及概念地图');
      bcheck(problems.length === 0, `介电测井章节导航交互无运行时错误：${problems.join(' | ')}`);
      await page.close();
    }

    // ------------------------------------------------- chapter navigation
    {
      const page = await desktop.newPage();
      const problems = [];
      page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
      page.on('pageerror', error => problems.push(error.message));
      await page.goto(base + '/logging/', { waitUntil: 'networkidle' });
      const lessonCards = page.locator('.chapter-lesson');
      bcheck(await lessonCards.count() === 7, '测井原理章节导读列出 7 篇读书笔记');
      bcheck(await page.locator('.atlas-card').count() === 4 && await page.locator('.glossary-card').count() === 8, '章节目录展示四视角概念地图与八个速查概念');
      bcheck((await lessonCards.first().getAttribute('href')) === '/' + LOGGING_PERMALINKS[0], '第一张阅读路线卡指向第 01 篇');
      await lessonCards.first().click();
      await page.waitForURL(url => url.pathname === '/' + LOGGING_PERMALINKS[0], { timeout: 10000 });
      bcheck(await page.locator('.chapter-context__steps a.is-current').getAttribute('aria-current') === 'page' && (await page.locator('.chapter-context__steps a.is-current').innerText()) === '01', '文章顶部的系列导航标出当前篇目 01');
      bcheck((await page.locator('.chapter-pager__card--next').getAttribute('href')) === '/' + LOGGING_PERMALINKS[1], '第 01 篇底部提供下一站：第 02 篇');
      await page.locator('.chapter-pager__card--next').click();
      await page.waitForURL(url => url.pathname === '/' + LOGGING_PERMALINKS[1], { timeout: 10000 });
      bcheck((await page.locator('.chapter-pager__card--prev').getAttribute('href')) === '/' + LOGGING_PERMALINKS[0], '第 02 篇底部可返回上一篇');
      await page.locator('.chapter-context__hub').click();
      await page.waitForURL(url => url.pathname === '/logging/', { timeout: 10000 });
      bcheck(await page.locator('#concept-map').isVisible() && await page.locator('#glossary').isVisible(), '文章顶部“本章概念地图”可返回章节导读及概念地图');
      bcheck(problems.length === 0, `章节导航交互无运行时错误：${problems.join(' | ')}`);
      await page.close();
    }

    // ----------------------------------------------- Rust async programming
    {
      const page = await desktop.newPage();
      const problems = [];
      page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
      page.on('pageerror', error => problems.push(error.message));
      await page.goto(base + '/rust/', { waitUntil: 'networkidle' });
      bcheck(await page.locator('.docs-module').count() === 1 && await page.locator('#async-programming h3').innerText() === '异步编程', 'Rust 专栏展示独立的「异步编程」学习板块');
      bcheck(await page.locator('#async-programming .lesson-item').count() === 3, '异步编程板块列出三篇系列笔记');
      const rustMeta = await page.locator('.docs-hero__meta').innerText();
      bcheck(rustMeta.includes('3 篇系列笔记') && rustMeta.includes('1 个学习板块') && rustMeta.includes('按学习路线编排'), 'Rust 专栏头部统计三篇笔记与一个学习板块');
      await page.locator('#async-programming .lesson-link').first().click();
      await page.waitForURL(url => url.pathname === '/' + RUST_PERMALINKS[0], { timeout: 10000 });
      bcheck(await page.locator('.chapter-context__steps a.is-current').getAttribute('aria-current') === 'page' && (await page.locator('.chapter-context__steps a.is-current').innerText()) === '01', 'Rust 第 01 篇顶部标出当前篇目 01');
      bcheck((await page.locator('.chapter-context__hub').getAttribute('href')) === '/rust/' && (await page.locator('.chapter-context__hub').innerText()).includes('回到异步编程板块'), 'Rust 文章顶部可返回专栏的异步编程板块');
      bcheck((await page.locator('.chapter-pager__card--next').getAttribute('href')) === '/' + RUST_PERMALINKS[1], 'Rust 第 01 篇底部指向第 02 篇');
      await page.locator('.chapter-pager__card--next').click();
      await page.waitForURL(url => url.pathname === '/' + RUST_PERMALINKS[1], { timeout: 10000 });
      bcheck((await page.locator('.chapter-pager__card--prev').getAttribute('href')) === '/' + RUST_PERMALINKS[0], 'Rust 第 02 篇底部可返回第 01 篇');
      await page.locator('.chapter-context__hub').click();
      await page.waitForURL(url => url.pathname === '/rust/', { timeout: 10000 });
      bcheck(await page.locator('#async-programming').isVisible(), '从 Rust 文章顶部可回到异步编程板块锚点');
      bcheck(problems.length === 0, `Rust 专栏与系列导航交互无运行时错误：${problems.join(' | ')}`);
      await page.close();
    }

    // ---------------------------------------------------------------- search
    {
      const page = await desktop.newPage();
      const problems = [];
      page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
      page.on('pageerror', error => problems.push(error.message));
      await page.goto(base + '/', { waitUntil: 'networkidle' });
      await page.locator('.menu-item-search a').click();
      await page.locator('body.search-active .search-input').waitFor({ state: 'visible', timeout: 10000 });
      await page.locator('body.search-active .search-input').fill('测井');
      await page.waitForFunction(() => document.querySelectorAll('.search-result-list li').length > 0, null, { timeout: 15000 });
      const results = await page.evaluate(() =>
        [...document.querySelectorAll('.search-result-list li')].slice(0, 8).map(item => {
          const anchor = item.querySelector('a');
          return { title: anchor ? anchor.textContent.trim() : '', href: anchor ? anchor.href : '' };
        }),
      );
      bcheck(results.length > 0, '站内搜索「测井」返回结果');
      bcheck(results.every(item => item.href.startsWith(base + '/')), `搜索结果链接均为站内地址：${results[0]?.href}`);
      bcheck(results.some(item => /测井|XTF|LAS|半监督/.test(item.title)), '搜索结果标题与查询相关');
      const first = new URL(results[0].href);
      const target = await desktop.newPage();
      const response = await target.goto(first.origin + first.pathname + first.search, { waitUntil: 'networkidle' });
      bcheck(response.status() === 200, '点击搜索结果可打开对应文章');
      await target.close();
      bcheck(problems.length === 0, `搜索交互无运行时错误：${problems.join(' | ')}`);
      await page.close();
    }

    // ---------------------------------------------------------- copy code
    {
      const copyContext = await browser.newContext({
        viewport: { width: 1440, height: 1000 },
        permissions: ['clipboard-read', 'clipboard-write'],
      });
      const { page, problems } = await openPage(copyContext, '/c/02-basic-syntax.html');
      const copyButtons = await page.locator('.post-body figure.highlight .copy-btn').count();
      bcheck(copyButtons > 0, `代码块已生成复制按钮（${copyButtons} 个）`);
      await page.locator('.post-body figure.highlight .copy-btn').first().click({ force: true });
      await page.waitForTimeout(250);
      const clipboard = await page.evaluate(() => navigator.clipboard.readText());
      bcheck(clipboard.includes('#include <stdio.h>'), '点击复制按钮后剪贴板含第一段 C 示例代码');
      bcheck(clipboard.includes('int add(int a, int b)'), '复制的代码保留完整函数体');
      bcheck(problems.length === 0, `代码复制交互无错误：${problems.join(' | ')}`);
      await copyContext.close();
    }

    // ---------------------------------------------------------------- mobile
    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, colorScheme: 'light' });
    const mobileRoutes = [
      '/', '/about/', '/projects/', '/categories/', '/reading/', '/archives/', '/tags/',
      '/c/', '/c/02-basic-syntax.html', '/rf/03-s-parameters.html',
      '/statistics/ssl/01-introduction.html', '/flutter/09-project-bt-mcu-controller.html',
      '/rust/', ...RUST_PERMALINKS.map(permalink => '/' + permalink),
      '/logging/', '/logging/ch01-03-charge-relaxation.html',
      '/logging/ch01-05-induction-loop.html', '/logging/ch01-07-response-relations.html',
      '/dielectric/', '/dielectric/ch01-02-surface-voltage.html',
      '/dielectric/ch01-06-dipole-examples.html', '/dielectric/ch01-07-double-layer-conductor.html',
      '/statistics/inference/',
      '/statistics/inference/ch01-01-probability-axioms.html',
      '/statistics/inference/ch02-01-transform-cdf.html',
      '/statistics/inference/ch03-03-exponential-location-scale.html',
      '/statistics/inference/ch04-04-multivariate-inequalities.html',
    ];
    for (const route of mobileRoutes) {
      const { page, problems, status } = await openPage(mobile, route);
      const info = await page.evaluate(() => ({
        lang: document.documentElement.lang,
        width: document.documentElement.scrollWidth,
        viewport: window.innerWidth,
        brokenImages: [...document.images].filter(image => !image.complete || image.naturalWidth === 0).length,
        tables: document.querySelectorAll('.table-scroll').length,
        formulaOverflow: [...document.querySelectorAll('.post-body mjx-container')]
          .filter(math => math.getBoundingClientRect().right > window.innerWidth + 1).length,
      }));
      bcheck(status === 200 && info.lang === 'zh-CN', `移动端 ${route} 正常返回中文页面`);
      bcheck(problems.length === 0, `移动端 ${route} 无控制台/资源错误：${problems.join(' | ')}`);
      bcheck(info.width <= info.viewport + 1, `移动端 ${route} 页面不横向溢出（${info.width} > ${info.viewport}）`);
      bcheck(info.brokenImages === 0, `移动端 ${route} 图片加载正常`);
      bcheck(info.formulaOverflow === 0, `移动端 ${route} 公式位于可视宽度内或自身滚动容器中`);
      if (route === '/c/02-basic-syntax.html') {
        bcheck(info.tables > 0, '移动端宽表格已由脚本包裹为可横向滚动区域');
      }
      await page.close();
    }
    await mobile.close();

    // ----------------------------------------------------------- dark mode
    const dark = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'dark' });
    for (const route of ['/', '/categories/', '/reading/', '/rust/', '/rust/async/02-futures-tasks-waker.html', '/logging/', '/logging/ch01-06-maxwell-quasistatic.html', '/dielectric/', '/dielectric/ch01-07-double-layer-conductor.html', '/statistics/inference/', '/statistics/inference/ch01-04-random-variable-cdf.html', '/statistics/inference/ch04-03-hierarchical-mixtures-covariance.html', '/c/02-basic-syntax.html', '/about/']) {
      const { page, problems, status } = await openPage(dark, route);
      const theme = await page.evaluate(() => {
        const body = getComputedStyle(document.body);
        return { background: body.backgroundColor, color: body.color };
      });
      const rgb = (theme.background.match(/\d+/g) || []).map(Number);
      bcheck(status === 200 && problems.length === 0, `深色模式 ${route} 正常渲染且无错误`);
      bcheck(rgb.length >= 3 && rgb[0] < 40 && rgb[1] < 55 && rgb[2] < 55, `深色模式 ${route} 使用深色背景（${theme.background}）`);
      await page.close();
    }
    await dark.close();
    await desktop.close();
    return browserPassed;
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}

async function main() {
  console.log('\nHJR 技术笔记 · 构建产物验收\n');
  if (!fs.existsSync(path.join(PUBLIC, 'index.html'))) {
    throw new Error('未找到 public/index.html，请先执行 pnpm run build');
  }

  // -------------------------------------------------------------- source/posts
  const postFiles = fs.existsSync(POST_SOURCE) ? walk(POST_SOURCE, '.md') : [];
  const posts = postFiles.map(file => ({ file, ...parseFrontMatter(read(path.join(POST_SOURCE, file))) }));
  check(posts.length > 0, 'source/_posts 中存在 Markdown 文章');
  check(posts.every(post => post.title && post.date && post.categories.length > 0 && post.tags.length > 0 && post.description && post.permalink), '所有文章均有标题、日期、分类、标签、摘要与固定链接');
  check(posts.every(post => !post.permalink || !post.permalink.includes('://')), '文章 permalink 为站内相对路径');
  console.log(`  · 读取源文章 ${posts.length} 篇，标签 ${new Set(posts.flatMap(post => post.tags)).size} 个`);

  // -------------------------------------------------------------- core output
  const required = [
    'index.html', 'about/index.html', 'projects/index.html', 'categories/index.html',
    'reading/index.html', 'logging/index.html', 'dielectric/index.html',
    'statistics/inference/index.html',
    'archives/index.html', 'tags/index.html', 'search.xml', 'sitemap.xml', 'robots.txt',
    'favicon.ico', 'css/site.css', 'images/avatar.jpg', 'images/og-cover.png',
    'images/logo.svg', 'images/favicon-32x32.png', 'images/apple-touch-icon.png',
    'images/logging/ch01-conductivity-interface.svg',
    'images/logging/ch01-induction-chain.svg',
    'images/logging/ch01-skin-depth.svg',
    'images/dielectric/ch01-dipole.svg',
    'images/dielectric/ch01-double-layer.svg',
    'images/dielectric/ch01-conductor.svg',
    'images/rust/ch01-waiting-overlap.svg',
    'images/rust/ch02-future-waker-cycle.svg',
    'images/rust/ch03-runtime-queues.svg',
    'images/statistics/inference/ch01-01-axioms-chain.svg',
    'images/statistics/inference/ch01-02-occupancy.svg',
    'images/statistics/inference/ch01-03-bayes-flow.svg',
    'images/statistics/inference/ch01-04-cdf-pdf.svg',
    'images/statistics/inference/ch02-01-transform.svg',
    'images/statistics/inference/ch02-02-expectation.svg',
    'images/statistics/inference/ch02-03-mgf.svg',
    'images/statistics/inference/ch02-04-leibniz.svg',
    'images/statistics/inference/ch03-01-discrete-map.svg',
    'images/statistics/inference/ch03-02-continuous-map.svg',
    'images/statistics/inference/ch03-03-exponential-family.svg',
    'images/statistics/inference/ch03-04-tail-sum.svg',
    'images/statistics/inference/ch04-01-joint-slices.svg',
    'images/statistics/inference/ch04-02-jacobian.svg',
    'images/statistics/inference/ch04-03-hierarchy-mixture.svg',
    'images/statistics/inference/ch04-04-jensen.svg',
    'js/site.js', 'lib/hexo-generator-searchdb/dist/search.js',
    'lib/@fortawesome/fontawesome-free/css/all.min.css',
  ];
  for (const file of required) check(fs.existsSync(path.join(PUBLIC, file)), `生成核心文件：${file}`);
  const siteCss = read(path.join(PUBLIC, 'css/site.css'));
  check(siteCss.includes('--site-teal') && siteCss.includes('prefers-color-scheme: dark'), '自定义样式已发布并包含深色模式');
  check(read(path.join(PUBLIC, 'index.html')).includes('class="home-hero"'), '首页使用定制 Hero 版式');

  // ----------------------------------------------------------- every HTML page
  const htmlFiles = walk(PUBLIC, '.html');
  const internalTargets = new Map();
  let mathNodes = 0;
  let mathErrors = 0;
  for (const file of htmlFiles) {
    const html = read(path.join(PUBLIC, file));
    if (!html.includes('<html lang="zh-CN"')) failures.push(`${file}: 缺少 lang="zh-CN"`);
    if (!/<title>[^<]*[\u3400-\u9fff][^<]*<\/title>/.test(html)) failures.push(`${file}: 页面标题不是中文`);
    if (/HJRMATHPLACEHOLDER|\u0000HJRTOKEN|\u0000HJR/.test(html)) failures.push(`${file}: 存在未还原的构建占位符`);
    mathNodes += countMatches(html, /<mjx-container /g);
    mathErrors += countMatches(html, /<g data-mml-node="merror">/g);
    for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const value = decodeEntities(match[1]);
      if (!value || value.startsWith('#') || /^(?:[a-z]+:|\/\/)/i.test(value)) continue;
      const pathOnly = value.split('#')[0].split('?')[0];
      if (!pathOnly) continue;
      let decoded;
      try { decoded = decodeURIComponent(pathOnly); } catch { decoded = pathOnly; }
      let resolved;
      if (decoded.startsWith('/')) resolved = decoded.slice(1);
      else resolved = path.posix.normalize(path.posix.join(path.posix.dirname(file), decoded));
      if (resolved === '' || resolved.endsWith('/')) resolved += 'index.html';
      if (!internalTargets.has(resolved)) internalTargets.set(resolved, file);
    }
  }
  passed += htmlFiles.filter(file => {
    const html = read(path.join(PUBLIC, file));
    return html.includes('<html lang="zh-CN"') && /<title>[^<]*[\u3400-\u9fff][^<]*<\/title>/.test(html);
  }).length;
  check(htmlFiles.length >= 150, `生成完整 HTML 页面集合（${htmlFiles.length} 个）`);
  check(mathNodes > 0 && mathErrors === 0, `服务端 MathJax 公式已输出 SVG（${mathNodes} 个容器，错误 ${mathErrors} 个）`);
  const missingLinks = [...internalTargets].filter(([target]) => !fs.existsSync(path.join(PUBLIC, target)));
  check(missingLinks.length === 0, `全站内链与静态资源均存在（缺失 ${missingLinks.length}）：${missingLinks.slice(0, 6).map(([target, from]) => `${from} → ${target}`).join(' | ')}`);
  console.log(`  · 扫描 HTML ${htmlFiles.length} 个，站内引用 ${internalTargets.size} 个，MathJax 公式 ${mathNodes} 个`);

  // --------------------------------------------------------------- each post
  const forbiddenRst = /(?:^|\n)\s*\.\. (?:code-block|list-table|tip|note|important|warning|caution|seealso|math|toctree|grid)::|:(?:math|doc|download):`/;
  for (const post of posts) {
    const target = path.join(PUBLIC, post.permalink || '');
    if (!fs.existsSync(target)) {
      failures.push(`文章未生成：${post.file} → ${post.permalink}`);
      continue;
    }
    passed += 1;
    const html = read(target);
    const textOnly = html
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(/<style[\s\S]*?<\/style>/g, '')
      .replace(/<pre[\s\S]*?<\/pre>/g, '')
      .replace(/<code[\s\S]*?<\/code>/g, '')
      .replace(/<[^>]+>/g, ' ');
    if (forbiddenRst.test(textOnly)) failures.push(`${post.file}: 正文残留未转换的 RST 标记`);
    if (!html.includes('class="post-body"') || countMatches(html, /class="code-caption"/g) !== countMatches(post.content, /^<p class="code-caption">/gm)) {
      failures.push(`${post.file}: 文章正文或代码标题数量不一致`);
    }
    if (post.mathjax) {
      if (!html.includes('<mjx-container') || !html.includes('MathJax')) failures.push(`${post.file}: 数学文章没有渲染公式`);
    }
    if (/<div class="post-body"[^>]*>\s*<\/div>/.test(html)) failures.push(`${post.file}: 文章正文为空`);
  }
  console.log(`  · 校验 ${posts.length} 篇文章可访问、正文渲染且无未转换的 RST 指令`);

  // ------------------------------------------------- induction logging notes
  const loggingPosts = posts.filter(post => post.series_key === 'pil-ch01');
  check(loggingPosts.length === 7, `测井原理第一章收录 7 篇系列读书笔记（实际 ${loggingPosts.length}）`);
  check(loggingPosts.every((post, index) => post.series_order === index + 1 && post.order === index + 1 && post.categories.length === 2 && post.categories[0] === '读书' && post.categories[1] === '感应测井原理' && post.mathjax && post.series_source), '7 篇笔记均归入“读书 / 感应测井原理”两级分类，系列序号、来源页码与 MathJax 标记完整且有序');
  check(LOGGING_PERMALINKS.every((permalink, index) => loggingPosts[index]?.permalink === permalink), '测井原理 7 篇笔记的固定链接与章节路线一致');
  check(loggingPosts.every(post => fs.existsSync(path.join(PUBLIC, post.permalink))), '测井原理 7 篇笔记全部生成成功');
  for (const [index, post] of loggingPosts.entries()) {
    const html = read(path.join(PUBLIC, post.permalink));
    const contextHtml = (html.match(/<nav class="chapter-context"[\s\S]*?<\/nav>/) || [''])[0];
    const pagerHtml = (html.match(/<aside class="chapter-pager"[\s\S]*?<\/aside>/) || [''])[0];
    check(countMatches(contextHtml, /<li>/g) === 7 && countMatches(contextHtml, /class="is-current" aria-current="page"/g) === 1 && contextHtml.includes(`<b>0${post.series_order}</b> / 7`), `${post.file}: 顶部系列导航列出全章且仅标出当前篇`);
    check(pagerHtml.includes('href="/logging/#route"') && pagerHtml.includes('全部 7 篇'), `${post.file}: 底部章节导航包含返回路线图与全章入口`);
    if (index === 0) {
      check(pagerHtml.includes('href="/logging/#route"') && pagerHtml.includes('系列起点'), `${post.file}: 第一篇的上一站返回章节路线图`);
    } else {
      check(pagerHtml.includes(`href="/${loggingPosts[index - 1].permalink}" rel="prev"`), `${post.file}: 底部可返回第 0${index} 篇`);
    }
    if (index === loggingPosts.length - 1) {
      check(pagerHtml.includes('href="/logging/#concept-map"') && pagerHtml.includes('本章读完'), `${post.file}: 最后一篇引导回到概念地图`);
    } else {
      check(pagerHtml.includes(`href="/${loggingPosts[index + 1].permalink}" rel="next"`), `${post.file}: 底部可继续阅读第 0${index + 2} 篇`);
    }
    check(html.includes('class="chapter-context"') && html.includes('class="chapter-pager"') && countMatches(html, /class="reading-figure/g) === countMatches(post.content, /class="reading-figure/g), `${post.file}: 系列导航与原创示意图/相位图进入最终 HTML`);
    const htmlBody = html.slice(html.indexOf('<div class="post-body'), html.indexOf('<footer class="post-footer">'));
    check(!/\*\*/.test(htmlBody), `${post.file}: 正文无未渲染的 Markdown 加粗标记`);
  }
  const loggingHub = read(path.join(PUBLIC, 'logging/index.html'));
  check(countMatches(loggingHub, /class="chapter-lesson"/g) === 7, '章节导读实际渲染 7 张阅读路线卡');
  check(countMatches(loggingHub, /class="chapter-chain__step /g) === 5 && countMatches(loggingHub, /class="atlas-card /g) === 4 && countMatches(loggingHub, /class="glossary-card"/g) === 8, '章节导读包含 5 步物理链、4 张概念地图卡与 8 张速查卡');
  check(LOGGING_PERMALINKS.every(permalink => loggingHub.includes(`href="/${permalink}"`)), '章节导读的 7 张路线卡链接全部指向对应读书笔记');
  check(loggingHub.includes('href="/reading/"') && loggingHub.includes('返回读书 PART') && loggingHub.includes('>读书</a>'), '章节导读的面包屑、底部入口与读书 PART 双向互通');
  const guideAnchorTargets = [...loggingHub.matchAll(/href="(\/logging\/ch01-[^"#]+\.html#[^"]+)"/g)].map(match => decodeEntities(match[1]));
  const brokenGuideAnchors = [...new Set(guideAnchorTargets)].filter(target => {
    const [pathname, id] = target.split('#');
    const targetFile = path.join(PUBLIC, pathname.slice(1));
    return !fs.existsSync(targetFile) || !read(targetFile).includes(`id="${id}"`);
  });
  check(guideAnchorTargets.length >= 12 && brokenGuideAnchors.length === 0, `概念地图与速查表的 ${new Set(guideAnchorTargets).size} 个深链均指向笔记内真实锚点（异常：${brokenGuideAnchors.join(', ')}）`);
  console.log(`  · 校验测井原理第一章：${loggingPosts.length} 篇笔记、系列前后导航、概念深链与 ${loggingPosts.reduce((sum, post) => sum + countMatches(read(path.join(PUBLIC, post.permalink)), /class="reading-figure/g), 0)} 幅原创示意图`);

  // ------------------------------------------------- dielectric logging notes
  const dielectricPosts = posts.filter(post => post.series_key === 'pdt-ch01');
  check(dielectricPosts.length === 7, `介电测井理论第一章收录 7 篇系列读书笔记（实际 ${dielectricPosts.length}）`);
  check(dielectricPosts.every((post, index) => post.series_order === index + 1 && post.order === index + 1 && post.categories.length === 2 && post.categories[0] === '读书' && post.categories[1] === '介电测井理论' && post.mathjax && post.series_source && post.series_title === '介电测井理论 · 第一章读书笔记' && post.series_hub === '/dielectric/'), '7 篇介电笔记均归入“读书 / 介电测井理论”，系列字段、序号、来源页码与 MathJax 标记完整且有序');
  check(DIELECTRIC_PERMALINKS.every((permalink, index) => dielectricPosts[index]?.permalink === permalink), '介电测井 7 篇笔记的固定链接与章节路线一致');
  check(dielectricPosts.every(post => fs.existsSync(path.join(PUBLIC, post.permalink))), '介电测井 7 篇笔记全部生成成功');
  for (const [index, post] of dielectricPosts.entries()) {
    const html = read(path.join(PUBLIC, post.permalink));
    const contextHtml = (html.match(/<nav class="chapter-context"[\s\S]*?<\/nav>/) || [''])[0];
    const pagerHtml = (html.match(/<aside class="chapter-pager"[\s\S]*?<\/aside>/) || [''])[0];
    check(contextHtml.includes('href="/dielectric/"') && contextHtml.includes('介电测井理论 · 第一章读书笔记') && countMatches(contextHtml, /<li>/g) === 7 && countMatches(contextHtml, /class="is-current" aria-current="page"/g) === 1 && contextHtml.includes(`<b>0${post.series_order}</b> / 7`), `${post.file}: 顶部系列导航指向介电测井并仅标出当前篇`);
    check(pagerHtml.includes('href="/dielectric/#route"') && pagerHtml.includes('全部 7 篇'), `${post.file}: 底部导航包含返回介电测井路线图与全章入口`);
    if (index === 0) {
      check(pagerHtml.includes('href="/dielectric/#route"') && pagerHtml.includes('系列起点'), `${post.file}: 第一篇的上一站返回介电章节路线图`);
    } else {
      check(pagerHtml.includes(`href="/${dielectricPosts[index - 1].permalink}" rel="prev"`), `${post.file}: 底部可返回介电测井第 0${index} 篇`);
    }
    if (index === dielectricPosts.length - 1) {
      check(pagerHtml.includes('href="/dielectric/#concept-map"') && pagerHtml.includes('本章读完'), `${post.file}: 最后一篇引导回到介电测井概念地图`);
    } else {
      check(pagerHtml.includes(`href="/${dielectricPosts[index + 1].permalink}" rel="next"`), `${post.file}: 底部可继续阅读介电测井第 0${index + 2} 篇`);
    }
    check(html.includes('class="chapter-context"') && html.includes('class="chapter-pager"') && countMatches(html, /class="reading-figure/g) === countMatches(post.content, /class="reading-figure/g), `${post.file}: 系列导航与原创示意图进入最终 HTML`);
    const htmlBody = html.slice(html.indexOf('<div class="post-body'), html.indexOf('<footer class="post-footer">'));
    check(!/\*\*/.test(htmlBody) && !/HJRMATHPLACEHOLDER/.test(html), `${post.file}: 正文无未渲染的加粗标记或公式占位符`);
  }
  const dielectricHub = read(path.join(PUBLIC, 'dielectric/index.html'));
  const dielectricMainChain = (dielectricHub.match(/<ol class="chapter-chain">[\s\S]*?<\/ol>/) || [''])[0];
  check(countMatches(dielectricHub, /class="chapter-lesson"/g) === 7, '介电测井章节导读实际渲染 7 张阅读路线卡');
  check(countMatches(dielectricMainChain, /class="chapter-chain__step /g) === 5 && countMatches(dielectricHub, /class="atlas-card /g) === 4 && countMatches(dielectricHub, /class="glossary-card"/g) === 8, '介电测井章节导读包含 5 步静电场主线、4 张概念地图卡与 8 张速查卡');
  check(dielectricHub.includes('class="dielectric-trail"') && countMatches(dielectricHub, /class="chapter-chain__step /g) === 10 && dielectricHub.includes('后续章节的路线图') && dielectricHub.includes('复介电常数') && dielectricHub.includes('Maxwell–Wagner'), '介电测井章节导读另设“从静电场走向介电测井”的五站后续章节路线');
  check(DIELECTRIC_PERMALINKS.every(permalink => dielectricHub.includes(`href="/${permalink}"`)), '介电测井章节导读的 7 张路线卡链接全部指向对应读书笔记');
  check(dielectricHub.includes('href="/reading/"') && dielectricHub.includes('返回读书 PART') && dielectricHub.includes('>读书</a>'), '介电测井章节导读的面包屑、底部入口与读书 PART 双向互通');
  const dielectricAnchorTargets = [...dielectricHub.matchAll(/href="(\/dielectric\/ch01-[^"#]+\.html#[^"]+)"/g)].map(match => decodeEntities(match[1]));
  const brokenDielectricAnchors = [...new Set(dielectricAnchorTargets)].filter(target => {
    const [pathname, id] = target.split('#');
    const targetFile = path.join(PUBLIC, pathname.slice(1));
    return !fs.existsSync(targetFile) || !read(targetFile).includes(`id="${id}"`);
  });
  check(dielectricAnchorTargets.length >= 12 && brokenDielectricAnchors.length === 0, `介电测井概念地图与速查表的 ${new Set(dielectricAnchorTargets).size} 个深链均指向笔记内真实锚点（异常：${brokenDielectricAnchors.join(', ')}）`);
  console.log(`  · 校验介电测井理论第一章：${dielectricPosts.length} 篇笔记、系列前后导航、概念深链、后续章节路线与 ${dielectricPosts.reduce((sum, post) => sum + countMatches(read(path.join(PUBLIC, post.permalink)), /class="reading-figure/g), 0)} 幅原创示意图`);

  // ------------------------------------------ statistical inference notes
  const inferencePosts = posts.filter(post => post.series_key === 'si-ch01-04');
  const pad2 = n => String(n).padStart(2, '0');
  check(inferencePosts.length === 16, `统计推断第 1–4 章收录 16 篇系列读书笔记（实际 ${inferencePosts.length}）`);
  check(inferencePosts.every((post, index) => post.series_order === index + 1 && post.order === index + 1 && post.categories.length === 2 && post.categories[0] === '读书' && post.categories[1] === '统计推断' && post.mathjax && post.series_source && post.series_title === '统计推断 · 第 1–4 章读书笔记' && post.series_hub === '/statistics/inference/' && post.series_nav_label === '统计推断 · 第 1–4 章' && post.series_finish_href === '/statistics/inference/#concept-map'), '16 篇统计推断笔记均归入“读书 / 统计推断”，系列字段、序号、来源页码与 MathJax 标记完整且有序');
  check(INFERENCE_PERMALINKS.every((permalink, index) => inferencePosts[index]?.permalink === permalink), '统计推断 16 篇笔记的固定链接与章节路线一致');
  check(inferencePosts.every(post => fs.existsSync(path.join(PUBLIC, post.permalink))), '统计推断 16 篇笔记全部生成成功');
  for (const [index, post] of inferencePosts.entries()) {
    const html = read(path.join(PUBLIC, post.permalink));
    const contextHtml = (html.match(/<nav class="chapter-context"[\s\S]*?<\/nav>/) || [''])[0];
    const pagerHtml = (html.match(/<aside class="chapter-pager"[\s\S]*?<\/aside>/) || [''])[0];
    const label = pad2(post.series_order);
    check(contextHtml.includes('href="/statistics/inference/"') && contextHtml.includes('统计推断 · 第 1–4 章读书笔记') && contextHtml.includes('回到统计推断概念地图') && countMatches(contextHtml, /<li>/g) === 16 && countMatches(contextHtml, /class="is-current" aria-current="page"/g) === 1 && contextHtml.includes(`<b>${label}</b> / 16`), `${post.file}: 顶部系列导航列出 16 篇、使用两位编号并仅标出当前篇`);
    check(pagerHtml.includes('href="/statistics/inference/#route"') && pagerHtml.includes('全部 16 篇') && pagerHtml.includes('统计推断 · 第 1–4 章'), `${post.file}: 底部导航包含返回统计推断路线图与全章入口`);
    if (index === 0) {
      check(pagerHtml.includes('href="/statistics/inference/#route"') && pagerHtml.includes('系列起点') && pagerHtml.includes('回到统计推断阅读路线'), `${post.file}: 第一篇的上一站返回统计推断章节路线图`);
    } else {
      check(pagerHtml.includes(`href="/${inferencePosts[index - 1].permalink}" rel="prev"`) && pagerHtml.includes(`上一篇 · ${pad2(post.series_order - 1)}`), `${post.file}: 底部可返回第 ${pad2(post.series_order - 1)} 篇`);
    }
    if (index === inferencePosts.length - 1) {
      check(pagerHtml.includes('href="/statistics/inference/#concept-map"') && pagerHtml.includes('本章读完') && pagerHtml.includes('回到概念地图，把四章连成一张图'), `${post.file}: 最后一篇引导回到概念地图`);
    } else {
      check(pagerHtml.includes(`href="/${inferencePosts[index + 1].permalink}" rel="next"`) && pagerHtml.includes(`下一篇 · ${pad2(post.series_order + 1)}`), `${post.file}: 底部可继续阅读第 ${pad2(post.series_order + 1)} 篇`);
    }
    check(html.includes('class="chapter-context"') && html.includes('class="chapter-pager"') && countMatches(html, /class="reading-figure/g) === countMatches(post.content, /class="reading-figure/g) && countMatches(html, /class="reading-figure/g) >= 1, `${post.file}: 系列导航与至少一幅原创示意图进入最终 HTML`);
    const htmlBody = html.slice(html.indexOf('<div class="post-body'), html.indexOf('<footer class="post-footer">'));
    check(!/\*\*/.test(htmlBody) && !/HJRMATHPLACEHOLDER/.test(html), `${post.file}: 正文无未渲染的加粗标记或公式占位符`);
  }
  const inferenceHub = read(path.join(PUBLIC, 'statistics/inference/index.html'));
  check(countMatches(inferenceHub, /class="chapter-lesson"/g) === 16, '统计推断章节导读实际渲染 16 张阅读路线卡');
  check(countMatches(inferenceHub, /class="si-chapter-head"/g) === 4 && countMatches(inferenceHub, /class="chapter-chain__step /g) === 5 && countMatches(inferenceHub, /class="atlas-card /g) === 4 && countMatches(inferenceHub, /class="glossary-card"/g) === 12 && countMatches(inferenceHub, /class="si-next__card"/g) === 4, '统计推断章节导读包含四章分组、5 步概率链、4 张概念地图卡、12 张速查卡与 4 个下一程预告');
  check(inferenceHub.includes('CHAPTER 01–04') && inferenceHub.includes('第 1–4 章') && inferenceHub.includes('16 篇连续笔记') && inferenceHub.includes('书页 1 在 PDF 第 28 页'), '统计推断章节导读标出章节范围、篇数与原书 PDF 页码定位说明');
  check(INFERENCE_PERMALINKS.every(permalink => inferenceHub.includes(`href="/${permalink}"`)), '统计推断章节导读的 16 张路线卡链接全部指向对应读书笔记');
  check(inferenceHub.includes('href="/reading/"') && inferenceHub.includes('返回读书 PART') && inferenceHub.includes('>读书</a>'), '统计推断章节导读的面包屑、底部入口与读书 PART 双向互通');
  const inferenceAnchorTargets = [...inferenceHub.matchAll(/href="(\/statistics\/inference\/ch\d\d-[^"#]+\.html#[^"]+)"/g)].map(match => decodeEntities(match[1]));
  const brokenInferenceAnchors = [...new Set(inferenceAnchorTargets)].filter(target => {
    const [pathname, id] = target.split('#');
    const targetFile = path.join(PUBLIC, pathname.slice(1));
    return !fs.existsSync(targetFile) || !read(targetFile).includes(`id="${id}"`);
  });
  check(inferenceAnchorTargets.length >= 12 && brokenInferenceAnchors.length === 0, `统计推断概念地图与速查表的 ${new Set(inferenceAnchorTargets).size} 个深链均指向笔记内真实锚点（异常：${brokenInferenceAnchors.join(', ')}）`);
  console.log(`  · 校验统计推断第 1–4 章：${inferencePosts.length} 篇笔记、四章分组、系列前后导航、概念深链与 ${inferencePosts.reduce((sum, post) => sum + countMatches(read(path.join(PUBLIC, post.permalink)), /class="reading-figure/g), 0)} 幅原创示意图`);

  // ------------------------------------------------------- Rust async notes
  const rustPosts = posts.filter(post => post.series_key === 'async-rust-ch01-03');
  check(rustPosts.length === 3, `Rust 异步编程板块收录 3 篇系列笔记（实际 ${rustPosts.length}）`);
  check(rustPosts.every((post, index) => post.series_order === index + 1 && post.order === index + 1 && post.categories.length === 2 && post.categories[0] === 'Rust 语言' && post.categories[1] === '异步编程' && post.section_group === 'async' && post.series_category === '异步编程' && post.series_hub === '/rust/' && post.series_title === 'Async Rust · 异步编程' && post.series_source && post.tags.includes('Rust') && post.tags.includes('异步编程')), '3 篇 Rust 笔记均归入“Rust 语言 / 异步编程”，系列字段、板块归属、标签与来源页码完整且有序');
  check(RUST_PERMALINKS.every((permalink, index) => rustPosts[index]?.permalink === permalink), 'Rust 异步编程 3 篇笔记的固定链接与学习路线一致');
  check(rustPosts.every(post => fs.existsSync(path.join(PUBLIC, post.permalink))), 'Rust 异步编程 3 篇笔记全部生成成功');
  for (const [index, post] of rustPosts.entries()) {
    const html = read(path.join(PUBLIC, post.permalink));
    const contextHtml = (html.match(/<nav class="chapter-context"[\s\S]*?<\/nav>/) || [''])[0];
    const pagerHtml = (html.match(/<aside class="chapter-pager"[\s\S]*?<\/aside>/) || [''])[0];
    check(contextHtml.includes('href="/rust/"') && contextHtml.includes('Async Rust · 异步编程') && contextHtml.includes('回到异步编程板块') && countMatches(contextHtml, /<li>/g) === 3 && countMatches(contextHtml, /class="is-current" aria-current="page"/g) === 1 && contextHtml.includes(`<b>0${post.series_order}</b> / 3`), `${post.file}: 顶部系列导航指向 Rust 专栏、列出三篇且仅标出当前篇`);
    check(pagerHtml.includes('href="/rust/#async-programming"') && pagerHtml.includes('全部 3 篇') && pagerHtml.includes('ASYNC RUST · 异步编程'), `${post.file}: 底部导航包含返回异步编程板块与全系列入口`);
    if (index === 0) {
      check(pagerHtml.includes('href="/rust/#async-programming"') && pagerHtml.includes('系列起点') && pagerHtml.includes('回到异步编程板块'), `${post.file}: 第一篇的上一站返回异步编程板块`);
    } else {
      check(pagerHtml.includes(`href="/${rustPosts[index - 1].permalink}" rel="prev"`), `${post.file}: 底部可返回 Rust 第 0${index} 篇`);
    }
    if (index === rustPosts.length - 1) {
      check(pagerHtml.includes('href="/rust/#async-programming"') && pagerHtml.includes('本章读完') && pagerHtml.includes('把三章连成一张图'), `${post.file}: 最后一篇引导回到异步编程板块并收束三章`);
    } else {
      check(pagerHtml.includes(`href="/${rustPosts[index + 1].permalink}" rel="next"`), `${post.file}: 底部可继续阅读 Rust 第 0${index + 2} 篇`);
    }
    check(html.includes('class="chapter-context"') && html.includes('class="chapter-pager"') && countMatches(html, /class="reading-figure/g) === countMatches(post.content, /class="reading-figure/g) && countMatches(html, /class="reading-figure/g) === 1, `${post.file}: 系列导航与原创示意图进入最终 HTML`);
    const htmlBody = html.slice(html.indexOf('<div class="post-body'), html.indexOf('<footer class="post-footer">'));
    check(!/\*\*/.test(htmlBody), `${post.file}: 正文无未渲染的 Markdown 加粗标记`);
  }
  const rustHub = read(path.join(PUBLIC, 'rust/index.html'));
  check(rustHub.includes('docs-wrap--grouped') && countMatches(rustHub, /class="docs-module"/g) === 1 && rustHub.includes('id="async-programming"') && rustHub.includes('<h3>异步编程</h3>'), 'Rust 专栏页包含独立的「异步编程」学习板块');
  check(rustHub.includes('3 篇系列笔记') && rustHub.includes('1 个学习板块') && rustHub.includes('按学习路线编排') && countMatches(rustHub, /class="lesson-item"/g) === 3, 'Rust 专栏页统计三篇笔记、一个板块并按学习路线列出全部文章');
  check(rustHub.includes('docs-module__trail') && rustHub.includes('I/O 并发') && rustHub.includes('Future 与 Waker') && rustHub.includes('自建任务队列') && rustHub.includes('《Async Rust》'), '异步编程板块展示三步学习路线与原书来源');
  check(RUST_PERMALINKS.every(permalink => rustHub.includes(`href="/${permalink}"`)), '异步编程板块的三张路线卡链接全部指向对应 Rust 笔记');
  console.log(`  · 校验 Rust 语言专栏：1 个异步编程板块、${rustPosts.length} 篇系列笔记、系列导航与 ${rustPosts.reduce((sum, post) => sum + countMatches(read(path.join(PUBLIC, post.permalink)), /class="reading-figure/g), 0)} 幅原创示意图`);

  // ---------------------------------------------------------- columns/pages
  const sectionPages = walk(path.join(ROOT, 'source'), '.md')
    .filter(file => !file.startsWith('_posts/'))
    .map(file => path.join(ROOT, 'source', file))
    .filter(file => fs.existsSync(file))
    .map(file => ({ file, ...parseFrontMatter(read(file)) }))
    .filter(page => page.layout === 'docs');
  check(sectionPages.length === EXPECTED_SECTIONS, `共 ${EXPECTED_SECTIONS} 个专栏落地页（实际 ${sectionPages.length}）`);
  for (const page of sectionPages) {
    const route = '/' + path.relative(path.join(ROOT, 'source'), page.file).split(path.sep).slice(0, -1).join('/') + '/';
    const file = path.join(PUBLIC, route, 'index.html');
    check(fs.existsSync(file), `专栏页已生成：${route}`);
    if (!fs.existsSync(file)) continue;
    const html = read(file);
    const expected = posts.filter(post => post.categories.includes(page.categoryName)).length;
    check(expected > 0 && countMatches(html, /class="lesson-item"/g) === expected, `专栏 ${route} 按顺序列出全部 ${expected} 篇笔记`);
    check(html.includes(page.title) && html.includes(page.description), `专栏 ${route} 展示正确的中文标题与简介`);
  }

  // ------------------------------------------------- reading PART & reading page
  const columns = read(path.join(PUBLIC, 'categories/index.html'));
  const readingPage = read(path.join(PUBLIC, 'reading/index.html'));
  check(countMatches(columns, /class="track-card"/g) === EXPECTED_SECTIONS, `专栏总览保留 ${EXPECTED_SECTIONS} 个技术方向入口`);
  check(columns.includes(`<strong>${EXPECTED_SECTIONS}</strong> 个技术专栏`) && columns.includes('<strong>3</strong> 本在读'), '专栏总览统计技术专栏与 3 本在读数目正确');
  const columnsReadingPart = (columns.match(/<section class="reading-part"[\s\S]*?<\/section>/) || [''])[0];
  check(columnsReadingPart.includes('读书 PART') && columnsReadingPart.includes('感应测井原理') && columnsReadingPart.includes('介电测井理论') && columnsReadingPart.includes('统计推断') && columnsReadingPart.includes('href="/logging/"') && columnsReadingPart.includes('href="/dielectric/"') && columnsReadingPart.includes('href="/statistics/inference/"') && countMatches(columnsReadingPart, /class="reading-card"/g) === 3, '专栏总览的独立「读书 PART」展示《感应测井原理》《介电测井理论》《统计推断》并链接各自章节导读');
  check(countMatches(columnsReadingPart, /7 篇笔记/g) === 2 && countMatches(columnsReadingPart, /16 篇笔记/g) === 1 && countMatches(columnsReadingPart, /第一章已整理/g) === 2 && countMatches(columnsReadingPart, /第 1–4 章已整理/g) === 1 && columnsReadingPart.includes('PRINCIPLES OF') && columnsReadingPart.includes('DIELECTRIC') && columnsReadingPart.includes('STATISTICAL') && columnsReadingPart.includes('SECOND EDITION') && columnsReadingPart.includes('--book-accent: #d97706') && columnsReadingPart.includes('--book-accent: #7c3aed'), '三张读书卡片分别按分类动态显示 7/7/16 篇笔记并保留底本与配色信息');
  check(countMatches(readingPage, /class="reading-card"/g) === 3 && readingPage.includes('href="/logging/"') && readingPage.includes('href="/dielectric/"') && readingPage.includes('href="/statistics/inference/"') && countMatches(readingPage, /class="reading-method__grid"[\s\S]*?<\/section>/g) === 1 && readingPage.includes('正在读的书'), '读书 PART 独立页面提供三本书的书架、读书方法与章节导读入口');
  const readingMethod = (readingPage.match(/<section class="reading-method"[\s\S]*?<\/section>/) || [''])[0];
  check(countMatches(readingMethod, /<article>/g) === 3 && readingMethod.includes('对照原书') && readingMethod.includes('重建直觉') && readingMethod.includes('沿地图回看'), '读书 PART 页面展示三层用法说明');
  check(!/<a class="track-card" href="\/(?:logging|dielectric|statistics\/inference)\//.test(columns), '专栏总览不把读书笔记列为与技术方向并列的专栏卡片');

  // ---------------------------------------------------------------- homepage
  const home = read(path.join(PUBLIC, 'index.html'));
  check(countMatches(home, /class="track-card"/g) === EXPECTED_SECTIONS, `首页展示 ${EXPECTED_SECTIONS} 个专栏入口`);
  check(!/<a class="track-card" href="\/(?:logging|dielectric|statistics\/inference)\//.test(home), '首页技术专栏区不把读书笔记当作技术专栏');
  check(home.includes('href="/reading/"') && /<a href="\/reading\/"[^>]*>[\s\S]{0,160}读书<\/a>/.test(home), '首页导航新增「读书」入口指向读书 PART');
  check(new RegExp(`<dt>${EXPECTED_SECTIONS}<\\/dt>\\s*<dd>个技术专栏<\\/dd>`).test(home) && new RegExp(`<span class="site-state-item-count">${EXPECTED_SECTIONS}<\\/span>\\s*<span class="site-state-item-name">`).test(home), `首页与侧栏统计为 ${EXPECTED_SECTIONS} 个技术专栏（两级分类不重复计数）`);
  check(countMatches(home, /class="project-card"/g) === 3, '首页展示 3 个精选开源项目');
  check(countMatches(home, /class="recent-card"/g) === 4, '首页展示 4 篇最近更新');
  check(home.includes(`<dt>${posts.length}</dt>`) && home.includes('在代码与地层之间') && home.includes('id="tracks"'), '首页统计与 Hero 文案正确');
  check(home.includes('https://github.com/Andre-HJR'), '首页包含 GitHub 主页入口');
  const homeExternal = [...new Set([...home.matchAll(/\bhref="(https?:\/\/[^"]+)"/g)].map(match => match[1]))];
  const unexpectedExternal = homeExternal.filter(url =>
    !/^https:\/\/github\.com\/Andre-HJR(?:\/|$)/.test(url) &&
    !/^https:\/\/andre-hjr\.github\.io(?:\/|$)/.test(url) &&
    !/^https:\/\/(?:hexo\.io|theme-next\.js\.org)(?:\/|$)/.test(url));
  check(unexpectedExternal.length === 0, `首页站外链接仅包含公开 GitHub、本站与框架署名：${unexpectedExternal.join(', ')}`);

  // --------------------------------------------------------- projects/about
  const projects = read(path.join(PUBLIC, 'projects/index.html'));
  const about = read(path.join(PUBLIC, 'about/index.html'));
  check(countMatches(projects, /class="project-card"/g) === 7, '项目页展示 7 个原创开源项目');
  check(countMatches(about, /class="project-card"/g) === 6, '关于页展示 6 个代表项目');
  for (const token of ['Andre-HJR', 'Mangyu', '杭州', '2018-10-19', '89', '17', 'XTF-CORE', 'LAS-CORE', 'Flog', 'FreeBSD', 'Lean 4', '半监督学习']) {
    check(about.includes(token), `关于页包含 GitHub 资料/关注方向：${token}`);
  }
  for (const token of ['https://github.com/Andre-HJR', 'https://github.com/Andre-HJR/xtf-core', 'https://github.com/Andre-HJR/flog', 'https://github.com/Andre-HJR/fbsd_uring']) {
    check(projects.includes(token) || about.includes(token) || home.includes(token), `公开项目链接存在：${token}`);
  }
  for (const [file, html] of [['projects/index.html', projects], ['about/index.html', about]]) {
    check(!/undefined|NaN|\[object Object\]/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), `${file} 无模板异常值`);
  }
  for (const project of ['xtf-core', 'las-core', 'flog', 'bt_mcu_controller', 'fbsd_uring', 'fbsd_avx_math', 'AD9850_AD7606_RF']) {
    check(projects.includes(`https://github.com/Andre-HJR/${project}`), `项目页链接 GitHub 仓库 ${project}`);
  }
  for (const doc of ['/c/11-project-xtf-core.html', '/c/12-project-las-core.html', '/flutter/09-project-bt-mcu-controller.html']) {
    check(fs.existsSync(path.join(PUBLIC, doc)) && projects.includes(`href="${doc}"`), `站内项目文档互通：${doc}`);
  }

  // -------------------------------------------------------- search & sitemap
  const searchXml = read(path.join(PUBLIC, 'search.xml'));
  const searchEntries = [...searchXml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];
  check(searchEntries.length === posts.length, `搜索索引收录 ${posts.length} 篇文章（实际 ${searchEntries.length}）`);
  check(searchEntries.every(entry => /<url>\/(?!\/)[^<]+<\/url>/.test(entry[1])), '搜索索引全部为单斜杠站内 URL');
  const searchTargets = searchEntries.map(entry => decodeEntities((entry[1].match(/<url>([^<]+)<\/url>/) || [])[1] || ''));
  check(searchTargets.every(url => fs.existsSync(path.join(PUBLIC, url.replace(/^\/+/, '')))), '搜索索引中的每篇文章目标均存在');
  check(searchEntries.some(entry => entry[1].includes('测井')) && searchEntries.some(entry => entry[1].includes('介电测井')) && searchEntries.some(entry => entry[1].includes('双电层')) && searchEntries.some(entry => entry[1].includes('半监督学习')) && searchEntries.some(entry => entry[1].includes('Waker')) && searchEntries.some(entry => entry[1].includes('任务窃取')) && searchEntries.some(entry => entry[1].includes('σ-域')) && searchEntries.some(entry => entry[1].includes('Jensen')), '搜索索引包含感应测井、介电测井（含双电层）、半监督学习、Rust 异步编程与统计推断全文');
  check(read(path.join(PUBLIC, 'robots.txt')).includes('https://andre-hjr.github.io/sitemap.xml'), 'robots.txt 指向站点地图');
  const sitemap = read(path.join(PUBLIC, 'sitemap.xml'));
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  check(locs.length >= posts.length + 10, `站点地图收录页面 ${locs.length} 个`);
  check(locs.every(url => url.startsWith('https://andre-hjr.github.io/')), '站点地图域名统一为 https://andre-hjr.github.io/');
  const badLocs = locs.filter(url => {
    const rel = decodeURIComponent(new URL(url).pathname).replace(/^\/+/, '');
    return !fs.existsSync(path.join(PUBLIC, rel.endsWith('/') ? rel + 'index.html' : rel));
  });
  check(badLocs.length === 0, `站点地图所有地址均有对应静态文件（异常 ${badLocs.length}）`);
  check(posts.every(post => locs.includes(`https://andre-hjr.github.io/${post.permalink}`)), '每篇文章均被站点地图收录');
  for (const loc of ['https://andre-hjr.github.io/', 'https://andre-hjr.github.io/about/index.html', 'https://andre-hjr.github.io/projects/index.html', 'https://andre-hjr.github.io/reading/index.html', 'https://andre-hjr.github.io/dielectric/index.html', 'https://andre-hjr.github.io/rust/index.html', 'https://andre-hjr.github.io/statistics/inference/index.html']) {
    check(locs.includes(loc), `站点地图包含关键页面：${loc}`);
  }

  // ------------------------------------------------------------------ summary
  console.log(`\n静态检查：${passed} 项通过，${failures.length} 项失败。`);
  if (!STATIC_ONLY) {
    console.log('浏览器检查（本地 Chrome + playwright-core）：');
    const browserPassed = await browserChecks();
    console.log(`浏览器检查：${browserPassed} 项通过。`);
  }

  if (failures.length > 0) {
    console.error(`\n共 ${failures.length} 项检查未通过：`);
    for (const failure of failures) console.error(` - ${failure}`);
    process.exitCode = 1;
  } else {
    console.log('\n全部检查通过。\n');
  }
}

main().catch(error => {
  console.error(`\n验收脚本异常：${error.stack || error}`);
  process.exitCode = 1;
});
