'use strict';
/**
 * Server-rendered pages. Every page is plain HTML that works without JavaScript
 * (JavaScript only adds the language-aware extras: tabs, filters, form validation, toast).
 */
const { LANGS, DEFAULT_LANG, LANG_META, STR, CATEGORY_KEYS } = require('./i18n');
const { esc: e } = require('./markdown');

// ---------- paths ----------
const P = {
  home: (l) => `/${l}/`,
  blog: (l) => `/${l}/blog`,
  article: (l, slug) => `/${l}/blog/${encodeURIComponent(slug)}`,
  privacy: (l) => `/${l}/privacy`,
};

const LOGO_PATH = 'M0 100 A100 100 0 1 1 200 100 A100 100 0 1 1 0 100 Z M58 100 A42 42 0 1 0 142 100 A42 42 0 1 0 58 100 Z M404.39 61.73 A100 100 0 1 0 404.39 138.27 L350.8 116.07 A42 42 0 1 1 350.8 83.93 Z M370 100 A19 19 0 1 1 408 100 A19 19 0 1 1 370 100 Z M454 -70 L512 -70 L512 0 L574 0 L574 58 L512 58 L512 116 A26 26 0 0 0 538 142 L584 142 L584 200 L538 200 A84 84 0 0 1 454 116 L454 58 L432 58 L432 0 L454 0 Z M588 100 A100 100 0 1 1 788 100 A100 100 0 1 1 588 100 Z M646 100 A42 42 0 1 0 730 100 A42 42 0 1 0 646 100 Z M730 0 L788 0 L788 200 L730 200 Z M804 -106 L862 -106 L862 200 L804 200 Z';

const GLYPH = {
  chat: '<path d="M5 6h14v9h-7l-4 3.5V15H5z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  spark: '<path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6L6 18"/>',
  mail: '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M4.5 7.5l7.5 6 7.5-6"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/>',
  globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 14.5c.6.8 1.4 1 2.5 1 1.4 0 2.5-.6 2.5-1.7 0-2.3-5-1.2-5-3.5C9.5 9.6 10.5 9 12 9c1 0 1.8.3 2.4 1"/>',
  layers: '<path d="M12 4l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
};

/** Octagon icon holder (the signature shape of the design system). */
function oct(glyph, { size = 56, tone = 'ink', cls = '' } = {}) {
  return `<span class="oct oct--${tone} ${cls}" style="--oct:${size}px"><svg class="oct__shape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="30,0 70,0 100,30 100,70 70,100 30,100 0,70 0,30"/></svg><svg class="oct__glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPH[glyph] || GLYPH.spark}</svg></span>`;
}

const arrow = () => '<svg class="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const jsonForScript = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

function fmtDate(iso, lang) {
  if (!iso) return '';
  try { return new Intl.DateTimeFormat(LANG_META[lang].dateLocale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(iso)); } catch { return iso.slice(0, 10); }
}

function fill(str, vars) { return String(str).replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m)); }

// ---------- context ----------
/**
 * ctx = { cfg, lang, base (absolute site url), assetV, langLinks? }
 * langLinks: { en: '/en/…', ar: '/ar/…', … } where the language switcher should go.
 */
function langLinksFor(ctx, builder) {
  return Object.fromEntries(LANGS.map((l) => [l, builder(l)]));
}

