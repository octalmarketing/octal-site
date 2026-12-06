'use strict';
/* End-to-end checks against a real server on a temporary database. Run: npm test */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { load } = require('../server/config');
const { createApp } = require('../server/app');
const { render } = require('../server/markdown');
const { STR, LANGS } = require('../server/i18n');

const quiet = { log() {}, info() {}, warn() {}, error() {} };
const PASSWORD = 'correct-horse-battery';
let srv, base, ctx, dir, cookie;

const admin = (method, url, body) => fetch(base + url, {
  method,
  headers: { 'X-Requested-With': 'octal-admin', Cookie: cookie || '', ...(body ? { 'Content-Type': 'application/json' } : {}) },
  body: body ? JSON.stringify(body) : undefined,
});
const post = (url, body) => fetch(base + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const goodLead = (over = {}) => ({ name: 'Sara Test', business: 'Corner Bakery', need: 'customers', budget: 'balanced', contact: 'sara@example.com', consent: true, lang: 'en', ts: Date.now() - 10_000, source_page: '/en/', ...over });

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'octal-test-'));
  const cfg = load({ NODE_ENV: 'test', DATA_DIR: dir, SITE_URL: 'https://example.test', ADMIN_PASSWORD: PASSWORD, LEAD_RATE_MAX: '3', MIN_FORM_SECONDS: '2' });
  ctx = createApp(cfg, { log: quiet });
  await new Promise((r) => { srv = ctx.app.listen(0, '127.0.0.1', r); });
  base = `http://127.0.0.1:${srv.address().port}`;
});
after(() => { srv.close(); ctx.close(); fs.rmSync(dir, { recursive: true, force: true }); });

/* ---------------------------------------------------------------- public pages & SEO */
test('home page: semantic, SEO tags, structured data, security headers', async () => {
  const res = await fetch(base + '/en/');
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /<html lang="en" dir="ltr"/);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, 'exactly one h1');
  assert.match(html, /<link rel="canonical" href="https:\/\/example\.test\/en\/">/);
  for (const l of ['ar', 'de', 'fr', 'x-default']) assert.match(html, new RegExp(`hreflang="${l}"`));
  assert.match(html, /property="og:image"/);
  assert.match(html, /<form[^>]+data-form/);
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  assert.ok(ld.length >= 1, 'JSON-LD present and valid JSON');
  const types = JSON.stringify(ld);
  for (const t of ['Organization', 'WebSite', 'FAQPage']) assert.ok(types.includes(t), `${t} in JSON-LD`);
  // no inline executable script (CSP forbids it): only ld+json and the data blob
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>/g)].map((m) => m[1]);
  assert.ok(inline.every((a) => /application\/(ld\+)?json/.test(a)), `unexpected inline script: ${inline}`);
  assert.match(res.headers.get('content-security-policy'), /script-src 'self'/);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.match(res.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.ok(res.headers.get('referrer-policy'));
  assert.ok(res.headers.get('permissions-policy'));
});

test('every language renders; Arabic is right-to-left', async () => {
  for (const l of LANGS) {
    const res = await fetch(`${base}/${l}/`);
    assert.equal(res.status, 200, l);
    const html = await res.text();
    assert.match(html, new RegExp(`<html lang="${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}"`), l);
  }
});

test('translations are complete: every language has every string the English version has', () => {
  const walk = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? walk(v, `${p}${k}.`) : [`${p}${k}`]));
  const en = walk(STR.en).sort();
  for (const l of LANGS.filter((x) => x !== 'en')) {
    const keys = new Set(walk(STR[l]));
    const missing = en.filter((k) => !keys.has(k));
    assert.deepEqual(missing, [], `${l} is missing: ${missing.join(', ')}`);
  }
});

