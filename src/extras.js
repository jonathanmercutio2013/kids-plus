// Short install links (for TVs), their QR code, the public family count and title reports.
// Storage: optional KV binding KIDS_KV. Without it these features answer 404/503 and the rest of Kids+ works as before.
import qrcode from 'qrcode-generator';
import { BLOCKED } from './blocklist.js';

// ---- short links: /i/<code>/manifest.json is an alias of the family's long link ----
// Created only when the family asks for one on the setup page. The code is as secret as the long link.
const CODE_RE = /^[a-z0-9]{8}$/;
const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789'; // no 0/o, 1/l: easy to type on a TV remote
const aliasCache = new Map();

export function newCode() {
  const b = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(b, (x) => ALPHABET[x % 32]).join('');
}
export const validCode = (c) => CODE_RE.test(c);

export async function saveAlias(kv, token) {
  for (let i = 0; i < 3; i++) {
    const code = newCode();
    if (await kv.get(`s:${code}`)) continue;
    await kv.put(`s:${code}`, token);
    return code;
  }
  throw new Error('code');
}

export async function resolveAlias(kv, code) {
  if (!kv || !validCode(code)) return null;
  if (aliasCache.has(code)) return aliasCache.get(code);
  const token = await kv.get(`s:${code}`);
  if (token) {
    if (aliasCache.size > 500) aliasCache.clear();
    aliasCache.set(code, token);
  }
  return token;
}

export function qrSvg(text) {
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  return q.createSvgTag({ cellSize: 6, margin: 3, scalable: true });
}

// ---- public family count (social proof): links created and their countries, nothing else ----
export async function bumpFamilies(kv, country) {
  if (!kv) return;
  try {
    const s = JSON.parse((await kv.get('stats')) || '{"links":0,"countries":[]}');
    s.links += 1;
    if (country && !s.countries.includes(country)) s.countries.push(country);
    await kv.put('stats', JSON.stringify(s));
  } catch {
    // counting must never break link creation
  }
}

export async function publicStats(kv) {
  // Titles removed for every family after parents reported them (src/blocklist.js).
  const removed = BLOCKED.size;
  if (!kv) return { families: 0, countries: 0, removed };
  const s = JSON.parse((await kv.get('stats')) || '{"links":0,"countries":[]}');
  // Rounded down to tens, and only shown from 20 on.
  const families = Math.floor(s.links / 10) * 10;
  return families >= 20 ? { families, countries: s.countries.length, removed } : { families: 0, countries: 0, removed };
}

// ---- small server-rendered pages (install page, report form), in the family's language ----
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function pageLang(param, acceptLanguage) {
  const want = String(param || acceptLanguage || 'en').toLowerCase().slice(0, 2);
  return ['es', 'en', 'pt', 'fr'].includes(want) ? want : 'en';
}

function shell(lang, title, body) {
  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)}</title><link rel="icon" href="/logo.svg"><link rel="stylesheet" href="/assets/app.css"></head>
<body><header><img src="/logo.svg" alt="" width="40" height="40"><h1>Kids+</h1></header><main><section>${body}</section></main></body></html>`;
}

const INSTALL_T = {
  es: { title: 'Instalar Kids+', p: 'Este es el enlace corto de tu Kids+. Trátalo como una contraseña.', stremio: 'Instalar en Stremio', other: 'En otras apps: agregar addon y pegar el enlace.' },
  en: { title: 'Install Kids+', p: 'This is your Kids+ short link. Treat it like a password.', stremio: 'Install in Stremio', other: 'In other apps: add addon and paste the link.' },
  pt: { title: 'Instalar o Kids+', p: 'Este é o link curto do seu Kids+. Trate-o como uma senha.', stremio: 'Instalar no Stremio', other: 'Em outros apps: adicionar addon e colar o link.' },
  fr: { title: 'Installer Kids+', p: 'Voici le lien court de votre Kids+. Traitez-le comme un mot de passe.', stremio: 'Installer dans Stremio', other: 'Dans d’autres apps : ajouter un addon et coller le lien.' },
};

export function installPage(lang, manifestUrl) {
  const t = INSTALL_T[lang] || INSTALL_T.en;
  return shell(lang, t.title, `<h2>${esc(t.title)}</h2><p>${esc(t.p)}</p>
