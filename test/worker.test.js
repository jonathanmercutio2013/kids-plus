import { test, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import worker, { buildManifest, visitSource } from '../src/index.js';
import { sealConfig, openConfig, normalizeConfig } from '../src/config.js';
import { ratingAllowed, genresAllowed, searchCandidate, minAgeOf, countryAges, countryLabels } from '../src/filters.js';
import { SEASONS, seasonFor, monthDay, currentSeason, bedtime } from '../src/seasons.js';
import { ratingOf } from '../src/catalog.js';
import { BLOCKED } from '../src/blocklist.js';

// ---- test doubles ----
const SECRET = Buffer.alloc(32, 7).toString('base64');
const env = { CONFIG_SECRET: SECRET };
const ctx = { waitUntil() {} };
const ORIGIN = 'https://kids.example';
const V3 = 'a'.repeat(32);
globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };

const R = (code) => ({ results: [{ iso_3166_1: 'US', release_dates: [{ certification: code }] }] });
const TV = (rating) => ({ results: [{ iso_3166_1: 'US', rating }] });

// Fake TMDB: ids 1 = Moana (PG, animation), 2 = Deadpool (R, action), 3 = PG film that also has an R cut,
// 4 = Bluey (TV-Y, animation+kids), 5 = adult series (TV-MA).
const MOVIES = {
  1: { id: 1, title: 'Moana', genres: [{ id: 16, name: 'Animación' }], release_dates: R('PG'), external_ids: { imdb_id: 'tt3521164' } },
  2: { id: 2, title: 'Deadpool', genres: [{ id: 28, name: 'Acción' }], release_dates: R('R'), external_ids: { imdb_id: 'tt1431045' } },
  6: { id: 6, title: 'Snow Elf', overview: 'An elf saves Christmas.', genres: [{ id: 16 }, { id: 10751 }], release_dates: R('PG'), external_ids: { imdb_id: 'tt0000006' } },
  7: { id: 7, title: 'Bad Santa', genres: [{ id: 35 }], release_dates: R('R'), external_ids: { imdb_id: 'tt0000007' } },
  10: { id: 10, title: 'Space saga', genres: [{ id: 12 }], release_dates: { results: [{ iso_3166_1: 'US', release_dates: [{ certification: 'PG' }] }, { iso_3166_1: 'GB', release_dates: [{ certification: '12A' }] }, { iso_3166_1: 'ES', release_dates: [{ certification: '7' }] }] }, external_ids: { imdb_id: 'tt0000010' } },
  8: { id: 8, title: 'Two releases', genres: [{ id: 16 }], release_dates: { results: [{ iso_3166_1: 'US', release_dates: [{ certification: 'G' }, { certification: 'PG' }] }] }, external_ids: { imdb_id: 'tt0000008' } },
  3: { id: 3, title: 'Two cuts', genres: [{ id: 16, name: 'Animación' }], release_dates: { results: [{ iso_3166_1: 'US', release_dates: [{ certification: 'PG' }, { certification: 'R' }] }] }, external_ids: { imdb_id: 'tt0000003' } },
};
const SHOWS = {
  4: { id: 4, name: 'Bluey', genres: [{ id: 16 }, { id: 10762 }], content_ratings: TV('TV-Y'), external_ids: { imdb_id: 'tt7678620' }, number_of_seasons: 1 },
  9: { id: 9, name: 'Hogfather', genres: [{ id: 35 }, { id: 10751 }], content_ratings: { results: [{ iso_3166_1: 'US', rating: 'TV-PG' }, { iso_3166_1: 'ES', rating: '12' }, { iso_3166_1: 'DE', rating: '12' }, { iso_3166_1: 'GB', rating: 'PG' }] }, external_ids: { imdb_id: 'tt0000009' }, number_of_seasons: 1 },
  5: { id: 5, name: 'Adult show', genres: [{ id: 16 }], content_ratings: TV('TV-MA'), external_ids: { imdb_id: 'tt0000005' }, number_of_seasons: 1 },
};
let calls = [];
let rejectKey = false;
let failIds = new Set();
let puts = [];
// What discover returns when a seasonal keyword filter is sent (empty unless a test sets it), and whether it fails.
let seasonItems = [];
let seasonFails = false;
// What discover returns for the "new releases" window (release_date.gte / first_air_date.gte), and whether it fails.
let newItems = { movie: [], tv: [] };
let newFails = false;
// Big lists: discover returns 20 regular and 30 seasonal PG titles (ids 100+ and 200+), to check page size and subrequests.
let big = false;
const bigMovie = (id) => ({ id, title: 'Film ' + id, genres: [{ id: 16 }], release_dates: R('PG'), external_ids: { imdb_id: 'tt9' + String(id).padStart(6, '0') } });
globalThis.caches.default.put = async (k) => { puts.push(new URL(k.url).pathname); };

function respond(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
}

globalThis.fetch = async (input, init = {}) => {
  const u = new URL(typeof input === 'string' ? input : input.url ?? String(input));
  calls.push({ url: u, headers: init.headers || {} });
  if (rejectKey) return respond({ status_message: 'Invalid API key' }, 401);
  const p = u.pathname.replace('/3/', '');
  const idm = p.match(/^(movie|tv)\/(\d+)$/);
  if (idm && failIds.has(Number(idm[2]))) return respond({}, 500);
  if (p === 'configuration') return respond({ images: {} });
  const fresh = u.searchParams.get('release_date.gte') || u.searchParams.get('first_air_date.gte');
  if (fresh && p.startsWith('discover/')) {
    if (newFails) return respond({}, 500);
    return respond({ results: newItems[p === 'discover/tv' ? 'tv' : 'movie'] });
  }
  if (p === 'discover/movie' && u.searchParams.get('with_keywords')) {
    if (seasonFails) return respond({}, 500);
    return respond({ results: big ? Array.from({ length: 30 }, (_, k) => ({ id: 200 + k, title: 'Film', genre_ids: [16] })) : seasonItems });
  }
  if (p === 'discover/movie' && big) return respond({ results: Array.from({ length: 20 }, (_, k) => ({ id: 100 + k, title: 'Film', genre_ids: [16] })) });
  if (p === 'discover/movie') return respond({ results: [{ id: 1, title: 'Moana', genre_ids: [16], vote_count: 900 }, { id: 2, title: 'Deadpool', genre_ids: [28, 27], vote_count: 900 }, { id: 3, title: 'Two cuts', genre_ids: [16], vote_count: 900 }] });
  if (p === 'discover/tv') return respond({ results: [{ id: 4, name: 'Bluey', genre_ids: [16, 10762], vote_count: 300 }, { id: 5, name: 'Adult show', genre_ids: [16], vote_count: 300 }] });
  if (p === 'search/movie') return respond({ results: Object.values(MOVIES).filter((x) => x.id <= 3).map((m) => ({ id: m.id, title: m.title, genre_ids: m.genres.map((g) => g.id), vote_count: 500 })) });
  if (p === 'search/tv') return respond({ results: Object.values(SHOWS).map((s) => ({ id: s.id, name: s.name, genre_ids: s.genres.map((g) => g.id), vote_count: 500 })) });
  let m = p.match(/^(movie|tv)\/(\d+)\/external_ids$/);
  if (m) return respond((m[1] === 'movie' ? MOVIES : SHOWS)[m[2]].external_ids);
  m = p.match(/^tv\/(\d+)\/season\/(\d+)$/);
  if (m) return respond({ episodes: [{ season_number: 1, episode_number: 1, name: 'Ep 1' }] });
  m = p.match(/^(movie|tv)\/(\d+)$/);
  if (m && m[1] === 'movie' && Number(m[2]) >= 100) return respond(bigMovie(Number(m[2])));
  if (m) return respond((m[1] === 'movie' ? MOVIES : SHOWS)[m[2]]);
  m = p.match(/^find\/(tt\d+)$/);
  if (m) {
    const mv = Object.values(MOVIES).find((x) => x.external_ids.imdb_id === m[1]);
    const tv = Object.values(SHOWS).find((x) => x.external_ids.imdb_id === m[1]);
    return respond({ movie_results: mv ? [mv] : [], tv_results: tv ? [tv] : [] });
  }
  return respond({}, 404);
};

const get = (path) => worker.fetch(new Request(ORIGIN + path), env, ctx);
const post = (body, origin = ORIGIN) => worker.fetch(new Request(ORIGIN + '/api/config', {
  method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(body),
}), env, ctx);

async function tokenFor(age = 6, lang = 'es-MX', key = V3) {
  return sealConfig(SECRET, { age, lang, key });
}

beforeEach(() => { calls = []; rejectKey = false; failIds = new Set(); puts = []; seasonItems = []; seasonFails = false; big = false; });

// ---- config ----
test('config: seal/open round trip keeps age, language and key', async () => {
  const tok = await tokenFor(9, 'en-US');
  assert.deepEqual(await openConfig(SECRET, tok), { age: 9, lang: 'en-US', key: V3, intl: 'us' });
});