test('"/" redirects by browser language, falling back to English', async () => {
  const go = (al) => fetch(base + '/', { redirect: 'manual', headers: al ? { 'accept-language': al } : {} });
  let r = await go('de-DE,de;q=0.9,en;q=0.5'); assert.equal(r.status, 302); assert.match(r.headers.get('location'), /\/de\/$/);
  r = await go('ar-EG,ar;q=0.9'); assert.match(r.headers.get('location'), /\/ar\/$/);
  r = await go('ja-JP'); assert.match(r.headers.get('location'), /\/en\/$/);
  r = await go(); assert.match(r.headers.get('location'), /\/en\/$/);
});

test('robots.txt and sitemap.xml', async () => {
  const robots = await (await fetch(base + '/robots.txt')).text();
  assert.match(robots, /Disallow: \/admin/);
  assert.match(robots, /Sitemap: https:\/\/example\.test\/sitemap\.xml/);
  const sm = await (await fetch(base + '/sitemap.xml')).text();
  assert.match(sm, /<loc>https:\/\/example\.test\/en\/<\/loc>/);
  assert.match(sm, /xhtml:link[^>]+hreflang="ar"/);
  assert.match(sm, /\/en\/blog\/strategy-before-ads/);
  assert.ok(!sm.includes('/admin'), 'admin is not in the sitemap');
});

test('blog index, article and translation links', async () => {
  const idx = await (await fetch(base + '/en/blog')).text();
  assert.match(idx, /strategy-before-ads/);
  const res = await fetch(base + '/en/blog/strategy-before-ads');
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /BlogPosting/);
  assert.match(html, /BreadcrumbList/);
  assert.match(html, /hreflang="fr"/, 'translation linked via hreflang');
  assert.equal((await fetch(base + '/en/blog/does-not-exist')).status, 404);
});

test('404 pages: HTML for people, JSON for the API, both not indexable', async () => {
  const h = await fetch(base + '/en/nope');
  assert.equal(h.status, 404);
  assert.match(await h.text(), /noindex/);
  const a = await fetch(base + '/api/nope');
  assert.equal(a.status, 404);
  assert.equal((await a.json()).ok, false);
});

test('static assets are served with caching', async () => {
  for (const [p, type] of [['/css/site.css', 'text/css'], ['/js/site.js', 'javascript'], ['/fonts/inter-tight-latin-wght-normal.woff2', 'font/woff2'], ['/img/og-default.png', 'image/png']]) {
    const r = await fetch(base + p);
    assert.equal(r.status, 200, p);
    assert.ok((r.headers.get('content-type') || '').includes(type), `${p} content-type ${r.headers.get('content-type')}`);
  }
});

/* ---------------------------------------------------------------- lead form */
test('lead form: validation, bot traps, storage, rate limit', async () => {
  // invalid input -> field errors (this call counts toward the rate limit: 1 of 3)
  let r = await post('/api/leads', { name: '', consent: false });
  assert.equal(r.status, 400);
  const e = (await r.json()).errors;
  for (const k of ['name', 'business', 'need', 'budget', 'contact', 'consent']) assert.ok(e[k], `${k} error`);

  // bots: hidden field filled, or submitted instantly -> pretend success, store nothing (no rate-limit cost)
  r = await post('/api/leads', goodLead({ company_website: 'http://spam.example' })); assert.equal(r.status, 201);
  r = await post('/api/leads', goodLead({ ts: Date.now() })); assert.equal(r.status, 201);
  assert.equal(ctx.db.listLeads({}).total, 0, 'bot submissions are not stored');

  // real lead (2 of 3)
  r = await post('/api/leads', goodLead()); assert.equal(r.status, 201);
  assert.deepEqual(await r.json(), { ok: true });
  // phone numbers are accepted too (3 of 3)
  r = await post('/api/leads', goodLead({ name: 'Omar Ali', contact: '+49 170 1234567', lang: 'ar' })); assert.equal(r.status, 201);
  const { rows, total } = ctx.db.listLeads({});
  assert.equal(total, 2);
  assert.equal(rows.find((l) => l.name === 'Omar Ali').contact_type, 'phone');
  assert.equal(rows.find((l) => l.name === 'Sara Test').contact_type, 'email');
  assert.ok(!JSON.stringify(rows).includes('127.0.0.1'), 'raw IP is never stored');

  // over the limit -> 429 with Retry-After
  r = await post('/api/leads', goodLead());
  assert.equal(r.status, 429);
  assert.ok(r.headers.get('retry-after'));
  assert.equal(ctx.db.listLeads({}).total, 2);
});

