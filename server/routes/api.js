'use strict';
const crypto = require('crypto');
const express = require('express');
const auth = require('../auth');
const { adminEnabled } = require('../config');
const { LANGS, NEED_KEYS, BUDGET_KEYS, CATEGORY_KEYS } = require('../i18n');
const { render, readingMinutes } = require('../markdown');
const { notifyLead } = require('../notify');

const LEAD_STATUSES = ['new', 'contacted', 'qualified', 'won', 'lost'];

// ---------- validation ----------
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s().-]{7,25}$/;

function validateLead(body) {
  const errors = {};
  const v = {
    name: clean(body.name, 120),
    business: clean(body.business, 160),
    need: clean(body.need, 20),
    budget: clean(body.budget, 20),
    contact: clean(body.contact, 160),
    message: String(body.message ?? '').replace(/\u0000/g, '').trim().slice(0, 2000),
    lang: LANGS.includes(body.lang) ? body.lang : 'en',
    source_page: typeof body.source_page === 'string' && body.source_page.startsWith('/') ? clean(body.source_page, 200) : '',
  };
  if (!v.name) errors.name = 'required'; else if (v.name.length < 2) errors.name = 'short';
  if (!v.business) errors.business = 'required'; else if (v.business.length < 2) errors.business = 'short';
  if (!NEED_KEYS.includes(v.need)) errors.need = 'choice';
  if (!BUDGET_KEYS.includes(v.budget)) errors.budget = 'choice';
  if (!v.contact) errors.contact = 'required';
  else if (EMAIL.test(v.contact)) v.contact_type = 'email';
  else if (PHONE.test(v.contact) && v.contact.replace(/\D/g, '').length >= 7) v.contact_type = 'phone';
  else errors.contact = 'contact';
  if (!(body.consent === true || body.consent === 'yes' || body.consent === 'true')) errors.consent = 'consent';
  return { errors, value: v };
}

function slugify(s) {
  return String(s).normalize('NFKD').replace(/[̀-ًͯ-ٰٟ]/g, '').toLowerCase()
    .replace(/ß/g, 'ss').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
}

function validateArticle(body, db, id = 0) {
  const errors = {};
  const v = {
    lang: body.lang,
    title: clean(body.title, 160),
    slug: '',
    excerpt: clean(body.excerpt, 320),
    body_md: String(body.body_md ?? '').replace(/\u0000/g, '').slice(0, 100_000),
    category: body.category,
    status: body.status === 'published' ? 'published' : 'draft',
    translation_key: clean(body.translation_key, 64).toLowerCase(),
    meta_title: clean(body.meta_title, 120),
    meta_description: clean(body.meta_description, 320),
  };
  if (!LANGS.includes(v.lang)) errors.lang = 'invalid';
  if (!CATEGORY_KEYS.includes(v.category)) errors.category = 'invalid';
  if (v.title.length < 3) errors.title = 'required';
  v.slug = slugify(clean(body.slug, 120) || v.title);
  if (!v.slug) errors.slug = 'required';
  else if (!errors.lang && db.slugTaken(v.lang, v.slug, id)) errors.slug = 'taken';
  if (v.translation_key && !/^[a-z0-9-]{1,64}$/.test(v.translation_key)) errors.translation_key = 'invalid';
  if (!v.translation_key) v.translation_key = crypto.randomBytes(5).toString('hex');
  if (!errors.lang && !errors.translation_key && db.translationKeyTaken(v.translation_key, v.lang, id)) errors.translation_key = 'duplicate';
  if (v.status === 'published') {
    if (!v.excerpt) errors.excerpt = 'required';
    if (v.body_md.trim().length < 20) errors.body_md = 'required';
  }
  v.reading_minutes = readingMinutes(v.body_md);
  return { errors, value: v };
}

