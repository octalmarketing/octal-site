#!/usr/bin/env node
'use strict';
/* Consistent online backup of the SQLite database (safe while the site is running).
   Writes DATA_DIR/backups/octal-YYYY-MM-DD.db and keeps the newest 14. Run daily from cron; see README. */
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const dataDir = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const src = path.join(dataDir, 'octal.db');
const outDir = path.join(dataDir, 'backups');
if (!fs.existsSync(src)) { console.error(`No database found at ${src}`); process.exit(1); }
fs.mkdirSync(outDir, { recursive: true });
const file = path.join(outDir, `octal-${new Date().toISOString().slice(0, 10)}.db`);
const db = new Database(src, { readonly: true });
db.backup(file).then(() => {
  db.close();
  const old = fs.readdirSync(outDir).filter((f) => /^octal-\d{4}-\d{2}-\d{2}\.db$/.test(f)).sort().reverse().slice(14);
  old.forEach((f) => fs.unlinkSync(path.join(outDir, f)));
  console.log(`Backup written: ${file}${old.length ? ` (removed ${old.length} old)` : ''}`);
}).catch((e) => { console.error('Backup failed:', e.message); process.exit(1); });
