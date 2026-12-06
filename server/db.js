'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Database = require('better-sqlite3');
const { LANGS, NEED_KEYS, BUDGET_KEYS, CATEGORY_KEYS } = require('./i18n');

const now = () => new Date().toISOString();

/** Opens (and creates) the SQLite database. One file: data/octal.db. */
function openDb(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true });
  const file = path.join(dataDir, 'octal.db');
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');

  db.exec(`
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);

    CREATE TABLE IF NOT EXISTS articles (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      lang             TEXT NOT NULL CHECK (lang IN ('en','ar','de','fr')),
      slug             TEXT NOT NULL,
      title            TEXT NOT NULL,
      excerpt          TEXT NOT NULL DEFAULT '',
      body_md          TEXT NOT NULL DEFAULT '',
      category         TEXT NOT NULL DEFAULT 'strategy',
      status           TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
      translation_key  TEXT,
      meta_title       TEXT NOT NULL DEFAULT '',
      meta_description TEXT NOT NULL DEFAULT '',
      reading_minutes  INTEGER NOT NULL DEFAULT 1,
      published_at     TEXT,
      created_at       TEXT NOT NULL,
      updated_at       TEXT NOT NULL,
      UNIQUE (lang, slug)
    );
    CREATE INDEX IF NOT EXISTS idx_articles_pub ON articles (status, lang, published_at DESC);
    CREATE INDEX IF NOT EXISTS idx_articles_tk ON articles (translation_key);

    CREATE TABLE IF NOT EXISTS leads (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at   TEXT NOT NULL,
      name         TEXT NOT NULL,
      business     TEXT NOT NULL,
      need         TEXT NOT NULL,
      budget       TEXT NOT NULL,
      contact      TEXT NOT NULL,
      contact_type TEXT NOT NULL,
      message      TEXT NOT NULL DEFAULT '',
      lang         TEXT NOT NULL DEFAULT 'en',
      source_page  TEXT NOT NULL DEFAULT '',
      status       TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','qualified','won','lost')),
      notes        TEXT NOT NULL DEFAULT '',
      ip_hash      TEXT NOT NULL DEFAULT '',
      updated_at   TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_leads_created ON leads (created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_leads_status ON leads (status);
  `);

  const q = {
    getMeta: db.prepare('SELECT value FROM meta WHERE key = ?'),
    setMeta: db.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'),
  };

  const api = {
    raw: db,
    close: () => db.close(),

    // ---------- meta ----------
    getMeta: (k) => q.getMeta.get(k)?.value ?? null,
    setMeta: (k, v) => q.setMeta.run(k, String(v)),
    /** A random secret generated once and kept in the database (used to sign admin sessions, hash IPs). */
    secret(name) {
      let v = api.getMeta(name);
      if (!v) { v = crypto.randomBytes(32).toString('hex'); api.setMeta(name, v); }
      return v;
    },

    // ---------- leads ----------
    insertLead(l) {
      const t = now();
      const info = db.prepare(`INSERT INTO leads (created_at, name, business, need, budget, contact, contact_type, message, lang, source_page, ip_hash, updated_at)
        VALUES (@created_at, @name, @business, @need, @budget, @contact, @contact_type, @message, @lang, @source_page, @ip_hash, @updated_at)`)
        .run({ created_at: t, updated_at: t, message: '', source_page: '', ip_hash: '', ...l });
      return api.getLead(info.lastInsertRowid);
    },
    getLead: (id) => db.prepare('SELECT * FROM leads WHERE id = ?').get(id),
    listLeads({ status, q: text, limit = 50, offset = 0 } = {}) {
      const where = []; const args = {};
      if (status && ['new', 'contacted', 'qualified', 'won', 'lost'].includes(status)) { where.push('status = @status'); args.status = status; }
      if (text) {
        where.push('(name LIKE @q ESCAPE \'\\\' OR business LIKE @q ESCAPE \'\\\' OR contact LIKE @q ESCAPE \'\\\' OR message LIKE @q ESCAPE \'\\\')');
        args.q = `%${String(text).replace(/[\\%_]/g, (c) => '\\' + c)}%`;
      }
      const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
      const total = db.prepare(`SELECT COUNT(*) c FROM leads ${w}`).get(args).c;
      const rows = db.prepare(`SELECT * FROM leads ${w} ORDER BY created_at DESC, id DESC LIMIT @limit OFFSET @offset`)
        .all({ ...args, limit: Math.min(Math.max(+limit || 50, 1), 500), offset: Math.max(+offset || 0, 0) });
      return { total, rows };
    },
    allLeads: () => db.prepare('SELECT * FROM leads ORDER BY created_at DESC, id DESC').all(),
    updateLead(id, { status, notes }) {
      const cur = api.getLead(id);
      if (!cur) return null;
      db.prepare('UPDATE leads SET status = ?, notes = ?, updated_at = ? WHERE id = ?')
        .run(status ?? cur.status, notes ?? cur.notes, now(), id);
      return api.getLead(id);
    },
    deleteLead: (id) => db.prepare('DELETE FROM leads WHERE id = ?').run(id).changes > 0,

    // ---------- articles ----------
    getArticle: (id) => db.prepare('SELECT * FROM articles WHERE id = ?').get(id),
    getBySlug: (lang, slug) => db.prepare('SELECT * FROM articles WHERE lang = ? AND slug = ?').get(lang, slug),
    translationKeyTaken: (key, lang, excludeId = 0) => !!db.prepare('SELECT 1 FROM articles WHERE translation_key = ? AND lang = ? AND id != ?').get(key, lang, excludeId),
    getPublished: (lang, slug) => db.prepare("SELECT * FROM articles WHERE lang = ? AND slug = ? AND status = 'published'").get(lang, slug),
    listPublished(lang, { category, limit = 100, excludeId } = {}) {
      const where = ["status = 'published'", 'lang = @lang']; const args = { lang, limit };
      if (category) { where.push('category = @category'); args.category = category; }
      if (excludeId) { where.push('id != @excludeId'); args.excludeId = excludeId; }
      return db.prepare(`SELECT * FROM articles WHERE ${where.join(' AND ')} ORDER BY published_at DESC, id DESC LIMIT @limit`).all(args);
    },
    /** Published versions of the same article in other languages (for hreflang and the language switcher). */
    translationsOf(article) {
      if (!article.translation_key) return [];
      return db.prepare("SELECT lang, slug FROM articles WHERE translation_key = ? AND status = 'published' AND id != ?").all(article.translation_key, article.id);
    },
    allPublished: () => db.prepare("SELECT * FROM articles WHERE status = 'published' ORDER BY published_at DESC").all(),
    listArticlesAdmin({ lang, status, q: text } = {}) {
      const where = []; const args = {};
      if (lang && LANGS.includes(lang)) { where.push('lang = @lang'); args.lang = lang; }
      if (status === 'draft' || status === 'published') { where.push('status = @status'); args.status = status; }
      if (text) { where.push("(title LIKE @q ESCAPE '\\' OR slug LIKE @q ESCAPE '\\')"); args.q = `%${String(text).replace(/[\\%_]/g, (c) => '\\' + c)}%`; }
      const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
      return db.prepare(`SELECT id, lang, slug, title, category, status, translation_key, published_at, updated_at FROM articles ${w} ORDER BY updated_at DESC, id DESC`).all(args);
    },
    slugTaken: (lang, slug, excludeId = 0) => !!db.prepare('SELECT 1 FROM articles WHERE lang = ? AND slug = ? AND id != ?').get(lang, slug, excludeId),
    createArticle(a) {
      const t = now();
      const info = db.prepare(`INSERT INTO articles (lang, slug, title, excerpt, body_md, category, status, translation_key, meta_title, meta_description, reading_minutes, published_at, created_at, updated_at)
        VALUES (@lang, @slug, @title, @excerpt, @body_md, @category, @status, @translation_key, @meta_title, @meta_description, @reading_minutes, @published_at, @created_at, @updated_at)`)
        .run({ ...a, published_at: a.status === 'published' ? (a.published_at || t) : null, created_at: t, updated_at: t });
      return api.getArticle(info.lastInsertRowid);
    },
    updateArticle(id, a) {
      const cur = api.getArticle(id);
      if (!cur) return null;
      let published_at = cur.published_at;
      if (a.status === 'published' && !published_at) published_at = a.published_at || now();
      if (a.status === 'draft') published_at = cur.published_at; // keep the original date if re-published later
      db.prepare(`UPDATE articles SET lang=@lang, slug=@slug, title=@title, excerpt=@excerpt, body_md=@body_md, category=@category, status=@status,
        translation_key=@translation_key, meta_title=@meta_title, meta_description=@meta_description, reading_minutes=@reading_minutes,
        published_at=@published_at, updated_at=@updated_at WHERE id=@id`)
        .run({ ...a, id, published_at, updated_at: now() });
      return api.getArticle(id);
    },
    deleteArticle: (id) => db.prepare('DELETE FROM articles WHERE id = ?').run(id).changes > 0,
    countArticles: () => db.prepare('SELECT status, COUNT(*) c FROM articles GROUP BY status').all(),
    articleCount: () => db.prepare('SELECT COUNT(*) c FROM articles').get().c,

    stats() {
      const leads = db.prepare('SELECT status, COUNT(*) c FROM leads GROUP BY status').all();
      const byStatus = Object.fromEntries(leads.map((r) => [r.status, r.c]));
      const week = db.prepare("SELECT COUNT(*) c FROM leads WHERE created_at >= ?").get(new Date(Date.now() - 7 * 864e5).toISOString()).c;
      const arts = Object.fromEntries(api.countArticles().map((r) => [r.status, r.c]));
      return { leadsTotal: leads.reduce((n, r) => n + r.c, 0), leadsByStatus: byStatus, leadsLast7Days: week, articlesPublished: arts.published || 0, articlesDraft: arts.draft || 0 };
    },
  };
  return api;
}

module.exports = { openDb, NEED_KEYS, BUDGET_KEYS, CATEGORY_KEYS };