test('config: token does not contain the key in clear text', async () => {
  const tok = await tokenFor();
  assert.ok(!tok.includes(V3));
  assert.ok(!Buffer.from(tok.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('latin1').includes(V3));
});

test('config: tampered token or wrong secret is rejected', async () => {
  const tok = await tokenFor();
  const flipped = tok.slice(0, 20) + (tok[20] === 'A' ? 'B' : 'A') + tok.slice(21);
  assert.equal(await openConfig(SECRET, flipped), null);
  assert.equal(await openConfig(Buffer.alloc(32, 9).toString('base64'), tok), null);
  assert.equal(await openConfig(SECRET, 'not-a-token!'), null);
});

test('config: invalid age, language or key format is refused', () => {
  assert.throws(() => normalizeConfig({ age: 18, lang: 'es-MX', key: V3 }));
  assert.throws(() => normalizeConfig({ age: 6, lang: 'de-DE', key: V3 }));
  assert.throws(() => normalizeConfig({ age: 6, lang: 'es-MX', key: 'short' }));
  assert.doesNotThrow(() => normalizeConfig({ age: 6, lang: 'es-MX', key: 'eyJhbGciOiJIUzI1NiJ9.eyJhIjoxfQ.sig' }));
});

// ---- filters ----
test('filters: every US movie certification must be allowed', () => {
  assert.equal(ratingAllowed(6, 'movie', MOVIES[1]), true);
  assert.equal(ratingAllowed(6, 'movie', MOVIES[2]), false);
  assert.equal(ratingAllowed(6, 'movie', MOVIES[3]), false);
  assert.equal(ratingAllowed(0, 'movie', MOVIES[1]), false, 'PG is above 0+');
  assert.equal(ratingAllowed(6, 'movie', { release_dates: { results: [] } }), false, 'unrated is excluded');
});

test('filters: TV ratings per band', () => {
  assert.equal(ratingAllowed(6, 'series', SHOWS[4]), true);
  assert.equal(ratingAllowed(12, 'series', SHOWS[5]), false);
  assert.equal(ratingAllowed(6, 'series', { content_ratings: TV('TV-PG') }), false);
  assert.equal(ratingAllowed(9, 'series', { content_ratings: TV('TV-PG') }), true);
});

test('filters: horror is blocked in every band; search needs a kids genre below 12+', () => {
  for (const age of [0, 3, 6, 9, 12]) assert.equal(genresAllowed(age, 'movie', [16, 27]), false);
  assert.equal(searchCandidate(6, 'movie', { genre_ids: [28], vote_count: 999 }), false);
  assert.equal(searchCandidate(12, 'movie', { genre_ids: [28], vote_count: 999 }), true);
  assert.equal(searchCandidate(6, 'movie', { genre_ids: [16], vote_count: 2 }), false, 'too few votes');
  assert.equal(searchCandidate(6, 'movie', { genre_ids: [16], vote_count: 99, adult: true }), false);
});

// ---- HTTP ----
test('http: bare manifest asks for configuration and has no catalogs', async () => {
  const man = await (await get('/manifest.json')).json();
  assert.equal(man.behaviorHints.configurationRequired, true);
  assert.deepEqual(man.catalogs, []);
});

test('http: configured manifest has the age band catalogs in the chosen language', async () => {
  const man = await (await get(`/${await tokenFor(9, 'es-MX')}/manifest.json`)).json();
  assert.deepEqual(man.catalogs.map((c) => c.name), ['Películas de temporada', 'Series de temporada', 'Películas 9+', 'Series 9+']);
  assert.match(man.description, /TMDB/);
  assert.equal(man.behaviorHints.configurationRequired, false);
  const en = buildManifest({ age: 0, lang: 'en-US', key: V3 });
  assert.deepEqual(en.catalogs.map((c) => `${c.type}:${c.id}`), ['movie:kidsplus-season-0', 'series:kidsplus-season-series-0', 'movie:kidsplus-movies-0', 'series:kidsplus-series-0']);
  assert.deepEqual(en.catalogs.map((c) => c.name), ['Seasonal movies', 'Seasonal series', 'Movies 0+', 'Series 0+']);
});

test('http: invalid token gives 404', async () => {
  assert.equal((await get('/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/manifest.json')).status, 404);
});

test('http: catalog sends certification, blocked genres and the language to TMDB, and drops horror', async () => {
  const tok = await tokenFor(6, 'es-MX');
  const { metas } = await (await get(`/${tok}/catalog/movie/kidsplus-movies-6.json`)).json();
  assert.deepEqual(metas.map((m) => m.id), ['tt3521164']);
  const d = calls.find((c) => c.url.pathname.endsWith('discover/movie')).url.searchParams;
  assert.equal(d.get('certification'), 'G|PG');
  assert.equal(d.get('certification_country'), 'US');
  assert.equal(d.get('language'), 'es-MX');
  assert.equal(d.get('include_adult'), 'false');
  assert.match(d.get('without_genres'), /27/);
  assert.equal(d.get('api_key'), V3, 'v3 key goes as api_key');
});

test('http: v4 token is sent as Bearer header, not in the URL', async () => {
  const v4 = 'eyJhbGciOiJIUzI1NiJ9.eyJhIjoxfQ.sig';
  await get(`/${await tokenFor(6, 'en-US', v4)}/catalog/series/kidsplus-series-6.json`);
  const c = calls[0];
  assert.equal(c.url.searchParams.get('api_key'), null);
  assert.equal(c.headers.Authorization, `Bearer ${v4}`);
});

test('http: catalog id from another band returns nothing', async () => {
  const { metas } = await (await get(`/${await tokenFor(6)}/catalog/movie/kidsplus-movies-12.json`)).json();
  assert.deepEqual(metas, []);
  assert.equal(calls.length, 0);
});

test('http: search only returns allowed titles', async () => {
  const tok = await tokenFor(6);
  const mv = await (await get(`/${tok}/catalog/movie/kidsplus-movies-6/search=deadpool.json`)).json();
  assert.deepEqual(mv.metas.map((m) => m.name), ['Moana']);
  const tv = await (await get(`/${tok}/catalog/series/kidsplus-series-6/search=bluey.json`)).json();
  assert.deepEqual(tv.metas.map((m) => m.name), ['Bluey']);
});

test('http: meta of a title outside the band is null (cast / "more like this" links)', async () => {
  const tok = await tokenFor(6);
  assert.equal((await (await get(`/${tok}/meta/movie/tt1431045.json`)).json()).meta, null);
  const ok = (await (await get(`/${tok}/meta/series/tt7678620.json`)).json()).meta;
  assert.equal(ok.name, 'Bluey');
  assert.equal(ok.videos.length, 1);
});

test('http: rejected TMDB key gives empty catalog, not an error page', async () => {
  const tok = await tokenFor(6);
  rejectKey = true;
  const r = await get(`/${tok}/catalog/movie/kidsplus-movies-6.json`);
  assert.equal(r.status, 200);
  assert.deepEqual((await r.json()).metas, []);
});

test('api: creates a link only from the same origin and with a key TMDB accepts', async () => {
  const ok = await (await post({ key: V3, age: 6, lang: 'es-MX' })).json();
  assert.equal(ok.ok, true);
  assert.match(ok.manifestUrl, /^https:\/\/kids\.example\/[\w-]+\/manifest\.json$/);
  const tok = ok.manifestUrl.split('/')[3];
  assert.deepEqual(await openConfig(SECRET, tok), { age: 6, lang: 'es-MX', key: V3, intl: 'us' });

  assert.equal((await post({ key: V3, age: 6, lang: 'es-MX' }, 'https://evil.example')).status, 403);
  assert.equal((await post({ key: V3, age: 7, lang: 'es-MX' })).status, 400);
  rejectKey = true;
  const bad = await (await post({ key: V3, age: 6, lang: 'es-MX' })).json();
  assert.equal(bad.err, 'key-rejected');
});

test('api: rate limiter is honoured when bound', async () => {
  const limited = { ...env, RATE_LIMITER: { limit: async () => ({ success: false }) } };
  const r = await worker.fetch(new Request(ORIGIN + '/api/config', { method: 'POST', headers: { Origin: ORIGIN }, body: '{}' }), limited, ctx);
  assert.equal(r.status, 429);
});

test('pages: setup page is served with a strict CSP and no inline script', async () => {
  const r = await get('/configure');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('Content-Security-Policy'), /script-src 'self'/);
  const html = await r.text();
  assert.ok(!/<script>[^<]/.test(html), 'no inline script');
  const js = await (await get('/assets/app.js')).text();
  assert.ok(!js.includes('innerHTML'), 'wizard never writes HTML from data');
});

test('pages: Web Analytics beacon only on the bare setup page, only with a valid token', async () => {
  const TOKEN = 'f'.repeat(32);
  const load = (path, e) => worker.fetch(new Request(ORIGIN + path), e, ctx);
  // No token configured: page and CSP unchanged.
  const plain = await load('/configure', env);
  assert.ok(!(await plain.text()).includes('cloudflareinsights'));
  assert.ok(!plain.headers.get('Content-Security-Policy').includes('cloudflareinsights'));
  // Valid token: beacon script plus the two CSP origins it needs.
  const withBeacon = await load('/configure', { ...env, WEB_ANALYTICS_TOKEN: TOKEN });
  const html = await withBeacon.text();
  assert.ok(html.includes(`data-cf-beacon='{"token":"${TOKEN}"}'`));
  const csp = withBeacon.headers.get('Content-Security-Policy');
  assert.match(csp, /script-src 'self' https:\/\/static\.cloudflareinsights\.com;/);
  assert.match(csp, /connect-src 'self' https:\/\/cloudflareinsights\.com;/);
  // A family's /<link>/configure page never loads it (the link would travel in the page URL).
  const tok = await tokenFor(9);
  const own = await load(`/${tok}/configure`, { ...env, WEB_ANALYTICS_TOKEN: TOKEN });
  assert.equal(own.status, 200);
  assert.ok(!(await own.text()).includes('cloudflareinsights'));
  // Anything that is not a 32-hex token is ignored (no HTML injection through the var).
  const bad = await load('/configure', { ...env, WEB_ANALYTICS_TOKEN: `x'></script><script>alert(1)</script>` });
  assert.ok(!(await bad.text()).includes('cloudflareinsights'));
});

// ---- optional extra check with other countries (ES, MX, DE, GB) ----
test('intl: the choice travels in the link; old links and missing choice mean "US only"; unknown values are refused', async () => {
  const two = await sealConfig(SECRET, { age: 9, lang: 'es-MX', key: V3, intl: 'two' });
  assert.equal((await openConfig(SECRET, two)).intl, 'two');
  assert.equal((await openConfig(SECRET, await tokenFor(9))).intl, 'us');
  assert.throws(() => normalizeConfig({ age: 9, lang: 'es-MX', key: V3, intl: 'all' }), /intl/);
  const r = await post({ key: V3, age: 9, lang: 'es-MX', intl: 'any' });
  const j = await r.json();
  assert.equal(j.ok, true);
  assert.equal((await openConfig(SECRET, j.manifestUrl.split('/')[3])).intl, 'any');
});