test('lead form: unexpected input cannot break the server', async () => {
  const r = await fetch(base + '/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{not json' });
  assert.ok([400, 429].includes(r.status));
  const big = await fetch(base + '/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'x'.repeat(200_000) }) });
  assert.ok([413, 429].includes(big.status));
});

/* ---------------------------------------------------------------- admin */
test('admin API is locked without a session', async () => {
  for (const [m, u] of [['GET', '/api/admin/leads'], ['GET', '/api/admin/stats'], ['GET', '/api/admin/articles'], ['GET', '/api/admin/leads.csv']]) {
    const r = await fetch(base + u, { method: m, headers: { 'X-Requested-With': 'octal-admin' } });
    assert.equal(r.status, 401, u);
  }
  // state-changing request without the CSRF header is refused even with valid credentials
  const r = await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: PASSWORD }) });
  assert.equal(r.status, 403);
  // cross-site origin refused
  const x = await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'octal-admin', Origin: 'https://evil.example' }, body: JSON.stringify({ password: PASSWORD }) });
  assert.equal(x.status, 403);
  assert.equal((await fetch(base + '/admin')).headers.get('x-robots-tag'), 'noindex, nofollow');
});

test('admin login, cookie flags, and session use', async () => {
  let r = await admin('POST', '/api/admin/login', { password: 'wrong-password-123' });
  assert.equal(r.status, 401);
  r = await admin('POST', '/api/admin/login', { password: PASSWORD });
  assert.equal(r.status, 200);
  const set = r.headers.get('set-cookie');
  assert.match(set, /octal_admin=/); assert.match(set, /HttpOnly/i); assert.match(set, /SameSite=Strict/i);
  cookie = set.split(';')[0];
  r = await admin('GET', '/api/admin/stats'); assert.equal(r.status, 200);
  const s = await r.json(); assert.equal(s.leadsTotal, 2); assert.equal(s.leadsByStatus.new, 2);
  // a forged / tampered cookie is rejected
  const bad = await fetch(base + '/api/admin/stats', { headers: { Cookie: cookie.slice(0, -3) + 'abc', 'X-Requested-With': 'octal-admin' } });
  assert.equal(bad.status, 401);
});

