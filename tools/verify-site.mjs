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
const PUBLIC = path.join(ROOT, 'public');
const POST_SOURCE = path.join(ROOT, 'source', '_posts');
const STATIC_ONLY = process.argv.includes('--static-only');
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
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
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
      '/', '/about/', '/projects/', '/categories/', '/archives/', '/tags/',
      '/c/', '/c/02-basic-syntax.html', '/c/11-project-xtf-core.html',
      '/rf/03-s-parameters.html', '/statistics/ssl/01-introduction.html',
      '/csharp/09-data-access.html', '/flutter/09-project-bt-mcu-controller.html',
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
      '/', '/about/', '/projects/', '/categories/', '/archives/', '/tags/',
      '/c/', '/c/02-basic-syntax.html', '/rf/03-s-parameters.html',
      '/statistics/ssl/01-introduction.html', '/flutter/09-project-bt-mcu-controller.html',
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
    for (const route of ['/', '/c/02-basic-syntax.html', '/about/']) {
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
    await browser.close();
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
    'archives/index.html', 'tags/index.html', 'search.xml', 'sitemap.xml', 'robots.txt',
    'favicon.ico', 'css/site.css', 'images/avatar.jpg', 'images/og-cover.png',
    'images/logo.svg', 'images/favicon-32x32.png', 'images/apple-touch-icon.png',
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

  // ---------------------------------------------------------- columns/pages
  const sectionPages = walk(path.join(ROOT, 'source'), '.md')
    .filter(file => !file.startsWith('_posts/'))
    .map(file => path.join(ROOT, 'source', file))
    .filter(file => fs.existsSync(file))
    .map(file => ({ file, ...parseFrontMatter(read(file)) }))
    .filter(page => page.layout === 'docs');
  check(sectionPages.length === 9, `共 9 个专栏落地页（实际 ${sectionPages.length}）`);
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

  // ---------------------------------------------------------------- homepage
  const home = read(path.join(PUBLIC, 'index.html'));
  check(countMatches(home, /class="track-card"/g) === 9, '首页展示 9 个专栏入口');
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
  check(searchEntries.some(entry => entry[1].includes('测井')) && searchEntries.some(entry => entry[1].includes('半监督学习')), '搜索索引包含测井与半监督学习全文');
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
  for (const loc of ['https://andre-hjr.github.io/', 'https://andre-hjr.github.io/about/index.html', 'https://andre-hjr.github.io/projects/index.html']) {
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
