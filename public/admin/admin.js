/* Octal admin: leads inbox + blog editor. Vanilla JS, no dependencies.
   Every piece of stored data (lead names, messages, notes...) is untrusted: it is only ever put into the page
   with textContent / DOM nodes. The single exception is the article preview, whose HTML comes from the
   server-side Markdown renderer (it escapes everything and allows only safe links and images). */
(() => {
  'use strict';

  const LANGS = { en: 'English', ar: 'العربية', de: 'Deutsch', fr: 'Français' };
  const CATS = { strategy: 'Strategy', digitalization: 'Digitalization', automation: 'Automation', seo: 'SEO & growth' };
  const NEED = { customers: 'More customers', digital: 'Get digital', automation: 'Automate the busywork', strategy: 'A clear plan', unsure: 'Not sure yet' };
  const BUDGET = { lean: 'Lean', balanced: 'Balanced', ambitious: 'Ambitious', unsure: 'Not sure yet' };
  const STATUSES = ['new', 'contacted', 'qualified', 'won', 'lost'];
  const STATUS_COLOR = { new: '#fdff4c', contacted: '#009dff', qualified: '#e741f6', won: '#8ff624', lost: '#cfc8d6' };
  const ERR = {
    required: 'Required', taken: 'This URL is already used in this language', invalid: 'Invalid value',
    duplicate: 'Another article in this language already uses this key',
  };

  const $app = document.getElementById('app');
  const state = { enabled: true, authed: false, ephemeral: false, stats: null, leads: { rows: [], total: 0, q: '', status: '' }, articles: { rows: [], q: '', lang: '', status: '' } };
  let dirty = false, lastHash = location.hash, ignoreHash = false;

  /* ---------- tiny helpers ---------- */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...kids.flat(Infinity).filter((x) => x != null && x !== false));
    return el;
  }
  const fmtDate = (iso) => { try { return new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }); } catch { return iso || ''; } };
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const badge = (text, cls) => h('span', { class: `badge ${cls || ''}` }, text);

  function toast(msg, bad) {
    const box = document.getElementById('toasts');
    const t = h('div', { class: `toast${bad ? ' toast--bad' : ''}` }, msg);
    box.append(t);
    setTimeout(() => t.remove(), bad ? 6000 : 2800);
  }

  async function api(method, path, body) {
    const res = await fetch('/api/admin' + path, {
      method, credentials: 'same-origin',
      headers: { 'X-Requested-With': 'octal-admin', ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    let data = null;
    try { data = await res.json(); } catch { /* not json */ }
    if (res.status === 401 && path !== '/login') { state.authed = false; renderLogin('Your session expired. Please sign in again.'); throw Object.assign(new Error('unauthorized'), { status: 401 }); }
    if (!res.ok) throw Object.assign(new Error((data && data.error) || 'error'), { status: res.status, data });
    return data;
  }

  /* ---------- login ---------- */
  function renderLogin(note) {
    dirty = false;
    const err = h('p', { class: 'notice notice--bad', role: 'alert', hidden: !note }, note || '');
    const pw = h('input', { class: 'input', type: 'password', id: 'pw', autocomplete: 'current-password', required: true, 'aria-label': 'Password' });
    const btn = h('button', { class: 'btn', type: 'submit' }, 'Sign in');
    const form = h('form', { class: 'field', onsubmit: async (e) => {
      e.preventDefault(); err.hidden = true; btn.disabled = true;
      try { await api('POST', '/login', { password: pw.value }); state.authed = true; start(); }
      catch (ex) {
        err.hidden = false;
        err.textContent = ex.status === 429 ? 'Too many attempts. Wait a few minutes and try again.' : ex.status === 401 ? 'Wrong password.' : ex.message === 'admin_disabled' ? 'Admin is switched off on this server.' : 'Could not sign in. Try again.';
        btn.disabled = false; pw.select();
      }
    } }, h('label', { for: 'pw' }, 'Password'), pw, h('div', {}, btn));
    $app.replaceChildren(h('main', { class: 'login' }, h('div', { class: 'card' },
      h('img', { src: '/img/logo.svg', alt: 'Octal Marketing', width: 120, height: 43 }), h('h1', {}, 'Admin'),
      state.enabled ? [err, form] : h('p', { class: 'notice notice--bad' }, 'The admin is switched off. Set ADMIN_PASSWORD (12 characters or more) on the server and restart it.'),
    )));
    if (state.enabled) pw.focus();
  }

  /* ---------- shell + router ---------- */
  function shell(active, ...content) {
    const newCount = state.stats ? (state.stats.leadsByStatus.new || 0) : 0;
    const nav = (href, key, label, count) => h('a', { class: 'nav', href, ...(active === key ? { 'aria-current': 'page' } : {}) }, label, count ? h('span', { class: 'count' }, String(count)) : null);
    $app.replaceChildren(h('div', { class: 'shell' },
      h('aside', { class: 'side' },
        h('img', { src: '/img/logo.svg', alt: 'Octal', width: 94, height: 33 }),
        h('nav', { 'aria-label': 'Admin' }, nav('#/', 'home', 'Overview'), nav('#/leads', 'leads', 'Leads', newCount), nav('#/articles', 'articles', 'Articles')),
        h('div', { class: 'spacer' }),
        h('div', { class: 'small' },
          h('a', { href: '/en/', target: '_blank', rel: 'noopener' }, 'View site ↗'),
          h('button', { type: 'button', onclick: async () => { try { await api('POST', '/logout', {}); } catch { /* ignore */ } state.authed = false; renderLogin(); } }, 'Sign out')),
      ),
      h('main', { class: 'main', id: 'main' },
        state.ephemeral ? h('p', { class: 'notice notice--warn', style: 'margin-block-end:16px' }, 'Free hosting: this data is temporary and is erased whenever the server sleeps or redeploys. Your lead alert emails are the real record. Export the CSV regularly, and upgrade to a paid plan with a permanent disk to keep data.') : null,
        ...content)));
  }

  async function refreshStats() { try { state.stats = await api('GET', '/stats'); } catch (e) { if (e.status === 401) throw e; } }

  async function route() {
    if (!state.authed) return;
    const [path, query = ''] = (location.hash.slice(1) || '/').split('?');
    const q = new URLSearchParams(query);
    const parts = path.split('/').filter(Boolean);
    try {
      await refreshStats();
      if (!parts.length) return await viewHome();
      if (parts[0] === 'leads') return await viewLeads();
      if (parts[0] === 'articles' && !parts[1]) return await viewArticles();
      if (parts[0] === 'articles') return await viewEditor(parts[1], q);
      location.hash = '#/';
    } catch (e) { if (e.status !== 401) { shell('', h('p', { class: 'notice notice--bad' }, 'Something went wrong loading this page. Reload and try again.')); console.error(e); } }
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', () => {
    if (ignoreHash) { ignoreHash = false; lastHash = location.hash; return; }
    if (dirty && !window.confirm('You have unsaved changes. Leave this page and discard them?')) { ignoreHash = true; location.hash = lastHash; return; }
    dirty = false; lastHash = location.hash; route();
  });
  window.addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- overview ---------- */
  async function viewHome() {
    const s = state.stats;
    const leads = await api('GET', '/leads?limit=6');
    const total = s.leadsTotal || 0;
    const pipe = h('div', { class: 'pipe', role: 'img', 'aria-label': 'Lead pipeline' }, STATUSES.map((k) => (s.leadsByStatus[k] ? h('i', { style: `width:${(s.leadsByStatus[k] / total) * 100}%;background:${STATUS_COLOR[k]}` }) : null)));
    const legend = h('ul', { class: 'legend' }, STATUSES.map((k) => h('li', {}, badge(k, `badge--${k}`), ' ', String(s.leadsByStatus[k] || 0))));
    shell('home',
      h('div', { class: 'top' }, h('h1', { class: 'title' }, 'Overview'), h('a', { class: 'btn', href: '#/articles/new' }, 'New article')),
      h('div', { class: 'grid stats' },
        stat(s.leadsByStatus.new || 0, 'New leads', true), stat(s.leadsLast7Days, 'Leads, last 7 days'), stat(total, 'Leads, all time'),
        stat(s.articlesPublished, 'Published articles'), stat(s.articlesDraft, 'Drafts')),
      h('div', { class: 'card', style: 'margin-block-start:16px' },
        h('h2', { style: 'font:800 24px/1.1 var(--display);text-transform:uppercase' }, 'Pipeline'),
        total ? [pipe, legend] : h('p', { class: 'muted', style: 'margin-block-start:8px' }, 'No leads yet. They appear here the moment someone sends the form.')),
      h('div', { style: 'margin-block-start:16px' }, h('h2', { style: 'font:800 24px/1.1 var(--display);text-transform:uppercase;margin-block-end:8px' }, 'Latest leads'),
        leads.rows.length ? leadTable(leads.rows, true) : h('p', { class: 'empty' }, 'Nothing here yet.')),
    );
    bindLeadRows(leads.rows);
  }
  const stat = (n, label, hot) => h('div', { class: `stat${hot ? ' stat--hot' : ''}` }, h('b', {}, String(n)), h('span', {}, label));

  /* ---------- leads ---------- */
  function leadTable(rows) {
    return h('table', { class: 'table' },
      h('thead', {}, h('tr', {}, ['Received', 'Who', 'Wants', 'Contact', 'Status'].map((c) => h('th', { scope: 'col' }, c)))),
      h('tbody', {}, rows.map((l) => h('tr', { class: 'row', 'data-id': l.id },
        h('td', {}, fmtDate(l.created_at)),
        h('td', {}, h('button', { class: 'rowlink', type: 'button', style: 'all:unset;cursor:pointer;font-weight:800', 'data-open': l.id }, l.name), h('div', { class: 'sub' }, l.business)),
        h('td', {}, NEED[l.need] || l.need, h('div', { class: 'sub' }, `Budget: ${BUDGET[l.budget] || l.budget}`)),
        h('td', {}, l.contact),
        h('td', {}, badge(l.status, `badge--${l.status}`))))));
  }
  function bindLeadRows(rows) {
    $app.querySelectorAll('tr.row').forEach((tr) => tr.addEventListener('click', () => { const l = rows.find((x) => x.id === Number(tr.dataset.id)); if (l) openLead(l, rows); }));
  }

  async function viewLeads() {
    const L = state.leads;
    const list = h('div', {});
    const count = h('span', { class: 'muted' });
    const more = h('button', { class: 'btn btn--ghost', type: 'button', hidden: true }, 'Load more');
    const load = async (append) => {
      const qs = new URLSearchParams({ limit: '50', offset: append ? String(L.rows.length) : '0' });
      if (L.status) qs.set('status', L.status); if (L.q) qs.set('q', L.q);
      const res = await api('GET', '/leads?' + qs);
      L.rows = append ? L.rows.concat(res.rows) : res.rows; L.total = res.total;
      list.replaceChildren(L.rows.length ? leadTable(L.rows) : h('p', { class: 'empty' }, L.q || L.status ? 'No leads match these filters.' : 'No leads yet. They appear here the moment someone sends the form.'));
      count.textContent = `${L.rows.length} of ${L.total}`; more.hidden = L.rows.length >= L.total;
      list.querySelectorAll('tr.row').forEach((tr) => tr.addEventListener('click', () => { const l = L.rows.find((x) => x.id === Number(tr.dataset.id)); if (l) openLead(l, L.rows, () => load(false)); }));
    };
    more.addEventListener('click', () => load(true));
    const search = h('input', { class: 'input', type: 'search', placeholder: 'Search name, business, contact…', 'aria-label': 'Search leads', value: L.q, oninput: debounce((e) => { L.q = e.target.value.trim(); load(false); }, 300) });
    const status = h('select', { class: 'select', 'aria-label': 'Filter by status', onchange: (e) => { L.status = e.target.value; load(false); } }, h('option', { value: '' }, 'All statuses'), STATUSES.map((s) => h('option', { value: s, ...(L.status === s ? { selected: true } : {}) }, s)));
    shell('leads',
      h('div', { class: 'top' }, h('h1', { class: 'title' }, 'Leads'), h('a', { class: 'btn btn--ghost', href: '/api/admin/leads.csv', download: '' }, 'Export CSV')),
      h('div', { class: 'toolbar' }, search, status, count), list, h('div', { style: 'margin-block-start:12px' }, more));
    await load(false);
  }

  function openLead(lead, rows, reload) {
    const prevFocus = document.activeElement;
    const close = () => { scrim.remove(); drawer.remove(); document.removeEventListener('keydown', onKey); if (prevFocus && prevFocus.focus) prevFocus.focus(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const status = h('select', { class: 'select', id: 'ld-status' }, STATUSES.map((s) => h('option', { value: s, ...(lead.status === s ? { selected: true } : {}) }, s)));
    const notes = h('textarea', { class: 'textarea', id: 'ld-notes', maxlength: 5000, placeholder: 'Call notes, next step, quote sent…' }); notes.value = lead.notes || '';
    const isMail = lead.contact_type === 'email';
    const href = isMail ? `mailto:${lead.contact}` : `tel:${lead.contact.replace(/[^\d+]/g, '')}`;
    const del = h('button', { class: 'btn btn--danger', type: 'button' }, 'Delete');
    let armed = false;
    del.addEventListener('click', async () => {
      if (!armed) { armed = true; del.textContent = 'Click again to delete for good'; setTimeout(() => { armed = false; del.textContent = 'Delete'; }, 4000); return; }
      try { await api('DELETE', `/leads/${lead.id}`); toast('Lead deleted'); close(); await refreshStats(); await route(); } catch { toast('Could not delete', true); }
    });
    const save = h('button', { class: 'btn', type: 'button' }, 'Save');
    save.addEventListener('click', async () => {
      save.disabled = true;
      try {
        const upd = await api('PATCH', `/leads/${lead.id}`, { status: status.value, notes: notes.value });
        Object.assign(lead, upd); toast('Saved'); close(); await refreshStats(); await route();
      } catch { toast('Could not save', true); save.disabled = false; }
    });
    const scrim = h('div', { class: 'scrim', onclick: close });
    const drawer = h('aside', { class: 'drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': `Lead: ${lead.name}` },
      h('div', { class: 'row-actions', style: 'justify-content:space-between;align-items:center' }, badge(lead.status, `badge--${lead.status}`), h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onclick: close }, 'Close')),
      h('h2', {}, lead.name),
      h('dl', { class: 'dl' },
        h('dt', {}, 'Business'), h('dd', {}, lead.business),
        h('dt', {}, 'Wants'), h('dd', {}, NEED[lead.need] || lead.need),
        h('dt', {}, 'Budget'), h('dd', {}, BUDGET[lead.budget] || lead.budget),
        h('dt', {}, 'Contact'), h('dd', {}, lead.contact),
        h('dt', {}, 'Language'), h('dd', {}, LANGS[lead.lang] || lead.lang),
        h('dt', {}, 'Page'), h('dd', {}, lead.source_page || 'n/a'),
        h('dt', {}, 'Received'), h('dd', {}, fmtDate(lead.created_at))),
      lead.message ? h('div', {}, h('div', { class: 'lab', style: 'font:800 11px/2 var(--ui);text-transform:uppercase;color:var(--ink-60)' }, 'Their message'), h('p', { class: 'msg' }, lead.message)) : null,
      h('div', { class: 'row-actions' }, h('a', { class: 'btn', href }, isMail ? 'Reply by email' : 'Call'), isMail ? null : null),
      h('div', { class: 'field' }, h('label', { for: 'ld-status' }, 'Status'), status),
      h('div', { class: 'field' }, h('label', { for: 'ld-notes' }, 'Notes (only you see these)'), notes),
      h('div', { class: 'row-actions', style: 'justify-content:space-between' }, del, save));
    document.addEventListener('keydown', onKey);
    document.body.append(scrim, drawer);
    status.focus();
  }

  /* ---------- articles list ---------- */
  async function viewArticles() {
    const A = state.articles;
    const list = h('div', {});
    const load = async () => {
      const qs = new URLSearchParams(); if (A.q) qs.set('q', A.q); if (A.lang) qs.set('lang', A.lang); if (A.status) qs.set('status', A.status);
      const res = await api('GET', '/articles?' + qs); A.rows = res.rows;
      list.replaceChildren(A.rows.length ? h('table', { class: 'table' },
        h('thead', {}, h('tr', {}, ['Title', 'Lang', 'Category', 'Status', 'Updated'].map((c) => h('th', { scope: 'col' }, c)))),
        h('tbody', {}, A.rows.map((a) => h('tr', { class: 'row', onclick: () => { location.hash = `#/articles/${a.id}`; } },
          h('td', {}, h('a', { class: 'rowlink', href: `#/articles/${a.id}` }, a.title), h('div', { class: 'sub' }, `/${a.lang}/blog/${a.slug}`)),
          h('td', {}, badge(a.lang.toUpperCase(), 'badge--lang')), h('td', {}, CATS[a.category] || a.category),
          h('td', {}, badge(a.status, `badge--${a.status}`)), h('td', {}, fmtDate(a.updated_at)))))) : h('p', { class: 'empty' }, 'No articles match.'));
    };
    shell('articles',
      h('div', { class: 'top' }, h('h1', { class: 'title' }, 'Articles'), h('a', { class: 'btn', href: '#/articles/new' }, 'New article')),
      h('div', { class: 'toolbar' },
        h('input', { class: 'input', type: 'search', placeholder: 'Search title or URL…', 'aria-label': 'Search articles', value: A.q, oninput: debounce((e) => { A.q = e.target.value.trim(); load(); }, 250) }),
        h('select', { class: 'select', 'aria-label': 'Language', onchange: (e) => { A.lang = e.target.value; load(); } }, h('option', { value: '' }, 'All languages'), Object.entries(LANGS).map(([k, v]) => h('option', { value: k, ...(A.lang === k ? { selected: true } : {}) }, v))),
        h('select', { class: 'select', 'aria-label': 'Status', onchange: (e) => { A.status = e.target.value; load(); } }, h('option', { value: '' }, 'Any status'), ['published', 'draft'].map((s) => h('option', { value: s, ...(A.status === s ? { selected: true } : {}) }, s)))),
      list);
    await load();
  }

  /* ---------- article editor ---------- */
  async function viewEditor(idOrNew, q) {
    const isNew = idOrNew === 'new';
    let art;
    if (isNew) art = { id: 0, lang: LANGS[q.get('lang')] ? q.get('lang') : 'en', title: '', slug: '', excerpt: '', body_md: '', category: CATS[q.get('category')] ? q.get('category') : 'strategy', status: 'draft', translation_key: q.get('key') || '', meta_title: '', meta_description: '' };
    else { try { art = await api('GET', `/articles/${Number(idOrNew)}`); } catch (e) { if (e.status === 404) { shell('articles', h('p', { class: 'notice notice--bad' }, 'This article does not exist (any more).'), h('a', { class: 'btn', href: '#/articles' }, 'Back to articles')); return; } throw e; } }
    const all = (await api('GET', '/articles')).rows;
    const siblings = art.translation_key ? all.filter((a) => a.translation_key === art.translation_key && a.id !== art.id) : [];
    let slugAuto = isNew && !art.slug;
    const F = {}; // inputs by name
    const errBox = {};
    const field = (name, label, control, hint) => {
      F[name] = control; const err = h('p', { class: 'err', id: `e-${name}`, role: 'alert', hidden: true }); errBox[name] = err;
      return h('div', { class: 'field', id: `f-${name}` }, h('label', { for: `i-${name}` }, label), control, hint ? h('p', { class: 'hint' }, hint) : null, err);
    };
    const input = (name, val, extra) => { const el = h('input', { class: 'input', id: `i-${name}`, type: 'text', ...extra }); el.value = val || ''; return el; };
    const area = (name, val, extra) => { const el = h('textarea', { class: 'textarea', id: `i-${name}`, ...extra }); el.value = val || ''; return el; };
    const sel = (name, opts, val) => h('select', { class: 'select', id: `i-${name}` }, Object.entries(opts).map(([k, v]) => h('option', { value: k, ...(val === k ? { selected: true } : {}) }, v)));

    const preview = h('div', { class: 'preview', 'aria-label': 'Preview' });
    const urlHint = h('span', {});
    const savedNote = h('span', { class: 'grow' }, isNew ? 'New article' : `Last saved ${fmtDate(art.updated_at)}`);

    const lang = field('lang', 'Language', sel('lang', LANGS, art.lang));
    const title = field('title', 'Title', input('title', art.title, { maxlength: 160, autocomplete: 'off' }));
    const slug = field('slug', 'URL slug', input('slug', art.slug, { maxlength: 120, autocomplete: 'off', spellcheck: 'false' }), urlHint);
    const cat = field('category', 'Category', sel('category', CATS, art.category));
    const stat = field('status', 'Status', sel('status', { draft: 'Draft (hidden)', published: 'Published (live)' }, art.status));
    const excerpt = field('excerpt', 'Excerpt (shown on cards and in search results)', area('excerpt', art.excerpt, { rows: 3, maxlength: 320 }));
    const body = area('body_md', art.body_md, { class: 'textarea md', maxlength: 100000, spellcheck: 'true' }); body.className = 'textarea md';
    const bodyField = field('body_md', 'Article (Markdown)', body, 'Headings: ## Title and ### Subtitle. **bold**, *italic*, [link](https://…), - lists, > quotes, ![alt](https://image-url).');
    const metaT = field('meta_title', 'SEO title (optional)', input('meta_title', art.meta_title, { maxlength: 120 }), 'Leave empty to use the article title. Aim for under 60 characters.');
    const metaD = field('meta_description', 'SEO description (optional)', area('meta_description', art.meta_description, { rows: 2, maxlength: 320 }), 'Leave empty to use the excerpt. Aim for 140-160 characters.');
    const key = field('translation_key', 'Translation key', input('translation_key', art.translation_key, { maxlength: 64, spellcheck: 'false' }), 'Articles in different languages that share this key are linked as translations (language switcher + hreflang). Leave empty for a new one.');

    const syncUrl = () => { urlHint.textContent = `Public address: /${F.lang.value}/blog/${F.slug.value || '…'}`; F.title.dir = F.excerpt.dir = body.dir = preview.dir = F.lang.value === 'ar' ? 'rtl' : 'ltr'; };
    const mark = () => { dirty = true; savedNote.textContent = 'Unsaved changes'; };
    const updatePreview = debounce(async () => {
      try { const r = await api('POST', '/preview', { markdown: body.value }); preview.innerHTML = r.html || ''; if (!r.html) preview.replaceChildren(h('p', { class: 'muted' }, 'The preview appears here as you type.')); } catch { /* ignore */ }
    }, 350);
    const autoSlug = debounce(async () => { if (!slugAuto) return; try { const r = await api('POST', '/slugify', { text: F.title.value }); F.slug.value = r.slug; syncUrl(); } catch { /* ignore */ } }, 350);

    Object.values(F).forEach((el) => el.addEventListener('input', mark)); Object.values(F).forEach((el) => el.addEventListener('change', mark));
    F.title.addEventListener('input', autoSlug);
    F.slug.addEventListener('input', () => { slugAuto = false; syncUrl(); });
    F.lang.addEventListener('change', syncUrl);
    body.addEventListener('input', updatePreview);
    syncUrl(); updatePreview();

    // markdown helper buttons
    const wrap = (before, after, ph) => { const s = body.selectionStart, e = body.selectionEnd; const sel2 = body.value.slice(s, e) || ph; body.setRangeText(before + sel2 + after, s, e, 'select'); body.focus(); body.setSelectionRange(s + before.length, s + before.length + sel2.length); body.dispatchEvent(new Event('input')); };
    const linePrefix = (p) => { const s = body.selectionStart; const start = body.value.lastIndexOf('\n', s - 1) + 1; body.setRangeText(p, start, start, 'end'); body.focus(); body.dispatchEvent(new Event('input')); };
    const tools = h('div', { class: 'row-actions', role: 'toolbar', 'aria-label': 'Formatting' },
      [['H2', () => linePrefix('## ')], ['H3', () => linePrefix('### ')], ['Bold', () => wrap('**', '**', 'bold text')], ['Italic', () => wrap('*', '*', 'italic text')], ['Link', () => wrap('[', '](https://)', 'link text')], ['List', () => linePrefix('- ')], ['Quote', () => linePrefix('> ')], ['Image', () => wrap('![', '](https://)', 'describe the image')]]
        .map(([l, fn]) => h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onclick: fn }, l)));

    // translations
    const missing = Object.keys(LANGS).filter((l) => l !== art.lang && !siblings.some((s) => s.lang === l));
    const trans = h('div', { class: 'card', style: 'display:grid;gap:12px' }, h('h2', { style: 'font:800 24px/1.1 var(--display);text-transform:uppercase' }, 'Translations'),
      siblings.length ? h('div', { class: 'langrow' }, siblings.map((s) => h('a', { class: 'btn btn--ghost btn--sm', href: `#/articles/${s.id}` }, `${s.lang.toUpperCase()}: ${s.title.slice(0, 28)}${s.title.length > 28 ? '…' : ''}`))) : h('p', { class: 'muted' }, isNew ? 'Save this article first, then add translations.' : 'No translations yet.'),
      !isNew && art.translation_key && missing.length ? h('div', { class: 'langrow' }, h('span', { class: 'muted' }, 'Add:'), missing.map((l) => h('a', { class: 'btn btn--sm', href: `#/articles/new?lang=${l}&key=${encodeURIComponent(art.translation_key)}&category=${art.category}` }, LANGS[l]))) : null);

    function showErrors(errors) {
      Object.values(errBox).forEach((e) => { e.hidden = true; e.textContent = ''; }); document.querySelectorAll('.field.bad').forEach((f) => f.classList.remove('bad'));
      let first = null;
      Object.entries(errors || {}).forEach(([k, code]) => {
        const box = errBox[k], wrapper = document.getElementById(`f-${k}`); if (!box) return;
        box.textContent = k === 'excerpt' && code === 'required' ? 'Add a short excerpt before publishing' : k === 'body_md' && code === 'required' ? 'Write at least a few sentences before publishing' : (ERR[code] || ERR.invalid);
        box.hidden = false; wrapper.classList.add('bad'); F[k].setAttribute('aria-invalid', 'true'); F[k].setAttribute('aria-describedby', `e-${k}`); first = first || F[k];
      });
      if (first) first.focus();
    }

    let busy = false;
    async function save(statusOverride) {
      if (busy) return; busy = true; showErrors({}); buttons.forEach((b) => { b.disabled = true; });
      const payload = { lang: F.lang.value, title: F.title.value, slug: F.slug.value, excerpt: F.excerpt.value, body_md: body.value, category: F.category.value, status: statusOverride || F.status.value, translation_key: F.translation_key.value, meta_title: F.meta_title.value, meta_description: F.meta_description.value };
      try {
        const saved = isNew ? await api('POST', '/articles', payload) : await api('PUT', `/articles/${art.id}`, payload);
        dirty = false; toast(payload.status === 'published' ? 'Saved and live' : 'Saved as draft');
        if (isNew) { location.hash = `#/articles/${saved.id}`; } else { art = saved; F.status.value = saved.status; if (statusOverride) { await route(); } else { savedNote.textContent = `Saved ${fmtDate(saved.updated_at)}`; if (!F.slug.value || F.slug.value !== saved.slug) F.slug.value = saved.slug; syncUrl(); refreshLive(); } }
      } catch (e) {
        if (e.status === 400 || e.status === 409) { showErrors(e.data && e.data.errors); toast('Please fix the highlighted fields', true); }
        else if (e.status !== 401) toast('Could not save. Check your connection and try again.', true);
      } finally { busy = false; buttons.forEach((b) => { b.disabled = false; }); }
    }

    const bar = h('div', { class: 'savebar' }, savedNote);
    const buttons = [];
    const liveLink = h('a', { class: 'btn btn--ghost btn--sm', target: '_blank', rel: 'noopener' }, 'View ↗');
    function refreshLive() { if (isNew) { liveLink.hidden = true; return; } liveLink.hidden = false; liveLink.href = `/${art.lang}/blog/${encodeURIComponent(art.slug)}`; liveLink.textContent = art.status === 'published' ? 'View live ↗' : 'Preview draft ↗'; }
    refreshLive();
    bar.append(liveLink);
    if (!isNew) {
      const del = h('button', { class: 'btn btn--danger btn--sm', type: 'button' }, 'Delete'); let armed = false;
      del.addEventListener('click', async () => {
        if (!armed) { armed = true; del.textContent = 'Click again to delete'; setTimeout(() => { armed = false; del.textContent = 'Delete'; }, 4000); return; }
        try { await api('DELETE', `/articles/${art.id}`); dirty = false; toast('Article deleted'); location.hash = '#/articles'; } catch { toast('Could not delete', true); }
      });
      bar.append(del); buttons.push(del);
    }
    const saveBtn = h('button', { class: 'btn btn--sm', type: 'button', onclick: () => save() }, 'Save');
    bar.append(saveBtn); buttons.push(saveBtn);
    if (art.status !== 'published') { const pub = h('button', { class: 'btn btn--sm', type: 'button', style: 'background:var(--green)', onclick: () => save('published') }, 'Save & publish'); bar.append(pub); buttons.push(pub); }
    else { const unp = h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onclick: () => save('draft') }, 'Unpublish'); bar.append(unp); buttons.push(unp); }

    const editor = h('div', { class: 'editor' },
      h('div', { class: 'col col--write' }, h('div', { class: 'two' }, lang, cat), title, slug, h('div', { class: 'two' }, stat, h('div', {})), excerpt, tools, bodyField, metaT, metaD, key),
      h('div', { class: 'col col--prev' }, h('div', { class: 'lab', style: 'font:800 12px/1.2 var(--ui);text-transform:uppercase' }, 'Live preview'), preview, trans));
    const tabs = h('div', { class: 'tabs-m' },
      h('button', { class: 'btn btn--sm', type: 'button', onclick: () => editor.classList.remove('show-prev') }, 'Write'),
      h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onclick: () => editor.classList.add('show-prev') }, 'Preview'));

    shell('articles',
      h('div', { class: 'top' }, h('div', {}, h('a', { href: '#/articles', class: 'muted' }, '← All articles'), h('h1', { class: 'title' }, isNew ? 'New article' : 'Edit article'))),
      tabs, editor, bar);
    dirty = false;
    // Ctrl/Cmd+S saves
    const onKey = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); } };
    document.addEventListener('keydown', onKey);
    const cleanup = () => { document.removeEventListener('keydown', onKey); window.removeEventListener('hashchange', cleanup); };
    window.addEventListener('hashchange', cleanup);
    F.title.focus();
  }

  /* ---------- boot ---------- */
  async function start() {
    if (!location.hash) history.replaceState(null, '', '#/');
    lastHash = location.hash;
    await route();
  }
  (async () => {
    try {
      const st = await fetch('/api/admin/status', { credentials: 'same-origin' }).then((r) => r.json());
      state.enabled = !!st.enabled; state.authed = !!st.authenticated; state.ephemeral = !!st.ephemeral;
    } catch { $app.replaceChildren(h('p', { class: 'boot' }, 'Cannot reach the server.')); return; }
    if (state.authed) start(); else renderLogin();
  })();
})();