test('admin: manage leads and export CSV safely', async () => {
  let r = await admin('GET', '/api/admin/leads?q=sara'); assert.equal((await r.json()).total, 1);
  const { rows } = ctx.db.listLeads({});
  const id = rows.find((l) => l.name === 'Sara Test').id;
  r = await admin('PATCH', `/api/admin/leads/${id}`, { status: 'qualified', notes: 'Wants a demo' });
  assert.equal(r.status, 200); assert.equal((await r.json()).status, 'qualified');
  r = await admin('PATCH', `/api/admin/leads/${id}`, { status: 'bogus' }); assert.equal(r.status, 400);
  r = await admin('GET', '/api/admin/leads?status=qualified'); assert.equal((await r.json()).total, 1);

  // spreadsheet formula injection in lead data is neutralised in the export
  ctx.db.insertLead({ name: '=HYPERLINK("http://evil.example","x")', business: '+cmd', need: 'unsure', budget: 'unsure', contact: 'a@b.co', contact_type: 'email', message: '', lang: 'en', source_page: '', ip_hash: 'x' });
  r = await admin('GET', '/api/admin/leads.csv');
  assert.match(r.headers.get('content-type'), /text\/csv/);
  assert.match(r.headers.get('content-disposition'), /attachment/);
  const bytes = new Uint8Array(await r.arrayBuffer());
  assert.deepEqual([...bytes.slice(0, 3)], [0xef, 0xbb, 0xbf], 'UTF-8 BOM so Excel reads Arabic correctly');
  const csv = new TextDecoder('utf-8').decode(bytes);
  assert.ok(csv.includes(`"'=HYPERLINK`), 'formula cell is prefixed');
  assert.ok(!/(^|,)"=HYPERLINK/m.test(csv), 'no raw formula cell');

  r = await admin('DELETE', `/api/admin/leads/${id}`); assert.equal(r.status, 200);
  assert.equal((await admin('DELETE', `/api/admin/leads/${id}`)).status, 404);
});

test('admin: blog article lifecycle (draft, preview, publish, sitemap, delete)', async () => {
  const body = '## Intro\n\nThis article has **bold** text and enough words to publish.\n\n<script>alert(1)</script>\n\n[bad](javascript:alert(1)) and [good](https://example.com)\n\n![x](javascript:alert(2))';
  let r = await admin('POST', '/api/admin/articles', { lang: 'en', title: 'Test article', excerpt: 'Short excerpt.', body_md: body, category: 'seo', status: 'draft' });
  assert.equal(r.status, 201);
  const art = await r.json();
  assert.equal(art.slug, 'test-article');

  // draft is invisible to the public and absent from the sitemap...
  assert.equal((await fetch(base + '/en/blog/test-article')).status, 404);
  assert.ok(!(await (await fetch(base + '/sitemap.xml')).text()).includes('test-article'));
  // ...but the admin can preview it (not indexable)
  const prev = await fetch(base + '/en/blog/test-article', { headers: { Cookie: cookie } });
  assert.equal(prev.status, 200); assert.match(await prev.text(), /noindex/);

  // duplicate slug in the same language -> 409
  r = await admin('POST', '/api/admin/articles', { lang: 'en', title: 'Another', slug: 'test-article', excerpt: 'x', body_md: body, category: 'seo', status: 'draft' });
  assert.equal(r.status, 409);
  // publishing needs an excerpt and a real body
  r = await admin('PUT', `/api/admin/articles/${art.id}`, { ...art, excerpt: '', status: 'published' });
  assert.equal(r.status, 400); assert.ok((await r.json()).errors.excerpt);

  r = await admin('PUT', `/api/admin/articles/${art.id}`, { ...art, status: 'published' });
  assert.equal(r.status, 200);
  const pub = await fetch(base + '/en/blog/test-article');
  assert.equal(pub.status, 200);
  const html = await pub.text();
  // XSS: raw HTML is shown as text, dangerous URLs are dropped
  assert.ok(!html.includes('<script>alert(1)'), 'raw script tag escaped');
  assert.ok(!/href="javascript:/i.test(html), 'javascript: link dropped');
  assert.ok(!/src="javascript:/i.test(html), 'javascript: image dropped');
  assert.match(html, /<a href="https:\/\/example\.com"/);
  assert.ok((await (await fetch(base + '/sitemap.xml')).text()).includes('/en/blog/test-article'));
  assert.ok((await (await fetch(base + '/en/blog')).text()).includes('test-article'));

  // list + filter
  r = await admin('GET', '/api/admin/articles?status=published&lang=en'); assert.ok((await r.json()).rows.some((a) => a.slug === 'test-article'));

  // delete
  r = await admin('DELETE', `/api/admin/articles/${art.id}`); assert.equal(r.status, 200);
  assert.equal((await fetch(base + '/en/blog/test-article')).status, 404);
  assert.ok(!(await (await fetch(base + '/sitemap.xml')).text()).includes('test-article'));
});

test('admin: Arabic slugs and linked translations', async () => {
  let r = await admin('POST', '/api/admin/articles', { lang: 'ar', title: 'مقال تجريبي', excerpt: 'ملخص قصير.', body_md: 'هذا نص طويل بما يكفي ليتم نشره في المدونة دون مشاكل.', category: 'strategy', status: 'published', translation_key: 'tr-test' });
  assert.equal(r.status, 201);
  const ar = await r.json();
  assert.ok(ar.slug.length > 0 && /[؀-ۿ]/.test(ar.slug), 'Arabic slug kept');
  assert.equal((await fetch(`${base}/ar/blog/${encodeURIComponent(ar.slug)}`)).status, 200);
  r = await admin('POST', '/api/admin/articles', { lang: 'en', title: 'Test translation', excerpt: 'Short.', body_md: 'This is a long enough body to publish without any trouble at all.', category: 'strategy', status: 'published', translation_key: 'tr-test' });
  assert.equal(r.status, 201);
  const html = await (await fetch(`${base}/ar/blog/${encodeURIComponent(ar.slug)}`)).text();
  assert.match(html, /hreflang="en"[^>]+test-translation|test-translation[^>]+hreflang="en"/);
  // the same key twice in one language is refused
  r = await admin('POST', '/api/admin/articles', { lang: 'en', title: 'Second english', excerpt: 'Short.', body_md: 'This is a long enough body to publish without any trouble at all.', category: 'strategy', status: 'draft', translation_key: 'tr-test' });
  assert.equal(r.status, 400); assert.equal((await r.json()).errors.translation_key, 'duplicate');
});

test('admin: logout ends the session', async () => {
  const r = await admin('POST', '/api/admin/logout', {});
  assert.equal(r.status, 200);
  assert.match(r.headers.get('set-cookie'), /Max-Age=0|Expires=/i);
});

/* ---------------------------------------------------------------- unit: markdown */
test('markdown renderer escapes HTML and filters URLs', () => {
  const out = render('# T\n\n<img src=x onerror=alert(1)> **ok** [a](data:text/html,x) [b](//evil.example) [c](/en/blog) `<b>`');
  assert.ok(!out.includes('<img src=x'), 'raw img escaped');
  assert.ok(!out.includes('data:text'), 'data: url dropped');
  assert.ok(!out.includes('href="//evil'), 'protocol-relative url dropped');
  assert.match(out, /<strong>ok<\/strong>/);
  assert.match(out, /href="\/en\/blog"/);
  assert.match(out, /<code>&lt;b&gt;<\/code>/);
  // authors cannot inject the renderer's internal placeholders
  assert.ok(!render('0 text').includes('undefined'));
});

test('admin is switched off when no strong password is configured', async () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'octal-test-off-'));
  const off = createApp(load({ NODE_ENV: 'test', DATA_DIR: d, SITE_URL: 'https://example.test', ADMIN_PASSWORD: 'short' }), { log: quiet });
  const s = await new Promise((r) => { const x = off.app.listen(0, '127.0.0.1', () => r(x)); });
  try {
    const b = `http://127.0.0.1:${s.address().port}`;
    const st = await (await fetch(b + '/api/admin/status')).json();
    assert.equal(st.enabled, false);
    const r = await fetch(b + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'octal-admin' }, body: JSON.stringify({ password: 'short' }) });
    assert.equal(r.status, 503);
  } finally { s.close(); off.close(); fs.rmSync(d, { recursive: true, force: true }); }
});

