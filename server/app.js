'use strict';
const fs = require('fs');
const path = require('path');
const express = require('express');
const compression = require('compression');
const { openDb } = require('./db');
const auth = require('./auth');
const { adminEnabled } = require('./config');
const { seed } = require('./seed');

const ROOT = path.join(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

function createApp(cfg, { log = console } = {}) {
  const db = openDb(cfg.dataDir);
  const secret = db.secret('session_secret');
  const ipSalt = db.secret('ip_salt');

  // First start only: add the starter articles so the blog is not empty.
  if (cfg.seedDemo && !db.getMeta('seeded') && db.articleCount() === 0) { seed(db); }
  db.setMeta('seeded', '1');

  const key = adminEnabled(cfg) ? auth.sessionKey(secret, cfg.adminPassword) : null;
  const isAdminReq = (req) => !!key && auth.verifyToken(auth.parseCookies(req.headers.cookie)[auth.COOKIE], key);

  // Version string for CSS/JS URLs so browsers re-download them only when they change.
  const assetV = ['css/site.css', 'js/site.js', 'js/boot.js'].map((f) => { try { return Math.floor(fs.statSync(path.join(PUBLIC, f)).mtimeMs).toString(36); } catch { return '0'; } }).join('');

  const ctxFor = (req, lang) => {
    let base = cfg.siteUrl;
    if (!base) {
      const host = String(req.get('host') || 'localhost');
      base = `${req.protocol}://${/^[a-z0-9.\-:[\]]+$/i.test(host) ? host : 'localhost'}`;
    }
    return { cfg, lang, base, assetV };
  };

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', cfg.trustProxy);
  app.use(compression());

  // Once the custom domain works, send people who land on the hosting provider's own address
  // (*.onrender.com) to the real domain. Off by default so the site is never unreachable while DNS is being set up.
  if (cfg.redirectToSiteUrl && cfg.siteUrl) {
    const siteHost = new URL(cfg.siteUrl).hostname;
    app.use((req, res, next) => {
      const host = String(req.hostname || '').toLowerCase();
      if (req.path === '/healthz' || host === siteHost || !host.endsWith('.onrender.com')) return next();
      res.redirect(301, cfg.siteUrl + req.originalUrl);
    });
  }

  // Security headers on every response.
  app.use((req, res, next) => {
    res.set({
      'Content-Security-Policy': CSP,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
      'Cross-Origin-Opener-Policy': 'same-origin',
    });
    if (req.secure) res.set('Strict-Transport-Security', 'max-age=31536000');
    next();
  });

  // Admin screen (a static single-page app). Never cached, never indexed.
  app.use('/admin', (req, res, next) => { res.set({ 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' }); next(); });
  app.get('/admin', (req, res) => res.sendFile(path.join(ROOT, 'admin', 'index.html')));

  // Static files: fingerprinted CSS/JS and fonts are cached for a year.
  app.use((req, res, next) => {
    if (/\.(css|js)$/.test(req.path)) res.set('Cache-Control', req.query.v ? 'public, max-age=31536000, immutable' : 'no-cache');
    next();
  });
  app.use(express.static(PUBLIC, {
    index: false,
    setHeaders(res, file) {
      if (/\.(woff2|png|svg)$/.test(file) && !file.includes(`${path.sep}admin${path.sep}`)) res.set('Cache-Control', 'public, max-age=2592000');
    },
  }));

  require('./routes/api')(app, { cfg, db, secret, ipSalt, log, isAdminReq });
  require('./routes/public')(app, { cfg, db, ctxFor, isAdminReq });

  // Last-resort error page (details go to the server log, never to the visitor).
  app.use((err, req, res, next) => {
    log.error('[error]', err);
    if (res.headersSent) return next(err);
    res.status(500).type('text/plain').send('Something went wrong. Please try again in a moment.');
  });

  return { app, db, close: () => db.close() };
}

module.exports = { createApp };
