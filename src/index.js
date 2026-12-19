// Kids+ — kid-safe Stremio/Nuvio catalog addon (ES/EN). Cloudflare Worker.
// Each family brings its own TMDB key; it travels encrypted inside the install URL.
// Fork of "Kids Content" by Manuel Ford (MIT). See LICENSE.
import { TMDB_LOGO_SVG } from './tmdb-logo.js';
import { AGES } from './filters.js';
import { sealConfig, openConfig, normalizeConfig, validTmdbKeyFormat } from './config.js';
import { ui, catalogIds, catalogNames, genreOptions, genreId, discover, seasonal, search, meta, checkTmdbKey, PAGE_SIZE, TmdbError } from './catalog.js';
import { currentSeason, bedtime } from './seasons.js';
import { PAGE_HTML, APP_JS, APP_CSS, LOGO_SVG } from './configure.js';
import { OG_PNG } from './og.js';
import { GUIDE_PAGES, SITEMAP } from './guides.js';
import { saveAlias, resolveAlias, validCode, qrSvg, bumpFamilies, publicStats, pageLang, installPage, reportPage, thanksPage, cleanReport, REPORT_LABEL, REPORT_TEXT, unsubscribePage, suggestPage, suggestThanks, cleanIdea } from './extras.js';
import { familyId, hiddenList, hiddenIds, saveHidden, cleanName, withoutHidden, MAX_HIDDEN, validEmail, subscribe, unsubscribe, validEmailId } from './family.js';

const VERSION = '1.11.1';
// The page asks for its script and style by content hash, so a deploy never pairs new HTML with an old cached file.
const contentTag = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const SETUP_HTML = PAGE_HTML
  .replace('src="/assets/app.js"', `src="/assets/app.js?v=${contentTag(APP_JS)}"`)
  .replace('href="/assets/app.css"', `href="/assets/app.css?v=${contentTag(APP_CSS)}"`);
const TMDB_NOTICE = 'This product uses the TMDB API but is not endorsed or certified by TMDB.';

export function buildManifest(cfg) {
  const base = {
    id: 'community.kidsplus',
    version: VERSION,
    name: 'Kids+',
    logo: undefined,
    resources: ['catalog', 'meta'],
    types: ['movie', 'series'],
    idPrefixes: ['tt'],
    behaviorHints: { adult: false, configurable: true, configurationRequired: !cfg },
  };
  if (!cfg) {
    return {
      ...base,
      description: `Kid-safe movie and series catalogs by age (0+, 3+, 6+, 9+, 12+) using official ratings, in English, Spanish, Portuguese or French. Open the setup page to add your free TMDB key. / Catálogos infantiles por edad con clasificación oficial. / Catálogos infantis por idade. / Catalogues pour enfants par âge. ${TMDB_NOTICE}`,
      catalogs: [],
    };
  }
  const ids = catalogIds(cfg.age);
  const names = catalogNames(cfg.lang, cfg.age);
  const seasonRow = (type, id, name) => ({ type, id, name, extra: [{ name: 'skip' }], extraSupported: ['skip'] });
  const cat = (type) => ({
    type, id: ids[type], name: names[type],
    extra: [{ name: 'genre', options: genreOptions(cfg.lang, type) }, { name: 'skip' }, { name: 'search' }],
    extraSupported: ['genre', 'skip', 'search'],
  });
  return {
    ...base,
    name: `Kids+ ${cfg.age}+`,
    description: {
      es: `Películas y series para ${cfg.age}+ años, filtradas por clasificación oficial de EE. UU. y géneros de TMDB. Búsqueda filtrada. Filas de películas y series de temporada que cambian solas cada mes (en diciembre, Navidad). Cada título muestra su clasificación. No reemplaza la supervisión de un adulto. `,
      en: `Movies and series for ages ${cfg.age}+, filtered by official US ratings and TMDB genres. Filtered search. Seasonal movies and series rows that change on their own every month (Christmas in December). Every title shows its rating. Not a substitute for adult supervision. `,
      pt: `Filmes e séries para ${cfg.age}+ anos, filtrados pela classificação oficial dos EUA e pelos gêneros do TMDB. Busca filtrada. Fileiras de filmes e séries da temporada que mudam sozinhas todo mês (em dezembro, Natal). Cada título mostra sua classificação. Não substitui a supervisão de um adulto. `,
      fr: `Films et séries dès ${cfg.age} ans, filtrés selon la classification officielle américaine et les genres TMDB. Recherche filtrée. Rangées de films et séries de saison qui changent seules chaque mois (Noël en décembre). Chaque titre affiche sa classification. Ne remplace pas la surveillance d'un adulte. `,
    }[ui(cfg.lang)] + TMDB_NOTICE,
    // Seasonal rows first (the owner's choice). Stremio keeps each install's manifest as it was, so existing
    // installs keep their old order; new installs and apps that re-read manifests get this one.
    catalogs: [seasonRow('movie', ids.season, names.season), seasonRow('series', ids.seasonSeries, names.seasonSeries), cat('movie'), cat('series')],
  };
}

