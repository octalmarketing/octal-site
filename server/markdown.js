'use strict';
/**
 * A small, SAFE Markdown renderer for blog articles.
 * Every piece of text is HTML-escaped first; only the tags produced here can appear in the output.
 * Supported: ## headings, paragraphs, - lists, 1. lists, > quotes, ---, ``` code ```,
 * **bold**, *italic*, `code`, [links](https://...), ![images](https://...).
 * Raw HTML typed by an author is shown as text, never executed.
 */

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Only http(s), mailto, same-site paths and #anchors are allowed in links. */
function safeUrl(u, { image = false } = {}) {
  const url = String(u).trim();
  if (image) return /^https:\/\/[^\s]+$/i.test(url) || /^\/(?!\/)[^\s]*$/.test(url) ? url : null;
  return /^(https?:\/\/|mailto:)[^\s]+$/i.test(url) || /^\/(?!\/)[^\s]*$/.test(url) || /^#[\w-]*$/.test(url) ? url : null;
}

function inline(raw) {
  const stash = [];
  const keep = (html) => `${stash.push(html) - 1}`;
  let s = String(raw).replace(/[]/g, '');

  // code spans
  s = s.replace(/`([^`\n]+)`/g, (_, c) => keep(`<code>${esc(c)}</code>`));
  // images
  s = s.replace(/!\[([^\]\n]*)\]\(([^)\s]+)\)/g, (m, alt, url) => {
    const ok = safeUrl(url, { image: true });
    return ok ? keep(`<img src="${esc(ok)}" alt="${esc(alt)}" loading="lazy" decoding="async">`) : esc(alt);
  });
  // links
  s = s.replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (m, text, url) => {
    const ok = safeUrl(url);
    if (!ok) return text;
    const external = /^https?:\/\//i.test(ok);
    const label = inline(text.replace(/\[|\]/g, ''));
    return keep(`<a href="${esc(ok)}"${external ? ' rel="noopener noreferrer"' : ''}>${label}</a>`);
  });

  s = esc(s);
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
  s = s.replace(/(^|[^_\w])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>');
  return s.replace(/(\d+)/g, (_, i) => stash[+i]);
}

function slugifyHeading(text) {
  return String(text).toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60);
}

function render(md) {
  const lines = String(md || '').replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  const usedIds = new Set();
  let i = 0;

  const isBlockStart = (l) => /^(#{1,6})\s+/.test(l) || /^\s*[-*]\s+/.test(l) || /^\s*\d+[.)]\s+/.test(l) || /^>\s?/.test(l) || /^```/.test(l) || /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l);

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    // fenced code
    if (/^```/.test(line)) {
      const buf = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`);
      continue;
    }
    // heading: # and ## -> h2, ### -> h3, #### and deeper -> h4 (the article title is the page h1)
    let m = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (m) {
      const level = m[1].length <= 2 ? 2 : m[1].length === 3 ? 3 : 4;
      let id = slugifyHeading(m[2]) || 'section';
      let n = 2; const base = id;
      while (usedIds.has(id)) id = `${base}-${n++}`;
      usedIds.add(id);
      out.push(`<h${level} id="${esc(id)}">${inline(m[2])}</h${level}>`);
      i++; continue;
    }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) { out.push('<hr>'); i++; continue; }

    // lists
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s+/, ''));
      out.push(`<ul>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`);
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ''));
      out.push(`<ol>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>`);
      continue;
    }
    // blockquote
    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote>${buf.map((x) => inline(x)).join('<br>')}</blockquote>`);
      continue;
    }
    // paragraph
    const buf = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) buf.push(lines[i++]);
    out.push(`<p>${buf.map((x) => inline(x.trim())).join(' ')}</p>`);
  }
  return out.join('\n');
}

/** Plain text (no markup) for word counts and fallbacks. */
function toText(md) {
  return String(md || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function readingMinutes(md) {
  const words = toText(md).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

module.exports = { render, toText, readingMinutes, esc };
