// TMDB access and Stremio catalog/meta responses. Only TMDB is contacted, with the family's own key.
import { BLOCKED } from './blocklist.js';
import { BEDTIME_LABEL, CALM_EXCLUDED_MOVIE_GENRES, CALM_MAX_RUNTIME } from './seasons.js';
import { CERTS, DEFAULT_GENRES, BLOCKED_GENRES, tmdbType, ratingAllowed, intlAllowed, genresAllowed, searchCandidate, countryLabels } from './filters.js';

const TMDB = 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p';
export const PAGE_SIZE = 20;
const MAX_SEASONS = 30; // keeps a series meta request under the Workers subrequest limit

// Genre filter labels shown in the app, by title language.
const GENRES = {
  es: {
    movie: { 'Animación': 16, 'Aventura': 12, 'Comedia': 35, 'Familia': 10751, 'Fantasía': 14, 'Música': 10402, 'Documental': 99 },
    series: { 'Animación': 16, 'Acción y aventura': 10759, 'Comedia': 35, 'Familia': 10751, 'Infantil': 10762, 'Documental': 99 },
  },
  en: {
    movie: { 'Animation': 16, 'Adventure': 12, 'Comedy': 35, 'Family': 10751, 'Fantasy': 14, 'Music': 10402, 'Documentary': 99 },
    series: { 'Animation': 16, 'Action & Adventure': 10759, 'Comedy': 35, 'Family': 10751, 'Kids': 10762, 'Documentary': 99 },
  },
  pt: {
    movie: { 'Animação': 16, 'Aventura': 12, 'Comédia': 35, 'Família': 10751, 'Fantasia': 14, 'Música': 10402, 'Documentário': 99 },
    series: { 'Animação': 16, 'Ação e aventura': 10759, 'Comédia': 35, 'Família': 10751, 'Infantil': 10762, 'Documentário': 99 },
  },
  fr: {
    movie: { 'Animation': 16, 'Aventure': 12, 'Comédie': 35, 'Familial': 10751, 'Fantastique': 14, 'Musique': 10402, 'Documentaire': 99 },
    series: { 'Animation': 16, 'Action et aventure': 10759, 'Comédie': 35, 'Familial': 10751, 'Enfants': 10762, 'Documentaire': 99 },
  },
};
// Interface language for row names and notes: es, en, pt or fr.
export const ui = (lang) => lang.slice(0, 2);

export function genreOptions(lang, type) {
  return Object.keys(GENRES[ui(lang)][type]);
}

export function catalogIds(age) {
  return { movie: `kidsplus-movies-${age}`, series: `kidsplus-series-${age}`, season: `kidsplus-season-${age}`, seasonSeries: `kidsplus-season-series-${age}` };
}

// The seasonal rows keep one name all year: Stremio stores catalog names at install time and never refreshes them,
// so a "Christmas" title would still be showing in July. Each title's description names the current theme.
export function catalogNames(lang, age) {
  return {
    es: { movie: `Películas ${age}+`, series: `Series ${age}+`, season: 'Películas de temporada', seasonSeries: 'Series de temporada' },
    en: { movie: `Movies ${age}+`, series: `Series ${age}+`, season: 'Seasonal movies', seasonSeries: 'Seasonal series' },
    pt: { movie: `Filmes ${age}+`, series: `Séries ${age}+`, season: 'Filmes da temporada', seasonSeries: 'Séries da temporada' },
    fr: { movie: `Films ${age}+`, series: `Séries ${age}+`, season: 'Films de saison', seasonSeries: 'Séries de saison' },
  }[ui(lang)];
}

export class TmdbError extends Error {
  constructor(status, msg) { super(msg); this.status = status; }
}

export async function tmdbFetch(key, path, params = {}) {
  const u = new URL(`${TMDB}/${path}`);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null) u.searchParams.set(k, String(v));
  const headers = { Accept: 'application/json' };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;
  else u.searchParams.set('api_key', key);
  const r = await fetch(u, { headers });
  if (!r.ok) throw new TmdbError(r.status, `TMDB ${r.status} ${path.split('/')[0]}`);
  return r.json();
}