export default {
  async fetch(req, env, ctx) {
    try {
      return await handle(req, env, ctx);
    } catch (e) {
      // No request data or keys are logged.
      console.log('error', e instanceof TmdbError ? `tmdb ${e.status}` : (e && e.name) || 'unknown');
      return json({ err: 'server' }, 500);
    }
  },
};

async function handle(req, env, ctx) {
  const url = new URL(req.url);
  const path = url.pathname;

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors() });

  if (req.method === 'POST' && path === '/api/config') return createConfig(req, env, url, ctx);
  if (req.method === 'POST' && path === '/api/check-key') return checkKey(req, env, url);
  if (req.method === 'POST' && path === '/api/short') return createShort(req, env, url);
  if (req.method === 'POST' && path === '/api/report') return saveReport(req, env, url);
  if (req.method === 'POST' && path === '/api/suggest') return saveIdea(req, env, url);
  if (req.method === 'POST' && path === '/api/hidden') return manageHidden(req, env, url);
  if (req.method === 'POST' && path === '/api/notify') return saveNotify(req, env, url);
  if (req.method === 'POST' && path === '/api/unsubscribe') return leaveNotify(req, env, url);
  if (req.method === 'POST' && path === '/api/step') return saveStep(req, env, url);
  if (req.method !== 'GET' && req.method !== 'HEAD') return json({ err: 'method' }, 405);

  // Static pages
  if (path === '/') return Response.redirect(`${url.origin}/configure`, 302);
  // The app's Configure button opens /<link>/configure (or /i/<code>/configure for a short link).
  if (path === '/configure' || /^\/[\w-]{20,2048}\/configure$/.test(path) || /^\/i\/[a-z0-9]{8}\/configure$/.test(path)) {
    count(env, req, 'configure', null, path === '/configure'
      ? visitSource(url.searchParams.get('ref'), req.headers.get('Referer'), url.host)
      : 'reconfigure');
    // Cookieless Cloudflare Web Analytics, only on the bare page: /<link>/configure carries a family's link in its path.
    const beacon = path === '/configure' ? webAnalyticsToken(env) : '';
    const base = SETUP_HTML.replaceAll('__ORIGIN__', url.origin); // absolute URLs for link previews
    if (!beacon) return page(base, 'text/html; charset=utf-8');
    const html = base.replace('</body>', `<script defer src="${BEACON_SRC}" data-cf-beacon='{"token":"${beacon}"}'></script>\n</body>`);
    return page(html, 'text/html; charset=utf-8', 0, { script: BEACON_ORIGIN, connect: 'https://cloudflareinsights.com' });
  }
  if (path === '/og.png') return new Response(OG_PNG, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' } });
  if (path === '/assets/app.js') return page(APP_JS, 'text/javascript; charset=utf-8', 3600);
  if (path === '/assets/app.css') return page(APP_CSS, 'text/css; charset=utf-8', 3600);
  if (path === '/assets/tmdb.svg') return page(TMDB_LOGO_SVG, 'image/svg+xml', 86400);
  if (path === '/logo.svg') return page(LOGO_SVG, 'image/svg+xml', 86400);
  if (path === '/manifest.json') return json(withLogo(buildManifest(null), url), 200, 3600);
  if (Object.hasOwn(GUIDE_PAGES, path)) return page(GUIDE_PAGES[path], 'text/html; charset=utf-8', 3600);
  if (path === '/robots.txt') return page(`User-agent: *\nAllow: /configure\nAllow: /es/\nAllow: /en/\nAllow: /pt/\nAllow: /fr/\nDisallow: /\nSitemap: ${url.origin}/sitemap.xml\n`, 'text/plain; charset=utf-8', 86400);
  if (path === '/sitemap.xml') return page(SITEMAP, 'application/xml; charset=utf-8', 86400);
  if (path === '/api/families') return json(await publicStats(env.KIDS_KV), 200, 3600);
  if (path === '/unsubscribe') {
    const u = url.searchParams.get('u') || '';
    if (!validEmailId(u)) return json({ err: 'not found' }, 404);
    return page(unsubscribePage(pageLang(url.searchParams.get('l'), req.headers.get('Accept-Language')), u), 'text/html; charset=utf-8', 0, { form: "'self'" });
  }
  if (path === '/suggest') {
    return page(suggestPage(pageLang(url.searchParams.get('l'), req.headers.get('Accept-Language'))), 'text/html; charset=utf-8', 0, { form: "'self'" });
  }
  if (path === '/report') {
    const q = Object.fromEntries(['id', 'type', 'age', 'name'].map((k) => [k, (url.searchParams.get(k) || '').slice(0, 100)]));
    return page(reportPage(pageLang(url.searchParams.get('l'), req.headers.get('Accept-Language')), q), 'text/html; charset=utf-8', 0, { form: "'self'" });
  }

  // A short link (/i/<code>/...) is an alias of the family's long link; /i/<code> alone is a small install page.
  const sm = path.match(/^\/i\/([a-z0-9]{8})(?:\/(.*))?$/);
  let token, rest;
  if (sm) {
    if (!(await allowed(env.ADDON_LIMITER, req))) return json({ err: 'rate' }, 429);
    token = await resolveAlias(env.KIDS_KV, sm[1]);
    if (!token) return json({ err: 'not found' }, 404);
    rest = sm[2] || '';
    const short = `${url.origin}/i/${sm[1]}/manifest.json`;
    if (rest === 'qr.svg') return page(qrSvg(`${url.origin}/i/${sm[1]}`), 'image/svg+xml', 86400);
    if (rest === '') {
      const c = await openConfig(env.CONFIG_SECRET, token);
      return page(installPage(c ? c.lang.slice(0, 2) : 'en', short), 'text/html; charset=utf-8');
    }
  } else {
    const m = path.match(/^\/([\w-]{20,2048})\/(.+)$/);
    if (!m) return json({ err: 'not found' }, 404);
    if (!(await allowed(env.ADDON_LIMITER, req))) return json({ err: 'rate' }, 429);
    [, token, rest] = m;
  }
  const cfg = await openConfig(env.CONFIG_SECRET, token);
  if (!cfg) return json({ err: 'invalid configuration' }, 404);
  // The shared cache holds the same answer for every family of a band; each family's hidden titles are removed after it.
  const hide = async (res) => {
    if (rest === 'manifest.json' || !res.ok) return res;
    const ids = await hiddenIds(env.KIDS_KV, token).catch(() => null);
    if (!ids || !ids.size) return res;
    const out = json(withoutHidden(await res.json(), ids), res.status);
    out.headers.set('Cache-Control', res.headers.get('Cache-Control') || 'no-store');
    return out;
  };

  if (rest === 'manifest.json') {
    count(env, req, 'manifest', cfg);
    return json(withLogo(buildManifest(cfg), url), 200, 3600);
  }

  // Parse and validate first; the cache key is built only from validated, normalized values.
  const q = parseRoute(cfg, decodeSafe(rest));
  if (!q) return json({ err: 'not found' }, 404);
  if (q.empty) return json({ metas: [] }, 200, 3600);
  // The seasonal rows, and the movies/series rows that leave the season's titles out, follow the family's local date,
  // so the theme is part of their cache key.
  const season = q.kind === 'season' || (q.kind === 'catalog' && !q.search) ? currentSeason(cfg.lang) : null;
  if (q.kind === 'season' && !season) return json({ metas: [] }, 200, 3600);
  if (season) q.key += `/${season.id}`;
  // Bedtime (seasonal movies row only): calm titles, cached apart and only until bedtime starts or ends.
  const night = q.kind === 'season' && q.type === 'movie' ? bedtime(cfg.lang) : null;
  if (night?.on) q.key += '/night';
  count(env, req, q.kind === 'meta' ? 'meta' : q.search ? 'search' : 'catalog', cfg);

  // Shared edge cache: responses depend only on age, language and the normalized request, never on the key.
  const cache = caches.default;
  const band = cfg.intl && cfg.intl !== 'us' ? `${cfg.age}-${cfg.intl}` : String(cfg.age);
  const cacheKey = new Request(`${url.origin}/__cache/${VERSION}/${band}/${cfg.lang}/${q.key}`);
  const hit = await cache.match(cacheKey);
  if (hit) {
    const r = new Response(hit.body, hit);
    r.headers.set('X-Kids-Cache', 'HIT');
    // Apps must not keep the seasonal movies row past the bedtime switch.
    if (night) r.headers.set('Cache-Control', `public, max-age=${Math.min(4 * 3600, night.secondsLeft)}`);
    return hide(r);
  }

  let body, maxAge, partial = false;
  try {
    if (q.kind === 'meta') {
      const r = await meta(cfg, q.type, q.id);
      body = { meta: r.meta && withReportLink(r.meta, cfg, q.type, url) };
      partial = r.partial;
      maxAge = 24 * 3600;
    } else if (q.kind === 'season') {
      const r = await seasonal(cfg, season, q.page, q.type, !!night?.on);
      body = { metas: r.metas };
      partial = r.partial;
      maxAge = night ? Math.min(4 * 3600, night.secondsLeft) : 4 * 3600;
    } else {
      const r = q.search ? await search(cfg, q.type, q.search) : await discover(cfg, q.type, { page: q.page, genre: q.genre, season });
      body = { metas: r.metas };
      partial = r.partial;
      maxAge = q.search ? 3600 : 4 * 3600;
    }
  } catch (e) {
    if (e instanceof TmdbError && (e.status === 401 || e.status === 403)) return json({ metas: [], err: 'tmdb key rejected' }, 200);
    if (e instanceof TmdbError && e.status === 429) return json({ metas: [], err: 'tmdb busy' }, 503);
    throw e;
  }
  // An incomplete list (some lookups failed) is served but never cached for other families.
  const res = json(body, 200, partial ? 0 : maxAge);
  if (!partial) ctx.waitUntil(cache.put(cacheKey, res.clone()));
  return hide(res);
}

