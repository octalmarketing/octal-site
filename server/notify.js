'use strict';
const { NEED_KEYS } = require('./i18n');

const NEED_LABEL = { customers: 'Get more customers', digital: 'Go digital', automation: 'Save time with automation', strategy: 'Clear strategy', unsure: 'Not sure yet' };
const BUDGET_LABEL = { lean: 'Lean', balanced: 'Balanced', ambitious: 'Ambitious', unsure: 'Not sure yet' };

function summary(lead, cfg) {
  const lines = [
    `New lead on ${cfg.brand}`,
    `Name: ${lead.name}`,
    `Business: ${lead.business}`,
    `Need: ${NEED_LABEL[lead.need] || lead.need}`,
    `Budget: ${BUDGET_LABEL[lead.budget] || lead.budget}`,
    `Contact: ${lead.contact}`,
    `Language: ${lead.lang}`,
  ];
  if (lead.message) lines.push(`Message: ${lead.message}`);
  if (cfg.siteUrl) lines.push(`Open the dashboard: ${cfg.siteUrl}/admin#/leads`);
  return lines.join('\n');
}

async function post(url, init) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const res = await fetch(url, { ...init, signal: ctl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  } finally { clearTimeout(timer); }
}

/**
 * Optional lead notifications. Both channels are independent and optional.
 * A failure never blocks the visitor: the lead is already saved in the database.
 */
async function notifyLead(lead, cfg, log = console) {
  const text = summary(lead, cfg);
  const jobs = [];
  if (cfg.notify.webhook) {
    // Works with Slack, Discord ("content"), Make, Zapier, n8n... they ignore the fields they do not use.
    jobs.push(post(cfg.notify.webhook, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, content: text, lead: { id: lead.id, name: lead.name, business: lead.business, need: lead.need, budget: lead.budget, contact: lead.contact, lang: lead.lang } }),
    }).catch((e) => log.error('[notify] webhook failed:', e.message)));
  }
  if (cfg.notify.resendKey && cfg.notify.emailTo && cfg.notify.emailFrom) {
    jobs.push(post('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.notify.resendKey}` },
      body: JSON.stringify({ from: cfg.notify.emailFrom, to: cfg.notify.emailTo.split(',').map((s) => s.trim()).filter(Boolean), subject: `New lead: ${lead.name} (${lead.business})`.slice(0, 180), text }),
    }).catch((e) => log.error('[notify] email failed:', e.message)));
  }
  await Promise.all(jobs);
}

module.exports = { notifyLead, summary, NEED_KEYS };
