// Shows Kids+ anonymous usage counters (Workers Analytics Engine).
// Needs an API token with "Account Analytics: Read":
//   CF_ACCOUNT_ID=... CF_API_TOKEN=... node scripts/stats.mjs [days]
const account = process.env.CF_ACCOUNT_ID;
const token = process.env.CF_API_TOKEN;
const days = Math.min(Math.max(parseInt(process.argv[2] || '7', 10) || 7, 1), 90);
if (!account || !token) {
  console.error('Set CF_ACCOUNT_ID and CF_API_TOKEN (Account Analytics: Read).');
  process.exit(1);
}

async function sql(query) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/analytics_engine/sql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: query,
    signal: AbortSignal.timeout(30000),
  });
  const text = await r.text();
  if (!r.ok) {
    if (/kids_plus_usage/.test(text) || r.status === 422) {
      console.log('No data yet: the dataset is created with the first counted event.');
      process.exit(0);
    }
    throw new Error(`HTTP ${r.status}: ${text.slice(0, 200)}`);
  }
  return JSON.parse(text).data;
}

const since = `timestamp > NOW() - INTERVAL '${days}' DAY`;
const n = 'SUM(_sample_interval) AS n';
const LABELS = {
  configure: 'Setup page views',
  link: 'Install links created',
  manifest: 'Manifest loads (installs + app refreshes)',
  catalog: 'Catalog rows loaded',
  search: 'Searches',
  meta: 'Title pages opened',
};

console.log(`Kids+ usage, last ${days} day(s)\n`);
const totals = await sql(`SELECT blob1 AS event, ${n} FROM kids_plus_usage WHERE ${since} GROUP BY event`);
for (const key of Object.keys(LABELS)) {
  const row = totals.find((t) => t.event === key);
  console.log(`${LABELS[key].padEnd(44)} ${row ? row.n : 0}`);
}

const table = (title, rows, cols) => {
  console.log(`\n${title}`);
  if (!rows.length) return console.log('  (none yet)');
  for (const r of rows) console.log('  ' + cols.map((c) => String(r[c] || '-').padEnd(12)).join('') + r.n);
};
table('Links created by age / language / country', await sql(
  `SELECT blob2 AS age, blob3 AS lang, blob4 AS country, ${n} FROM kids_plus_usage WHERE blob1 = 'link' AND ${since} GROUP BY age, lang, country ORDER BY n DESC LIMIT 30`),
  ['age', 'lang', 'country']);
// Extra-country filter chosen in each new link (since 1.4.0; older links count as "us").
table('Links created by extra-country filter (us = US only, two = reinforced, any = strict)', await sql(
  `SELECT IF(blob5 = '', 'us', blob5) AS filter, ${n} FROM kids_plus_usage WHERE blob1 = 'link' AND ${since} GROUP BY filter ORDER BY n DESC`),
  ['filter']);
table('Setup page views by country', await sql(
  `SELECT blob4 AS country, ${n} FROM kids_plus_usage WHERE blob1 = 'configure' AND ${since} GROUP BY country ORDER BY n DESC LIMIT 20`),
  ['country']);
// Where visits come from (since 1.9.0): a ?ref= tag, the referring site, "direct" (typed, app or no referrer),
// "site" (from another Kids+ page) or "reconfigure" (the app's Configure button on an installed link).
const sources = await sql(
  `SELECT blob6 AS source, SUM(IF(blob1 = 'configure', _sample_interval, 0)) AS visits, ` +
  `SUM(IF(blob1 = 'link', _sample_interval, 0)) AS links FROM kids_plus_usage ` +
  `WHERE blob1 IN ('configure', 'link') AND blob6 != '' AND ${since} GROUP BY source ORDER BY visits DESC LIMIT 30`);
console.log('\nWhere visits come from (setup page views / links created)');
if (!sources.length) console.log('  (none yet)');
for (const r of sources) console.log(`  ${String(r.source).padEnd(28)} ${String(r.visits).padStart(6)} ${String(r.links).padStart(6)}`);
table('Activity per day (all events)', await sql(
  `SELECT toDate(timestamp) AS day, ${n} FROM kids_plus_usage WHERE ${since} GROUP BY day ORDER BY day`),
  ['day']);

// ---- This week against the week before (all events, by type) ----
const weekly = await sql(
  `SELECT blob1 AS event, SUM(IF(timestamp > NOW() - INTERVAL '7' DAY, _sample_interval, 0)) AS now, ` +
  `SUM(IF(timestamp <= NOW() - INTERVAL '7' DAY, _sample_interval, 0)) AS before ` +
  `FROM kids_plus_usage WHERE timestamp > NOW() - INTERVAL '14' DAY GROUP BY event`);
console.log('\nLast 7 days vs the 7 days before');
for (const key of Object.keys(LABELS)) {
  const r = weekly.find((t) => t.event === key) || { now: 0, before: 0 };
  const now = Number(r.now), before = Number(r.before);
  const change = before ? `${now >= before ? '+' : ''}${Math.round(((now - before) / before) * 100)}%` : 'new';
  console.log(`  ${LABELS[key].padEnd(42)} ${String(now).padStart(6)}  (before ${before}, ${change})`);
}