// Anonymous usage counters (Workers Analytics Engine, optional binding STATS).
// Only the event, age band, language, country and the extra-country filter choice are recorded: never the install link,
// the TMDB key, the IP address, the title searched or the title opened.
// Setup page views and new links also record where the visit came from: a ?ref= tag or the referring site's name only.
export const EVENTS = ['configure', 'link', 'manifest', 'catalog', 'search', 'meta'];

const SEARCH_ENGINES = ['google', 'bing', 'duckduckgo', 'yahoo', 'yandex', 'ecosia', 'brave', 'qwant', 'baidu'];
export function visitSource(ref, referer, ownHost) {
  const tag = String(ref || '').toLowerCase();
  if (/^[a-z0-9-]{1,24}$/.test(tag)) return tag;
  let host;
  try { host = new URL(String(referer || '')).hostname.toLowerCase(); } catch { return 'direct'; }
  if (!host) return 'direct';
  if (host === ownHost) return 'site';
  host = host.replace(/^(www|m|l|lm|mobile)\./, '');
  const engine = SEARCH_ENGINES.find((e) => host === e || host.startsWith(`${e}.`) || host.includes(`.${e}.`));
  if (engine) return engine;
  return /^[a-z0-9.-]{1,60}$/.test(host) ? host : 'other';
}