test('intl: country ages are read from each label (ES/MX/DE/GB), unknown labels are ignored', () => {
  assert.equal(minAgeOf('MX', 'B'), 12);
  assert.equal(minAgeOf('MX', 'B-15'), 15);
  assert.equal(minAgeOf('GB', 'PG'), 6);
  assert.equal(minAgeOf('GB', '12A'), 12);
  assert.equal(minAgeOf('ES', 'TP'), 0);
  assert.equal(minAgeOf('ES', '7i'), 7);
  assert.equal(minAgeOf('DE', '16'), 16);
  assert.equal(minAgeOf('ES', 'NR'), null);
  assert.equal(minAgeOf('ES', '???'), null);
  assert.deepEqual(countryAges('series', SHOWS[9]), { ES: 12, DE: 12, GB: 6 });
});

test('intl: "US only" keeps a TV-PG show rated 12 in Spain and Germany; "reinforced" and "strict" leave it out', async () => {
  const metaFor = async (intl) => (await (await get(`/${await sealConfig(SECRET, { age: 9, lang: 'es-MX', key: V3, intl })}/meta/series/tt0000009.json`)).json()).meta;
  assert.equal((await metaFor('us')).name, 'Hogfather');
  assert.equal(await metaFor('two'), null, 'two countries rate it 12, 3 years above 9+');
  assert.equal(await metaFor('any'), null);
});

test('intl: one country alone only matters in "strict"', async () => {
  const metaFor = async (intl) => (await (await get(`/${await sealConfig(SECRET, { age: 9, lang: 'es-MX', key: V3, intl })}/meta/movie/tt0000010.json`)).json()).meta;
  assert.equal((await metaFor('us')).name, 'Space saga');
  assert.equal((await metaFor('two')).name, 'Space saga', 'only the UK rates it above 9 (ES 7 is within the band)');
  assert.equal(await metaFor('any'), null, 'UK 12A is enough in strict');
});

test('intl: each choice has its own shared cache, so families never get another filter\'s list', async () => {
  const tok = await sealConfig(SECRET, { age: 9, lang: 'es-MX', key: V3, intl: 'two' });
  await get(`/${tok}/catalog/series/kidsplus-series-9.json`);
  assert.ok(puts.length && puts.every((p) => p.startsWith('/__cache/1.11.1/9-two/es-MX/')), JSON.stringify(puts));
  puts = [];
  await get(`/${await tokenFor(9)}/catalog/series/kidsplus-series-9.json`);
  assert.ok(puts.every((p) => p.startsWith('/__cache/1.11.1/9/es-MX/')), JSON.stringify(puts));
});

// ---- security review fixes ----
test('H1: home rows check every title (TV-MA animation and PG+R movie never listed)', async () => {
  const tok = await tokenFor(6);
  const tv = await (await get(`/${tok}/catalog/series/kidsplus-series-6.json`)).json();
  assert.deepEqual(tv.metas.map((m) => m.name), ['Bluey']);
  const mv = await (await get(`/${tok}/catalog/movie/kidsplus-movies-6.json`)).json();
  assert.deepEqual(mv.metas.map((m) => m.name), ['Moana']);
});

test('M1: an incomplete list is served but not cached', async () => {
  const tok = await tokenFor(6);
  failIds = new Set([4]);
  const r = await get(`/${tok}/catalog/series/kidsplus-series-6.json`);
  assert.equal(r.headers.get('Cache-Control'), 'no-store');
  assert.equal(puts.length, 0);
  failIds = new Set();
  await get(`/${tok}/catalog/series/kidsplus-series-6.json`);
  assert.equal(puts.length, 1);
});

test('M3: prototype keys as genre fall back to the band default genres', async () => {
  const tok = await tokenFor(6);
  for (const g of ['constructor', '__proto__', 'toString']) {
    calls = [];
    await get(`/${tok}/catalog/movie/kidsplus-movies-6/genre=${g}.json`);
    assert.equal(calls[0].url.searchParams.get('with_genres'), '16|10751', g);
  }
});

test('L1: cache key is built from validated values only (no path traversal to another band)', async () => {
  const tok = await tokenFor(0);
  const r = await get(`/${tok}/..%2F..%2F12%2Fen-US%2Fcatalog%2Fmovie%2Fkidsplus-movies-12.json`);
  assert.equal(r.status, 404);
  await get(`/${tok}/catalog/movie/kidsplus-movies-0/skip=40&foo=bar.json`);
  assert.equal(puts.length, 1);
  assert.ok(puts.every((p) => /^\/__cache\/[\d.]+\/0\/es-MX\/c\/movie\/p\/3\/g\/0\/[a-z]+$/.test(p)), JSON.stringify(puts));
});

test('L2/M2: body limit, content type and addon rate limit', async () => {
  const big = 'x'.repeat(5000);
  const r1 = await worker.fetch(new Request(ORIGIN + '/api/config', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json' }, body: big }), env, ctx);
  assert.equal(r1.status, 413);
  const r2 = await worker.fetch(new Request(ORIGIN + '/api/config', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'text/plain' }, body: '{}' }), env, ctx);
  assert.equal(r2.status, 415);
  const limited = { ...env, ADDON_LIMITER: { limit: async () => ({ success: false }) } };
  const r3 = await worker.fetch(new Request(`${ORIGIN}/${await tokenFor(6)}/catalog/movie/kidsplus-movies-6.json`), limited, ctx);
  assert.equal(r3.status, 429);
});

test('L4: empty or null age is refused, not turned into 0+', () => {
  for (const age of ['', null, [], undefined]) assert.throws(() => normalizeConfig({ age, lang: 'es-MX', key: V3 }));
});

test('meta: a series with a failed season is served but not cached', async () => {
  const tok = await tokenFor(6);
  const orig = globalThis.fetch;
  globalThis.fetch = async (input, init) => (String(input.url ?? input).includes('/season/') ? new Response('{}', { status: 500 }) : orig(input, init));
  try {
    const r = await get(`/${tok}/meta/series/tt7678620.json`);
    assert.equal((await r.json()).meta.name, 'Bluey');
    assert.equal(r.headers.get('Cache-Control'), 'no-store');
    assert.equal(puts.length, 0);
  } finally { globalThis.fetch = orig; }
});

test('stats: anonymous counters record only event, band, language and country', async () => {
  const points = [];
  const envStats = { ...env, STATS: { writeDataPoint: (p) => points.push(p) } };
  const cfg = normalizeConfig({ age: 6, lang: 'es-MX', key: V3 });
  const tok = await sealConfig(SECRET, cfg);
  const IP = '203.0.113.77';
  const withCf = (r) => { Object.defineProperty(r, 'cf', { value: { country: 'CO' } }); return r; };
  const get = (path, method = 'GET') => worker.fetch(withCf(new Request(`${ORIGIN}${path}`, { method, headers: { 'CF-Connecting-IP': IP, 'X-Forwarded-For': IP } })), envStats, ctx);
  const catId = buildManifest(cfg).catalogs.find((c) => c.id === 'kidsplus-movies-6').id;
  await get('/configure');
  await get(`/${tok}/manifest.json`);
  await get(`/${tok}/catalog/movie/${catId}.json`);
  await get(`/${tok}/catalog/movie/${catId}/search=deadpool.json`);
  await get(`/${tok}/meta/movie/tt3521164.json`);
  await get('/configure', 'HEAD');
  await get(`/${tok}/manifest.json`, 'HEAD');
  const link = await (await worker.fetch(withCf(new Request(`${ORIGIN}/api/config`, {
    method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json', 'CF-Connecting-IP': IP },
    body: JSON.stringify({ key: V3, age: 9, lang: 'en-US' }),
  })), envStats, ctx)).json();
  assert.equal(link.ok, true);
  const P = (event, age = '', lang = '', src = '') => ({ indexes: [event], blobs: [event, age, lang, 'CO', age ? 'us' : '', src], doubles: [1] });
  assert.deepEqual(points, [
    P('configure', '', '', 'direct'), P('manifest', '6', 'es-MX'), P('catalog', '6', 'es-MX'),
    P('search', '6', 'es-MX'), P('meta', '6', 'es-MX'),
    P('link', '9', 'en-US', 'direct'),
  ]);
  const dump = JSON.stringify(points);
  for (const secret of [V3, tok, link.manifestUrl.split('/')[3], 'deadpool', '3521164', IP]) assert.ok(!dump.includes(secret), `counter leaked ${secret}`);
});

test('stats: a failing counter never breaks a request, and no binding means no counting', async () => {
  const envBroken = { ...env, STATS: { writeDataPoint: () => { throw new Error('boom'); } } };
  assert.equal((await worker.fetch(new Request(`${ORIGIN}/configure`), envBroken, ctx)).status, 200);
  assert.equal(env.STATS, undefined);
  assert.equal((await worker.fetch(new Request(`${ORIGIN}/configure`), env, ctx)).status, 200);
});

// ---- seasons (monthly theme at the start of the movies home row) ----
const XMAS_ITEMS = [
  { id: 6, title: 'Snow Elf', overview: 'An elf saves Christmas.', genre_ids: [16, 10751] },
  { id: 7, title: 'Bad Santa', genre_ids: [35] },
  { id: 1, title: 'Moana', genre_ids: [16] },
];
const withDate = async (iso, fn) => {
  mock.timers.enable({ apis: ['Date'], now: new Date(iso) });
  try { return await fn(); } finally { mock.timers.reset(); }
};
const kw = () => calls.filter((c) => c.url.pathname.endsWith('discover/movie') && c.url.searchParams.get('with_keywords'));

test('seasons: every day of the year has exactly one season, ranges wrap around New Year', () => {
  for (let t = Date.UTC(2028, 0, 1); t < Date.UTC(2029, 0, 1); t += 86400000) {
    const md = new Date(t).toISOString().slice(5, 10);
    const n = SEASONS.filter((s) => (s.from <= s.to ? md >= s.from && md <= s.to : md >= s.from || md <= s.to)).length;
    assert.equal(n, 1, md);
  }
  assert.equal(seasonFor('12-08').id, 'christmas');
  assert.equal(seasonFor('01-06').id, 'christmas');
  assert.equal(seasonFor('01-07').id, 'winter');
  assert.equal(seasonFor('02-29').id, 'friendship');
  assert.equal(seasonFor('10-31').id, 'halloween');
  for (const s of SEASONS) {
    assert.ok(s.keywords.length && s.keywords.every(Number.isInteger), s.id);
    assert.ok(s.name.es && s.name.en, s.id);
  }
});

