/* global hexo */

/**
 * Protect $...$ and $$...$$ from the Markdown parser.
 *
 * hexo-filter-mathjax renders math after Markdown has produced HTML. Without
 * protection, underscores, asterisks and line breaks inside TeX are consumed
 * by the Markdown parser first. We temporarily swap formulas for inert tokens,
 * then restore them as HTML-escaped TeX right before hexo-filter-mathjax runs.
 *
 * Fenced code blocks (including fenced blocks inside admonition blockquotes)
 * and inline code spans are skipped, so C# interpolated strings and shell
 * variables containing "$" are left untouched.
 */

'use strict';

const PREFIX = 'HJRMATHPLACEHOLDER';
const SUFFIX = 'END';
const TOKEN_RE = new RegExp(`${PREFIX}(\\d+)${SUFFIX}`, 'g');
const pending = new Map();
let nextId = 0;

function splitQuote(line) {
  const match = /^((?: {0,3}> ?)*)/.exec(line);
  return [match[1], line.slice(match[1].length)];
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function makeToken(value) {
  const token = `${PREFIX}${nextId++}${SUFFIX}`;
  pending.set(token, value);
  return token;
}

function isEscaped(text, index) {
  let slashes = 0;
  for (let i = index - 1; i >= 0 && text[i] === '\\'; --i) slashes += 1;
  return slashes % 2 === 1;
}

function isFenceStart(text) {
  return /^ {0,3}(`{3,}|~{3,})/.exec(text);
}

function protect(content) {
  const lines = content.split('\n');
  const output = [];
  let fence = null; // { char, length }

  for (let lineIndex = 0; lineIndex < lines.length; ++lineIndex) {
    const line = lines[lineIndex];
    const [quote, rest] = splitQuote(line);
    const fenceMatch = isFenceStart(rest);

    if (fence) {
      output.push(line);
      if (fenceMatch && fenceMatch[1][0] === fence.char &&
          fenceMatch[1].length >= fence.length) {
        fence = null;
      }
      continue;
    }
    if (fenceMatch) {
      fence = { char: fenceMatch[1][0], length: fenceMatch[1].length };
      output.push(line);
      continue;
    }

    let result = '';
    let i = 0;
    while (i < rest.length) {
      const char = rest[i];

      // Inline code span: copy through the matching backtick run.
      if (char === '`') {
        let run = 1;
        while (rest[i + run] === '`') run += 1;
        const marker = '`'.repeat(run);
        const close = rest.indexOf(marker, i + run);
        if (close !== -1) {
          result += rest.slice(i, close + run);
          i = close + run;
          continue;
        }
        result += rest.slice(i);
        break;
      }

      if (char === '$' && !isEscaped(rest, i)) {
        // Display math: $$ ... $$ (may span lines and blockquote markers).
        if (rest[i + 1] === '$') {
          const close = rest.indexOf('$$', i + 2);
          if (close !== -1) {
            const body = rest.slice(i + 2, close);
            if (body.trim()) {
              result += makeToken(`$$${escapeHtml(body)}$$`);
              i = close + 2;
              continue;
            }
          } else {
            const collected = [rest.slice(i + 2)];
            let closingLine = -1;
            let after = '';
            for (let j = lineIndex + 1; j < lines.length; ++j) {
              const [, nextRest] = splitQuote(lines[j]);
              const end = nextRest.indexOf('$$');
              if (end !== -1) {
                collected.push(nextRest.slice(0, end));
                closingLine = j;
                after = nextRest.slice(end + 2);
                break;
              }
              collected.push(nextRest);
            }
            if (closingLine !== -1) {
              const body = collected.join('\n').replace(/^\n+|\n+$/g, '');
              result += makeToken(`$$${escapeHtml(body)}$$`);
              // Preserve anything that follows the closing delimiter.
              if (after.trim()) {
                pending.set(`${PREFIX}${nextId - 1}${SUFFIX}`, `$$${escapeHtml(body)}$$${quote}${after}`);
              }
              output.push(quote + result);
              lineIndex = closingLine;
              result = null;
              break;
            }
          }
        }

        // Inline math: $ ... $ (single line).
        if (rest[i + 1] !== '$') {
          let j = i + 1;
          let close = -1;
          while (j < rest.length) {
            if (rest[j] === '$' && rest[j + 1] !== '$' && !isEscaped(rest, j)) {
              close = j;
              break;
            }
            ++j;
          }
          if (close !== -1) {
            const body = rest.slice(i + 1, close);
            if (body.trim() && !body.startsWith('\n')) {
              result += makeToken(`$${escapeHtml(body)}$`);
              i = close + 1;
              continue;
            }
          }
        }
      }

      result += char;
      i += 1;
    }

    if (result !== null) output.push(quote + result);
  }

  return output.join('\n');
}

hexo.extend.filter.register('before_post_render', data => {
  if (typeof data.content === 'string' && data.content.includes('$')) {
    data.content = protect(data.content);
  }
  return data;
}, 1);

hexo.extend.filter.register('after_post_render', data => {
  if (typeof data.content !== 'string' || !data.content.includes(PREFIX)) return data;
  data.content = data.content.replace(TOKEN_RE, (token) => {
    const restored = pending.get(token);
    if (restored === undefined) return token;
    pending.delete(token);
    return restored;
  });
  return data;
}, 1);