export function count(env, req, event, cfg, src = '') {
  if (!env.STATS || req.method === 'HEAD' || !EVENTS.includes(event)) return;
  try {
    const country = /^[A-Z]{2}$/.test(req.cf?.country || '') ? req.cf.country : '';
    env.STATS.writeDataPoint({
      indexes: [event],
      blobs: [event, cfg ? String(cfg.age) : '', cfg ? cfg.lang : '', country, cfg ? cfg.intl || 'us' : '', src],
      doubles: [1],
    });
  } catch {
    // Counting must never break a request.
  }
}

function decodeSafe(s) {
  try { return decodeURIComponent(s); } catch { return s; }
}

async function allowed(limiter, req) {
  if (!limiter) return true; // optional binding for self-hosters
  const { success } = await limiter.limit({ key: req.headers.get('CF-Connecting-IP') || 'unknown' });
  return success;
}

// Returns a normalized request, { empty: true } for a valid route that has nothing to show, or null.
export function parseRoute(cfg, rest) {
  const ids = catalogIds(cfg.age);
  let m = rest.match(/^catalog\/(movie|series)\/([a-z0-9-]{1,40})(?:\/([^/]{1,300}))?\.json$/);
  if (m) {
    const [, type, id, extraStr] = m;
    const extra = new URLSearchParams(extraStr || '');
    if ((type === 'movie' && id === ids.season) || (type === 'series' && id === ids.seasonSeries)) {
      const skip = Math.min(Math.max(parseInt(extra.get('skip') || '0', 10) || 0, 0), 2000);
      const page = Math.floor(skip / PAGE_SIZE) + 1;
      return { kind: 'season', type, page, key: type === 'movie' ? `season/p/${page}` : `season-tv/p/${page}` };
    }
    if (id !== ids[type]) return { empty: true };
    const search = (extra.get('search') || '').trim().replace(/\s+/g, ' ').slice(0, 100).toLowerCase();
    if (search) return { kind: 'catalog', type, search, key: `c/${type}/s/${encodeURIComponent(search)}` };
    const skip = Math.min(Math.max(parseInt(extra.get('skip') || '0', 10) || 0, 0), 2000);
    const page = Math.floor(skip / PAGE_SIZE) + 1;
    const g = extra.get('genre');
    const genre = g && genreId(cfg.lang, type, g) ? g : undefined;
    return { kind: 'catalog', type, page, genre, key: `c/${type}/p/${page}/g/${genre ? genreId(cfg.lang, type, genre) : 0}` };
  }
  m = rest.match(/^meta\/(movie|series)\/(tt\d{1,10})\.json$/);
  if (m) return { kind: 'meta', type: m[1], id: m[2], key: `m/${m[1]}/${m[2]}` };
  return null;
}

