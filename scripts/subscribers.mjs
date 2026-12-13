// Lists the "tell me about updates" e-mail list (KV keys n:*), with each person's one-click unsubscribe link.
// Needs an API token that can read Workers KV:
//   CF_ACCOUNT_ID=... CF_API_TOKEN=... node scripts/subscribers.mjs [out.csv]
// With no file, prints only the count per language (no addresses on screen). The CSV holds personal data:
// keep it out of the repository and delete it after sending.
import { writeFileSync } from 'node:fs';

const account = process.env.CF_ACCOUNT_ID;
const token = process.env.CF_API_TOKEN;
const NAMESPACE = process.env.KV_NAMESPACE_ID || 'be5295cd0f0942279ca37c051d8635db';
const SITE = process.env.SITE || 'https://kids-plus.jonathanmercutio.workers.dev';
const out = process.argv[2];
if (!account || !token) {
  console.error('Set CF_ACCOUNT_ID and CF_API_TOKEN (Workers KV: Read).');
  process.exit(1);
}
const api = `https://api.cloudflare.com/client/v4/accounts/${account}/storage/kv/namespaces/${NAMESPACE}`;
const call = async (path) => {
  const r = await fetch(api + path, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`HTTP ${r.status} on ${path.split('?')[0]}`);
  return r;
};

const keys = [];
let cursor = '';
do {
  const j = await (await call(`/keys?prefix=n:&limit=1000${cursor ? `&cursor=${cursor}` : ''}`)).json();
  keys.push(...j.result.map((k) => k.name));
  cursor = j.result_info?.cursor || '';
} while (cursor);

const rows = [];
for (const k of keys) {
  try {
    const v = JSON.parse(await (await call(`/values/${encodeURIComponent(k)}`)).text());
    rows.push({ ...v, unsubscribe: `${SITE}/unsubscribe?u=${k.slice(2)}&l=${v.lang}` });
  } catch { /* skip a broken entry */ }
}

const byLang = rows.reduce((a, r) => ({ ...a, [r.lang]: (a[r.lang] || 0) + 1 }), {});
console.log(`Subscribers: ${rows.length}`, byLang);
if (out) {
  const q = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
  writeFileSync(out, ['email,lang,since,unsubscribe', ...rows.map((r) => [r.email, r.lang, r.since, r.unsubscribe].map(q).join(','))].join('\n') + '\n');
  console.log(`Written to ${out}`);
}