test('host redirect: *.onrender.com goes to the real domain, other hosts and /healthz do not', async () => {
  const d2 = fs.mkdtempSync(path.join(os.tmpdir(), 'octal-redir-'));
  const c2 = createApp(load({ NODE_ENV: 'test', DATA_DIR: d2, SITE_URL: 'https://example.test', REDIRECT_TO_SITE_URL: 'true', TRUST_PROXY: '1' }), { log: quiet });
  const s2 = await new Promise((r) => { const x = c2.app.listen(0, '127.0.0.1', () => r(x)); });
  try {
    const url = `http://127.0.0.1:${s2.address().port}`;
    const hit = (p, host) => fetch(url + p, { redirect: 'manual', headers: { 'X-Forwarded-Host': host } });
    const a = await hit('/en/?x=1', 'my-site.onrender.com');
    assert.equal(a.status, 301);
    assert.equal(a.headers.get('location'), 'https://example.test/en/?x=1');
    assert.equal((await hit('/healthz', 'my-site.onrender.com')).status, 200);
    assert.equal((await hit('/en/', 'example.test')).status, 200);
    assert.equal((await hit('/en/', 'www.example.test')).status, 200);
  } finally { s2.close(); c2.close(); fs.rmSync(d2, { recursive: true, force: true }); }
});