async function readBody(req, limit = 4096) {
  if (!req.body) return '';
  const reader = req.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let off = 0;
  for (const c of chunks) { all.set(c, off); off += c.length; }
  return new TextDecoder().decode(all);
}

// Only the setup page on this same site may call the setup API. Returns the parsed body, or an error Response.
async function setupBody(req, env, url) {
  const origin = req.headers.get('Origin');
  if (origin !== url.origin) return json({ ok: false, err: 'origin' }, 403);
  if (!(await allowed(env.RATE_LIMITER, req))) return json({ ok: false, err: 'rate' }, 429);
  if (!(req.headers.get('Content-Type') || '').startsWith('application/json')) return json({ ok: false, err: 'type' }, 415);
  const text = await readBody(req);
  if (text === null) return json({ ok: false, err: 'size' }, 413);
  try { return JSON.parse(text); } catch { return json({ ok: false, err: 'json' }, 400); }
}

// Step 2 of the setup page checks the key with TMDB before moving on. The key is not stored or counted.
async function checkKey(req, env, url) {
  const body = await setupBody(req, env, url);
  if (body instanceof Response) return body;
  const key = typeof body?.key === 'string' ? body.key.trim() : '';
  if (!validTmdbKeyFormat(key)) return json({ ok: false, err: 'key' }, 400);
  let valid;
  try { valid = await checkTmdbKey(key); } catch { return json({ ok: false, err: 'tmdb-unreachable' }, 502); }
  return valid ? json({ ok: true }, 200) : json({ ok: false, err: 'key-rejected' }, 400);
}