// ---- Setup page visitors by country (Cloudflare Web Analytics, cookieless; only the bare /configure page) ----
// Uses the same token (Account Analytics: Read). Bots that do not run JavaScript are not counted here.
try {
  const sinceIso = new Date(Date.now() - days * 86400000).toISOString();
  const query = `{viewer{accounts(filter:{accountTag:"${account}"}){rumPageloadEventsAdaptiveGroups(limit:30,` +
    `filter:{datetime_geq:"${sinceIso}",requestHost:"kids-plus.jonathanmercutio.workers.dev"},orderBy:[sum_visits_DESC])` +
    `{count sum{visits} dimensions{countryName}}}}}`;
  const r = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(30000),
  });
  const j = await r.json();
  if (j.errors) throw new Error(j.errors[0]?.message || 'GraphQL error');
  const rows = j.data.viewer.accounts[0].rumPageloadEventsAdaptiveGroups;
  console.log(`\nSetup page visits by country, Web Analytics (last ${days} day(s))`);
  if (!rows.length) console.log('  (none yet)');
  const total = rows.reduce((a, x) => a + x.sum.visits, 0);
  for (const x of rows) console.log(`  ${(x.dimensions.countryName || '-').padEnd(28)} ${String(x.sum.visits).padStart(5)}  ${Math.round((x.sum.visits / total) * 100)}%`);
} catch (e) {
  console.log(`\nWeb Analytics: could not read it (${e.message}).`);
}

// Setup funnel (since 1.11.0): how far setup page visits get. Counted from the first funnel mark, so older visits don't skew it.
const firstMark = await sql(`SELECT min(timestamp) AS t FROM kids_plus_usage WHERE blob1 = 'step' AND ${since}`);
{
  const t0 = firstMark[0]?.t;
  console.log('\nSetup funnel (new visits, not reconfigure)');
  if (!t0 || t0.startsWith('1970')) console.log('  (no data yet)');
  else {
    const from = `timestamp >= toDateTime('${t0.replace('T', ' ').replace('Z', '').slice(0, 19)}')`;
    const steps = await sql(`SELECT blob2 AS s, ${n} FROM kids_plus_usage WHERE blob1 = 'step' AND ${from} GROUP BY s`);
    const base = await sql(`SELECT blob1 AS e, ${n} FROM kids_plus_usage WHERE blob1 IN ('configure', 'link') AND blob6 != 'reconfigure' AND ${from} GROUP BY e`);
    const get = (rows, k, f) => Number(rows.find((r) => r[f] === k)?.n || 0);
    const views = get(base, 'configure', 'e');
    const pct = (x) => (views ? `${String(Math.round((x / views) * 100)).padStart(3)}%` : '');
    const line = (label, x) => console.log(`  ${label.padEnd(40)} ${String(x).padStart(5)}  ${pct(x)}`);
    line('1 Opened the setup page', views);
    line('2 Reached the TMDB key step', get(steps, 's2', 's'));
    line('  opened TMDB sign-up', get(steps, 'tmdbsignup', 's'));
    line('  opened the TMDB API page', get(steps, 'tmdbapi', 's'));
    line('  pressed Next with no key', get(steps, 'keyempty', 's'));
    line('  key typed wrong (format)', get(steps, 'keyform', 's'));
    line('  key rejected by TMDB', get(steps, 'keybad', 's'));
    line('3 Key accepted (age step)', get(steps, 's3', 's'));
    line('4 Language/country step', get(steps, 's4', 's'));
    line('5 Pressed Create', get(steps, 's5', 's'));
    line('  Link created', get(base, 'link', 'e'));
    line('  Pressed Install in Stremio', get(steps, 'install', 's'));
    line('  Copied the link', get(steps, 'copy', 's'));
    line('  Made a TV short link', get(steps, 'short', 's'));
    line('6 Opened the profile checklist', get(steps, 's6', 's'));
    line('  Pressed a Ko-fi (coffee) link', get(steps, 'donate', 's'));
  }
}

// Ideas sent by parents (/suggest).
const ideas = await sql(`SELECT timestamp, blob3 AS lang, blob4 AS country, blob5 AS idea FROM kids_plus_usage WHERE ${since} AND blob1 = 'idea' ORDER BY timestamp DESC LIMIT 100`);
console.log(`\nIdeas from parents (last ${days} day(s))`);
if (!ideas.length) console.log('  (none)');
for (const r of ideas) console.log(`  ${String(r.timestamp).slice(0, 16)}  ${r.lang} ${r.country}  "${r.idea}"`);

// Title reports sent by parents (/report). Review them and add confirmed ids to src/blocklist.js.
const reports = await sql(`SELECT timestamp, blob2 AS age, blob3 AS lang, blob4 AS country, blob5 AS type, blob6 AS id, blob7 AS reason, blob8 AS name, blob9 AS comment FROM kids_plus_usage WHERE ${since} AND blob1 = 'report' ORDER BY timestamp DESC LIMIT 100`);
console.log(`\nTitle reports (last ${days} day(s))`);
if (!reports.length) console.log('  (none)');
for (const r of reports) {
  console.log(`  ${String(r.timestamp).slice(0, 16)}  ${(r.id || '-').padEnd(11)} ${(r.name || '').slice(0, 30).padEnd(30)} ${r.reason.padEnd(9)} ${r.age ? r.age + '+' : '?'} ${r.lang} ${r.country}`);
  if (r.comment) console.log(`      "${r.comment}"`);
}
if (reports.length) console.log('\n  To remove a title for every family: add its id to src/blocklist.js, run the tests and deploy.');
