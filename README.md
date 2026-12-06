# Octal Marketing: website, blog, lead capture and admin

A fast, multilingual (EN / العربية / DE / FR) marketing site with a real backend: leads are stored in a database, a password-protected admin lets you read leads and publish blog articles, and every page is server-rendered for search engines.

**Stack:** Node 22, Express 5, SQLite (one file), plain HTML/CSS/JS. No build step, no frameworks, 3 npm dependencies. First page load is about 100 KB.

```
server/        app, routes, database, translations, page templates, SEO (sitemap, robots, JSON-LD)
public/        CSS, JS, self-hosted fonts, images, admin front-end (/admin)
admin/         admin page shell
scripts/       check-env.js (pre-flight), backup.js (database backup)
tests/         18 automated end-to-end checks (npm test)
Dockerfile, docker-compose.yml, Caddyfile, .env.example
```

---

## 1. Try it on your computer (2 minutes)

```bash
npm install
ADMIN_PASSWORD="choose-a-long-password" npm start
```

Open `http://localhost:3000` (site) and `http://localhost:3000/admin` (admin). Run `npm test` to check everything works.

---

## 2. Go-live checklist: everything you need

| # | Piece | What to do | Where |
|---|---|---|---|
| 1 | **Hosting** | A small Linux server (1 vCPU / 1 GB RAM is plenty) with Docker, or a managed container host **with a persistent disk** (see 2B). | Hetzner, DigitalOcean, any VPS; or Railway / Render / Fly.io |
| 2 | **Database** | Nothing to install. SQLite lives in one file, `octal.db`, in the `/data` volume. | automatic |
| 3 | **Environment variables** | Copy `.env.example` to `.env` and fill it in. Minimum: `SITE_URL`, `DOMAIN`, `ADMIN_PASSWORD`. | server |
| 4 | **DNS** | Point `octal.marketing` and `www` at the server (section 3). | your domain registrar |
| 5 | **SSL / HTTPS** | Automatic: Caddy gets and renews a free certificate once DNS points at the server. | automatic |
| 6 | **Lead storage** | Every form submission is saved to the database and shows in `/admin`. | automatic |
| 7 | **Lead alerts** | Set a webhook (Slack, Make, Zapier...) and/or Resend email (section 4). Without it you must check `/admin`. | env vars |
| 8 | **Business mailbox** | `hello@octal.marketing` must really receive mail. The site does not host email. Use your registrar's email forwarding, or Google Workspace / Zoho / similar. | registrar or mail provider |
| 9 | **Search indexing** | Google Search Console + Bing Webmaster Tools, submit `https://octal.marketing/sitemap.xml` (section 6). | Google / Bing |
| 10 | **Backups** | Daily database backup, copied off the server (section 7). | cron |
| 11 | **Legal text** | Review the privacy notice and add your business details (section 8). | env vars + a lawyer |

Before launch, run `npm run check-env` (or `docker compose run --rm app node scripts/check-env.js`). It tells you in plain words what is missing.

### 2A. Recommended: one VPS with Docker + Caddy

1. Create a server (Ubuntu 24.04 is a good default). Add your SSH key. Open only ports 22, 80, 443 (`ufw allow OpenSSH && ufw allow 80,443/tcp && ufw allow 443/udp && ufw enable`).
2. Install Docker: `curl -fsSL https://get.docker.com | sh`
3. Copy this project to the server (`git clone` your repository, or `scp`/`rsync` the folder) into `/opt/octal`.
4. `cd /opt/octal && cp .env.example .env`, then edit `.env`: set `SITE_URL=https://octal.marketing`, `DOMAIN=octal.marketing`, a long `ADMIN_PASSWORD`, and the notification settings.
5. Make sure DNS already points to the server (section 3), then start everything: `docker compose up -d --build`
6. Check: `docker compose ps` (both services "running"), then open `https://octal.marketing`. The first request can take a few seconds while the certificate is issued.

**Update the site later:** pull/copy the new files, then `docker compose up -d --build`. Your data (the `octal-data` volume) is kept.
**Logs:** `docker compose logs -f app`

### 2A-bis. Easiest for non-technical owners: Render (what this project is deployed on)

**Start Free, upgrade later.** `render.yaml` is the FREE setup (no cost). `render.paid.yaml` is the paid setup (about $7.25/month). Upgrading needs no code change.

| | Free | Paid (Starter + 1 GB disk) |
|---|---|---|
| Cost | $0 | about $7.25 / month |
| Asleep after 15 min without visitors | Yes, about 1 min to wake | No, always awake |
| Database survives sleep / redeploy | **No** (wiped) | Yes (permanent disk) |
| Custom domain + HTTPS | Yes | Yes |