async function createConfig(req, env, url, ctx) {
  const body = await setupBody(req, env, url);
  if (body instanceof Response) return body;
  let cfg;
  try { cfg = normalizeConfig(body); } catch (e) { return json({ ok: false, err: e.message }, 400); }
  let valid;
  try { valid = await checkTmdbKey(cfg.key); } catch { return json({ ok: false, err: 'tmdb-unreachable' }, 502); }
  if (!valid) return json({ ok: false, err: 'key-rejected' }, 400);
  const token = await sealConfig(env.CONFIG_SECRET, cfg);
  const src = body?.ref === 'reconfigure' ? 'reconfigure'
    : visitSource(typeof body?.ref === 'string' ? body.ref : '', typeof body?.from === 'string' ? body.from : '', url.host);
  count(env, req, 'link', cfg, src);
  ctx.waitUntil(bumpFamilies(env.KIDS_KV, req.cf?.country));
  return json({ ok: true, manifestUrl: `${url.origin}/${token}/manifest.json` }, 200);
}

// The title page links to the report form, with the title already filled in.
function withReportLink(meta, cfg, type, url) {
  const l = ui(cfg.lang);
  const q = new URLSearchParams({ id: meta.id, type, age: String(cfg.age), l, name: meta.name || '' });
  // Apps that do not show links (and TVs) still see where to report, at the end of the description.
  const description = [meta.description, `${REPORT_TEXT[l]} ${url.host}/report`].filter(Boolean).join('\n\n');
  return { ...meta, description, links: [...(meta.links || []), { name: REPORT_LABEL[l], category: 'Kids+', url: `${url.origin}/report?${q}` }] };
}

// Setup page step 5: a short alias of the family's link, easy to type on a TV, plus its QR code.
async function createShort(req, env, url) {
  if (!env.KIDS_KV) return json({ ok: false, err: 'unavailable' }, 503);
  const body = await setupBody(req, env, url);
  if (body instanceof Response) return body;
  const m = String(body?.manifestUrl || '').match(/^https?:\/\/[^/]+\/([\w-]{20,2048})\/manifest\.json$/);
  if (!m || !(await openConfig(env.CONFIG_SECRET, m[1]))) return json({ ok: false, err: 'link' }, 400);
  const code = await saveAlias(env.KIDS_KV, m[1]);
  return json({ ok: true, short: `${url.origin}/i/${code}/manifest.json`, page: `${url.origin}/i/${code}`, qr: `/i/${code}/qr.svg` }, 200);
}

