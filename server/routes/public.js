'use strict';
const { LANGS, DEFAULT_LANG, CATEGORY_KEYS, pickLang } = require('../i18n');
const views = require('../views');
const { render } = require('../markdown');
const seo = require('../seo');

const { P } = views;

module.exports = function mountPublic(app, { cfg, db, ctxFor, isAdminReq }) {
  const langOk = (l) => LANGS.includes(l);
  const html = (res, status, body, { noindex = false } = {}) => {
    res.status(status).set('Content-Type', 'text/html; charset=utf-8');
    if (noindex) res.set('X-Robots-Tag', 'noindex, nofollow');
    res.set('Cache-Control', 'no-cache');
    res.send(body);
  };

  // ---- machine-readable files ----
  app.get('/robots.txt', (req, res) => {
    res.type('text/plain').set('Cache-Control', 'public, max-age=3600').send(seo.robots(ctxFor(req, DEFAULT_LANG).base));
  });
  app.get('/sitemap.xml', (req, res) => {
    res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(seo.sitemap(ctxFor(req, DEFAULT_LANG).base, db));
  });
  app.get('/healthz', (req, res) => { db.raw.prepare('SELECT 1').get(); res.json({ ok: true }); });
  app.get('/favicon.ico', (req, res) => res.redirect(301, '/img/favicon-32.png'));

  // ---- entry point: choose a language ----
  app.get('/', (req, res) => {
    res.set('Vary', 'Accept-Language').set('Cache-Control', 'no-cache');
    res.redirect(302, P.home(pickLang(req.headers['accept-language'])));
  });

  // ---- /en  /en/ ----
  app.get('/:lang', (req, res, next) => {
    const { lang } = req.params;
    if (!langOk(lang)) return next();
    if (!req.path.endsWith('/')) return res.redirect(301, P.home(lang));
    const ctx = ctxFor(req, lang);
    html(res, 200, views.renderHome(ctx, { posts: db.listPublished(lang, { limit: 3 }) }));
  });

  // ---- blog ----
  app.get('/:lang/blog', (req, res, next) => {
    const { lang } = req.params;
    if (!langOk(lang)) return next();
    if (req.path.endsWith('/')) return res.redirect(301, P.blog(lang));
    const category = CATEGORY_KEYS.includes(req.query.category) ? req.query.category : '';
    const ctx = ctxFor(req, lang);
    html(res, 200, views.renderBlog(ctx, { posts: db.listPublished(lang), category }));
  });

  app.get('/:lang/blog/:slug', (req, res, next) => {
    const { lang, slug } = req.params;
    if (!langOk(lang)) return next();
    let article = db.getPublished(lang, slug);
    let draft = false;
    if (!article && isAdminReq(req)) { article = db.getBySlug(lang, slug); draft = !!article; } // admins can preview drafts
    if (!article) return next();
    const ctx = ctxFor(req, lang);
    const related = db.listPublished(lang, { excludeId: article.id, limit: 20 })
      .sort((a, b) => (b.category === article.category) - (a.category === article.category)).slice(0, 2);
    const body = views.renderArticle(ctx, { article, html: render(article.body_md), related, translations: db.translationsOf(article) });
    html(res, 200, draft ? body.replace('<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">', '<meta name="robots" content="noindex,nofollow">') : body, { noindex: draft });
  });

  app.get('/:lang/privacy', (req, res, next) => {
    const { lang } = req.params;
    if (!langOk(lang)) return next();
    html(res, 200, views.renderPrivacy(ctxFor(req, lang)));
  });

  // ---- 404 ----
  app.use((req, res) => {
    const first = req.path.split('/')[1];
    const lang = langOk(first) ? first : pickLang(req.headers['accept-language']);
    if (req.path.startsWith('/api/')) return res.status(404).json({ ok: false, error: 'not_found' });
    html(res, 404, views.renderNotFound(ctxFor(req, lang)), { noindex: true });
  });
};