// ---------- layout ----------
function layout(ctx, page) {
  const { cfg, lang, base } = ctx;
  const T = STR[lang];
  const meta = LANG_META[lang];
  const abs = (p) => `${base}${p}`;
  const canonical = page.canonical ? abs(page.canonical) : '';
  const alternates = page.alternates || [];
  const robots = page.noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large,max-snippet:-1';
  const ogImage = abs(page.ogImage || '/img/og-default.png');
  const title = page.title;
  const desc = page.description || '';
  const langLinks = page.langLinks || Object.fromEntries(LANGS.map((l) => [l, P.home(l)]));

  const head = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${e(title)}</title>`,
    desc ? `<meta name="description" content="${e(desc)}">` : '',
    `<meta name="robots" content="${robots}">`,
    canonical ? `<link rel="canonical" href="${e(canonical)}">` : '',
    ...alternates.map((a) => `<link rel="alternate" hreflang="${a.lang}" href="${e(abs(a.href))}">`),
    alternates.length ? `<link rel="alternate" hreflang="x-default" href="${e(abs((alternates.find((a) => a.lang === DEFAULT_LANG) || alternates[0]).href))}">` : '',
    `<meta property="og:site_name" content="${e(cfg.brand)}">`,
    `<meta property="og:type" content="${page.ogType || 'website'}">`,
    `<meta property="og:title" content="${e(title)}">`,
    desc ? `<meta property="og:description" content="${e(desc)}">` : '',
    canonical ? `<meta property="og:url" content="${e(canonical)}">` : '',
    `<meta property="og:image" content="${e(ogImage)}">`,
    '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
    `<meta property="og:locale" content="${meta.locale}">`,
    ...alternates.filter((a) => a.lang !== lang).map((a) => `<meta property="og:locale:alternate" content="${LANG_META[a.lang].locale}">`),
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${e(title)}">`,
    desc ? `<meta name="twitter:description" content="${e(desc)}">` : '',
    `<meta name="twitter:image" content="${e(ogImage)}">`,
    page.articleMeta || '',
    '<meta name="theme-color" content="#af4ffd">',
    cfg.googleVerification ? `<meta name="google-site-verification" content="${e(cfg.googleVerification)}">` : '',
    cfg.bingVerification ? `<meta name="msvalidate.01" content="${e(cfg.bingVerification)}">` : '',
    '<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">',
    '<link rel="icon" href="/img/favicon-32.png" type="image/png" sizes="32x32">',
    '<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">',
    '<link rel="preload" href="/fonts/inter-tight-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>',
    lang === 'ar'
      ? '<link rel="preload" href="/fonts/cairo-arabic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>'
      : '<link rel="preload" href="/fonts/barlow-condensed-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>',
    `<link rel="stylesheet" href="/css/site.css?v=${ctx.assetV}">`,
    '<script src="/js/boot.js"></script>',
    ...(page.jsonld || []).map((o) => `<script type="application/ld+json">${jsonForScript(o)}</script>`),
  ].filter(Boolean).join('\n');

  const nav = [
    ['how', `${P.home(lang)}#how`],
    ['capabilities', `${P.home(lang)}#capabilities`],
    ['examples', `${P.home(lang)}#examples`],
    ['blog', P.blog(lang)],
    ['contact', `${P.home(lang)}#contact`],
  ];
  const navHtml = nav.map(([k, href]) => `<li><a href="${href}"${page.navCurrent === k ? ' aria-current="page"' : ''}>${e(T.nav[k])}</a></li>`).join('');
  const langHtml = LANGS.map((l) => `<a href="${e(langLinks[l] || P.home(l))}" lang="${l}" hreflang="${l}"${l === lang ? ' aria-current="true"' : ''} aria-label="${e(LANG_META[l].name)}">${LANG_META[l].label}</a>`).join('');

  const header = `
<header class="site-header" data-header>
  <div class="container header__row">
    <a class="brand" href="${P.home(lang)}" aria-label="${e(cfg.brand)}"><svg class="brand__logo" viewBox="0 0 862 306" role="img" aria-label="Octal"><use href="#octal-logo"/></svg></a>
    <button class="burger" type="button" aria-expanded="false" aria-controls="site-panel" data-burger><span class="burger__bars" aria-hidden="true"></span><span class="sr-only">${e(T.ui.menu)}</span></button>
    <div class="header__panel" id="site-panel">
      <nav class="nav" aria-label="${e(T.ui.menu)}"><ul>${navHtml}</ul></nav>
      <div class="langs" role="group" aria-label="${e(T.ui.language)}">${langHtml}</div>
      <a class="btn btn--sm header__cta" href="${P.home(lang)}#contact" data-goal="call">${e(T.ui.bookCall)}</a>
    </div>
  </div>
</header>`;

  const f = T.footer;
  const year = new Date().getFullYear();
  const footer = `
<footer class="site-footer">
  <div class="container footer__grid">
    <div class="footer__brand">
      <a class="brand brand--light" href="${P.home(lang)}" aria-label="${e(cfg.brand)}"><svg class="brand__logo" viewBox="0 0 862 306" role="img" aria-label="Octal"><use href="#octal-logo"/></svg></a>
      <p>${e(f.tagline)}</p>
    </div>
    <nav class="footer__nav" aria-label="Footer">
      ${nav.map(([k, href]) => `<a href="${href}">${e(T.nav[k])}</a>`).join('')}
      <a href="${P.privacy(lang)}">${e(f.privacy)}</a>
    </nav>
    <div class="footer__langs">
      <p>${e(f.langNote)}</p>
      <div class="langs langs--footer" role="group" aria-label="${e(T.ui.language)}">${langHtml}</div>
    </div>
  </div>
  <div class="container footer__legal">
    <p>© ${year} ${e(cfg.legalName || cfg.brand)}. ${e(f.rights)}</p>
    ${cfg.legalAddress ? `<p>${e(cfg.legalAddress)}</p>` : ''}
  </div>
</footer>`;

  return `<!DOCTYPE html>
<html lang="${lang}" dir="${meta.dir}" class="lang-${lang}">
<head>
${head}
</head>
<body class="${page.bodyClass || ''}">
<svg class="sprite" aria-hidden="true" focusable="false"><symbol id="octal-logo" viewBox="0 -106 862 306"><path fill="currentColor" d="${LOGO_PATH}"/></symbol></svg>
<a class="skip" href="#main">${e(T.ui.skip)}</a>
${header}
<main id="main">
${page.main}
</main>
${footer}
${page.data ? `<script type="application/json" id="page-data">${jsonForScript(page.data)}</script>` : ''}
<script src="/js/site.js?v=${ctx.assetV}" defer></script>
</body>
</html>`;
}

