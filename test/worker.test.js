import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import worker, { buildManifest } from '../src/index.js';
import { sealConfig, openConfig, normalizeConfig } from '../src/config.js';
import { ratingAllowed, genresAllowed, searchCandidate } from '../src/filters.js';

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
  3: { id: 3, title: 'Two cuts', genres: [{ id: 16, name: 'Animación' }], release_dates: { results: [{ iso_3166_1: 'US', release_dates: [{ certification: 'PG' }, { certification: 'R' }] }] }, external_ids: { imdb_id: 'tt0000003' } },
};
const SHOWS = {
  4: { id: 4, name: 'Bluey', genres: [{ id: 16 }, { id: 10762 }], content_ratings: TV('TV-Y'), external_ids: { imdb_id: 'tt7678620' }, number_of_seasons: 1 },
  5: { id: 5, name: 'Adult show', genres: [{ id: 16 }], content_ratings: TV('TV-MA'), external_ids: { imdb_id: 'tt0000005' }, number_of_seasons: 1 },
};
let calls = [];
let rejectKey = false;
let failIds = new Set();
let puts = [];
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
  if (p === 'discover/movie') return respond({ results: [{ id: 1, title: 'Moana', genre_ids: [16], vote_count: 900 }, { id: 2, title: 'Deadpool', genre_ids: [28, 27], vote_count: 900 }, { id: 3, title: 'Two cuts', genre_ids: [16], vote_count: 900 }] });
  if (p === 'discover/tv') return respond({ results: [{ id: 4, name: 'Bluey', genre_ids: [16, 10762], vote_count: 300 }, { id: 5, name: 'Adult show', genre_ids: [16], vote_count: 300 }] });
  if (p === 'search/movie') return respond({ results: Object.values(MOVIES).map((m) => ({ id: m.id, title: m.title, genre_ids: m.genres.map((g) => g.id), vote_count: 500 })) });
  if (p === 'search/tv') return respond({ results: Object.values(SHOWS).map((s) => ({ id: s.id, name: s.name, genre_ids: s.genres.map((g) => g.id), vote_count: 500 })) });
  let m = p.match(/^(movie|tv)\/(\d+)\/external_ids$/);
  if (m) return respond((m[1] === 'movie' ? MOVIES : SHOWS)[m[2]].external_ids);
  m = p.match(/^tv\/(\d+)\/season\/(\d+)$/);
  if (m) return respond({ episodes: [{ season_number: 1, episode_number: 1, name: 'Ep 1' }] });
  m = p.match(/^(movie|tv)\/(\d+)$/);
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

beforeEach(() => { calls = []; rejectKey = false; failIds = new Set(); puts = []; });

// ---- config ----
test('config: seal/open round trip keeps age, language and key', async () => {
  const tok = await tokenFor(9, 'en-US');
  assert.deepEqual(await openConfig(SECRET, tok), { age: 9, lang: 'en-US', key: V3 });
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
  assert.throws(() => normalizeConfig({ age: 6, lang: 'fr-FR', key: V3 }));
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
  for (const age of [0, 6, 9, 12]) assert.equal(genresAllowed(age, 'movie', [16, 27]), false);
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
  assert.deepEqual(man.catalogs.map((c) => c.name), ['Películas 9+', 'Series 9+']);
  assert.match(man.description, /TMDB/);
  assert.equal(man.behaviorHints.configurationRequired, false);
  const en = buildManifest({ age: 0, lang: 'en-US', key: V3 });
  assert.deepEqual(en.catalogs.map((c) => c.id), ['kidsplus-movies-0', 'kidsplus-series-0']);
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
  assert.deepEqual(await openConfig(SECRET, tok), { age: 6, lang: 'es-MX', key: V3 });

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
  assert.ok(puts.every((p) => /^\/__cache\/[\d.]+\/0\/es-MX\/c\/movie\/p\/3\/g\/0$/.test(p)), JSON.stringify(puts));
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
  const catId = buildManifest(cfg).catalogs[0].id;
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
  const P = (event, age = '', lang = '') => ({ indexes: [event], blobs: [event, age, lang, 'CO'], doubles: [1] });
  assert.deepEqual(points, [
    P('configure'), P('manifest', '6', 'es-MX'), P('catalog', '6', 'es-MX'),
    P('search', '6', 'es-MX'), P('meta', '6', 'es-MX'), P('link', '9', 'en-US'),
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