const csvCell = (val) => {
  let s = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // blocks spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

module.exports = function mountApi(app, { cfg, db, secret, ipSalt, log, isAdminReq }) {
  const publicJson = express.json({ limit: '30kb' });
  const adminJson = express.json({ limit: '600kb' });
  const leadLimiter = auth.rateLimiter({ windowMs: cfg.leadRateWindowMs, max: cfg.leadRateMax });
  const loginLimiter = auth.rateLimiter({ windowMs: 15 * 60 * 1000, max: 8 });
  const key = adminEnabled(cfg) ? auth.sessionKey(secret, cfg.adminPassword) : null;
  const secure = (req) => req.secure || req.get('x-forwarded-proto') === 'https';
  const ipHash = (ip) => crypto.createHash('sha256').update(`${ipSalt}:${ip}`).digest('hex').slice(0, 32);

  app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); res.set('X-Robots-Tag', 'noindex, nofollow'); next(); });

  // ---------- public: lead form ----------
  app.post('/api/leads', publicJson, (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    // Bot traps answer "success" so bots learn nothing: hidden field filled, or form sent faster than a human can.
    if (clean(body.company_website, 200)) return res.status(201).json({ ok: true });
    const ts = Number(body.ts);
    if (cfg.minFormSeconds > 0 && ts > 0 && Date.now() - ts < cfg.minFormSeconds * 1000) return res.status(201).json({ ok: true });

    const rl = leadLimiter.take(req.ip);
    if (!rl.ok) return res.set('Retry-After', String(rl.retryAfterSec)).status(429).json({ ok: false, error: 'rate' });

    const { errors, value } = validateLead(body);
    if (Object.keys(errors).length) return res.status(400).json({ ok: false, errors });

    const lead = db.insertLead({ ...value, ip_hash: ipHash(req.ip) });
    notifyLead(lead, cfg, log).catch((e) => log.error('[notify]', e.message));
    res.status(201).json({ ok: true });
  });

  // ---------- admin: session ----------
  const csrf = (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    if (req.get('x-requested-with') !== 'octal-admin') return res.status(403).json({ error: 'forbidden' });
    const origin = req.get('origin');
    if (origin) { try { if (new URL(origin).host !== req.get('host')) return res.status(403).json({ error: 'forbidden' }); } catch { return res.status(403).json({ error: 'forbidden' }); } }
    next();
  };
  const requireAdmin = (req, res, next) => {
    if (!key) return res.status(503).json({ error: 'admin_disabled' });
    if (!isAdminReq(req)) return res.status(401).json({ error: 'unauthorized' });
    next();
  };

  app.get('/api/admin/status', (req, res) => res.json({ enabled: !!key, authenticated: isAdminReq(req), ephemeral: !!cfg.ephemeralStorage }));

  app.post('/api/admin/login', csrf, adminJson, (req, res) => {
    if (!key) return res.status(503).json({ error: 'admin_disabled' });
    const rl = loginLimiter.take(req.ip);
    if (!rl.ok) return res.set('Retry-After', String(rl.retryAfterSec)).status(429).json({ error: 'rate' });
    if (!auth.passwordMatches(String(req.body?.password ?? ''), cfg.adminPassword)) return res.status(401).json({ error: 'invalid_password' });
    res.set('Set-Cookie', auth.cookieString(auth.createToken(key), { secure: secure(req), maxAgeMs: auth.SESSION_MS }));
    res.json({ ok: true });
  });

  app.post('/api/admin/logout', csrf, (req, res) => {
    res.set('Set-Cookie', auth.cookieString('', { secure: secure(req), maxAgeMs: 0 }));
    res.json({ ok: true });
  });

  // Everything below needs a valid admin session.
  app.use('/api/admin', csrf, requireAdmin);

  app.get('/api/admin/stats', (req, res) => res.json(db.stats()));

  // Diagnostic for go-live: shows how the server sees your own connection (used to set TRUST_PROXY correctly).
  app.get('/api/admin/whoami', (req, res) => res.json({ ip: req.ip, ips: req.ips, forwardedFor: req.get('x-forwarded-for') || null, secure: req.secure, protocol: req.protocol }));

  // ---------- admin: leads ----------
  app.get('/api/admin/leads', (req, res) => {
    const { status, q, limit, offset } = req.query;
    res.json(db.listLeads({ status, q: typeof q === 'string' ? q.slice(0, 100) : '', limit, offset }));
  });

  app.get('/api/admin/leads.csv', (req, res) => {
    const cols = ['id', 'created_at', 'status', 'name', 'business', 'need', 'budget', 'contact', 'contact_type', 'lang', 'message', 'notes', 'source_page'];
    const rows = db.allLeads().map((l) => cols.map((c) => csvCell(l[c])).join(','));
    res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"` });
    res.send('﻿' + [cols.join(','), ...rows].join('\r\n') + '\r\n');
  });

  app.patch('/api/admin/leads/:id', adminJson, (req, res) => {
    const id = Number(req.params.id);
    const patch = {};
    if (req.body?.status !== undefined) {
      if (!LEAD_STATUSES.includes(req.body.status)) return res.status(400).json({ errors: { status: 'invalid' } });
      patch.status = req.body.status;
    }
    if (req.body?.notes !== undefined) patch.notes = String(req.body.notes).replace(/\u0000/g, '').slice(0, 5000);
    const lead = db.updateLead(id, patch);
    if (!lead) return res.status(404).json({ error: 'not_found' });
    res.json(lead);
  });

  app.delete('/api/admin/leads/:id', (req, res) => {
    if (!db.deleteLead(Number(req.params.id))) return res.status(404).json({ error: 'not_found' });
    res.json({ ok: true });
  });

  // ---------- admin: articles ----------
  app.get('/api/admin/articles', (req, res) => {
    const { lang, status, q } = req.query;
    res.json({ rows: db.listArticlesAdmin({ lang, status, q: typeof q === 'string' ? q.slice(0, 100) : '' }) });
  });

  app.get('/api/admin/articles/:id', (req, res) => {
    const a = db.getArticle(Number(req.params.id));
    if (!a) return res.status(404).json({ error: 'not_found' });
    res.json(a);
  });

  app.post('/api/admin/articles', adminJson, (req, res) => {
    const { errors, value } = validateArticle(req.body || {}, db);
    if (Object.keys(errors).length) return res.status(errors.slug === 'taken' ? 409 : 400).json({ errors });
    res.status(201).json(db.createArticle(value));
  });

  app.put('/api/admin/articles/:id', adminJson, (req, res) => {
    const id = Number(req.params.id);
    if (!db.getArticle(id)) return res.status(404).json({ error: 'not_found' });
    const { errors, value } = validateArticle(req.body || {}, db, id);
    if (Object.keys(errors).length) return res.status(errors.slug === 'taken' ? 409 : 400).json({ errors });
    res.json(db.updateArticle(id, value));
  });

  app.delete('/api/admin/articles/:id', (req, res) => {
    if (!db.deleteArticle(Number(req.params.id))) return res.status(404).json({ error: 'not_found' });
    res.json({ ok: true });
  });

  app.post('/api/admin/preview', adminJson, (req, res) => {
    res.json({ html: render(String(req.body?.markdown ?? '').slice(0, 100_000)) });
  });

  app.post('/api/admin/slugify', adminJson, (req, res) => res.json({ slug: slugify(String(req.body?.text ?? '')) }));

  // JSON errors for the API (bad JSON, too large...)
  app.use('/api', (err, req, res, next) => {
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'too_large' });
    if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'bad_json' });
    log.error('[api]', err);
    res.status(500).json({ error: 'server_error' });
  });
};

module.exports.slugify = slugify;
module.exports.validateLead = validateLead;