// ---------- building blocks ----------
function homeAlternates() { return LANGS.map((l) => ({ lang: l, href: P.home(l) })); }

function postCard(ctx, a, { hidden = false } = {}) {
  const { lang } = ctx; const T = STR[lang].blog;
  return `<article class="post" data-category="${e(a.category)}"${hidden ? ' hidden' : ''}>
  <a class="post__link" href="${P.article(lang, a.slug)}">
    <span class="chip chip--static">${e(T.cats[a.category] || a.category)}</span>
    <h3 class="post__title">${e(a.title)}</h3>
    <p class="post__excerpt">${e(a.excerpt)}</p>
    <span class="post__meta">${e(fmtDate(a.published_at, lang))} · ${a.reading_minutes} ${e(T.minRead)}</span>
    <span class="post__more">${e(T.readMore)} ${arrow()}</span>
  </a>
</article>`;
}

function orgJsonLd(ctx) {
  const { cfg, base } = ctx;
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${base}/#organization`,
    name: cfg.brand,
    url: `${base}/`,
    logo: `${base}/img/logo-512.png`,
    image: `${base}/img/og-default.png`,
    email: cfg.email,
    description: STR.en.meta.homeDesc,
    ...(cfg.social.length ? { sameAs: cfg.social } : {}),
  };
}