<p><input type="text" readonly value="${esc(manifestUrl)}" class="full mono"></p>
<p><a class="btn" href="${esc(manifestUrl.replace(/^https?:\/\//, 'stremio://'))}">${esc(t.stremio)}</a></p>
<p class="note">${esc(t.other)}</p>`);
}

// ---- title reports: a parent flags a title; the owner reviews them with scripts/stats.mjs ----
export const REASONS = ['violence', 'scary', 'language', 'sexual', 'other'];
const REPORT_T = {
  es: { title: 'Reportar un título', intro: 'Si algo no te parece apto para la edad que elegiste, cuéntanos. Lo revisamos y, si corresponde, lo quitamos para todas las familias.', name: 'Título', reason: 'Motivo', violence: 'Violencia', scary: 'Da miedo', language: 'Lenguaje', sexual: 'Contenido sexual', other: 'Otro', comment: 'Comentario (opcional, sin datos personales)', send: 'Enviar reporte', thanks: '¡Gracias! Recibimos tu reporte.', back: 'Volver a Kids+', privacy: 'Se guarda el título, el motivo, tu comentario, la edad, el idioma y el país. Nada que te identifique.' },
  en: { title: 'Report a title', intro: 'If something does not look right for the age you chose, tell us. We review it and, if needed, remove it for every family.', name: 'Title', reason: 'Reason', violence: 'Violence', scary: 'Scary', language: 'Language', sexual: 'Sexual content', other: 'Other', comment: 'Comment (optional, no personal data)', send: 'Send report', thanks: 'Thank you! We got your report.', back: 'Back to Kids+', privacy: 'We keep the title, the reason, your comment, the age band, the language and the country. Nothing that identifies you.' },
  pt: { title: 'Denunciar um título', intro: 'Se algo não parece adequado para a idade escolhida, conte para nós. Revisamos e, se for o caso, tiramos para todas as famílias.', name: 'Título', reason: 'Motivo', violence: 'Violência', scary: 'Dá medo', language: 'Linguagem', sexual: 'Conteúdo sexual', other: 'Outro', comment: 'Comentário (opcional, sem dados pessoais)', send: 'Enviar denúncia', thanks: 'Obrigado! Recebemos sua denúncia.', back: 'Voltar ao Kids+', privacy: 'Guardamos o título, o motivo, seu comentário, a idade, o idioma e o país. Nada que identifique você.' },
  fr: { title: 'Signaler un titre', intro: 'Si quelque chose ne vous semble pas adapté à l’âge choisi, dites-le-nous. Nous vérifions et, si besoin, le retirons pour toutes les familles.', name: 'Titre', reason: 'Motif', violence: 'Violence', scary: 'Fait peur', language: 'Langage', sexual: 'Contenu sexuel', other: 'Autre', comment: 'Commentaire (facultatif, sans données personnelles)', send: 'Envoyer', thanks: 'Merci ! Nous avons reçu votre signalement.', back: 'Retour à Kids+', privacy: 'Nous gardons le titre, le motif, votre commentaire, la tranche d’âge, la langue et le pays. Rien qui vous identifie.' },
};

export function reportPage(lang, q) {
  const t = REPORT_T[lang] || REPORT_T.en;
  const hidden = ['id', 'type', 'age'].map((k) => `<input type="hidden" name="${k}" value="${esc(q[k] || '')}">`).join('');
  const radios = REASONS.map((r, i) => `<label class="card"><input type="radio" name="reason" value="${r}"${i === 0 ? ' checked' : ''}><b>${esc(t[r])}</b></label>`).join('');
  return shell(lang, t.title, `<h2>${esc(t.title)}</h2><p>${esc(t.intro)}</p>
<form method="post" action="/api/report">${hidden}<input type="hidden" name="l" value="${lang}">
<p><label for="name">${esc(t.name)}</label><br><input id="name" name="name" maxlength="100" value="${esc(q.name || '')}" class="full"></p>
<p>${esc(t.reason)}</p><div class="cards">${radios}</div>
<p><label for="comment">${esc(t.comment)}</label><br><textarea id="comment" name="comment" maxlength="300" rows="3" class="full"></textarea></p>
<p><button type="submit" class="primary">${esc(t.send)}</button></p></form>
<p class="note">${esc(t.privacy)}</p>`);
}

export function thanksPage(lang) {
  const t = REPORT_T[lang] || REPORT_T.en;
  return shell(lang, t.title, `<h2>${esc(t.thanks)}</h2><p><a href="/configure">${esc(t.back)}</a></p>`);
}

// Validates a submitted report; returns the clean fields or null.
export function cleanReport(f) {
  const id = String(f.get('id') || '');
  const type = String(f.get('type') || '');
  const age = String(f.get('age') || '');
  const reason = String(f.get('reason') || '');
  const name = String(f.get('name') || '').replace(/\s+/g, ' ').trim().slice(0, 100);
  const comment = String(f.get('comment') || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  if (!REASONS.includes(reason)) return null;
  if (id && !/^tt\d{1,10}$/.test(id)) return null;
  if (!id && !name) return null;
  return {
    id, name, comment, reason,
    type: ['movie', 'series'].includes(type) ? type : '',
    age: /^(0|3|6|9|12)$/.test(age) ? age : '',
  };
}

export const REPORT_TEXT = { es: '⚑ ¿Algo no apto? Repórtalo en', en: '⚑ Something not right? Report it at', pt: '⚑ Algo inadequado? Denuncie em', fr: '⚑ Un souci ? Signalez-le sur' };
export const REPORT_LABEL = { es: '⚑ Reportar este título', en: '⚑ Report this title', pt: '⚑ Denunciar este título', fr: '⚑ Signaler ce titre' };

// ---- leaving the update e-mail list: a page with one button (a POST, so link scanners cannot unsubscribe anyone) ----
const UNSUB_T = {
  es: { title: 'Dejar de recibir correos', p: '¿Quieres dejar de recibir los avisos de actualizaciones de Kids+?', btn: 'Darme de baja', done: 'Listo, borramos tu correo. No te escribiremos más.', back: 'Volver a Kids+' },
  en: { title: 'Stop e-mails', p: 'Do you want to stop getting Kids+ update notices?', btn: 'Unsubscribe', done: 'Done, your e-mail address was deleted. We will not write again.', back: 'Back to Kids+' },
  pt: { title: 'Parar de receber e-mails', p: 'Quer parar de receber os avisos de atualizações do Kids+?', btn: 'Cancelar inscrição', done: 'Pronto, apagamos seu e-mail. Não vamos escrever mais.', back: 'Voltar ao Kids+' },
  fr: { title: 'Ne plus recevoir d’e-mails', p: 'Voulez-vous ne plus recevoir les annonces de mises à jour de Kids+ ?', btn: 'Me désinscrire', done: 'C’est fait, votre adresse a été supprimée. Nous ne vous écrirons plus.', back: 'Retour à Kids+' },
};

export function unsubscribePage(lang, id, done = false) {
  const t = UNSUB_T[lang] || UNSUB_T.en;
  if (done) return shell(lang, t.title, `<h2>${esc(t.done)}</h2><p><a href="/configure">${esc(t.back)}</a></p>`);
  return shell(lang, t.title, `<h2>${esc(t.title)}</h2><p>${esc(t.p)}</p>
