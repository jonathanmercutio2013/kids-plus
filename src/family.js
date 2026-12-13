// Per-family hidden titles and the optional "tell me about updates" e-mail list.
// Storage: optional KV binding KIDS_KV. Without it these features answer 503 and the rest of Kids+ works as before.
//   h:<family id>  JSON [{ id: 'tt123', name: 'Title' }]   (family id = SHA-256 of the install link token, first 32 hex)
//   n:<email id>   JSON { email, lang, since: 'YYYY-MM-DD' } (email id = HMAC-SHA-256 of the address, first 32 hex)

const enc = new TextEncoder();
const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');

// ---- hidden titles: a family hides a title for its own link only ----
export const MAX_HIDDEN = 300;
const hiddenCache = new Map(); // family id -> { at, ids }
const HIDDEN_TTL = 60 * 1000;

/** The same link (long or short alias) always gives the same id; the token itself is never stored under it. */
export async function familyId(token) {
  return hex(await crypto.subtle.digest('SHA-256', enc.encode(`kidsplus-hide:${token}`))).slice(0, 32);
}

export async function hiddenList(kv, fid) {
  if (!kv) return [];
  try {
    const v = await kv.get(`h:${fid}`, { cacheTtl: 60 });
    const list = JSON.parse(v || '[]');
    return Array.isArray(list) ? list.filter((x) => x && /^tt\d{1,10}$/.test(x.id)) : [];
  } catch {
    return [];
  }
}

/** Ids hidden by this family, cached briefly in memory so rows do not wait on storage every time. */
export async function hiddenIds(kv, token) {
  if (!kv) return null;
  const fid = await familyId(token);
  const c = hiddenCache.get(fid);
  if (c && Date.now() - c.at < HIDDEN_TTL) return c.ids;
  const ids = new Set((await hiddenList(kv, fid)).map((x) => x.id));
  if (hiddenCache.size > 1000) hiddenCache.clear();
  hiddenCache.set(fid, { at: Date.now(), ids });
  return ids;
}

export async function saveHidden(kv, fid, list) {
  hiddenCache.delete(fid);
  if (!list.length) await kv.delete(`h:${fid}`);
  else await kv.put(`h:${fid}`, JSON.stringify(list.slice(0, MAX_HIDDEN)));
}

export const cleanName = (s) => String(s || '').replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 100);

/** Removes the family's hidden titles from a catalog or meta response body. */
export function withoutHidden(body, ids) {
  if (!ids || !ids.size || !body) return body;
  if (Array.isArray(body.metas)) return { ...body, metas: body.metas.filter((m) => !ids.has(m.id)) };
  if (body.meta && ids.has(body.meta.id)) return { ...body, meta: null };
  return body;
}

// ---- e-mail list: only for news about Kids+ updates; one click to leave ----
export function validEmail(e) {
  const s = String(e || '').trim();
  return s.length <= 254 && /^[^\s@<>"',;]{1,64}@[^\s@<>"',;]{1,190}\.[a-z]{2,24}$/i.test(s);
}

export async function emailId(secret, email) {
  const key = await crypto.subtle.importKey('raw', enc.encode(`kidsplus-notify:${secret}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(String(email).trim().toLowerCase()))).slice(0, 32);
}

export async function subscribe(kv, secret, email, lang) {
  const id = await emailId(secret, email);
  await kv.put(`n:${id}`, JSON.stringify({ email: String(email).trim().toLowerCase(), lang, since: new Date().toISOString().slice(0, 10) }));
  return id;
}

export const validEmailId = (u) => /^[a-f0-9]{32}$/.test(String(u || ''));

export async function unsubscribe(kv, id) {
  if (!validEmailId(id)) return false;
  await kv.delete(`n:${id}`);
  return true;
}