test('seasons: the family\'s local date decides (title language gives the time zone)', () => {
  const t = new Date('2026-12-01T03:00:00Z'); // Nov 30, 9 p.m. in Mexico City; Dec 1, 4 a.m. in Madrid
  assert.equal(monthDay('America/Mexico_City', t), '11-30');
  assert.equal(currentSeason('es-MX', t).id, 'dogs');
  assert.equal(currentSeason('es-ES', t).id, 'christmas');
  assert.equal(currentSeason('en-US', t).id, 'dogs');
});

const SEASON_ROW = (age) => `catalog/movie/kidsplus-season-${age}`;

test('seasons: the "Seasonal movies" row shows Christmas titles in December, checked like any other', async () => {
  seasonItems = XMAS_ITEMS;
  const tok = await tokenFor(6, 'es-MX');
  await withDate('2026-12-08T15:00:00Z', async () => {
    const { metas } = await (await get(`/${tok}/${SEASON_ROW(6)}.json`)).json();
    assert.deepEqual(metas.map((m) => m.name), ['Snow Elf', 'Moana'], 'the R-rated Christmas title is dropped');
    assert.match(metas[0].description, /^Especial de Navidad\. Clasificación PG \(EE\. UU\.\), permitida en 6\+\. An elf saves Christmas\.$/);
    const k = kw();
    assert.equal(k.length, 1);
    assert.equal(k[0].url.searchParams.get('with_keywords'), '207317|5570|260365');
    assert.equal(k[0].url.searchParams.get('certification'), 'G|PG', 'the band rules apply to the seasonal row');
    assert.match(k[0].url.searchParams.get('without_genres'), /27/);
    assert.deepEqual(puts, ['/__cache/1.11.1/6/es-MX/season/p/1/christmas']);
  });
});

test('seasons: the row follows the calendar with the same manifest (nothing to reinstall)', async () => {
  seasonItems = XMAS_ITEMS;
  const tok = await tokenFor(9, 'en-US');
  const before = JSON.stringify(buildManifest({ age: 9, lang: 'en-US', key: V3 }).catalogs);
  await withDate('2027-01-20T15:00:00Z', async () => {
    const { metas } = await (await get(`/${tok}/${SEASON_ROW(9)}.json`)).json();
    assert.match(metas[0].description, /^Winter and snow\. Rated PG \(US\), allowed for 9\+\./);
    assert.equal(kw()[0].url.searchParams.get('with_keywords'), '1442|10794');
    assert.equal(JSON.stringify(buildManifest({ age: 9, lang: 'en-US', key: V3 }).catalogs), before);
  });
});

test('seasons: the "Movies" and "Series" rows leave the seasonal titles out (they live in the seasonal rows)', async () => {
  const tok = await tokenFor(6);
  await withDate('2026-12-08T15:00:00Z', async () => {
    for (const path of ['catalog/movie/kidsplus-movies-6.json', 'catalog/movie/kidsplus-movies-6/skip=20.json', 'catalog/movie/kidsplus-movies-6/genre=Comedia.json']) {
      calls = [];
      await get(`/${tok}/${path}`);
      const d = calls.find((c) => c.url.pathname.endsWith('discover/movie')).url.searchParams;
      assert.equal(d.get('without_keywords'), '207317,5570,260365', path);
    }
    assert.ok(puts.every((p) => p.endsWith('/christmas')), JSON.stringify(puts));
    calls = [];
    await get(`/${tok}/catalog/series/kidsplus-series-6.json`);
    assert.equal(calls[0].url.pathname, '/3/discover/tv');
    assert.equal(calls[0].url.searchParams.get('without_keywords'), '207317,5570,260365', 'series leave them out too');
    calls = [];
    await get(`/${tok}/catalog/series/kidsplus-series-6/search=bluey.json`);
    assert.ok(calls.every((c) => c.url.searchParams.get('without_keywords') === null), 'search is never limited by season');
  });
});

test('seasons: the "Movies" row is otherwise the usual list, with no seasonal lookup', async () => {
  seasonItems = XMAS_ITEMS;
  const tok = await tokenFor(6);
  await withDate('2026-12-08T15:00:00Z', async () => {
    for (const path of ['catalog/movie/kidsplus-movies-6.json', 'catalog/movie/kidsplus-movies-6/skip=20.json', 'catalog/series/kidsplus-series-6.json',
      'catalog/movie/kidsplus-movies-6/genre=Comedia.json', 'catalog/movie/kidsplus-movies-6/search=elf.json']) {
      calls = [];
      const { metas } = await (await get(`/${tok}/${path}`)).json();
      assert.equal(kw().length, 0, path);
      assert.ok(metas.every((m) => !/Navidad/.test(m.description || '')), path);
    }
    const { metas } = await (await get(`/${tok}/catalog/movie/kidsplus-movies-6.json`)).json();
    assert.deepEqual(metas.map((m) => m.name), ['Moana']);
  });
});

test('seasons: the seasonal row pages with skip, and a row id from another band is empty', async () => {
  seasonItems = XMAS_ITEMS;
  const tok = await tokenFor(6);
  await withDate('2026-12-08T15:00:00Z', async () => {
    await get(`/${tok}/${SEASON_ROW(6)}/skip=20.json`);
    assert.equal(kw()[0].url.searchParams.get('page'), '2');
    calls = [];
    const other = await (await get(`/${tok}/${SEASON_ROW(12)}.json`)).json();
    assert.deepEqual(other.metas, []);
    assert.equal(calls.length, 0);
  });
});

test('seasons: a failed seasonal lookup leaves that row empty, uncached, and the other rows unharmed', async () => {
  seasonFails = true;
  const tok = await tokenFor(6);
  await withDate('2026-12-08T15:00:00Z', async () => {
    const r = await get(`/${tok}/${SEASON_ROW(6)}.json`);
    assert.equal(r.status, 200);
    assert.deepEqual((await r.json()).metas, []);
    assert.equal(r.headers.get('Cache-Control'), 'no-store');
    assert.equal(puts.length, 0);
    const ok = await get(`/${tok}/catalog/movie/kidsplus-movies-6.json`);
    assert.deepEqual((await ok.json()).metas.map((m) => m.name), ['Moana']);
  });
});

test('seasons: a full seasonal page stays within the Workers limit of 50 subrequests', async () => {
  big = true;
  const tok = await tokenFor(6);
  await withDate('2026-12-08T15:00:00Z', async () => {
    const { metas } = await (await get(`/${tok}/${SEASON_ROW(6)}.json`)).json();
    assert.equal(metas.length, 20);
    assert.ok(calls.length <= 50, 'subrequests ' + calls.length);
  });
});

test('seasons: the two seasonal rows come first, without search, then movies and series', () => {
  const cats = buildManifest({ age: 9, lang: 'es-MX', key: V3 }).catalogs;
  assert.deepEqual(cats.map((c) => c.id), ['kidsplus-season-9', 'kidsplus-season-series-9', 'kidsplus-movies-9', 'kidsplus-series-9']);
  assert.deepEqual(cats.slice(0, 2).map((c) => c.extraSupported), [['skip'], ['skip']], 'seasonal rows are not searched');
});

test('seasons: the "Seasonal series" row shows the theme\'s series, checked like any other, cached apart from movies', async () => {
  const tok = await tokenFor(6, 'es-MX');
  await withDate('2026-12-08T15:00:00Z', async () => {
    const { metas } = await (await get(`/${tok}/catalog/series/kidsplus-season-series-6.json`)).json();
    assert.deepEqual(metas.map((m) => m.name), ['Bluey'], 'the TV-MA show is dropped');
    assert.match(metas[0].description, /^Especial de Navidad\. Clasificación TV-Y \(EE\. UU\.\), permitida en 6\+\./);
    const d = calls.find((c) => c.url.pathname === '/3/discover/tv').url.searchParams;
    assert.equal(d.get('with_keywords'), '207317|5570|260365');
    assert.equal(d.get('without_keywords'), null);
    assert.deepEqual(puts, ['/__cache/1.11.1/6/es-MX/season-tv/p/1/christmas']);
    calls = [];
    const other = await (await get(`/${tok}/catalog/series/kidsplus-season-series-12.json`)).json();
    assert.deepEqual(other.metas, []);
    assert.equal(calls.length, 0);
  });
});

// ---- rating shown to the adult ----
test('rating: catalog, search and meta descriptions start with the official rating and the band', async () => {
  const tok = await tokenFor(6, 'es-MX');
  const tv = await (await get(`/${tok}/catalog/series/kidsplus-series-6.json`)).json();
  assert.match(tv.metas[0].description, /^Clasificación TV-Y \(EE\. UU\.\), permitida en 6\+\.$/);
  const s = await (await get(`/${tok}/catalog/movie/kidsplus-movies-6/search=moana.json`)).json();
  assert.match(s.metas[0].description, /^Clasificación PG \(EE\. UU\.\)/);
  const m = (await (await get(`/${tok}/meta/series/tt7678620.json`)).json()).meta;
  assert.match(m.description, /^Clasificación TV-Y \(EE\. UU\.\), permitida en 6\+\./);
  const en = (await (await get(`/${await tokenFor(9, 'en-US')}/meta/movie/tt3521164.json`)).json()).meta;
  assert.match(en.description, /^Rated PG \(US\), allowed for 9\+\./);
});

test('rating: the strictest US certification is the one shown', () => {
  assert.equal(ratingOf('movie', MOVIES[8]), 'PG');
  assert.equal(ratingOf('movie', MOVIES[1]), 'PG');
  assert.equal(ratingOf('series', SHOWS[4]), 'TV-Y');
  assert.equal(ratingOf('movie', { release_dates: { results: [] } }), '');
});

// ---- 1.5.0: key check on step 2, other countries' ratings on the title page ----
const checkKeyReq = (body, origin = ORIGIN) => worker.fetch(new Request(ORIGIN + '/api/check-key', {
  method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(body),
}), env, ctx);

