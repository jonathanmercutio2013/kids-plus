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
table('Setup page views by country', await sql(
  `SELECT blob4 AS country, ${n} FROM kids_plus_usage WHERE blob1 = 'configure' AND ${since} GROUP BY country ORDER BY n DESC LIMIT 20`),
  ['country']);
table('Activity per day (all events)', await sql(
  `SELECT toDate(timestamp) AS day, ${n} FROM kids_plus_usage WHERE ${since} GROUP BY day ORDER BY day`),
  ['day']);
