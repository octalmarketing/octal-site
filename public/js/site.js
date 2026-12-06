/* Octal Marketing: progressive enhancement. The site works without this file; it adds
   the sticky-header state, mobile menu, tabs, blog filter, sample toast and the lead form. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let data = {};
  try { data = JSON.parse(($('#page-data') || {}).textContent || '{}'); } catch (_) { /* ignore */ }

  /* ---------- scroll reveal (first, so content never stays hidden) ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
    setTimeout(() => reveals.forEach((el) => el.classList.add('is-in')), 8000);
  } else reveals.forEach((el) => el.classList.add('is-in'));

  /* ---------- header: shadow on scroll + mobile menu ---------- */
  const header = $('[data-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll(); addEventListener('scroll', onScroll, { passive: true });
    const burger = $('[data-burger]', header);
    const setOpen = (open) => { header.classList.toggle('is-open', open); if (burger) burger.setAttribute('aria-expanded', String(open)); };
    if (burger) burger.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
    header.addEventListener('keydown', (e) => { if (e.key === 'Escape' && header.classList.contains('is-open')) { setOpen(false); if (burger) burger.focus(); } });
    $$('#site-panel a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  }

  /* ---------- capabilities tabs (sliding pill, arrow keys) ---------- */
  const tabsBox = $('[data-tabs]');
  if (tabsBox) {
    const tabs = $$('[role="tab"]', tabsBox);
    const pill = $('.tabs__pill', tabsBox);
    const place = (animate) => {
      const active = tabs.find((t) => t.classList.contains('is-active'));
      if (!active || !pill) return;
      if (!animate) pill.style.transition = 'none';
      pill.style.left = active.offsetLeft + 'px';
      pill.style.width = active.offsetWidth + 'px';
      if (!animate) { void pill.offsetWidth; pill.style.transition = ''; }
    };
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.classList.toggle('is-active', on);
      });
      place(true);
      if (focus) tab.focus();
      tab.scrollIntoView({ inline: 'nearest', block: 'nearest' });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const rtl = document.documentElement.dir === 'rtl';
        const next = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
        if (next) { e.preventDefault(); select(tabs[(i + next + tabs.length) % tabs.length], true); }
        else if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
        else if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
      });
    });
    place(false);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => place(false));
    addEventListener('resize', () => place(false));
  }

  /* ---------- blog category filter (instant; the links also work without JS) ---------- */
  const filters = $('[data-filters]');
  if (filters) {
    const cards = $$('[data-posts] .post');
    const empty = $('[data-empty]');
    const apply = (cat) => {
      let shown = 0;
      cards.forEach((c) => { const ok = cat === 'all' || c.dataset.category === cat; c.hidden = !ok; if (ok) shown++; });
      $$('a[data-cat]', filters).forEach((a) => {
        const on = a.dataset.cat === cat;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      if (empty) empty.hidden = shown > 0;
    };
    filters.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-cat]');
      if (!a) return;
      e.preventDefault();
      apply(a.dataset.cat);
      const url = new URL(location.href);
      if (a.dataset.cat === 'all') url.searchParams.delete('category'); else url.searchParams.set('category', a.dataset.cat);
      history.replaceState(null, '', url);
    });
  }

  /* ---------- hero: sample toast + pause idle motion when off screen ---------- */
  const hero = $('[data-hero]');
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { hero.dataset.paused = String(!e.isIntersecting); }).observe(hero);
  }
  const toastBox = $('[data-toast]');
  if (toastBox && !reduce) {
    const items = $$('.toast', toastBox);
    if (items.length > 1) {
      let i = 0;
      setInterval(() => {
        if (hero && hero.dataset.paused === 'true') return;
        const cur = items[i]; i = (i + 1) % items.length; const nxt = items[i];
        cur.classList.add('is-out');
        setTimeout(() => { cur.hidden = true; cur.classList.remove('is-out'); nxt.hidden = false; nxt.classList.add('is-in'); }, 350);
        setTimeout(() => nxt.classList.remove('is-in'), 900);
      }, 4800);
    }
  }

  /* ---------- lead form ---------- */
  const form = $('[data-form]');
  if (form && data.form) {
    const F = data.form;
    const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
    const PHONE = /^\+?[\d\s().-]{7,25}$/;
    const status = $('.form__status', form);
    const submit = $('.form__submit', form);
    form.elements.ts.value = String(Date.now());

    const text = { name: (v) => (!v.trim() ? 'required' : v.trim().length < 2 ? 'short' : ''), business: (v) => (!v.trim() ? 'required' : v.trim().length < 2 ? 'short' : ''), contact: (v) => (!v.trim() ? 'required' : (EMAIL.test(v.trim()) || (PHONE.test(v.trim()) && v.replace(/\D/g, '').length >= 7)) ? '' : 'contact') };
    const holder = (name) => (name === 'need' || name === 'budget') ? $(`[data-group="${name}"]`, form) : name === 'consent' ? $('.field--consent', form) : form.elements[name].closest('.field');

    function setError(name, code) {
      const box = holder(name), msg = $(`#f-${name}-err`, form);
      if (!box || !msg) return;
      box.classList.toggle('is-bad', !!code);
      msg.hidden = !code; msg.textContent = code ? (F.errors[code] || F.errors.required) : '';
      const field = form.elements[name];
      if (field && field.setAttribute && field.tagName) { if (code) { field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', msg.id); } else { field.removeAttribute('aria-invalid'); field.removeAttribute('aria-describedby'); } }
    }
    function check(name) {
      let code = '';
      if (text[name]) code = text[name](form.elements[name].value);
      else if (name === 'need' || name === 'budget') code = form.elements[name].value ? '' : 'choice';
      else if (name === 'consent') code = form.elements.consent.checked ? '' : 'consent';
      setError(name, code);
      return !code;
    }
    ['name', 'business', 'contact'].forEach((n) => form.elements[n].addEventListener('blur', () => { if (form.elements[n].value) check(n); }));
    ['name', 'business', 'contact'].forEach((n) => form.elements[n].addEventListener('input', () => { if (holder(n).classList.contains('is-bad')) check(n); }));
    $$('.choice input', form).forEach((inp) => inp.addEventListener('change', () => {
      $$(`input[name="${inp.name}"]`, form).forEach((o) => o.closest('.choice').classList.toggle('is-checked', o.checked));
      check(inp.name);
    }));
    form.elements.consent.addEventListener('change', () => check('consent'));

    function showStatus(msg) { status.textContent = msg; status.hidden = !msg; }

    function el(tag, cls, txt) { const n = document.createElement(tag); if (cls) n.className = cls; if (txt !== undefined) n.textContent = txt; return n; }
    function showDone(name) {
      const S = F.success;
      const done = el('div', 'form-done'); done.tabIndex = -1; done.setAttribute('role', 'status');
      done.innerHTML = '<span class="oct oct--accent" style="--oct:64px;--bc-accent:var(--accent-green)"><svg class="oct__shape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="30,0 70,0 100,30 100,70 70,100 30,100 0,70 0,30"/></svg><svg class="oct__glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
      done.append(el('h3', '', S.title), el('p', '', S.text.replace('{name}', name.trim())), el('h4', '', S.nextTitle));
      const ul = el('ul', 'form-done__next');
      S.next.forEach((t, i) => { const li = el('li'); li.append(el('b', '', String(i + 1)), el('span', '', t)); ul.append(li); });
      done.append(ul);
      form.replaceChildren(done);
      done.focus();
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      showStatus('');
      const names = ['name', 'business', 'need', 'budget', 'contact', 'consent'];
      const bad = names.filter((n) => !check(n));
      if (bad.length) {
        const first = bad[0];
        const target = (first === 'need' || first === 'budget') ? $(`input[name="${first}"]`, form) : form.elements[first];
        if (target) target.focus();
        return;
      }
      submit.disabled = true;
      const label = submit.firstChild; const original = label.textContent;
      label.textContent = F.sending + ' ';
      const payload = {
        name: form.elements.name.value, business: form.elements.business.value, need: form.elements.need.value, budget: form.elements.budget.value,
        contact: form.elements.contact.value, message: form.elements.message.value, consent: true, lang: data.lang || 'en',
        ts: Number(form.elements.ts.value), company_website: form.elements.company_website.value, source_page: location.pathname,
      };
      try {
        const res = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const body = await res.json().catch(() => ({}));
        if (res.ok) return showDone(payload.name);
        if (res.status === 400 && body.errors) { Object.entries(body.errors).forEach(([k, c]) => { if (holder(k)) setError(k, c); }); const k = Object.keys(body.errors)[0]; const t = form.elements[k]; if (t && t.focus) t.focus(); }
        else showStatus(res.status === 429 ? F.errors.rate : F.errors.server);
      } catch (_) { showStatus(F.errors.server); }
      submit.disabled = false; label.textContent = original;
    });
  }
})();