test('api: step 2 checks the key with TMDB, only from the setup page, without creating a link', async () => {
  const points = [];
  const envStats = { ...env, STATS: { writeDataPoint: (p) => points.push(p) } };
  const r = await worker.fetch(new Request(ORIGIN + '/api/check-key', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: ORIGIN }, body: JSON.stringify({ key: V3 }),
  }), envStats, ctx);
  assert.deepEqual(await r.json(), { ok: true });
  assert.equal(points.length, 0, 'checking a key is not counted');
  assert.equal((await checkKeyReq({ key: V3 }, 'https://evil.example')).status, 403);
  assert.equal((await (await checkKeyReq({ key: 'short' })).json()).err, 'key');
  assert.equal((await (await checkKeyReq({ key: 42 })).json()).err, 'key');
  rejectKey = true;
  assert.equal((await (await checkKeyReq({ key: V3 })).json()).err, 'key-rejected');
});

test('api: the key check honours the rate limiter', async () => {
  const limited = { ...env, RATE_LIMITER: { limit: async () => ({ success: false }) } };
  const r = await worker.fetch(new Request(ORIGIN + '/api/check-key', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json' }, body: '{}' }), limited, ctx);
  assert.equal(r.status, 429);
});

test('pages: step 2 links to TMDB sign-up and explains the form; the wizard checks the key before moving on', async () => {
  const html = await (await get('/configure')).text();
  assert.ok(html.includes('https://www.themoviedb.org/signup'));
  assert.ok(html.includes('id="keyStatus"'));
  assert.ok(html.includes('class="formhelp"'));
  const js = await (await get('/assets/app.js')).text();
  assert.ok(js.includes("'/api/check-key'"));
  for (const k of ['s2.intro', 's2.li4', 's2.form', 's2.ok', 's2.checking']) assert.equal(js.split(`'${k}':`).length - 1, 4, `${k} in ES, EN, PT and FR`);
});

test('pages: the key step finds the key in pasted text and says what is wrong', async () => {
  const js = await (await get('/assets/app.js')).text();
  const cut = (from, to) => js.slice(js.indexOf(from), js.indexOf(to));
  const { findKey, keyProblem } = new Function(`${js.match(/var keyRe = .*/)[0]}\n${cut('function findKey', '// Step 2:')}\nreturn { findKey, keyProblem };`)();
  const k = '0123456789abcdef0123456789abcdef';
  const jwt = 'eyJhbGci.eyJhdWQi.sig_-1';
  for (const v of [k, ` ${k}\n`, `API Key: ${k}`, `"${k}"`, `${k.slice(0, 16)} ${k.slice(16)}`, k.toUpperCase()]) assert.equal(findKey(v).toLowerCase(), k, v);
  assert.equal(findKey(`Token: ${jwt}`), jwt);
  for (const v of ['', k.slice(1), k + 'a', 'hello', 'eyJhbGci.x']) assert.equal(findKey(v), '', v);
  assert.equal(keyProblem('  '), 'err.key.empty');
  assert.equal(keyProblem('a@b.co'), 'err.key.mail');
  assert.equal(keyProblem('https://www.themoviedb.org/settings/api'), 'err.key.url');
  assert.equal(keyProblem(k.slice(1)), 'err.key.size');
  assert.equal(keyProblem('eyJhbGci'), 'err.key.token');
  assert.equal(keyProblem('my password'), 'err.key');
  for (const t of ['empty', 'mail', 'url', 'size', 'token']) assert.equal(js.split(`'err.key.${t}': '`).length - 1, 4, t);
  for (const t of ['s2.copy', 's2.copied', 's2.mock', 's2.mock.key', 's2.mock.token']) assert.equal(js.split(`'${t}': '`).length - 1, 4, t);
  assert.ok(!/(local|session)Storage\.setItem\([^)]*#key/.test(js), 'the key is never stored');
});

test('pages: TMDB attribution uses the approved logo and the current notice; step 2 says to get the key on a computer', async () => {
  const logo = await get('/assets/tmdb.svg');
  assert.equal(logo.status, 200);
  assert.match(logo.headers.get('content-type'), /svg/);
  assert.ok((await logo.text()).startsWith('<svg'));
  for (const p of ['/configure', '/es/guia-perfil-infantil-stremio']) {
    const html = await (await get(p)).text();
    assert.ok(html.includes('src="/assets/tmdb.svg"'), p);
  }
  const guide = await (await get('/en/kids-profile-stremio-guide')).text();
  assert.ok(guide.includes('is not endorsed, certified, or otherwise approved by TMDB'));
  const js = await (await get('/assets/app.js')).text();
  assert.equal(js.split("'s2.desk': '").length - 1, 4);
  assert.ok(js.includes("'This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.'"));
});

test('rating: the title page also shows the rating in other countries, in the family\'s order', async () => {
  assert.deepEqual(countryLabels('series', SHOWS[9]), { ES: '12', DE: '12', GB: 'PG' });
  assert.deepEqual(countryLabels('movie', MOVIES[10]), { GB: '12A', ES: '7' });
  const es = (await (await get(`/${await tokenFor(9, 'es-ES')}/meta/series/tt0000009.json`)).json()).meta;
  assert.match(es.description, /^Clasificación TV-PG \(EE\. UU\.\), permitida en 9\+\. En otros países: España 12 · Reino Unido PG · Alemania 12\./);
  const mx = (await (await get(`/${await tokenFor(9, 'es-MX')}/meta/movie/tt0000010.json`)).json()).meta;
  assert.match(mx.description, /En otros países: España 7 · Reino Unido 12A\./);
  const en = (await (await get(`/${await tokenFor(9, 'en-US')}/meta/movie/tt0000010.json`)).json()).meta;
  assert.match(en.description, /Elsewhere: UK 12A · Spain 7\./);
  const tok = await tokenFor(9, 'es-MX');
  const row = await (await get(`/${tok}/catalog/movie/kidsplus-movies-9.json`)).json();
  assert.ok(row.metas.every((m) => !/otros países/.test(m.description || '')), 'rows stay short: only the title page has it');
});

// ---- 1.6.0: Portuguese and French, link preview, "recommend" ----
test('lang: Portuguese and French links get rows, genres, notes and descriptions in their language', async () => {
  for (const [lang, movies, rated, genre] of [['pt-BR', 'Filmes 9+', /^Classificação PG \(EUA\), permitida em 9\+\./, 'Animação'], ['fr-FR', 'Films 9+', /^Classé PG \(États-Unis\), autorisé dès 9\+\./, 'Comédie']]) {
    assert.deepEqual(normalizeConfig({ age: 9, lang, key: V3 }).lang, lang);
    const tok = await tokenFor(9, lang);
    const man = await (await get(`/${tok}/manifest.json`)).json();
    const row = man.catalogs.find((c) => c.id === 'kidsplus-movies-9');
    assert.equal(row.name, movies);
    assert.ok(row.extra[0].options.includes(genre), lang);
    assert.ok(!/Películas|Movies for/.test(man.description), lang);
    const m = (await (await get(`/${tok}/meta/movie/tt0000010.json`)).json()).meta;
    assert.match(m.description, rated);
    assert.ok(calls.some((c) => c.url.searchParams.get('language') === lang), 'TMDB is asked in the family language');
  }
  const fr = (await (await get(`/${await tokenFor(9, 'fr-FR')}/meta/series/tt0000009.json`)).json()).meta;
  assert.match(fr.description, /Ailleurs : Allemagne 12 · Royaume-Uni PG · Espagne 12\./);
  const pt = (await (await get(`/${await tokenFor(9, 'pt-BR')}/meta/series/tt0000009.json`)).json()).meta;
  assert.match(pt.description, /Em outros países: Espanha 12 · Reino Unido PG · Alemanha 12\./);
  assert.equal(pt.videos[0].title, 'Ep 1');
});

test('lang: every season has a Portuguese and French name, and Brazil and France have their own time zones', () => {
  for (const s of SEASONS) assert.ok(s.name.pt && s.name.fr, s.id);
  assert.equal(currentSeason('pt-BR', new Date('2026-12-15T12:00:00Z')).id, 'christmas');
  assert.equal(currentSeason('fr-FR', new Date('2026-11-30T23:30:00Z')).id, 'christmas', 'already Dec 1 in Paris');
  assert.equal(currentSeason('pt-BR', new Date('2026-12-01T01:00:00Z')).id, 'dogs', 'still Nov 30 in São Paulo');
});

test('pages: setup page has a link preview with absolute URLs and the PNG is served', async () => {
  const html = await (await get('/configure')).text();
  assert.ok(html.includes('<meta property="og:image" content="https://kids.example/og.png">'));
  assert.ok(html.includes('<meta property="og:url" content="https://kids.example/configure">'));
  assert.ok(!html.includes('__ORIGIN__'));
  const r = await get('/og.png');
  assert.equal(r.headers.get('Content-Type'), 'image/png');
  const b = new Uint8Array(await r.arrayBuffer());
  assert.deepEqual([...b.slice(0, 4)], [0x89, 0x50, 0x4e, 0x47]);
  assert.equal(new DataView(b.buffer).getUint32(16), 1200);
  assert.equal(new DataView(b.buffer).getUint32(20), 630);
});

test('pages: four languages on the page; "recommend" shares the bare setup page, never the install link', async () => {
  const html = await (await get('/configure')).text();
  for (const l of ['es', 'en', 'pt', 'fr']) assert.ok(html.includes(`data-setlang="${l}"`), l);
  for (const v of ['pt-BR', 'fr-FR']) assert.ok(html.includes(`name="tlang" value="${v}"`), v);
  assert.ok(html.includes('id="share"') && html.includes('class="shareWa"'));
  const js = await (await get('/assets/app.js')).text();
  assert.ok(js.includes("var SHARE_URL = location.origin + '/configure?ref=share';"));
  assert.ok(!/share[^\n]*manifest/i.test(js.split('Recommending shares')[1].split('});')[0]), 'share handler never reads the link');
  const man = await (await get('/manifest.json')).json();
  assert.equal(man.name, 'Kids+');
  assert.match(man.description, /Portuguese or French/);
});

// ---- 1.7.0: 3+ band ----
test('3+: G movies only; series add TV-G but not TV-Y7; same genres as 0+', () => {
  assert.equal(ratingAllowed(3, 'movie', { release_dates: R('G') }), true);
  assert.equal(ratingAllowed(3, 'movie', MOVIES[1]), false, 'PG is above 3+');
  assert.equal(ratingAllowed(3, 'series', { content_ratings: TV('TV-Y') }), true);
  assert.equal(ratingAllowed(3, 'series', { content_ratings: TV('TV-G') }), true);
  assert.equal(ratingAllowed(0, 'series', { content_ratings: TV('TV-G') }), false, '0+ stays TV-Y only');
  assert.equal(ratingAllowed(3, 'series', { content_ratings: TV('TV-Y7') }), false);
  assert.equal(genresAllowed(3, 'movie', [10752]), false, 'war is blocked');
  assert.equal(searchCandidate(3, 'movie', { genre_ids: [28], vote_count: 500 }), false, 'search needs a kids genre');
});

test('3+: links, manifest rows, TMDB query and setup page', async () => {
  assert.equal(normalizeConfig({ age: 3, lang: 'es-MX', key: V3 }).age, 3);
  const tok = await tokenFor(3, 'es-MX');
  const man = await (await get(`/${tok}/manifest.json`)).json();
  assert.equal(man.name, 'Kids+ 3+');
  assert.deepEqual(man.catalogs.map((c) => c.id), ['kidsplus-season-3', 'kidsplus-season-series-3', 'kidsplus-movies-3', 'kidsplus-series-3']);
  await get(`/${tok}/catalog/series/kidsplus-series-3.json`);
  const q = calls.find((c) => c.url.pathname.endsWith('discover/tv'));
  assert.ok(q, 'series row asks TMDB');
  const html = await (await get('/configure')).text();
  assert.ok(html.includes('name="age" value="3"'));
  const js = await (await get('/assets/app.js')).text();
  assert.equal(js.split("'age.3':").length - 1, 4, 'described in the four languages');
  assert.equal((await (await get(`/${tok}/catalog/movie/kidsplus-movies-6.json`)).json()).metas.length, 0, 'another band id is empty');
});

// ---- 1.8.0: short links for TVs, report a title, family count, guide pages ----
const kvStore = () => { const m = new Map(); return { m, get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); } }; };

test('short link: created only for a valid link from the setup page; it works as an alias and has an install page and QR', async () => {
  const KIDS_KV = kvStore();
  const e = { ...env, KIDS_KV };
  const tok = await tokenFor(9, 'pt-BR');
  const mk = (body, origin = ORIGIN) => worker.fetch(new Request(ORIGIN + '/api/short', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(body) }), e, ctx);
  assert.equal((await mk({ manifestUrl: `${ORIGIN}/${tok}/manifest.json` }, 'https://evil.example')).status, 403);
  assert.equal((await (await mk({ manifestUrl: `${ORIGIN}/not-a-real-token-at-all-xx/manifest.json` })).json()).err, 'link');
  const j = await (await mk({ manifestUrl: `${ORIGIN}/${tok}/manifest.json` })).json();
  assert.match(j.short, /^https:\/\/kids\.example\/i\/[a-z2-9]{8}\/manifest\.json$/);
  assert.ok(!/[01lo]/.test(j.short.split('/i/')[1].slice(0, 8)), 'no look-alike characters');
  const code = j.short.split('/')[4];
  assert.equal(KIDS_KV.m.get(`s:${code}`), tok);
  const g = (p) => worker.fetch(new Request(ORIGIN + p), e, ctx);
  const man = await (await g(`/i/${code}/manifest.json`)).json();
  assert.equal(man.name, 'Kids+ 9+');
  assert.equal((await (await g(`/i/${code}/catalog/movie/kidsplus-movies-9.json`)).json()).metas.length >= 0, true);
  const html = await (await g(`/i/${code}`)).text();
  assert.ok(html.includes(`stremio://kids.example/i/${code}/manifest.json`) && html.includes('Instalar no Stremio'));
  const qr = await g(`/i/${code}/qr.svg`);
  assert.equal(qr.headers.get('Content-Type'), 'image/svg+xml');
  assert.match(await qr.text(), /^<svg/);
  assert.equal((await g('/i/zzzzzzzz/manifest.json')).status, 404);
  assert.equal((await worker.fetch(new Request(ORIGIN + '/api/short', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json' }, body: '{}' }), env, ctx)).status, 503, 'no KV: feature off');
});

test('families: link creation bumps the public count; shown rounded down and only from 20', async () => {
  const KIDS_KV = kvStore();
  const e = { ...env, KIDS_KV };
  const fam = async () => (await worker.fetch(new Request(ORIGIN + '/api/families'), e, ctx)).json();
  assert.deepEqual(await fam(), { families: 0, countries: 0, removed: 0 });
  const waits = [];
  const c2 = { waitUntil: (p) => waits.push(p) };
  const r = new Request(ORIGIN + '/api/config', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: ORIGIN }, body: JSON.stringify({ key: V3, age: 6, lang: 'es-MX' }) });
  Object.defineProperty(r, 'cf', { value: { country: 'CO' } });
  await worker.fetch(r, e, c2);
  await Promise.all(waits);
  assert.deepEqual(JSON.parse(KIDS_KV.m.get('stats')), { links: 1, countries: ['CO'] });
  KIDS_KV.m.set('stats', JSON.stringify({ links: 47, countries: ['CO', 'ES', 'US'] }));
  assert.deepEqual(await fam(), { families: 40, countries: 3, removed: 0 });
});

test('report: the title page links to a prefilled form; reports are validated and recorded; blocked titles disappear', async () => {
  const m = (await (await get(`/${await tokenFor(9, 'fr-FR')}/meta/movie/tt0000010.json`)).json()).meta;
  const link = m.links.find((x) => x.category === 'Kids+');
  assert.equal(link.name, '⚑ Signaler ce titre');
  const u = new URL(link.url);
  assert.equal(u.pathname, '/report');
  assert.equal(u.searchParams.get('id'), 'tt0000010');
  const form = await get(`/report?${u.searchParams}`);
  assert.match(form.headers.get('Content-Security-Policy'), /form-action 'self'/);
  const html = await form.text();
  assert.ok(html.includes('value="Space saga"') && html.includes('Signaler un titre'));
  assert.ok(!(await (await get('/report?name=%3Cscript%3E')).text()).includes('<script>'), 'escaped');
  const points = [];
  const e = { ...env, STATS: { writeDataPoint: (p) => points.push(p) } };
  const send = (body, origin = ORIGIN) => worker.fetch(new Request(ORIGIN + '/api/report', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: origin }, body }), e, ctx);
  assert.equal((await send('id=tt0000010&reason=scary&l=fr', 'https://evil.example')).status, 403);
  assert.equal((await send('id=nope&reason=scary')).status, 400);
  assert.equal((await send('reason=scary')).status, 400, 'needs an id or a name');
  const ok = await send('id=tt0000010&type=movie&age=9&name=Space+saga&reason=scary&comment=dark+scene&l=fr');
  assert.match(await ok.text(), /Merci/);
  assert.deepEqual(points[0].blobs, ['report', '9', 'fr', '', 'movie', 'tt0000010', 'scary', 'Space saga', 'dark scene']);
});

