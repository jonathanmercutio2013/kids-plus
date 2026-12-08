// Seasonal picks: each part of the year has a theme. Its movies open the "Movies" home row, ahead of the usual list.
// No new catalog is added to the manifest, so families never have to reinstall the addon: Stremio keeps the manifest
// it got at install time, but every catalog request reaches this worker.
// To change the calendar, edit this table. `keywords` are TMDB keyword ids (any of them matches); the age-band rules
// still apply to every title.
// Temporadas: cada época del año tiene un tema; sus películas abren la fila "Películas", antes de la lista habitual.

export const SEASONS = [
  { id: 'christmas', from: '12-01', to: '01-06', keywords: [207317, 5570, 260365], name: { es: 'Especial de Navidad', en: 'Christmas special' } },
  { id: 'winter', from: '01-07', to: '01-31', keywords: [1442, 10794], name: { es: 'Invierno y nieve', en: 'Winter and snow' } },
  { id: 'friendship', from: '02-01', to: '02-29', keywords: [6054, 160404], name: { es: 'Mes de la amistad', en: 'Friendship month' } },
  { id: 'dinosaurs', from: '03-01', to: '03-31', keywords: [12616], name: { es: 'Mes de los dinosaurios', en: 'Dinosaur month' } },
  { id: 'ocean', from: '04-01', to: '04-30', keywords: [270], name: { es: 'Océanos y mares', en: 'Oceans and seas' } },
  { id: 'mothers', from: '05-01', to: '05-31', keywords: [240315, 240237], name: { es: 'Mes de mamá', en: "Mom's month" } },
  { id: 'fathers', from: '06-01', to: '06-30', keywords: [240119, 240303], name: { es: 'Mes de papá', en: "Dad's month" } },
  { id: 'summer', from: '07-01', to: '07-31', keywords: [13088, 14714], name: { es: 'Vacaciones de verano', en: 'Summer vacation' } },
  { id: 'school', from: '08-01', to: '08-31', keywords: [10873], name: { es: 'Regreso a clases', en: 'Back to school' } },
  { id: 'space', from: '09-01', to: '09-30', keywords: [9882, 3801], name: { es: 'Aventuras en el espacio', en: 'Space adventures' } },
  { id: 'halloween', from: '10-01', to: '10-31', keywords: [3335], name: { es: 'Halloween sin sustos', en: 'Not-so-scary Halloween' } },
  { id: 'dogs', from: '11-01', to: '11-30', keywords: [15162], name: { es: 'Mes de los perros', en: 'Dog month' } },
];

// The family's local date decides the season. The title language is the only hint of where they live.
export const TIMEZONES = { 'es-MX': 'America/Mexico_City', 'es-ES': 'Europe/Madrid', 'en-US': 'America/New_York' };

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
