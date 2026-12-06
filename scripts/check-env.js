#!/usr/bin/env node
'use strict';
/* Pre-flight check: run `npm run check-env` on the server before going live.
   It reads .env (if present), prints what is configured (never the secrets) and exits 1 on blocking problems. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const envFile = path.join(root, '.env');
if (fs.existsSync(envFile) && typeof process.loadEnvFile === 'function') { try { process.loadEnvFile(envFile); } catch { /* ignore */ } }
if (!process.env.NODE_ENV) process.env.NODE_ENV = 'production';

const { load, diagnose, adminEnabled } = require('../server/config');
const cfg = load(process.env);
const ok = (b) => (b ? 'yes' : 'NO');
const lines = [];
let blocking = 0;

lines.push(['Public URL', cfg.siteUrl || '(not set)']);
if (!cfg.siteUrl || !cfg.siteUrl.startsWith('https://')) blocking++;
lines.push(['Admin dashboard enabled', ok(adminEnabled(cfg))]);
if (!adminEnabled(cfg)) blocking++;
lines.push(['Lead notifications', cfg.notify.webhook ? 'webhook' : (cfg.notify.resendKey && cfg.notify.emailTo && cfg.notify.emailFrom) ? 'email (Resend)' : 'none (leads are still saved)']);
lines.push(['Contact email shown on site', cfg.email]);
lines.push(['Legal name / address filled', ok(cfg.legalName && cfg.legalAddress)]);
lines.push(['Google verification token', cfg.googleVerification ? 'set' : 'not set (optional)']);

let dbOk = false;
try {
  fs.mkdirSync(cfg.dataDir, { recursive: true });
  fs.accessSync(cfg.dataDir, fs.constants.W_OK);
  const { openDb } = require('../server/db');
  const db = openDb(cfg.dataDir); db.close(); dbOk = true;
} catch (e) { lines.push(['Database error', e.message]); }
lines.push(['Database folder writable', `${ok(dbOk)}  (${cfg.dataDir})`]);
if (!dbOk) blocking++;

const w = Math.max(...lines.map((l) => l[0].length));
console.log('\nOctal pre-flight check\n');
for (const [k, v] of lines) console.log(`  ${k.padEnd(w)}  ${v}`);
const warns = diagnose(cfg);
if (warns.length) { console.log('\nNotes:'); warns.forEach((x) => console.log(`  - ${x.text}`)); }
console.log(blocking ? `\n${blocking} blocking problem(s). Fix them before going live.\n` : '\nReady to go live.\n');
process.exit(blocking ? 1 : 0);
