// Age bands, ratings and genre rules. Ratings are official US certifications from TMDB.
// Bandas de edad, clasificaciones y reglas de género (clasificación oficial de EE. UU. vía TMDB).

export const AGES = [0, 3, 6, 9, 12];
export const LANGS = ['es-MX', 'es-ES', 'en-US', 'pt-BR', 'fr-FR'];
// Optional extra check with other countries' ratings, chosen by the parent: 'us' (US rating only, the default),
// 'two' (left out when 2 of ES/MX/DE/GB rate it 3+ years above the band) or 'any' (left out when any of them rates it above).
export const INTL_MODES = ['us', 'two', 'any'];
export const INTL_COUNTRIES = ['ES', 'MX', 'DE', 'GB'];

export const CERTS = {
  0: { movie: ['G'], tv: ['TV-Y'] },
  3: { movie: ['G'], tv: ['TV-Y', 'TV-G'] }, // adds general-audience series, still without TV-Y7 (fantasy violence)
  6: { movie: ['G', 'PG'], tv: ['TV-Y', 'TV-Y7', 'TV-G'] },
  9: { movie: ['G', 'PG'], tv: ['TV-Y', 'TV-Y7', 'TV-G', 'TV-PG'] },
  12: { movie: ['G', 'PG', 'PG-13'], tv: ['TV-Y', 'TV-Y7', 'TV-G', 'TV-PG', 'TV-14'] },
};

// TMDB genre ids. Movie: 16 Animation, 10751 Family, 12 Adventure, 14 Fantasy, 35 Comedy,
// 27 Horror, 80 Crime, 10752 War, 53 Thriller. TV: 10762 Kids, 10759 Action & Adventure,
// 10768 War & Politics, 9648 Mystery, 10767 Talk, 10764 Reality, 10763 News, 10766 Soap.
// Default browse genres (OR). null = no genre restriction (ratings only).
export const DEFAULT_GENRES = {
  0: { movie: '16|10751', tv: '16|10762' },
  3: { movie: '16|10751', tv: '16|10762' },
  6: { movie: '16|10751', tv: '16|10762' },
  9: { movie: '16|10751|12|14|35', tv: '16|10762|10751' },
  12: { movie: null, tv: null },
};

// Genres that are never shown, whatever the rating says.
// TMDB has no "Horror" genre for TV, so series rely on ratings plus Mystery (9648) and Crime (80);
// TV also never shows talk shows (10767), reality (10764), news (10763) or soaps (10766).
const NON_SCRIPTED = [10767, 10764, 10763, 10766];
export const BLOCKED_GENRES = {
  0: { movie: [27, 80, 10752, 53], tv: [80, 10768, 9648, ...NON_SCRIPTED] },
  3: { movie: [27, 80, 10752, 53], tv: [80, 10768, 9648, ...NON_SCRIPTED] },
  6: { movie: [27, 80, 10752, 53], tv: [80, 10768, 9648, ...NON_SCRIPTED] },
  9: { movie: [27, 80, 53], tv: [80, 9648, ...NON_SCRIPTED] },
  12: { movie: [27, 80], tv: [80, 9648, ...NON_SCRIPTED] },
};

// In search, a result must carry one of these genres (null = any) and a minimum vote count.
export const SEARCH_GENRES = {
  0: { movie: [16, 10751], tv: [16, 10762] },
  3: { movie: [16, 10751], tv: [16, 10762] },
  6: { movie: [16, 10751], tv: [16, 10762] },
  9: { movie: [16, 10751, 12, 14, 35], tv: [16, 10762, 10751] },
  12: { movie: null, tv: null },
};
export const MIN_VOTES = { movie: 20, tv: 10 };

export const tmdbType = (type) => (type === 'movie' ? 'movie' : 'tv');

// Every non-empty US movie certification must be allowed (avoids titles that also have an R/NC-17 cut).
export function ratingAllowed(age, type, details) {
  const t = tmdbType(type);
  if (t === 'movie') {
    const us = (details.release_dates?.results || []).find((r) => r.iso_3166_1 === 'US');
    const certs = (us?.release_dates || []).map((x) => x.certification).filter(Boolean);
    return certs.length > 0 && certs.every((c) => CERTS[age].movie.includes(c));
  }
  const us = (details.content_ratings?.results || []).find((r) => r.iso_3166_1 === 'US');
  return !!us && CERTS[age].tv.includes(us.rating);
}