While on Free, the **lead alert email is the real record of every lead**. The admin shows a yellow warning about this.

**When to upgrade:** you start sending real visitors (ads, outreach, social posts) and people see the slow first load; your first real lead arrives; you write articles you want to keep; Google Search Console reports crawl or robots.txt problems; or Render warns about free hours (750 per month, shared by all free services) or bandwidth.

**How to upgrade:** download Leads → Export CSV first, then in Render change the plan to Starter and add a 1 GB disk mounted at `/data` (or copy `render.paid.yaml` over `render.yaml` and push). Remove the `EPHEMERAL_STORAGE` variable.


The blueprint describes the whole setup: a Frankfurt web service, a health check, and both domains (`octal.marketing`, `www.octal.marketing`). The paid version adds a 1 GB permanent disk at `/data` for the database.

1. Push this folder to a private GitHub repo.
2. In Render: **New → Blueprint**, pick the repo, **Apply**.
3. In Render → the service → **Environment**, fill in the 3 values Render asks for: `ADMIN_PASSWORD` (12+ characters), `RESEND_API_KEY` and `NOTIFY_EMAIL_TO`.
4. In Namecheap → Advanced DNS: delete the parking records, add `A @ 216.24.57.1` and `CNAME www octal-marketing.onrender.com.` (TTL 1 min), then click **Verify** next to each domain in Render → Settings → Custom Domains.
5. After your first admin login, open `/api/admin/whoami` while logged in. If `ip` shows your real public IP, `TRUST_PROXY` is right. If it shows a Render address, change `TRUST_PROXY` in Render's Environment tab (try `1` or `3`).

The container starts as root only to make the mounted disk writable, then drops to an unprivileged user (`docker-entrypoint.sh`).

### 2B. Alternative: managed container host

Works if the host gives you a **persistent volume**. SQLite on a disk that is wiped at every deploy will lose your leads and articles.

- Build from the `Dockerfile`. Mount a volume at `/data`.
- Set the variables from `.env.example` (`SITE_URL`, `ADMIN_PASSWORD`, `NODE_ENV=production`, `DATA_DIR=/data`, `TRUST_PROXY=1`).
- The app listens on `PORT` (default 3000) and has a health check at `/healthz`.
- Add `octal.marketing` as a custom domain in the host's dashboard and create the DNS records it shows you. HTTPS is handled by the host.
- Run only **one** instance (SQLite is a single-writer database; one small instance handles thousands of visits per day).

---

## 3. DNS and SSL for octal.marketing

At the place where you manage the domain (for example Namecheap, Advanced DNS tab):

| Type | Host | Value |
|---|---|---|
| A | `@` | your server's IPv4 address |
| AAAA | `@` | your server's IPv6 address (optional) |
| CNAME | `www` | `octal.marketing.` (Caddy redirects `www` to the main address) |

Delete any "parking page" or old URL-redirect records. DNS usually updates within minutes, sometimes up to a few hours. Do not start the containers expecting HTTPS before the A record resolves, or the certificate request will fail (it retries automatically).

If you use a managed host (2B), use the records the host tells you instead.

---

## 4. Lead alerts (recommended)

Leads are always saved. To also be told immediately, set one or both:

- **Webhook:** `NOTIFY_WEBHOOK_URL=https://...` (Slack/Discord incoming webhook, Make, Zapier, n8n). The app sends `{ text, content, lead: {...} }` as JSON.
- **Email via Resend:** create an account at resend.com, verify `octal.marketing` (it gives you DNS records to add), then set `RESEND_API_KEY`, `NOTIFY_EMAIL_TO`, `NOTIFY_EMAIL_FROM`.

A failed notification never blocks the visitor; the lead is already stored.

---

## 5. Using the admin (`/admin`)

- **Sign in** with `ADMIN_PASSWORD`. If it is empty or shorter than 12 characters the admin is switched off. Sessions last 12 hours. There is a login rate limit (8 attempts / 15 minutes).
- **Leads:** search, filter by status (new, contacted, qualified, won, lost), open a lead to see the message, reply by email or phone, add private notes, change status, delete, or **Export CSV**.
- **Articles:** write in Markdown with a live preview. Choose language and category, set the URL slug (auto-generated from the title, Arabic slugs work), excerpt and optional SEO title/description.
  - **Draft** articles are hidden from the public and the sitemap; you can preview them while signed in.
  - **Save & publish** makes it live and adds it to `sitemap.xml`.
  - **Translations:** open an article and use "Add: Deutsch / Français / ..." under Translations. Articles that share a translation key are linked (language switcher and hreflang).
