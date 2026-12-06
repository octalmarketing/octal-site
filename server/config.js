'use strict';
const path = require('path');

/**
 * Reads every setting from environment variables (see .env.example).
 * Nothing secret is ever hard-coded in the code.
 */
function load(env = process.env) {
  const isProd = env.NODE_ENV === 'production';
  const port = Number(env.PORT) || 3000;
  const csv = (v) => String(v || '').split(',').map((s) => s.trim()).filter(Boolean);

  return {
    isProd,
    port,
    dataDir: env.DATA_DIR || path.join(__dirname, '..', 'data'),
    siteUrl: String(env.SITE_URL || (isProd ? '' : `http://localhost:${port}`)).replace(/\/+$/, ''),
    brand: env.BRAND_NAME || 'Octal Marketing',
    email: env.CONTACT_EMAIL || 'hello@octal.marketing',
    whatsapp: String(env.WHATSAPP_NUMBER || '').replace(/[^\d]/g, ''),
    legalName: env.LEGAL_NAME || '',
    legalAddress: env.LEGAL_ADDRESS || '',
    social: csv(env.SOCIAL_URLS).filter((u) => /^https:\/\//.test(u)),
    googleVerification: env.GOOGLE_SITE_VERIFICATION || '',
    bingVerification: env.BING_SITE_VERIFICATION || '',
    adminPassword: env.ADMIN_PASSWORD || '',
    trustProxy: env.TRUST_PROXY === undefined ? 1 : (/^\d+$/.test(env.TRUST_PROXY) ? Number(env.TRUST_PROXY) : env.TRUST_PROXY),
    seedDemo: env.SEED_DEMO_CONTENT !== 'false',
    // true on a free host without a permanent disk: the database is wiped whenever the server sleeps or redeploys.
    ephemeralStorage: env.EPHEMERAL_STORAGE === 'true',
    // true once the custom domain works: visitors arriving on the host's own *.onrender.com address are sent to SITE_URL.
    redirectToSiteUrl: env.REDIRECT_TO_SITE_URL === 'true',
    notify: {
      webhook: /^https:\/\//.test(env.NOTIFY_WEBHOOK_URL || '') ? env.NOTIFY_WEBHOOK_URL : '',
      resendKey: env.RESEND_API_KEY || '',
      emailTo: env.NOTIFY_EMAIL_TO || '',
      emailFrom: env.NOTIFY_EMAIL_FROM || '',
    },
    // Tests lower the limits; production keeps the defaults.
    leadRateMax: Number(env.LEAD_RATE_MAX) || 6,
    leadRateWindowMs: Number(env.LEAD_RATE_WINDOW_MS) || 60 * 60 * 1000,
    minFormSeconds: env.MIN_FORM_SECONDS === undefined ? 2 : Number(env.MIN_FORM_SECONDS),
  };
}

/** Human-readable startup problems. Returns [{level:'error'|'warn', text}] */
function diagnose(cfg) {
  const out = [];
  if (cfg.isProd && !cfg.siteUrl) out.push({ level: 'warn', text: 'SITE_URL is not set. Canonical links and the sitemap will use the request host. Set SITE_URL=https://your-domain.' });
  if (cfg.isProd && cfg.siteUrl && !cfg.siteUrl.startsWith('https://')) out.push({ level: 'warn', text: 'SITE_URL should start with https:// in production.' });
  if (!cfg.adminPassword) out.push({ level: 'warn', text: 'ADMIN_PASSWORD is not set: the admin dashboard is DISABLED until you set it.' });
  else if (cfg.adminPassword.length < 12) out.push({ level: 'warn', text: 'ADMIN_PASSWORD is shorter than 12 characters: the admin dashboard is DISABLED until you set a longer one.' });
  if (!cfg.notify.webhook && !(cfg.notify.resendKey && cfg.notify.emailTo && cfg.notify.emailFrom)) out.push({ level: 'warn', text: 'No lead notifications configured (NOTIFY_WEBHOOK_URL or RESEND_API_KEY + NOTIFY_EMAIL_TO + NOTIFY_EMAIL_FROM). Leads are still saved and visible in /admin.' });
  if (cfg.ephemeralStorage) out.push({ level: 'warn', text: 'EPHEMERAL_STORAGE=true: the database lives on a temporary disk and is wiped when the server sleeps or redeploys. Rely on lead alerts (email/webhook) and export the CSV often.' });
  return out;
}

const adminEnabled = (cfg) => cfg.adminPassword.length >= 12;

module.exports = { load, diagnose, adminEnabled };
