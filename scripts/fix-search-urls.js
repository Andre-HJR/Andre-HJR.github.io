/* global hexo */

/**
 * hexo-generator-searchdb 1.5.0 concatenates config.root ("/") with
 * post.path (which already starts with "/" in Hexo 8), producing
 * protocol-relative URLs such as "//c/01-introduction.html" in search.xml.
 * Browsers would resolve those as a host named "c". Normalise only those
 * leading double slashes on the generated route before Hexo writes it.
 *
 * Kept idempotent so it is harmless after the upstream plugin is fixed.
 */

'use strict';

hexo.extend.filter.register('after_generate', async function normalizeSearchUrls() {
  const route = hexo.route;
  const searchPath = (hexo.config.search && hexo.config.search.path) || 'search.xml';
  const stream = route.get(searchPath);
  if (!stream) return;

  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const xml = Buffer.concat(chunks.map(chunk => (Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)))).toString('utf8');
  const fixed = xml.replace(/<url>\/\/(?!\/)/g, '<url>/');
  if (fixed !== xml) route.set(searchPath, fixed);
}, 20);