// ---------- pages ----------
function renderHome(ctx, { posts }) {
  const { cfg, lang } = ctx;
  const T = STR[lang];
  const dir = LANG_META[lang].dir;
  const h = T.hero;

  const heroLines = h.lines.map((l, i) => `<span class="hero__line"><span class="hero__line-in" style="--i:${i}">${e(l)}</span></span>`).join('')
    + `<span class="hero__line"><span class="hero__line-in" style="--i:${h.lines.length}"><em>${e(h.em)}</em></span></span>`;

  const flowTones = ['paper', 'ink', 'paper'];
  const flowIcons = ['search', 'target', 'spark'];
  const flowOct = ['accent', 'accent', 'ink'];
  const stage = h.flow.map((s, i) => `
      <div class="frame frame--${flowTones[i]} flow__item flow__item--${i + 1}">
        <div class="flow__head">${oct(flowIcons[i], { size: 48, tone: flowOct[i] })}<span class="flow__n">${e(s.n)}</span></div>
        <p class="flow__title">${e(s.title)}</p>
        <p>${e(s.text)}</p>
      </div>`).join('');

  const hero = `
<section class="hero" aria-labelledby="hero-title" data-hero>
  <div class="container hero__inner">
    <div class="hero__copy">
      <ul class="hero__badges">${h.badges.map((b, i) => `<li style="--i:${i}"><span class="badge">${e(b)}</span></li>`).join('')}</ul>
      <h1 id="hero-title" class="display hero__title">${heroLines}</h1>
      <p class="hero__body">${e(h.sub)}</p>
      <div class="hero__cta">
        <a class="btn btn--lg" href="#contact" data-goal="call">${e(h.primary)} ${arrow()}</a>
        <a class="btn btn--outline btn--lg" href="#how">${e(h.secondary)}</a>
      </div>
      <div class="trust">
        <ul class="trust__chips">${h.trustChips.map((c) => `<li class="chip chip--static chip--paper">${e(c)}</li>`).join('')}</ul>
        <ul class="trust__benefits">${h.trustBenefits.map((c) => `<li>${e(c)}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="hero__stage" role="group" aria-label="${e(h.stageLabel)}">
      <span class="float float--a" aria-hidden="true">${oct('spark', { size: 64, tone: 'ink' })}</span>
      <span class="float float--b" aria-hidden="true">${oct('chat', { size: 52, tone: 'paper' })}</span>
      ${stage}
    </div>
    <div class="hero__toast" data-toast>
      ${T.toast.items.map((it, i) => `<div class="toast"${i ? ' hidden' : ''}>
        ${oct(it.icon, { size: 44, tone: 'accent' })}
        <div class="toast__text"><p class="toast__title">${e(it.title)}</p><p class="toast__detail">${e(it.detail)}</p><p class="toast__foot">${e(T.toast.label)}</p></div>
      </div>`).join('')}
    </div>
  </div>
</section>`;

  const mq = T.marquee.map((m) => `<li class="marquee__item">${e(m)}${oct('spark', { size: 28, tone: 'accent' })}</li>`).join('');
  const marquee = `
<div class="marquee" aria-label="${e(T.cap.title)}">
  <div class="marquee__track">
    <ul class="marquee__group">${mq}</ul>
    <ul class="marquee__group" aria-hidden="true">${mq}</ul>
  </div>
</div>`;

  const stepAccent = ['green', 'yellow', 'blue'];
  const how = `
<section class="section" id="how" aria-labelledby="how-title">
  <div class="container">
    <div class="section__head">
      <h2 id="how-title" class="display">${e(T.how.title)}</h2>
      <p class="lead">${e(T.how.sub)}</p>
    </div>
    <div class="band band--surface">
      <ol class="steps">${T.how.steps.map((s, i) => `
        <li class="step reveal" style="--rd:${i * 0.08}s">
          <span class="step__label step__label--${stepAccent[i]}">${e(s.label)}</span>
          <h3 class="step__title">${e(s.title)}</h3>
          <p class="step__body">${e(s.body)}</p>
          <p class="step__out">${e(s.out)}</p>
        </li>`).join('')}
      </ol>
    </div>
  </div>
</section>`;

  const panelAccent = ['blue', 'pink', 'green', 'orange'];
  const cap = `
<section class="section" id="capabilities" aria-labelledby="cap-title">
  <div class="container">
    <div class="section__head">
      <h2 id="cap-title" class="display">${e(T.cap.title)}</h2>
      <p class="lead">${e(T.cap.sub)}</p>
    </div>
    <div class="tabs" role="tablist" aria-label="${e(T.cap.title)}" data-tabs>
      <span class="tabs__pill" aria-hidden="true"></span>
      ${T.cap.tabs.map((tab, i) => `<button class="tabs__tab${i === 0 ? ' is-active' : ''}" role="tab" type="button" id="tab-${tab.key}" aria-controls="panel-${tab.key}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${e(tab.name)}</button>`).join('')}
    </div>
    <div class="panels">
      ${T.cap.tabs.map((tab, i) => `
      <article class="panel panel--${panelAccent[i]}${i === 0 ? ' is-active' : ''}" role="tabpanel" id="panel-${tab.key}" aria-labelledby="tab-${tab.key}">
        <div class="panel__main">
          <p class="panel__kicker">${e(tab.name)}</p>
          <h3 class="panel__title">${e(tab.title)}</h3>
          <p class="panel__desc">${e(tab.desc)}</p>
        </div>
        <div class="panel__side">
          <ul class="panel__items">${tab.items.map((it) => `<li>${oct('check', { size: 28, tone: 'ink' })}<span>${e(it)}</span></li>`).join('')}</ul>
          <p class="panel__size"><strong>${e(T.cap.sizeLabel)}</strong>${e(tab.size)}</p>
        </div>
      </article>`).join('')}
    </div>
    <div class="compare">
      <div class="explainer reveal">
        <h3 class="explainer__title">${e(T.cap.compare.leftTitle)}</h3>
        <ul class="ticks">${T.cap.compare.left.map((x) => `<li>${oct('x', { size: 28, tone: 'paper' })}<span>${e(x)}</span></li>`).join('')}</ul>
      </div>
      <div class="explainer explainer--ink reveal" style="--rd:.08s">
        <h3 class="explainer__title">${e(T.cap.compare.rightTitle)}</h3>
        <ul class="ticks">${T.cap.compare.right.map((x) => `<li>${oct('check', { size: 28, tone: 'accent' })}<span>${e(x)}</span></li>`).join('')}</ul>
      </div>
    </div>
  </div>
</section>`;

  const mocks = [
    `<div class="mock mock--list"><span class="mock__row"><i class="mock__bar"></i><i class="mock__bar mock__bar--s"></i></span><span class="mock__row"><i class="mock__bar"></i><i class="mock__bar mock__bar--s"></i></span><span class="mock__row"><i class="mock__bar"></i><i class="mock__bar mock__bar--s"></i></span><span class="mock__qr"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></div>`,
    `<div class="mock mock--chat"><span class="mock__bubble"><i class="mock__bar"></i><i class="mock__bar mock__bar--s"></i></span><span class="mock__bubble mock__bubble--out"><i class="mock__bar"></i></span><span class="mock__done">${oct('check', { size: 28, tone: 'ink' })}<i class="mock__bar mock__bar--s"></i></span></div>`,
    `<div class="mock mock--web"><span class="mock__top"><i></i><i></i><i></i></span><span class="mock__hero"></span><span class="mock__cols"><i></i><i></i><i></i></span></div>`,
  ];
  const slideAccent = ['violet', 'yellow', 'pink'];
  const examples = `
<section class="section" id="examples" aria-labelledby="ex-title">
  <div class="container">
    <div class="section__head">
      <h2 id="ex-title" class="display">${e(T.ex.title)}</h2>
      <p class="lead">${e(T.ex.sub)}</p>
    </div>
    <div class="slides">${T.ex.cards.map((c, i) => `
      <article class="slide reveal" style="--rd:${i * 0.08}s">
        <div class="slide__media slide__media--${slideAccent[i]}" aria-hidden="true"><span class="slide__tag">${e(T.ex.sample)}</span><div class="frame frame--paper mock__frame">${mocks[i]}</div></div>
        <p class="slide__kicker">${e(c.kicker)}</p>
        <h3 class="slide__title">${e(c.title)}</h3>
        <p class="slide__body">${e(c.text)}</p>
      </article>`).join('')}
    </div>
    <div class="domains">
      <p class="domains__label">${e(T.ex.domainsLabel)}</p>
      <ul class="domains__list">${T.ex.domains.map((d, i, arr) => `<li class="chip chip--static${i === arr.length - 1 ? ' chip--ink' : ''}">${e(d)}</li>`).join('')}</ul>
    </div>
  </div>
</section>`;

  const blogTeaser = posts.length ? `
<section class="section" id="blog" aria-labelledby="blog-title">
  <div class="container">
    <div class="section__head section__head--row">
      <div><h2 id="blog-title" class="display">${e(T.blogHome.title)}</h2><p class="lead">${e(T.blogHome.sub)}</p></div>
      <a class="btn btn--outline" href="${P.blog(lang)}">${e(T.blogHome.all)} ${arrow()}</a>
    </div>
    <div class="posts">${posts.map((p) => postCard(ctx, p)).join('')}</div>
  </div>
</section>` : '';

  const whyIcons = ['target', 'coin', 'clock', 'check'];
  const why = `
<section class="section" id="why" aria-labelledby="why-title">
  <div class="container why">
    <div class="why__intro">
      <h2 id="why-title" class="display">${e(T.why.title)}</h2>
      <p class="lead">${e(T.why.sub)}</p>
      <div class="why__cta"><a class="btn btn--lg" href="#contact" data-goal="call">${e(T.ui.bookCall)} ${arrow()}</a></div>
    </div>
    <ul class="why__points">${T.why.points.map((p, i) => `
      <li class="why__point reveal" style="--rd:${i * 0.06}s">${oct(whyIcons[i], { size: 52, tone: 'accent' })}<div><h3>${e(p.title)}</h3><p>${e(p.text)}</p></div></li>`).join('')}
    </ul>
  </div>
</section>`;

  const faq = `
<section class="section section--tight" id="faq" aria-labelledby="faq-title">
  <div class="container faq">
    <h2 id="faq-title" class="display">${e(T.faq.title)}</h2>
    <div class="faq__list">${T.faq.items.map((it) => `
      <details class="faq__item"><summary><span>${e(it.q)}</span><span class="faq__icon" aria-hidden="true">+</span></summary><div class="faq__a"><p>${e(it.a)}</p></div></details>`).join('')}
    </div>
  </div>
</section>`;

  const C = T.contact; const F = C.form;
  const choice = (name, o, i) => `<label class="choice"><input type="radio" name="${name}" value="${e(o.v)}" required><span class="choice__label">${e(o.label)}</span><span class="choice__hint">${e(o.hint)}</span></label>`;
  const contact = `
<section class="section" id="contact" aria-labelledby="c-title">
  <div class="container">
    <div class="band band--surface band--contact">
      <div class="contact__intro">
        <h2 id="c-title" class="display">${e(C.title)}</h2>
        <p class="lead">${e(C.sub)}</p>
        <ul class="offers">${C.offers.map((o, i) => `<li class="offer">${oct(i === 0 ? 'clock' : 'layers', { size: 44, tone: 'ink' })}<div><h3>${e(o.title)}</h3><p>${e(o.text)}</p></div></li>`).join('')}</ul>
        <p class="direct">${e(C.emailLabel)} <a href="mailto:${e(cfg.email)}">${e(cfg.email)}</a></p>
        ${cfg.whatsapp ? `<p class="direct">${e(C.whatsappLabel)}: <a href="https://wa.me/${e(cfg.whatsapp)}" rel="noopener">+${e(cfg.whatsapp)}</a></p>` : ''}
      </div>
      <form id="lead-form" class="form" novalidate method="post" action="/api/leads" data-form>
        <div class="field"><label for="f-name">${e(F.name)}</label><input id="f-name" name="name" autocomplete="name" maxlength="120" required><p class="field__err" id="f-name-err" hidden></p></div>
        <div class="field"><label for="f-business">${e(F.business)}</label><input id="f-business" name="business" autocomplete="organization" maxlength="160" required aria-describedby="f-business-hint"><p class="field__hint" id="f-business-hint">${e(F.businessHint)}</p><p class="field__err" id="f-business-err" hidden></p></div>
        <fieldset class="field field--choices" data-group="need"><legend>${e(F.need)}</legend><div class="choices choices--need">${F.needOptions.map((o, i) => choice('need', o, i)).join('')}</div><p class="field__err" id="f-need-err" hidden></p></fieldset>
        <fieldset class="field field--choices" data-group="budget"><legend>${e(F.budget)}</legend><div class="choices choices--budget">${F.budgetOptions.map((o, i) => choice('budget', o, i)).join('')}</div><p class="field__err" id="f-budget-err" hidden></p></fieldset>
        <div class="field"><label for="f-contact">${e(F.contact)}</label><input id="f-contact" name="contact" autocomplete="email" inputmode="email" maxlength="160" required aria-describedby="f-contact-hint"><p class="field__hint" id="f-contact-hint">${e(F.contactHint)}</p><p class="field__err" id="f-contact-err" hidden></p></div>
        <div class="field"><label for="f-message">${e(F.message)} <span class="muted">(${e(F.optional)})</span></label><textarea id="f-message" name="message" rows="3" maxlength="2000" placeholder="${e(F.messagePH)}"></textarea></div>
        <div class="hp" aria-hidden="true"><label>Website<input type="text" name="company_website" tabindex="-1" autocomplete="off"></label></div>
        <input type="hidden" name="ts" value="">
        <div class="field field--consent"><label class="check"><input type="checkbox" name="consent" value="yes" required><span>${e(F.consent)} <a href="${P.privacy(lang)}">${e(F.privacy)}</a></span></label><p class="field__err" id="f-consent-err" hidden></p></div>
        <button class="btn btn--lg form__submit" type="submit">${e(F.submit)} ${arrow()}</button>
        <p class="form__status" role="alert" hidden></p>
        <noscript><p class="form__status">JavaScript is required to send this form. Email: <a href="mailto:${e(cfg.email)}">${e(cfg.email)}</a></p></noscript>
      </form>
    </div>
  </div>
</section>`;

  const data = {
    lang,
    form: { errors: F.errors, sending: F.sending, submit: F.submit, success: F.success },
    source: 'home',
  };

  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang, mainEntity: T.faq.items.map((it) => ({ '@type': 'Question', name: it.q, acceptedAnswer: { '@type': 'Answer', text: it.a } })) };
  const siteLd = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${ctx.base}/#website`, url: `${ctx.base}/`, name: cfg.brand, inLanguage: lang, publisher: { '@id': `${ctx.base}/#organization` } };

  return layout(ctx, {
    title: T.meta.homeTitle,
    description: T.meta.homeDesc,
    canonical: P.home(lang),
    alternates: homeAlternates(),
    langLinks: langLinksFor(ctx, P.home),
    jsonld: [orgJsonLd(ctx), siteLd, faqLd],
    bodyClass: 'page-home',
    main: [hero, marquee, how, cap, examples, blogTeaser, why, faq, contact].join('\n'),
    data,
  });
}