// Report form (application/x-www-form-urlencoded, same origin, rate limited). Kept in Analytics Engine for review.
async function saveReport(req, env, url) {
  if (req.headers.get('Origin') !== url.origin) return json({ ok: false, err: 'origin' }, 403);
  if (!(await allowed(env.RATE_LIMITER, req))) return json({ ok: false, err: 'rate' }, 429);
  const text = await readBody(req, 2048);
  if (text === null) return json({ ok: false, err: 'size' }, 413);
  const f = new URLSearchParams(text);
  const lang = pageLang(f.get('l'));
  const r = cleanReport(f);
  if (!r) return json({ ok: false, err: 'report' }, 400);
  try {
    const country = /^[A-Z]{2}$/.test(req.cf?.country || '') ? req.cf.country : '';
    env.STATS?.writeDataPoint({ indexes: ['report'], blobs: ['report', r.age, lang, country, r.type, r.id, r.reason, r.name, r.comment], doubles: [1] });
  } catch { /* never fails the form */ }
  return page(thanksPage(lang), 'text/html; charset=utf-8');
}

// Ideas from parents (/suggest): same rules as reports. Only the text, the page language and the country are kept.
async function saveIdea(req, env, url) {
  if (req.headers.get('Origin') !== url.origin) return json({ ok: false, err: 'origin' }, 403);
  if (!(await allowed(env.RATE_LIMITER, req))) return json({ ok: false, err: 'rate' }, 429);
  const text = await readBody(req, 4096);
  if (text === null) return json({ ok: false, err: 'size' }, 413);
  const f = new URLSearchParams(text);
  const lang = pageLang(f.get('l'));
  const idea = cleanIdea(f.get('idea'));
  if (!idea) return json({ ok: false, err: 'idea' }, 400);
  try {
    const country = /^[A-Z]{2}$/.test(req.cf?.country || '') ? req.cf.country : '';
    env.STATS?.writeDataPoint({ indexes: ['idea'], blobs: ['idea', '', lang, country, idea], doubles: [1] });
  } catch { /* never fails the form */ }
  return page(suggestThanks(lang), 'text/html; charset=utf-8');
}

// Hidden titles, managed from the setup page with the family's own link (long or short). The link is the credential:
// it is sent only to this same site, and only a hash of it is used as the storage key.
async function linkToken(env, link) {
  const s = String(link || '');
  const short = s.match(/^i\/([a-z0-9]{8})$/);
  const token = short ? await resolveAlias(env.KIDS_KV, short[1]) : (/^[\w-]{20,2048}$/.test(s) ? s : null);
  if (!token) return null;
  const cfg = await openConfig(env.CONFIG_SECRET, token);
  return cfg ? { token, cfg } : null;
}

async function manageHidden(req, env, url) {
  if (!env.KIDS_KV) return json({ ok: false, err: 'unavailable' }, 503);
  const body = await setupBody(req, env, url);
  if (body instanceof Response) return body;
  const fam = await linkToken(env, body?.link);
  if (!fam) return json({ ok: false, err: 'link' }, 400);
  const fid = await familyId(fam.token);
  let list = await hiddenList(env.KIDS_KV, fid);
  const action = body?.action;
  if (action === 'search') {
    const q = String(body?.q || '').trim().replace(/\s+/g, ' ').slice(0, 100);
    if (!q) return json({ ok: true, results: [] });
    // Only what the kids could actually see with this link (same age filters as the app's search).
    const [mv, tv] = await Promise.all(['movie', 'series'].map((t) => search(fam.cfg, t, q).catch(() => ({ metas: [] }))));
    const pick = (m) => ({ id: m.id, type: m.type, name: m.name, year: m.releaseInfo || '', poster: m.poster || '' });
    return json({ ok: true, results: [...mv.metas, ...tv.metas].slice(0, 20).map(pick) });
  }
  if (action === 'add' || action === 'remove') {
    const id = String(body?.id || '');
    if (!/^tt\d{1,10}$/.test(id)) return json({ ok: false, err: 'id' }, 400);
    list = list.filter((x) => x.id !== id);
    if (action === 'add') {
      if (list.length >= MAX_HIDDEN) return json({ ok: false, err: 'full' }, 400);
      list.unshift({ id, name: cleanName(body?.name) || id });
    }
    await saveHidden(env.KIDS_KV, fid, list);
  } else if (action !== 'list') {
    return json({ ok: false, err: 'action' }, 400);
  }
  return json({ ok: true, items: list });
}

