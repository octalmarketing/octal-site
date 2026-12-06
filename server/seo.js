'use strict';
const { LANGS } = require('./i18n');
const { P } = require('./views');

const x = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

function sitemap(base, db) {
  const urls = [];
  const alt = (items) => items.map((a) => `<xhtml:link rel="alternate" hreflang="${a.lang}" href="${x(base + a.href)}"/>`).join('')
    + `<xhtml:link rel="alternate" hreflang="x-default" href="${x(base + (items.find((a) => a.lang === 'en') || items[0]).href)}"/>`;

  const stat = (builder, priority) => {
    const items = LANGS.map((l) => ({ lang: l, href: builder(l) }));
    items.forEach((a) => urls.push(`<url><loc>${x(base + a.href)}</loc>${alt(items)}<changefreq>weekly</changefreq><priority>${priority}</priority></url>`));
  };
  stat(P.home, '1.0');
  stat(P.blog, '0.8');
  stat(P.privacy, '0.2');

  const all = db.allPublished();
  for (const a of all) {
    const group = a.translation_key ? all.filter((o) => o.translation_key === a.translation_key) : [a];
    const items = group.map((o) => ({ lang: o.lang, href: P.article(o.lang, o.slug) }));
    urls.push(`<url><loc>${x(base + P.article(a.lang, a.slug))}</loc><lastmod>${x((a.updated_at || a.published_at).slice(0, 10))}</lastmod>${items.length > 1 ? alt(items) : ''}<changefreq>monthly</changefreq><priority>0.6</priority></url>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

function robots(base) {
  return `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`;
}

module.exports = { sitemap, robots };