function pageBand(title, sub, accent) {
  return `<section class="page-hero page-hero--${accent}"><div class="container page-hero__inner"><h1 class="display">${e(title)}</h1>${sub ? `<p class="page-hero__sub">${e(sub)}</p>` : ''}</div></section>`;
}

function renderBlog(ctx, { posts, category }) {
  const { lang } = ctx; const T = STR[lang]; const B = T.blog;
  const chips = [`<a class="chip${category ? '' : ' is-active'}" href="${P.blog(lang)}" data-cat="all"${category ? '' : ' aria-current="true"'}>${e(B.all)}</a>`]
    .concat(CATEGORY_KEYS.map((k) => `<a class="chip${category === k ? ' is-active' : ''}" href="${P.blog(lang)}?category=${k}" data-cat="${k}"${category === k ? ' aria-current="true"' : ''}>${e(B.cats[k])}</a>`)).join('');
  const main = `
${pageBand(B.title, B.sub, 'pink')}
<section class="section section--page" aria-label="${e(B.title)}">
  <div class="container">
    <nav class="filters" aria-label="${e(B.filterLabel)}" data-filters>${chips}</nav>
    <div class="posts posts--list" data-posts>${posts.map((p) => postCard(ctx, p, { hidden: !!category && p.category !== category })).join('')}</div>
    <p class="empty" data-empty${posts.some((p) => !category || p.category === category) ? ' hidden' : ''}>${e(B.empty)}</p>
  </div>
</section>`;
  const base = ctx.base;
  return layout(ctx, {
    title: T.meta.blogTitle,
    description: T.meta.blogDesc,
    canonical: category ? P.blog(lang) : P.blog(lang),
    alternates: LANGS.map((l) => ({ lang: l, href: P.blog(l) })),
    langLinks: langLinksFor(ctx, P.blog),
    navCurrent: 'blog',
    noindex: false,
    jsonld: [
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: T.meta.blogTitle, description: T.meta.blogDesc, inLanguage: lang, url: `${base}${P.blog(lang)}` },
      breadcrumbLd(ctx, [[T.ui.home, P.home(lang)], [B.title, P.blog(lang)]]),
    ],
    bodyClass: 'page-blog',
    main,
    data: { lang, source: 'blog' },
  });
}

