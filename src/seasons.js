// Seasonal movies: each part of the year has a theme, shown in its own "Seasonal movies" row. The row's contents follow
// the calendar on their own; nothing has to be reinstalled when the theme changes.
// To change the calendar, edit this table. `keywords` are TMDB keyword ids (any of them matches); the age-band rules
// still apply to every title. `name` opens each title's description; `short` is the theme in a row title.
// Temporadas: cada época del año tiene un tema, con su propia fila "Películas de temporada".

export const SEASONS = [
  { id: 'christmas', from: '12-01', to: '01-06', keywords: [207317, 5570, 260365], name: { es: 'Especial de Navidad', en: 'Christmas special', pt: 'Especial de Natal', fr: 'Spécial Noël' }, short: { es: 'Navidad', en: 'Christmas' } },
  { id: 'winter', from: '01-07', to: '01-31', keywords: [1442, 10794], name: { es: 'Invierno y nieve', en: 'Winter and snow', pt: 'Inverno e neve', fr: 'Hiver et neige' }, short: { es: 'Invierno y nieve', en: 'Winter and snow' } },
  { id: 'friendship', from: '02-01', to: '02-29', keywords: [6054, 160404], name: { es: 'Mes de la amistad', en: 'Friendship month', pt: 'Mês da amizade', fr: "Mois de l'amitié" }, short: { es: 'Amistad', en: 'Friendship' } },
  { id: 'dinosaurs', from: '03-01', to: '03-31', keywords: [12616], name: { es: 'Mes de los dinosaurios', en: 'Dinosaur month', pt: 'Mês dos dinossauros', fr: 'Mois des dinosaures' }, short: { es: 'Dinosaurios', en: 'Dinosaurs' } },
  { id: 'ocean', from: '04-01', to: '04-30', keywords: [270], name: { es: 'Océanos y mares', en: 'Oceans and seas', pt: 'Oceanos e mares', fr: 'Océans et mers' }, short: { es: 'Océanos y mares', en: 'Oceans and seas' } },
  { id: 'mothers', from: '05-01', to: '05-31', keywords: [240315, 240237], name: { es: 'Mes de mamá', en: "Mom's month", pt: 'Mês da mamãe', fr: 'Mois des mamans' }, short: { es: 'Mamá', en: 'Mom' } },
  { id: 'fathers', from: '06-01', to: '06-30', keywords: [240119, 240303], name: { es: 'Mes de papá', en: "Dad's month", pt: 'Mês do papai', fr: 'Mois des papas' }, short: { es: 'Papá', en: 'Dad' } },
  { id: 'summer', from: '07-01', to: '07-31', keywords: [13088, 14714], name: { es: 'Vacaciones de verano', en: 'Summer vacation', pt: 'Férias de verão', fr: "Vacances d'été" }, short: { es: 'Vacaciones de verano', en: 'Summer vacation' } },
  { id: 'school', from: '08-01', to: '08-31', keywords: [10873], name: { es: 'Regreso a clases', en: 'Back to school', pt: 'Volta às aulas', fr: 'La rentrée' }, short: { es: 'Regreso a clases', en: 'Back to school' } },
  { id: 'space', from: '09-01', to: '09-30', keywords: [9882, 3801], name: { es: 'Aventuras en el espacio', en: 'Space adventures', pt: 'Aventuras no espaço', fr: "Aventures dans l'espace" }, short: { es: 'Espacio', en: 'Space' } },
  { id: 'halloween', from: '10-01', to: '10-31', keywords: [3335], name: { es: 'Halloween sin sustos', en: 'Not-so-scary Halloween', pt: 'Halloween sem sustos', fr: 'Halloween sans frissons' }, short: { es: 'Halloween sin sustos', en: 'Not-so-scary Halloween' } },
  { id: 'dogs', from: '11-01', to: '11-30', keywords: [15162], name: { es: 'Mes de los perros', en: 'Dog month', pt: 'Mês dos cachorros', fr: 'Mois des chiens' }, short: { es: 'Perros', en: 'Dogs' } },
];

// The family's local date decides the season. The title language is the only hint of where they live.
export const TIMEZONES = { 'es-MX': 'America/Mexico_City', 'es-ES': 'Europe/Madrid', 'en-US': 'America/New_York', 'pt-BR': 'America/Sao_Paulo', 'fr-FR': 'Europe/Paris' };

/** "MM-DD" of `now` in the time zone. */
export function monthDay(timeZone, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = (t) => parts.find((p) => p.type === t).value;
  return `${get('month')}-${get('day')}`;
}

/** The season that covers "MM-DD" (ranges may wrap around New Year), or null. */
export function seasonFor(md) {
  return SEASONS.find((s) => (s.from <= s.to ? md >= s.from && md <= s.to : md >= s.from || md <= s.to)) || null;
}

export function currentSeason(lang, now = new Date()) {
  return seasonFor(monthDay(TIMEZONES[lang] || 'UTC', now));
}