// Used by the setup wizard to check a key before building the install link.
export async function checkTmdbKey(key) {
  try {
    await tmdbFetch(key, 'configuration');
    return true;
  } catch (e) {
    if (e instanceof TmdbError && (e.status === 401 || e.status === 403)) return false;
    throw e;
  }
}

function details(cfg, type, id, withCredits = true) {
  const t = tmdbType(type);
  const rating = t === 'movie' ? 'release_dates' : 'content_ratings';
  return tmdbFetch(cfg.key, `${t}/${id}`, {
    append_to_response: (withCredits ? 'credits,' : '') + 'external_ids,' + rating,
    language: cfg.lang,
  });
}

// BLOCKED: titles removed by hand after a parent's report (src/blocklist.js).
const visible = (cfg, type, d) => !d.adult && !BLOCKED.has(d.external_ids?.imdb_id) && ratingAllowed(cfg.age, type, d) && intlAllowed(cfg.age, type, d, cfg.intl)
  && genresAllowed(cfg.age, type, (d.genres || []).map((g) => g.id));

// The official US rating a title was let in with: the strictest of its US movie certifications, or its US TV rating.
export function ratingOf(type, d) {
  if (tmdbType(type) === 'movie') {
    const us = (d.release_dates?.results || []).find((r) => r.iso_3166_1 === 'US');
    const certs = (us?.release_dates || []).map((x) => x.certification).filter(Boolean);
    const order = CERTS[12].movie;
    return certs.sort((a, b) => order.indexOf(b) - order.indexOf(a))[0] || '';
  }
  return (d.content_ratings?.results || []).find((r) => r.iso_3166_1 === 'US')?.rating || '';
}

// Shown at the start of every description, so the adult sees why a title is there.
export function ratingNote(cfg, type, d) {
  const r = ratingOf(type, d);
  if (!r) return '';
  return {
    es: `Clasificación ${r} (EE. UU.), permitida en ${cfg.age}+.`,
    en: `Rated ${r} (US), allowed for ${cfg.age}+.`,
    pt: `Classificação ${r} (EUA), permitida em ${cfg.age}+.`,
    fr: `Classé ${r} (États-Unis), autorisé dès ${cfg.age}+.`,
  }[ui(cfg.lang)];
}

// Title page only: the same title's rating in other countries, so the adult can compare ("Spain 7 · Mexico A").
const COUNTRY_NAMES = {
  es: { ES: 'España', MX: 'México', DE: 'Alemania', GB: 'Reino Unido' },
  en: { ES: 'Spain', MX: 'Mexico', DE: 'Germany', GB: 'UK' },
  pt: { ES: 'Espanha', MX: 'México', DE: 'Alemanha', GB: 'Reino Unido' },
  fr: { ES: 'Espagne', MX: 'Mexique', DE: 'Allemagne', GB: 'Royaume-Uni' },
};
const ELSEWHERE = { es: 'En otros países: ', en: 'Elsewhere: ', pt: 'Em outros países: ', fr: 'Ailleurs : ' };
export function countryNote(cfg, type, d) {
  const l = ui(cfg.lang);
  const labels = countryLabels(type, d);
  const order = { 'es-ES': ['ES', 'MX', 'GB', 'DE'], 'es-MX': ['MX', 'ES', 'GB', 'DE'], 'pt-BR': ['ES', 'MX', 'GB', 'DE'], 'fr-FR': ['DE', 'GB', 'ES', 'MX'] }[cfg.lang] || ['GB', 'ES', 'MX', 'DE'];
  const parts = order.filter((c) => labels[c]).map((c) => `${COUNTRY_NAMES[l][c]} ${labels[c]}`);
  if (!parts.length) return '';
  return ELSEWHERE[l] + parts.join(' · ') + '.';
}

