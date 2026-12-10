// User configuration lives inside the install URL, encrypted with AES-GCM (server secret CONFIG_SECRET),
// so the family's TMDB key is never readable in the URL, in shared links or in logs.
// La configuración va cifrada dentro del enlace de instalación.
import { AGES, LANGS, INTL_MODES } from './filters.js';

const enc = new TextEncoder();
const dec = new TextDecoder();

function b64urlEncode(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(str) {
  const s = str.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(s + '='.repeat((4 - (s.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

const keyCache = new Map();
async function aesKey(secret) {
  if (!secret) throw new Error('CONFIG_SECRET missing');
  if (!keyCache.has(secret)) {
    const raw = b64urlDecode(secret.trim());
    if (raw.length !== 32) throw new Error('CONFIG_SECRET must be 32 bytes (base64)');
    keyCache.set(secret, await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']));
  }
  return keyCache.get(secret);
}

// TMDB accepts a v3 API key (32 hex chars) or a v4 read access token (JWT).
export function validTmdbKeyFormat(k) {
  return typeof k === 'string' && (/^[a-f0-9]{32}$/i.test(k) || /^eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(k)) && k.length <= 1024;
}

export function normalizeConfig(c) {
  const raw = c?.age;
  const age = typeof raw === 'number' || (typeof raw === 'string' && /^\d{1,2}$/.test(raw)) ? Number(raw) : NaN;
  const lang = String(c?.lang || '');
  const key = String(c?.key || '').trim();
  if (!AGES.includes(age)) throw new Error('age');
  if (!LANGS.includes(lang)) throw new Error('lang');
  if (!validTmdbKeyFormat(key)) throw new Error('key');
  const intl = c?.intl === undefined || c?.intl === null || c?.intl === '' ? 'us' : String(c.intl);
  if (!INTL_MODES.includes(intl)) throw new Error('intl');
  return { age, lang, key, intl };
}

export async function sealConfig(secret, c) {
  const n = normalizeConfig(c);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  // The extra-country filter is stored only when chosen, so links without it keep their old shape.
  const data = enc.encode(JSON.stringify(n.intl === 'us' ? { a: n.age, l: n.lang, k: n.key } : { a: n.age, l: n.lang, k: n.key, i: n.intl }));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(secret), data));
  const out = new Uint8Array(1 + iv.length + ct.length);
  out[0] = 1; // format version
  out.set(iv, 1);
  out.set(ct, 13);
  return b64urlEncode(out);
}

// Returns the config or null if the token is invalid or tampered with.
export async function openConfig(secret, token) {
  try {
    if (!token || token.length > 2048 || !/^[\w-]+$/.test(token)) return null;
    const raw = b64urlDecode(token);
    if (raw[0] !== 1 || raw.length < 13 + 16) return null;
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(1, 13) }, await aesKey(secret), raw.slice(13));
    const o = JSON.parse(dec.decode(pt));
    return normalizeConfig({ age: o.a, lang: o.l, key: o.k, intl: o.i });
  } catch {
    return null;
  }
}
