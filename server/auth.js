'use strict';
const crypto = require('crypto');

const COOKIE = 'octal_admin';
const SESSION_MS = 12 * 60 * 60 * 1000; // 12 hours

const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest();
const b64u = (buf) => Buffer.from(buf).toString('base64url');

/** Constant-time password comparison. */
function passwordMatches(input, expected) {
  if (!expected) return false;
  return crypto.timingSafeEqual(sha256(input), sha256(expected));
}

/** Sessions are signed with a key that depends on the admin password: changing the password signs everybody out. */
function sessionKey(dbSecret, adminPassword) {
  return crypto.createHmac('sha256', dbSecret).update(adminPassword).digest();
}

function createToken(key) {
  const payload = b64u(JSON.stringify({ exp: Date.now() + SESSION_MS, n: crypto.randomBytes(8).toString('hex') }));
  const sig = b64u(crypto.createHmac('sha256', key).update(payload).digest());
  return `${payload}.${sig}`;
}

function verifyToken(token, key) {
  if (typeof token !== 'string' || token.length > 500) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expected = crypto.createHmac('sha256', key).update(payload).digest();
  let given;
  try { given = Buffer.from(sig, 'base64url'); } catch { return false; }
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return false;
  try { return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now(); } catch { return false; }
}

function parseCookies(header) {
  const out = {};
  String(header || '').split(';').forEach((p) => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

function cookieString(value, { secure, maxAgeMs }) {
  return [`${COOKIE}=${value}`, 'Path=/', 'HttpOnly', 'SameSite=Strict', `Max-Age=${Math.floor(maxAgeMs / 1000)}`, secure ? 'Secure' : ''].filter(Boolean).join('; ');
}

/** Tiny in-memory rate limiter (fixed window). Fine for a single small server. */
function rateLimiter({ windowMs, max }) {
  const hits = new Map();
  const timer = setInterval(() => { const t = Date.now(); for (const [k, v] of hits) if (v.reset <= t) hits.delete(k); }, Math.min(windowMs, 60_000));
  timer.unref();
  return {
    /** Returns {ok, retryAfterSec}. */
    take(key) {
      const t = Date.now();
      let v = hits.get(key);
      if (!v || v.reset <= t) { v = { n: 0, reset: t + windowMs }; hits.set(key, v); }
      v.n += 1;
      return { ok: v.n <= max, retryAfterSec: Math.ceil((v.reset - t) / 1000) };
    },
    clear: () => hits.clear(),
  };
}

module.exports = { COOKIE, SESSION_MS, passwordMatches, sessionKey, createToken, verifyToken, parseCookies, cookieString, rateLimiter };