// Title page only: why the title got its rating, when TMDB has the rating board's content descriptors
// ("Violence, Language"). Only countries that share the family's language are used, the family's own country first.
const REASON_COUNTRIES = { es: ['ES', 'MX', 'AR', 'CO', 'CL', 'PE'], en: ['US', 'GB', 'AU', 'CA', 'NZ', 'IE'], pt: ['BR', 'PT'], fr: ['FR', 'BE', 'CH', 'CA'] };
const REASONS_LABEL = { es: 'Motivos', en: 'Content', pt: 'Motivos', fr: 'Motifs' };
function regionName(code, l) {
  try { return new Intl.DisplayNames([l], { type: 'region' }).of(code) || code; } catch { return code; }
}
export function ratingReasons(cfg, type, d) {
  const l = ui(cfg.lang);
  const own = cfg.lang.slice(3);
  const order = [own, ...REASON_COUNTRIES[l].filter((c) => c !== own)].filter((c) => REASON_COUNTRIES[l].includes(c));
  const found = {};
  const add = (c, list) => {
    for (const x of Array.isArray(list) ? list : []) {
      const v = String(x || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 40);
      if (v && !(found[c] ||= []).includes(v)) found[c].push(v);
    }
  };
  if (tmdbType(type) === 'movie') for (const r of d.release_dates?.results || []) for (const x of r.release_dates || []) add(r.iso_3166_1, x.descriptors);
  else for (const r of d.content_ratings?.results || []) add(r.iso_3166_1, r.descriptors);
  const c = order.find((k) => found[k]?.length);
  return c ? `${REASONS_LABEL[l]} (${regionName(c, l)}): ${found[c].slice(0, 6).join(', ')}.` : '';
}

const describe = (prefix, overview) => [prefix, overview].filter(Boolean).join(' ') || undefined;

// Every listed title is checked individually (full rating + genres), never trusting TMDB's discover filter alone.
// `partial` is true when some lookups failed, so the caller does not cache an incomplete list.
async function checkedPreviews(cfg, type, items, season, calm = false, label = '') {
  let partial = false;
  const seasonNote = label || (season ? `${calm ? `${BEDTIME_LABEL[ui(cfg.lang)]} · ` : ''}${season.name[ui(cfg.lang)]}.` : '');
  const metas = await Promise.all(items.map(async (i) => {
    try {
      const d = await details(cfg, type, i.id, false);
      const imdb = d.external_ids?.imdb_id;
      if (!imdb || !visible(cfg, type, d)) return null;
      return preview(i, type, imdb, describe([seasonNote, ratingNote(cfg, type, d)].filter(Boolean).join(' '), i.overview));
    } catch { partial = true; return null; }
  }));
  return { metas: metas.filter(Boolean), partial };
}

export function genreId(lang, type, genre) {
  const map = GENRES[ui(lang)][type];
  return genre && Object.hasOwn(map, genre) ? map[genre] : undefined;
}

function discoverPage(cfg, type, { page = 1, genre, keywords, withoutKeywords, calm = false, fresh } = {}) {
  const t = tmdbType(type);
  const date = t === 'movie' ? 'release_date' : 'first_air_date';
  return tmdbFetch(cfg.key, `discover/${t}`, {
    certification_country: 'US', // pre-filter only; each title is re-checked below
    certification: CERTS[cfg.age][t].join('|'),
    include_adult: false,
    sort_by: 'popularity.desc',
    'vote_count.gte': fresh ? (t === 'movie' ? 10 : 5) : (t === 'movie' ? 50 : 20),
    // New releases: out at home (digital or disc) for movies, first aired for series, within the window.
    [`${date}.gte`]: fresh ? fresh.from : undefined,
    [`${date}.lte`]: fresh ? fresh.to : undefined,
    with_release_type: fresh && t === 'movie' ? '4|5' : undefined,
    with_genres: genreId(cfg.lang, type, genre) || DEFAULT_GENRES[cfg.age][t] || undefined,
    without_genres: [...BLOCKED_GENRES[cfg.age][t], ...(calm ? CALM_EXCLUDED_MOVIE_GENRES : [])].join(','),
    'with_runtime.lte': calm ? CALM_MAX_RUNTIME : undefined,
    with_keywords: keywords ? keywords.join('|') : undefined,
    without_keywords: withoutKeywords ? withoutKeywords.join(',') : undefined,
    page,
    language: cfg.lang,
  });
}