<form method="post" action="/api/unsubscribe"><input type="hidden" name="u" value="${esc(id)}"><input type="hidden" name="l" value="${lang}">
<p><button type="submit" class="primary">${esc(t.btn)}</button></p></form>`);
}

// ---- ideas from parents: a free-text form (/suggest), kept in Analytics Engine for review, like title reports ----
const SUGGEST_T = {
  es: { title: 'Sugerir una mejora', intro: '¿Qué te gustaría que hiciera Kids+? Cuéntanos tu idea: las leemos todas y las que más ayudan a las familias se construyen.', label: 'Tu idea', send: 'Enviar idea', privacy: 'Solo guardamos tu idea, el idioma y el país. No escribas datos personales como tu correo o tu nombre.', thanks: '¡Gracias por tu idea! Las leemos todas.', back: 'Volver a Kids+' },
  en: { title: 'Suggest an improvement', intro: 'What would you like Kids+ to do? Tell us your idea: we read every one, and the ones that help families most get built.', label: 'Your idea', send: 'Send idea', privacy: 'We keep only your idea, the language and the country. Please do not write personal details such as your e-mail or name.', thanks: 'Thanks for your idea! We read every one.', back: 'Back to Kids+' },
  pt: { title: 'Sugerir uma melhoria', intro: 'O que você gostaria que o Kids+ fizesse? Conte sua ideia: lemos todas, e as que mais ajudam as famílias são construídas.', label: 'Sua ideia', send: 'Enviar ideia', privacy: 'Guardamos só a sua ideia, o idioma e o país. Não escreva dados pessoais como seu e-mail ou nome.', thanks: 'Obrigado pela ideia! Lemos todas.', back: 'Voltar ao Kids+' },
  fr: { title: 'Suggérer une amélioration', intro: 'Qu’aimeriez-vous que Kids+ fasse ? Partagez votre idée : nous les lisons toutes, et celles qui aident le plus les familles sont réalisées.', label: 'Votre idée', send: 'Envoyer l’idée', privacy: 'Nous gardons seulement votre idée, la langue et le pays. N’écrivez pas de données personnelles comme votre e-mail ou votre nom.', thanks: 'Merci pour votre idée ! Nous les lisons toutes.', back: 'Retour à Kids+' },
};
export const MAX_IDEA = 500;

export function suggestPage(lang) {
  const t = SUGGEST_T[lang] || SUGGEST_T.en;
  return shell(lang, t.title, `<h2>${esc(t.title)}</h2><p>${esc(t.intro)}</p>
<form method="post" action="/api/suggest"><input type="hidden" name="l" value="${lang}">
<p><label for="idea">${esc(t.label)}</label><br><textarea id="idea" name="idea" maxlength="${MAX_IDEA}" rows="5" class="full" required></textarea></p>
<p><button type="submit" class="primary">${esc(t.send)}</button></p></form>
<p class="note">${esc(t.privacy)}</p>`);
}

export function suggestThanks(lang) {
  const t = SUGGEST_T[lang] || SUGGEST_T.en;
  return shell(lang, t.title, `<h2>${esc(t.thanks)}</h2><p><a href="/configure">${esc(t.back)}</a></p>`);
}

// One line of plain text, control characters removed; '' when empty.
export const cleanIdea = (v) => String(v || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_IDEA);