test('guides: four indexed guide pages with hreflang, a sitemap and robots that keep family links out', async () => {
  for (const p of ['/es/guia-perfil-infantil-stremio', '/en/kids-profile-stremio-guide', '/pt/perfil-infantil-stremio', '/fr/profil-enfant-stremio']) {
    const r = await get(p);
    assert.equal(r.status, 200, p);
    const h = await r.text();
    assert.ok(h.includes('rel="canonical"') && h.includes('hreflang="pt"') && h.includes('href="/configure?ref=guide-'), p);
    assert.ok(!/\*\*|\]\(/.test(h.split('<article')[1]), `${p}: markdown fully rendered`);
  }
  assert.match(await (await get('/sitemap.xml')).text(), /\/fr\/profil-enfant-stremio/);
  const robots = await (await get('/robots.txt')).text();
  assert.match(robots, /Disallow: \//);
  assert.match(robots, /Allow: \/es\//);
});

test('report: the title page description ends with where to report, for apps that do not show links', async () => {
  const m = (await (await get(`/${await tokenFor(9, 'es-MX')}/meta/movie/tt0000010.json`)).json()).meta;
  assert.match(m.description, /\n\n⚑ ¿Algo no apto\? Repórtalo en kids\.example\/report$/);
  const row = await (await get(`/${await tokenFor(9, 'es-MX')}/catalog/movie/kidsplus-movies-9.json`)).json();
  assert.ok(row.metas.every((x) => !/Repórtalo/.test(x.description || '')), 'rows stay short');
});

// ---- 1.9.0: where visits come from ----
test('stats: visit source is a short ?ref= tag or the referring site name, never a full address', () => {
  const H = 'kids-plus.example.dev';
  assert.equal(visitSource('WhatsApp', '', H), 'whatsapp');
  assert.equal(visitSource('guide-es', 'https://www.google.com/', H), 'guide-es');
  assert.equal(visitSource('', 'https://www.google.com.co/', H), 'google');
  assert.equal(visitSource('', 'https://duckduckgo.com/', H), 'duckduckgo');
  assert.equal(visitSource('', 'https://www.reddit.com/r/StremioAddons/comments/abc?x=1', H), 'reddit.com');
  assert.equal(visitSource('', 'https://l.facebook.com/l.php?u=secret', H), 'facebook.com');
  assert.equal(visitSource('', 'https://kids-plus.example.dev/es/guia', H), 'site');
  assert.equal(visitSource('', '', H), 'direct');
  assert.equal(visitSource('', 'not a url', H), 'direct');
  assert.equal(visitSource('<script>', '', H), 'direct');
  assert.equal(visitSource('x'.repeat(30), '', H), 'direct');
  assert.equal(visitSource(null, null, H), 'direct');
});

test('stats: setup visits and new links record their source', async () => {
  const points = [];
  const envStats = { ...env, STATS: { writeDataPoint: (p) => points.push(p) } };
  const cfg = normalizeConfig({ age: 6, lang: 'es-MX', key: V3 });
  const tok = await sealConfig(SECRET, cfg);
  await worker.fetch(new Request(`${ORIGIN}/configure?ref=whatsapp`), envStats, ctx);
  await worker.fetch(new Request(`${ORIGIN}/configure`, { headers: { Referer: 'https://www.bing.com/search?q=kids' } }), envStats, ctx);
  await worker.fetch(new Request(`${ORIGIN}/${tok}/configure`), envStats, ctx);
  const mk = (extra) => worker.fetch(new Request(`${ORIGIN}/api/config`, {
    method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: V3, age: 9, lang: 'en-US', ...extra }),
  }), envStats, ctx);
  assert.equal((await (await mk({ ref: 'guide-en', from: '' })).json()).ok, true);
  assert.equal((await (await mk({ ref: '', from: 'https://github.com/x/y' })).json()).ok, true);
  assert.equal((await (await mk({ ref: 'reconfigure' })).json()).ok, true);
  assert.equal((await (await mk({ ref: { a: 1 }, from: 42 })).json()).ok, true);
  assert.deepEqual(points.map((p) => [p.blobs[0], p.blobs[5]]), [
    ['configure', 'whatsapp'], ['configure', 'bing'], ['configure', 'reconfigure'],
    ['link', 'guide-en'], ['link', 'github.com'], ['link', 'reconfigure'], ['link', 'direct'],
  ]);
  assert.ok(!JSON.stringify(points).includes(tok));
});