const usable = (cfg, type) => (i) => !i.adult && genresAllowed(cfg.age, type, i.genre_ids);

// "New" titles at the front of page 1 of the Movies / Series rows (no genre picked): released recently, same checks.
export const NEW_LABEL = { es: '🆕 Estreno.', en: '🆕 New.', pt: '🆕 Lançamento.', fr: '🆕 Nouveauté.' };
export const NEW_COUNT = 6;
export const NEW_DAYS = 120;
export function newWindow(now = new Date()) {
  const d = (x) => x.toISOString().slice(0, 10);
  return { from: d(new Date(now.getTime() - NEW_DAYS * 86400000)), to: d(now) };
}
async function newReleases(cfg, type, withoutKeywords) {
  try {
    const data = await discoverPage(cfg, type, { withoutKeywords, fresh: newWindow() });
    const r = await checkedPreviews(cfg, type, (data.results || []).slice(0, PAGE_SIZE).filter(usable(cfg, type)), null, false, NEW_LABEL[ui(cfg.lang)]);
    return { metas: r.metas.slice(0, NEW_COUNT), partial: r.partial };
  } catch (e) {
    if (e instanceof TmdbError && [401, 403, 429].includes(e.status)) throw e;
    return { metas: [], partial: true }; // the usual list still shows; not cached
  }
}

// While a season lasts, its titles live in the seasonal rows only: the "Movies" and "Series" rows leave them out.
export async function discover(cfg, type, { page = 1, genre, season } = {}) {
  const withoutKeywords = season ? season.keywords : undefined;
  const [data, fresh] = await Promise.all([
    discoverPage(cfg, type, { page, genre, withoutKeywords }),
    page === 1 && !genre ? newReleases(cfg, type, withoutKeywords) : null,
  ]);
  const r = await checkedPreviews(cfg, type, (data.results || []).slice(0, PAGE_SIZE).filter(usable(cfg, type)));
  if (!fresh) return r;
  const ids = new Set(fresh.metas.map((m) => m.id));
  return { metas: [...fresh.metas, ...r.metas.filter((m) => !ids.has(m.id))], partial: r.partial || fresh.partial };
}

/** The "Seasonal movies" / "Seasonal series" rows: titles on the current theme, same band rules, most popular first.
 *  At bedtime (movies only) the row keeps calm titles; if the theme has none, it shows the usual list. */
export async function seasonal(cfg, season, page = 1, type = 'movie', calm = false) {
  // A failed lookup leaves this row empty (and uncached) instead of showing an error in the app.
  const data = await discoverPage(cfg, type, { page, keywords: season.keywords, calm }).catch((e) => {
    if (e instanceof TmdbError && [401, 403, 429].includes(e.status)) throw e;
    return null;
  });
  if (!data) return { metas: [], partial: true };
  const calmOk = (i) => !calm || !(i.genre_ids || []).some((g) => CALM_EXCLUDED_MOVIE_GENRES.includes(g));
  const items = (data.results || []).slice(0, PAGE_SIZE).filter(usable(cfg, type)).filter(calmOk);
  if (calm && page === 1 && !items.length) return seasonal(cfg, season, page, type, false);
  return checkedPreviews(cfg, type, items, season, calm);
}