function breadcrumbLd(ctx, items) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${ctx.base}${path}` })) };
}

function renderArticle(ctx, { article, html, related, translations }) {
  const { cfg, lang, base } = ctx; const T = STR[lang]; const B = T.blog; const dir = LANG_META[lang].dir;
  const a = article;
  const title = a.meta_title || `${a.title} | ${cfg.brand}`;
  const description = a.meta_description || a.excerpt;
  const selfAlt = { lang, href: P.article(lang, a.slug) };
  const alternates = translations.length ? [selfAlt, ...translations.map((x) => ({ lang: x.lang, href: P.article(x.lang, x.slug) }))] : [];
  const langLinks = Object.fromEntries(LANGS.map((l) => {
    if (l === lang) return [l, P.article(lang, a.slug)];
    const tr = translations.find((x) => x.lang === l);
    return [l, tr ? P.article(l, tr.slug) : P.blog(l)];
  }));
  const url = `${base}${P.article(lang, a.slug)}`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'BlogPosting',
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    headline: a.title, description, inLanguage: lang,
    datePublished: a.published_at, dateModified: a.updated_at,
    image: [`${base}/img/og-default.png`],
    articleSection: B.cats[a.category] || a.category,
    author: { '@type': 'Organization', name: cfg.brand, url: `${base}/` },
    publisher: { '@type': 'Organization', name: cfg.brand, logo: { '@type': 'ImageObject', url: `${base}/img/logo-512.png` } },
  };

  const main = `