test('setup page: share links and guide buttons carry their source tag', async () => {
  const js = await (await worker.fetch(new Request(`${ORIGIN}/assets/app.js`), env, ctx)).text();
  assert.ok(js.includes("'/configure?ref=share'") && js.includes("'/configure?ref=whatsapp'"));
  assert.ok(js.includes('ref: REF') && js.includes('from: document.referrer'));
  for (const [path, l] of [['/es/guia-perfil-infantil-stremio', 'es'], ['/en/kids-profile-stremio-guide', 'en'], ['/pt/perfil-infantil-stremio', 'pt'], ['/fr/profil-enfant-stremio', 'fr']]) {
    const html = await (await worker.fetch(new Request(ORIGIN + path), env, ctx)).text();
    assert.ok(html.includes(`href="/configure?ref=guide-${l}"`), path);
    assert.ok(!html.includes('href="/configure"'), path);
  }
});

// ---- 1.9.0: bedtime in the seasonal movies row ----
test('bedtime: 19:00 to 06:00 in the family time zone, with the time left until it changes', () => {
  assert.deepEqual(bedtime('es-MX', new Date('2026-12-09T03:00:00Z')), { on: true, secondsLeft: 9 * 3600 }); // 21:00 Mexico City
  assert.deepEqual(bedtime('es-MX', new Date('2026-12-09T11:30:00Z')), { on: true, secondsLeft: 30 * 60 }); // 05:30
  assert.deepEqual(bedtime('es-MX', new Date('2026-12-09T12:00:00Z')), { on: false, secondsLeft: 13 * 3600 }); // 06:00
  assert.deepEqual(bedtime('es-ES', new Date('2026-12-09T17:59:00Z')), { on: false, secondsLeft: 60 }); // 18:59 Madrid
  assert.equal(bedtime('es-ES', new Date('2026-12-09T18:00:00Z')).on, true); // 19:00 Madrid
  assert.equal(bedtime('en-US', new Date('2026-12-09T18:00:00Z')).on, false); // 13:00 New York
});

const CALM_TEST_ITEMS = [
  { id: 6, title: 'Snow Elf', overview: 'An elf saves Christmas.', genre_ids: [16, 10751] },
  { id: 1, title: 'Moana', genre_ids: [16, 12] },
];

test('bedtime: at night the seasonal movies row keeps calm titles only and says so', async () => {
  seasonItems = CALM_TEST_ITEMS;
  const tok = await tokenFor(6, 'es-MX');
  await withDate('2026-12-09T03:00:00Z', async () => {
    const res = await get(`/${tok}/${SEASON_ROW(6)}.json`);
    const { metas } = await res.json();
    assert.deepEqual(metas.map((m) => m.name), ['Snow Elf'], 'adventure is left out at bedtime');
    assert.match(metas[0].description, /^🌙 Para antes de dormir · Especial de Navidad\. /);
    const q = kw()[0].url.searchParams;
    assert.ok(q.get('without_genres').split(',').includes('12') && q.get('without_genres').split(',').includes('28'));
    assert.equal(q.get('with_runtime.lte'), '100');
    assert.deepEqual(puts, ['/__cache/1.11.1/6/es-MX/season/p/1/christmas/night']);
    assert.equal(res.headers.get('Cache-Control'), 'public, max-age=14400');
  });
});

test('bedtime: apps do not keep the row past the switch; daytime and series rows are unchanged', async () => {
  seasonItems = CALM_TEST_ITEMS;
  const tok = await tokenFor(6, 'es-MX');
  await withDate('2026-12-09T11:30:00Z', async () => { // 05:30 in Mexico City
    assert.equal((await get(`/${tok}/${SEASON_ROW(6)}.json`)).headers.get('Cache-Control'), 'public, max-age=1800');
  });
  await withDate('2026-12-09T15:00:00Z', async () => { // 09:00
    calls = []; puts = [];
    const { metas } = await (await get(`/${tok}/${SEASON_ROW(6)}.json`)).json();
    assert.deepEqual(metas.map((m) => m.name), ['Snow Elf', 'Moana']);
    assert.ok(!metas[0].description.includes('🌙'));
    assert.equal(kw()[0].url.searchParams.get('with_runtime.lte'), null);
    assert.deepEqual(puts, ['/__cache/1.11.1/6/es-MX/season/p/1/christmas']);
  });
  await withDate('2026-12-09T03:00:00Z', async () => {
    puts = [];
    await get(`/${tok}/catalog/series/kidsplus-season-series-6.json`);
    assert.deepEqual(puts, ['/__cache/1.11.1/6/es-MX/season-tv/p/1/christmas'], 'series row has no bedtime mode');
  });
});

test('bedtime: if the theme has no calm titles, the row shows the usual list instead of nothing', async () => {
  seasonItems = [{ id: 1, title: 'Moana', genre_ids: [16, 12] }];
  const tok = await tokenFor(6, 'es-MX');
  await withDate('2026-12-09T03:00:00Z', async () => {
    const { metas } = await (await get(`/${tok}/${SEASON_ROW(6)}.json`)).json();
    assert.deepEqual(metas.map((m) => m.name), ['Moana']);
    assert.ok(!metas[0].description.includes('🌙'));
  });
});

test('setup page: profile checklist (step 6) in four languages, saved only in the browser', async () => {
  const html = await (await get('/configure')).text();
  assert.ok(html.includes('<section data-step="6" hidden>') && html.includes('class="checklist"'));
  for (const k of ['profile', 'aio', 'pin', 'cinemeta', 'tmdb', 'test', 'devices']) assert.ok(html.includes(`data-chk="${k}"`), k);
  assert.ok(html.includes('class="openCheck" href="#check"'));
  const js = await (await get('/assets/app.js')).text();
  for (const k of ['chk.title', 'chk.progress', 'chk.done', 'nav.check', 'next.test', 'next.devices']) assert.equal(js.split(`'${k}':`).length - 1, 4, k);
  assert.ok(js.includes("localStorage.setItem('kidsplus-check'"));
  assert.ok(!/fetch\([^)]*check/.test(js.replace("fetch('/api/check-key'", '')), 'the checklist is never sent anywhere');
});

// ---- 1.10.0: hidden titles per family, update e-mails, removed-titles count ----
const kvFull = () => { const m = new Map(); return { m, get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, delete: async (k) => { m.delete(k); } }; };
const postJ = (e, path, body, origin = ORIGIN) => worker.fetch(new Request(ORIGIN + path, {
  method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
}), e, ctx);

test('hidden: a family hides a title for its own link only (rows, search and title page), long or short link', async () => {
  const KIDS_KV = kvFull();
  const e = { ...env, KIDS_KV };
  const tok = await tokenFor(6, 'es-MX');
  const other = await tokenFor(6, 'es-MX');
  const row = async (t) => (await (await worker.fetch(new Request(`${ORIGIN}/${t}/catalog/movie/kidsplus-movies-6.json`), e, ctx)).json()).metas.map((m) => m.name);
  assert.deepEqual(await row(tok), ['Moana']);
  let r = await (await postJ(e, '/api/hidden', { link: tok, action: 'list' })).json();
  assert.deepEqual(r, { ok: true, items: [] });
  r = await (await postJ(e, '/api/hidden', { link: tok, action: 'search', q: 'moana' })).json();
  assert.ok(r.results.some((x) => x.id === 'tt3521164'), 'kid-visible titles are found');
  assert.ok(!r.results.some((x) => x.id === 'tt1431045'), 'titles outside the band are not offered');
  r = await (await postJ(e, '/api/hidden', { link: tok, action: 'add', id: 'tt3521164', name: 'Moana<script>' })).json();
  assert.deepEqual(r.items, [{ id: 'tt3521164', name: 'Moana<script>' }]);
  assert.deepEqual(await row(tok), [], 'hidden in the row');
  assert.deepEqual(await row(other), ['Moana'], 'other families still see it');
  const metaRes = await worker.fetch(new Request(`${ORIGIN}/${tok}/meta/movie/tt3521164.json`), e, ctx);
  assert.equal((await metaRes.json()).meta, null, 'its title page does not open');
  const search = await (await worker.fetch(new Request(`${ORIGIN}/${tok}/catalog/movie/kidsplus-movies-6/search=moana.json`), e, ctx)).json();
  assert.ok(!search.metas.some((m) => m.id === 'tt3521164'));
  // the token is never a storage key
  assert.ok([...KIDS_KV.m.keys()].every((k) => !k.includes(tok)));
  // short link alias shares the same list
  KIDS_KV.m.set('s:abcdefgh', tok);
  r = await (await postJ(e, '/api/hidden', { link: 'i/abcdefgh', action: 'list' })).json();
  assert.equal(r.items.length, 1);
  r = await (await postJ(e, '/api/hidden', { link: 'i/abcdefgh', action: 'remove', id: 'tt3521164' })).json();
  assert.deepEqual(r.items, []);
  assert.equal(KIDS_KV.m.size, 1, 'an empty list is deleted');
});