- The site starts with 10 starter articles (EN, plus FR/DE/AR versions of two). Edit or delete them, or set `SEED_DEMO_CONTENT=false` **before the first start** for an empty blog.

---

## 6. SEO and getting indexed

Already built in: semantic HTML, one `h1` per page, per-language URLs (`/en/`, `/ar/`, `/de/`, `/fr/`) with hreflang, canonical links, OpenGraph/Twitter cards, JSON-LD (Organization, WebSite, FAQ, BlogPosting, Breadcrumbs), `sitemap.xml`, `robots.txt` (blocks `/admin` and `/api`), self-hosted fonts, compressed responses and long-lived caching for assets.

After launch:

1. **Google Search Console** → add `octal.marketing` as a *Domain* property and verify with the DNS TXT record Google gives you (or use a URL-prefix property and put the token in `GOOGLE_SITE_VERIFICATION`). Submit `https://octal.marketing/sitemap.xml`. Use "URL inspection" → "Request indexing" for the four home pages.
2. **Bing Webmaster Tools** → import the site from Google Search Console (one click), or use `BING_SITE_VERIFICATION`.
3. **Google Business Profile**, if you serve a local area: claim it and link to the site.
4. Test a page in Google's Rich Results Test and in PageSpeed Insights.
5. Publish regularly. Articles are the cheapest way to get found.

Set `SITE_URL` correctly: canonical links, the sitemap and social cards are built from it.

---

## 7. Backups and recovery

Everything that matters is in `octal.db`. Back it up daily and keep a copy **off the server**.

```bash
# on the server, crontab -e  (daily at 03:10)
10 3 * * * cd /opt/octal && docker compose exec -T app node scripts/backup.js
```

Backups are written to the `/data/backups` folder inside the volume (newest 14 kept). Copy them away, for example:
`docker compose cp app:/data/backups ./backups-offsite` followed by an upload to cloud storage, or a server-level snapshot from your hosting provider.

**Restore:** stop the app (`docker compose stop app`), copy the chosen backup over `/data/octal.db` (delete any `octal.db-wal` / `octal.db-shm` next to it), start the app.

---

## 8. Legal and wording to confirm before launch (not legal advice)

- **Privacy notice** (`/en/privacy`, and the other languages) is a sensible starting text that matches what the site actually does: a form that stores name, business, need, budget, contact and message; no tracking cookies and no third-party fonts, analytics or embeds; IP addresses are only stored as a salted hash for spam control. Have it reviewed for your country (GDPR if you serve the EU) and keep it true if you add analytics, chat widgets or ads pixels.
- **Business identity:** set `LEGAL_NAME` and `LEGAL_ADDRESS`; they appear in the footer and privacy notice. Some countries (Germany, for example) require a full legal notice ("Impressum") for commercial sites; this project does **not** include a dedicated page for it yet. Confirm what applies to you.
- **Claims in the copy to verify are true for you:** "free first call", "reply within one working day", "no long contracts", and the languages you actually work in (the FAQ says Arabic, English and German, with the site also in French).
- **Starter articles** are generic advice written for the site. Read them, adjust to your voice, and delete any you do not stand behind.
- The "sample data" notification in the hero is clearly labelled as a preview. Do not present it as a real customer event.
- Add a cookie banner **only** if you later add analytics or marketing scripts. The site itself sets one cookie, the admin session cookie, and only after you sign in.

---

## 9. Security notes

In place: strict Content-Security-Policy (no inline scripts), HSTS over HTTPS, `HttpOnly` + `SameSite=Strict` admin cookie, signed sessions, CSRF protection on admin writes, login and lead rate limits, honeypot and timing spam traps, Markdown that escapes all HTML and drops unsafe links, CSV export that neutralises spreadsheet formulas, no secrets in the code.

Your part: a long unique `ADMIN_PASSWORD`, SSH keys instead of passwords on the server, firewall as in 2A, regular `apt upgrade`, off-server backups.

---

## 10. Environment variables

See `.env.example` for the full annotated list. Required: `SITE_URL`, `ADMIN_PASSWORD` (and `DOMAIN` for the Docker setup). Everything else has a safe default.

## 11. What was and was not tested

Tested here: 18 automated end-to-end tests (pages, SEO tags, redirects, forms, spam traps, rate limits, admin security, article lifecycle, Markdown safety, translation completeness); real-browser checks in Chrome of the public site at desktop and phone widths in all four languages, the lead form, and the whole admin flow; the backup script.
**Not tested here:** the Docker build and Caddy HTTPS (no Docker daemon was available in the build environment), live email/webhook delivery, and Safari/Firefox/Edge. Run `docker compose up -d --build` on your server and open the site in each browser once as part of launch.
