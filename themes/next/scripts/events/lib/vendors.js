'use strict';

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const { url_for } = require('hexo-util');
const { getVendors } = require('./utils');

const vendorsFile = fs.readFileSync(path.join(__dirname, '../../../_vendors.yml'));
const dependencies = yaml.load(vendorsFile);

module.exports = hexo => {
  const { vendors, creative_commons, pace } = hexo.theme.config;
  // HJR customization: self-host only Font Awesome, the one vendor asset this
  // site actually loads. The stock @next-theme/plugins generator copies every
  // optional package (MathJax, KaTeX, Mermaid, PDF.js…) even when disabled.
  // Math is rendered at build time, so none of those browser bundles are needed.
  hexo.extend.generator.register('hjr_local_fontawesome', () => {
    const base = path.join(hexo.base_dir, 'node_modules', '@fortawesome', 'fontawesome-free');
    const target = 'lib/@fortawesome/fontawesome-free';
    const assets = [];
    const css = path.join(base, 'css', 'all.min.css');
    if (fs.existsSync(css)) {
      assets.push({ path: `${target}/css/all.min.css`, data: fs.readFileSync(css) });
    }
    const fonts = path.join(base, 'webfonts');
    if (fs.existsSync(fonts)) {
      for (const name of fs.readdirSync(fonts)) {
        const file = path.join(fonts, name);
        if (fs.statSync(file).isFile()) {
          assets.push({ path: `${target}/webfonts/${name}`, data: fs.readFileSync(file) });
        }
      }
    }
    if (!assets.length) {
      hexo.log.warn('Font Awesome files were not found. Run pnpm install before building.');
    }
    // Client runtime for the local search box (the index itself is search.xml).
    const searchRuntime = path.join(hexo.base_dir, 'node_modules', 'hexo-generator-searchdb', 'dist', 'search.js');
    if (fs.existsSync(searchRuntime)) {
      assets.push({ path: 'lib/hexo-generator-searchdb/dist/search.js', data: fs.readFileSync(searchRuntime) });
    } else {
      hexo.log.warn('hexo-generator-searchdb client runtime was not found. Run pnpm install before building.');
    }
    return assets;
  });
  let { plugins = 'cdnjs' } = vendors;
  for (const [key, value] of Object.entries(dependencies)) {
    // This script will be executed repeatedly when Hexo listens file changes
    // But the variable vendors[key] only needs to be modified once
    if (vendors[key] && typeof vendors[key] === 'string') {
      vendors[key] = {
        url: url_for.call(hexo, vendors[key])
      };
      continue;
    }
    if (key === 'creative_commons') {
      value.file = `${value.dir}/${creative_commons.size}/${creative_commons.license.replace(/-/g, '_')}.svg`;
    }
    if (key === 'pace_css') {
      value.file = `${value.dir}/${pace.color}/pace-theme-${pace.theme}.css`;
    }
    const { name, file } = value;
    const links = getVendors({
      ...value,
      minified: file,
      local   : url_for.call(hexo, `lib/${name}/${file}`),
      custom  : vendors.custom_cdn_url
    });
    vendors[key] = {
      url      : links[plugins] || links.cdnjs,
      // Subresource Integrity only adds value for cross-origin CDN assets.
      // The hashes in _vendors.yml are computed for the CDN builds; when
      // self-hosting (`plugins: local`) the files are served same-origin and
      // may differ byte-for-byte from those builds (e.g. a newer bundled
      // version), so a hardcoded hash would make the browser block them.
      // Omit integrity for local assets.
      integrity: plugins === 'local' ? undefined : value.integrity
    };
    if (key === 'mathjax') {
      vendors.mathjax_font_path = plugins === 'local'
        ? url_for.call(hexo, 'lib/@mathjax/mathjax-newcm-font')
        : undefined;
    }
  }
};