export async function search(cfg, type, query) {
  const t = tmdbType(type);
  const data = await tmdbFetch(cfg.key, `search/${t}`, { query, include_adult: false, language: cfg.lang, page: 1 });
  const cand = (data.results || []).filter((i) => searchCandidate(cfg.age, type, i)).slice(0, PAGE_SIZE);
  return checkedPreviews(cfg, type, cand);
}

// A title outside the age band returns null even when requested directly by id
// (cast filmographies, "more like this", shared links...).
export async function meta(cfg, type, imdbId) {
  const t = tmdbType(type);
  const f = await tmdbFetch(cfg.key, `find/${imdbId}`, { external_source: 'imdb_id', language: cfg.lang });
  const item = (t === 'movie' ? f.movie_results : f.tv_results)?.[0];
  if (!item) return { meta: null, partial: false };
  const d = await details(cfg, type, item.id);
  if (!visible(cfg, type, d)) return { meta: null, partial: false };
  const reasons = ratingReasons(cfg, type, d);
  const m = buildMeta(d, type, imdbId, [ratingNote(cfg, type, d), reasons, countryNote(cfg, type, d)].filter(Boolean).join(' '));
  let partial = false;
  if (t === 'tv' && d.number_of_seasons) {
    const n = Math.min(d.number_of_seasons, MAX_SEASONS);
    const seasons = await Promise.all(
      Array.from({ length: n }, (_, k) => tmdbFetch(cfg.key, `tv/${item.id}/season/${k + 1}`, { language: cfg.lang }).catch(() => { partial = true; return null; })),
    );
    const epWord = { es: 'Episodio', en: 'Episode', pt: 'Episódio', fr: 'Épisode' }[ui(cfg.lang)];
    m.videos = [];
    for (const s of seasons) for (const ep of s?.episodes || []) {
      m.videos.push({
        id: `${imdbId}:${ep.season_number}:${ep.episode_number}`,
        title: ep.name || `${epWord} ${ep.episode_number}`,
        season: ep.season_number,
        episode: ep.episode_number,
        released: ep.air_date ? `${ep.air_date}T00:00:00.000Z` : undefined,
        overview: ep.overview || undefined,
        thumbnail: img(ep.still_path, 'w300'),
      });
    }
  }
  return { meta: m, partial, reasons: !!reasons };
}

const img = (p, size = 'w500') => (p ? `${IMG}/${size}${p}` : undefined);
const year = (s) => (s ? s.split('-')[0] : undefined);

export function preview(i, type, imdbId, description = i.overview || undefined) {
  return {
    id: imdbId, type,
    name: i.title || i.name,
    poster: img(i.poster_path),
    description,
    releaseInfo: year(i.release_date || i.first_air_date),
    imdbRating: i.vote_average ? i.vote_average.toFixed(1) : undefined,
  };
}

export function buildMeta(d, type, imdbId, note = '') {
  const start = d.release_date || d.first_air_date;
  let releaseInfo = year(start);
  if (type === 'series' && releaseInfo) {
    const end = year(d.last_air_date);
    releaseInfo = d.status === 'Ended' || d.status === 'Canceled'
      ? (end && end !== releaseInfo ? `${releaseInfo}-${end}` : releaseInfo)
      : `${releaseInfo}-`;
  }
  const m = {
    id: imdbId, type,
    name: d.title || d.name,
    poster: img(d.poster_path),
    background: img(d.backdrop_path, 'w1280'),
    description: describe(note, d.overview),
    releaseInfo,
    released: start ? new Date(start).toISOString() : undefined,
    imdbRating: d.vote_average ? d.vote_average.toFixed(1) : undefined,
    genres: (d.genres || []).map((g) => g.name),
    runtime: type === 'movie' && d.runtime ? `${d.runtime} min` : undefined,
  };
  const dir = (d.credits?.crew || []).filter((p) => p.job === 'Director').map((p) => p.name);
  const cast = (d.credits?.cast || []).slice(0, 5).map((p) => p.name);
  if (dir.length) m.director = dir;
  if (cast.length) m.cast = cast;
  return m;
}
