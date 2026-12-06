'use strict';
const cfgMod = require('./config');
const { createApp } = require('./app');

const cfg = cfgMod.load();
const problems = cfgMod.diagnose(cfg);
problems.forEach((p) => console[p.level === 'error' ? 'error' : 'warn'](`[config] ${p.text}`));

const { app, close } = createApp(cfg);
const server = app.listen(cfg.port, () => {
  console.log(`[octal] listening on port ${cfg.port} (${cfg.isProd ? 'production' : 'development'})`);
  console.log(`[octal] site:  ${cfg.siteUrl || '(set SITE_URL)'}/`);
  console.log(`[octal] admin: ${cfgMod.adminEnabled(cfg) ? `${cfg.siteUrl || ''}/admin` : 'disabled (set ADMIN_PASSWORD, 12+ characters)'}`);
});

function shutdown(signal) {
  console.log(`[octal] ${signal} received, shutting down`);
  server.close(() => { close(); process.exit(0); });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