test('hidden: bad links, foreign pages, bad ids and no storage are refused', async () => {
  const e = { ...env, KIDS_KV: kvFull() };
  const tok = await tokenFor();
  assert.equal((await postJ(e, '/api/hidden', { link: 'x'.repeat(40), action: 'list' })).status, 400);
  assert.equal((await postJ(e, '/api/hidden', { link: 'i/zzzzzzzz', action: 'list' })).status, 400);
  assert.equal((await postJ(e, '/api/hidden', { link: tok, action: 'list' }, 'https://evil.example')).status, 403);
  assert.equal((await postJ(e, '/api/hidden', { link: tok, action: 'add', id: 'nope' })).status, 400);
  assert.equal((await postJ(e, '/api/hidden', { link: tok, action: 'drop' })).status, 400);
  assert.equal((await postJ(env, '/api/hidden', { link: tok, action: 'list' })).status, 503);
});

test('notify: e-mail saved only with consent, under a keyed hash; one-click page to leave', async () => {
  const KIDS_KV = kvFull();
  const e = { ...env, KIDS_KV };
  assert.equal((await postJ(e, '/api/notify', { email: 'Mom@Example.com', lang: 'es' })).status, 400, 'no consent');
  assert.equal((await postJ(e, '/api/notify', { email: 'not-an-email', consent: true })).status, 400);
  assert.equal((await postJ(e, '/api/notify', { email: 'a@b.co', consent: true }, 'https://evil.example')).status, 403);
  assert.deepEqual(await (await postJ(e, '/api/notify', { email: 'Mom@Example.com', consent: true, lang: 'es' })).json(), { ok: true });
  const [key] = [...KIDS_KV.m.keys()];
  assert.match(key, /^n:[a-f0-9]{32}$/);
  const v = JSON.parse(KIDS_KV.m.get(key));
  assert.equal(v.email, 'mom@example.com');
  assert.equal(v.lang, 'es');
  assert.match(v.since, /^\d{4}-\d{2}-\d{2}$/);
  await postJ(e, '/api/notify', { email: 'mom@example.com', consent: true, lang: 'en' });
  assert.equal(KIDS_KV.m.size, 1, 'same address, one entry');
  const id = key.slice(2);
  const pageRes = await worker.fetch(new Request(`${ORIGIN}/unsubscribe?u=${id}&l=es`), e, ctx);
  const html = await pageRes.text();
  assert.ok(html.includes('action="/api/unsubscribe"') && html.includes(id));
  assert.equal(KIDS_KV.m.size, 1, 'opening the link alone does not unsubscribe');
  assert.equal((await worker.fetch(new Request(`${ORIGIN}/unsubscribe?u=bad`), e, ctx)).status, 404);
  const done = await worker.fetch(new Request(`${ORIGIN}/api/unsubscribe`, { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/x-www-form-urlencoded' }, body: `u=${id}&l=es` }), e, ctx);
  assert.equal(done.status, 200);
  assert.equal(KIDS_KV.m.size, 0);
  assert.equal((await postJ(env, '/api/notify', { email: 'a@b.co', consent: true })).status, 503);
});

test('removed: titles blocked for everyone are counted on the setup page', async () => {
  BLOCKED.add('tt0000099');
  try {
    const r = await (await worker.fetch(new Request(`${ORIGIN}/api/families`), env, ctx)).json();
    assert.equal(r.removed, 1);
  } finally { BLOCKED.delete('tt0000099'); }
});

test('setup page: update e-mail box (step 1 and 5), hidden titles (step 7), opened from the app with the link', async () => {
  const html = await (await get('/configure')).text();
  assert.equal(html.split('class="notify"').length - 1, 2);
  assert.ok(html.includes('<section data-step="7" hidden>') && html.includes('class="openHide"'));
  const js = await (await get('/assets/app.js')).text();
  for (const k of ['notify.title', 'notify.consent', 'notify.privacy', 'hide.title', 'hide.intro', 'hide.note', 'proof.removed']) assert.equal(js.split(`'${k}':`).length - 1, 4, k);
  assert.ok(!js.includes('innerHTML'), 'lists are drawn with textContent');
  const KIDS_KV = kvFull();
  KIDS_KV.m.set('s:abcdefgh', await tokenFor());
  const short = await worker.fetch(new Request(`${ORIGIN}/i/abcdefgh/configure`), { ...env, KIDS_KV }, ctx);
  assert.equal(short.status, 200);
  assert.ok((await short.text()).includes('id="haveLink"'));
});

test('new releases: up to 6 recent titles lead page 1 of the Movies and Series rows, labeled, without repeats', async () => {
  const tok = await tokenFor(6, 'es-MX');
  try {
    newItems = { movie: [{ id: 1, title: 'Moana', genre_ids: [16], vote_count: 40 }, { id: 2, title: 'Deadpool', genre_ids: [28, 27], vote_count: 40 }], tv: [{ id: 4, name: 'Bluey', genre_ids: [16, 10762], vote_count: 30 }] };
    calls = []; puts = [];
    await withDate('2026-06-15T15:00:00Z', async () => {
      const { metas } = await (await get(`/${tok}/catalog/movie/kidsplus-movies-6.json`)).json();
      assert.deepEqual(metas.map((m) => m.id), ['tt3521164'], 'shown once, first; the R title is still dropped');
      assert.match(metas[0].description, /^🆕 Estreno\. Clasificación /);
      const d = calls.find((c) => c.url.searchParams.get('release_date.gte')).url.searchParams;
      assert.equal(d.get('release_date.gte'), '2026-02-15');
      assert.equal(d.get('release_date.lte'), '2026-06-15');
      assert.equal(d.get('with_release_type'), '4|5', 'out at home, not only in cinemas');
      assert.equal(d.get('certification'), 'G|PG', 'same band filter');
      assert.equal(d.get('vote_count.gte'), '10');
      assert.equal(puts.length, 1, 'cached like the usual row');
      const tv = await (await get(`/${tok}/catalog/series/kidsplus-series-6.json`)).json();
      assert.equal(tv.metas[0].name, 'Bluey');
      assert.match(tv.metas[0].description, /^🆕 Estreno\./);
      assert.equal(tv.metas.filter((m) => m.name === 'Bluey').length, 1);
      const t = calls.find((c) => c.url.searchParams.get('first_air_date.gte')).url.searchParams;
      assert.equal(t.get('with_release_type'), null);
      calls = [];
      await get(`/${tok}/catalog/movie/kidsplus-movies-6/skip=20.json`);
      await get(`/${tok}/catalog/movie/kidsplus-movies-6/genre=Comedia.json`);
      await get(`/${tok}/catalog/movie/kidsplus-movies-6/search=moana.json`);
      assert.ok(calls.every((c) => !c.url.searchParams.get('release_date.gte')), 'only page 1 without a genre');
    });
  } finally {
    newItems = { movie: [], tv: [] };
  }
});

test('new releases: if that lookup fails, the usual row still shows and is not cached', async () => {
  const tok = await tokenFor(6, 'en-US');
  try {
    newFails = true; puts = [];
    const r = await get(`/${tok}/catalog/movie/kidsplus-movies-6.json`);
    assert.equal(r.status, 200);
    const { metas } = await r.json();
    assert.deepEqual(metas.map((m) => m.id), ['tt3521164']);
    assert.ok(!/New/.test(metas[0].description || ''));
    assert.equal(puts.length, 0);
  } finally {
    newFails = false;
  }
});

test('funnel: the setup page reports steps reached; the server keeps only the step name, language and country', async () => {
  const js = await (await get('/assets/app.js')).text();
  assert.ok(js.includes("fetch('/api/step'"));
  assert.ok(js.includes("REF === 'reconfigure'"), 'not sent when reconfiguring from the app');
  for (const k of ['keybad', 'keyform', 'install', 'copy', 'short', 'donate']) assert.ok(js.includes(`mark('${k}')`), k);
  const points = [];
  const env2 = { ...env, STATS: { writeDataPoint: (x) => points.push(x) } };
  const send = (body, origin = ORIGIN) => worker.fetch(new Request(`${ORIGIN}/api/step`, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), env2, ctx);
  assert.equal((await send({ s: 's3', lang: 'es' })).status, 200);
  assert.deepEqual(points[0].blobs, ['step', 's3', 'es', '']);
  assert.equal((await send({ s: 'evil' })).status, 400);
  assert.equal((await send({ s: 's2' }, 'https://evil.example')).status, 403);
  assert.equal(points.length, 1);
});

test('setup page: script and style are requested by content hash, so a deploy never mixes new HTML with an old cached file', async () => {
  const html = await (await get('/configure')).text();
  assert.match(html, /<script src="\/assets\/app\.js\?v=[a-z0-9]+"><\/script>/);
  assert.match(html, /href="\/assets\/app\.css\?v=[a-z0-9]+"/);
  assert.equal((await get('/assets/app.js?v=abc')).status, 200);
});

test('ideas: parents can suggest an improvement; only the text, language and country are kept', async () => {
  const form = await get('/suggest?l=es');
  assert.equal(form.status, 200);
  assert.match(form.headers.get('Content-Security-Policy'), /form-action 'self'/);
  const html = await form.text();
  assert.ok(html.includes('Sugerir una mejora') && html.includes('action="/api/suggest"') && html.includes('maxlength="500"'));
  const points = [];
  const e = { ...env, STATS: { writeDataPoint: (p) => points.push(p) } };
  const send = (body, origin = ORIGIN) => worker.fetch(new Request(ORIGIN + '/api/suggest', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: origin }, body }), e, ctx);
  assert.equal((await send('idea=hola', 'https://evil.example')).status, 403);
  assert.equal((await send('idea=%20%20&l=es')).status, 400, 'empty idea');
  const ok = await send('idea=' + encodeURIComponent('Tiempo en pantalla\npor semana \u0007 <b>') + '&l=fr');
  assert.match(await ok.text(), /Merci/);
  assert.deepEqual(points[0].blobs, ['idea', '', 'fr', '', 'Tiempo en pantalla por semana <b>']);
  await send('idea=' + 'x'.repeat(900) + '&l=en');
  assert.equal(points[1].blobs[4].length, 500);
  const page5 = await (await get('/configure')).text();
  assert.ok(page5.split('data-t="idea.btn"').length === 3, 'invitation on step 5 and step 6');
  assert.ok(page5.includes('data-t="idea.foot"'));
  const js = await (await get('/assets/app.js')).text();
  for (const l of ['Sugerir una mejora', 'Suggest an improvement', 'Sugerir uma melhoria', 'Suggérer une amélioration']) assert.ok(js.includes(l), l);
});