// Setup funnel: how far a visit got (step 2-7, a key error, or install/copy/short-link clicks). No link, key or IP is kept.
export const FUNNEL = ['s2', 's3', 's4', 's5', 's6', 's7', 'tmdbsignup', 'tmdbapi', 'keyempty', 'keyform', 'keybad', 'install', 'copy', 'short', 'donate'];
async function saveStep(req, env, url) {
  if (req.headers.get('Origin') !== url.origin) return json({ ok: false, err: 'origin' }, 403);
  if (!(await allowed(env.ADDON_LIMITER, req))) return json({ ok: false, err: 'rate' }, 429);
  const text = await readBody(req, 256);
  let body;
  try { body = JSON.parse(text || '{}'); } catch { return json({ ok: false, err: 'json' }, 400); }
  if (!FUNNEL.includes(body?.s)) return json({ ok: false, err: 'step' }, 400);
  const country = /^[A-Z]{2}$/.test(req.cf?.country || '') ? req.cf.country : '';
  try { env.STATS?.writeDataPoint({ indexes: ['step'], blobs: ['step', body.s, pageLang(body.lang), country], doubles: [1] }); } catch { /* never fails */ }
  return json({ ok: true });
}

// Optional "tell me about updates" e-mail list (setup page). Saved only with the box ticked.
async function saveNotify(req, env, url) {
  if (!env.KIDS_KV) return json({ ok: false, err: 'unavailable' }, 503);
  const body = await setupBody(req, env, url);
  if (body instanceof Response) return body;
  if (body?.consent !== true) return json({ ok: false, err: 'consent' }, 400);
  if (!validEmail(body?.email)) return json({ ok: false, err: 'email' }, 400);
  await subscribe(env.KIDS_KV, env.CONFIG_SECRET, body.email, pageLang(body?.lang));
  return json({ ok: true });
}

async function leaveNotify(req, env, url) {
  if (req.headers.get('Origin') !== url.origin) return json({ ok: false, err: 'origin' }, 403);
  if (!env.KIDS_KV) return json({ ok: false, err: 'unavailable' }, 503);
  const text = await readBody(req, 512);
  if (text === null) return json({ ok: false, err: 'size' }, 413);
  const f = new URLSearchParams(text);
  const lang = pageLang(f.get('l'));
  if (!(await unsubscribe(env.KIDS_KV, f.get('u')))) return json({ ok: false, err: 'link' }, 400);
  return page(unsubscribePage(lang, '', true), 'text/html; charset=utf-8');
}

function withLogo(man, url) {
  return { ...man, logo: `${url.origin}/logo.svg` };
}

function cors() {
  return { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS' };
}

function json(obj, status = 200, maxAge = 0) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': maxAge ? `public, max-age=${maxAge}` : 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...cors(),
    },
  });
}

// Optional var WEB_ANALYTICS_TOKEN: the site token from Cloudflare Web Analytics (public, 32 hex chars).
const BEACON_ORIGIN = 'https://static.cloudflareinsights.com';
const BEACON_SRC = `${BEACON_ORIGIN}/beacon.min.js`;
function webAnalyticsToken(env) {
  const t = String(env.WEB_ANALYTICS_TOKEN || '').trim();
  return /^[a-f0-9]{32}$/.test(t) ? t : '';
}

function page(body, type, maxAge = 0, extra = {}) {
  const script = ["'self'", extra.script].filter(Boolean).join(' ');
  const connect = ["'self'", extra.connect].filter(Boolean).join(' ');
  const form = extra.form || "'none'";
  return new Response(body, {
    headers: {
      'Content-Type': type,
      'Cache-Control': maxAge ? `public, max-age=${maxAge}` : 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'X-Frame-Options': 'DENY',
      'Content-Security-Policy': `default-src 'none'; script-src ${script}; style-src 'self'; img-src 'self'; connect-src ${connect}; base-uri 'none'; form-action ${form}; frame-ancestors 'none'`,
    },
  });
}

export { AGES };