<article class="article" lang="${lang}">
  <header class="article__head">
    <div class="container container--narrow">
      <nav class="crumbs" aria-label="${e(B.breadcrumb)}"><a href="${P.home(lang)}">${e(T.ui.home)}</a><span aria-hidden="true">/</span><a href="${P.blog(lang)}">${e(B.title)}</a></nav>
      <p><span class="chip chip--static chip--accent">${e(B.cats[a.category] || a.category)}</span></p>
      <h1 class="display article__title">${e(a.title)}</h1>
      <p class="article__lead">${e(a.excerpt)}</p>
      <p class="article__meta"><time datetime="${e(a.published_at)}">${e(B.published)} ${e(fmtDate(a.published_at, lang))}</time><span aria-hidden="true">·</span><span>${a.reading_minutes} ${e(B.minRead)}</span></p>
    </div>
  </header>
  <div class="container container--narrow">
    <div class="prose">${html}</div>
    <aside class="cta-card" aria-labelledby="cta-title">
      <h2 id="cta-title" class="display">${e(B.ctaTitle)}</h2>
      <p>${e(B.ctaText)}</p>
      <a class="btn btn--white btn--lg" href="${P.home(lang)}#contact">${e(T.ui.bookCall)} ${arrow()}</a>
    </aside>
  </div>
  ${related.length ? `<section class="section section--tight" aria-labelledby="rel-title"><div class="container"><h2 id="rel-title" class="display display--md">${e(B.related)}</h2><div class="posts">${related.map((p) => postCard(ctx, p)).join('')}</div></div></section>` : ''}