// Minimum age a country's rating label stands for, or null when unknown/unrated (then it is ignored).
// ES: A/TP/ERI = all, 7/7I = 7, 12, 16, 18, X. MX: AA/A = all, B = 12, B-15 = 15, C/D = 18.
// DE (FSK): 0, 6, 12, 16, 18. GB (BBFC): U = all, PG = 6 (like a US PG), 12A/12, 15, 18/R18.
const ALL_AGES = new Set(['A', 'AI', 'TP', 'APTA', 'ALL', 'AA', 'U', 'UC', 'L', 'ERI']);
export function minAgeOf(country, label) {
  const l = String(label || '').trim().toUpperCase().replace(/\s/g, '');
  if (!l || l === 'NR') return null;
  if (country === 'MX') { const m = { AA: 0, A: 0, B: 12, 'B-15': 15, B15: 15, C: 18, D: 18 }; if (l in m) return m[l]; }
  if (country === 'GB') { const m = { U: 0, UC: 0, PG: 6, '12A': 12, '12': 12, '15': 15, '18': 18, R18: 18 }; if (l in m) return m[l]; }
  if (country === 'ES') { if (l === 'X') return 18; if (l === '7I') return 7; }
  if (ALL_AGES.has(l)) return 0;
  return /^\d{1,2}$/.test(l) ? Number(l) : null;
}

/** Each checked country's highest minimum age for the title ({ ES: 12, DE: 12 }); countries without a rating are absent. */
export function countryAges(type, details) {
  const out = {};
  if (tmdbType(type) === 'movie') {
    for (const r of details.release_dates?.results || []) {
      if (!INTL_COUNTRIES.includes(r.iso_3166_1)) continue;
      const ages = (r.release_dates || []).map((x) => minAgeOf(r.iso_3166_1, x.certification)).filter((x) => x !== null);
      if (ages.length) out[r.iso_3166_1] = Math.max(out[r.iso_3166_1] ?? 0, ...ages);
    }
  } else {
    for (const r of details.content_ratings?.results || []) {
      if (!INTL_COUNTRIES.includes(r.iso_3166_1)) continue;
      const a = minAgeOf(r.iso_3166_1, r.rating);
      if (a !== null) out[r.iso_3166_1] = Math.max(out[r.iso_3166_1] ?? 0, a);
    }
  }
  return out;
}

/** Each checked country's rating label as shown there ({ ES: '7', GB: 'PG' }): for movies, the label with the highest age. */
export function countryLabels(type, details) {
  const out = {};
  const best = (c, label) => {
    const a = minAgeOf(c, label);
    if (a === null) return;
    if (!(c in out) || a > minAgeOf(c, out[c])) out[c] = String(label).trim();
  };
  if (tmdbType(type) === 'movie') {
    for (const r of details.release_dates?.results || []) {
      if (INTL_COUNTRIES.includes(r.iso_3166_1)) for (const x of r.release_dates || []) best(r.iso_3166_1, x.certification);
    }
  } else {
    for (const r of details.content_ratings?.results || []) if (INTL_COUNTRIES.includes(r.iso_3166_1)) best(r.iso_3166_1, r.rating);
  }
  return out;
}

export function intlAllowed(age, type, details, mode = 'us') {
  if (mode === 'us') return true;
  const ages = Object.values(countryAges(type, details));
  if (mode === 'any') return ages.every((a) => a <= age);
  return ages.filter((a) => a >= age + 3).length < 2; // 'two'
}

export function genresAllowed(age, type, ids) {
  const blocked = BLOCKED_GENRES[age][tmdbType(type)];
  return !(ids || []).some((g) => blocked.includes(g));
}

export function searchCandidate(age, type, item) {
  const t = tmdbType(type);
  if (item.adult) return false;
  if (!genresAllowed(age, type, item.genre_ids)) return false;
  const need = SEARCH_GENRES[age][t];
  if (need && !(item.genre_ids || []).some((g) => need.includes(g))) return false;
  return (item.vote_count || 0) >= MIN_VOTES[t];
}