</article>`;

  return layout(ctx, {
    title, description,
    canonical: P.article(lang, a.slug),
    alternates, langLinks,
    ogType: 'article',
    articleMeta: `<meta property="article:published_time" content="${e(a.published_at)}"><meta property="article:modified_time" content="${e(a.updated_at)}"><meta property="article:section" content="${e(B.cats[a.category] || a.category)}">`,
    navCurrent: 'blog',
    jsonld: [ld, breadcrumbLd(ctx, [[T.ui.home, P.home(lang)], [B.title, P.blog(lang)], [a.title, P.article(lang, a.slug)]])],
    bodyClass: 'page-article',
    main,
    data: { lang, source: 'article' },
  });
}

function renderPrivacy(ctx) {
  const { cfg, lang } = ctx; const T = STR[lang]; const Pv = T.privacy;
  const vars = { brand: cfg.legalName || cfg.brand, email: cfg.email };
  const main = `
${pageBand(Pv.title, '', 'blue')}
<section class="section section--page"><div class="container container--narrow prose">
  <p>${e(Pv.intro)}</p>
  ${Pv.sections.map((s) => `<h2>${e(s.h)}</h2>${s.p.map((x) => `<p>${e(fill(x, vars))}</p>`).join('')}`).join('')}
</div></section>`;
  return layout(ctx, {
    title: T.meta.privacyTitle, description: T.meta.privacyDesc,
    canonical: P.privacy(lang), alternates: LANGS.map((l) => ({ lang: l, href: P.privacy(l) })),
    langLinks: langLinksFor(ctx, P.privacy), bodyClass: 'page-privacy', main,
  });
}

function renderNotFound(ctx) {
  const { lang } = ctx; const T = STR[lang]; const N = T.notFound; const dir = LANG_META[lang].dir;
  const main = `
<section class="notfound"><div class="container">
  <p class="notfound__code display" aria-hidden="true">404</p>
  <h1 class="display display--md">${e(N.title)}</h1>
  <p class="lead">${e(N.text)}</p>
  <div class="hero__cta"><a class="btn btn--lg" href="${P.home(lang)}">${e(N.home)} ${arrow()}</a><a class="btn btn--outline btn--lg" href="${P.blog(lang)}">${e(N.blog)}</a></div>
</div></section>`;
  return layout(ctx, { title: N.title + ' | ' + ctx.cfg.brand, noindex: true, langLinks: langLinksFor(ctx, P.home), bodyClass: 'page-404', main });
}

module.exports = { P, renderHome, renderBlog, renderArticle, renderPrivacy, renderNotFound, fmtDate };
