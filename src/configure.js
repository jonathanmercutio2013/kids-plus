// Setup wizard (ES/EN). Static strings served by the Worker. No inline scripts (strict CSP).
// The client JS below deliberately avoids template literals so it can live inside a JS string.

export const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#5b4bdb"/><circle cx="24" cy="26" r="5" fill="#fff"/><circle cx="40" cy="26" r="5" fill="#fff"/><path d="M20 40c3 5 7 7 12 7s9-2 12-7" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M46 8h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="#ffd34d"/></svg>`;

export const PAGE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kids+ setup</title>
<link rel="icon" href="/logo.svg">
<link rel="stylesheet" href="/assets/app.css">
</head>
<body>
<header>
  <img src="/logo.svg" alt="" width="40" height="40">
  <h1>Kids+ <small>(ES/EN)</small></h1>
  <div class="lang" role="group" aria-label="Language">
    <button type="button" data-setlang="es">Español</button>
    <button type="button" data-setlang="en">English</button>
  </div>
</header>
<main>
  <ol class="steps" aria-hidden="true"><li data-dot="1">1</li><li data-dot="2">2</li><li data-dot="3">3</li><li data-dot="4">4</li><li data-dot="5">5</li></ol>

  <section data-step="1">
    <h2 data-t="s1.title"></h2>
    <p data-t="s1.p1"></p>
    <ul><li data-t="s1.li1"></li><li data-t="s1.li2"></li><li data-t="s1.li3"></li></ul>
    <p class="note" data-t="s1.note"></p>
  </section>

  <section data-step="2" hidden>
    <h2 data-t="s2.title"></h2>
    <p data-t="s2.intro"></p>
    <ol class="howto">
      <li><span data-t="s2.li1"></span> <a href="https://www.themoviedb.org/signup" target="_blank" rel="noopener noreferrer" data-t="s2.link1"></a></li>
      <li><span data-t="s2.li2"></span> <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer" data-t="s2.link"></a></li>
      <li data-t="s2.li3"></li>
      <li data-t="s2.li4"></li>
    </ol>
    <details class="formhelp"><summary data-t="s2.form"></summary>
      <dl>
        <dt data-t="s2.f.type"></dt><dd>Personal</dd>
        <dt data-t="s2.f.name"></dt><dd>Kids+</dd>
        <dt data-t="s2.f.url"></dt><dd id="formUrl"></dd>
        <dt data-t="s2.f.summary"></dt><dd>Personal use: a kid-safe movie and series catalog for my family in Stremio.</dd>
      </dl>
      <p class="note" data-t="s2.f.rest"></p>
    </details>
    <label for="key" data-t="s2.label"></label>
    <div class="row"><input id="key" type="password" autocomplete="off" spellcheck="false" maxlength="1024"><button type="button" id="toggleKey" data-t="s2.show"></button></div>
    <p id="keyStatus" role="status" aria-live="polite"></p>
    <p class="note" data-t="s2.privacy"></p>
  </section>

  <section data-step="3" hidden>
    <h2 data-t="s3.title"></h2>
    <div class="cards" role="radiogroup">
      <label class="card"><input type="radio" name="age" value="0"><b>0+</b><span data-t="age.0"></span></label>
      <label class="card"><input type="radio" name="age" value="6" checked><b>6+</b><span data-t="age.6"></span></label>
      <label class="card"><input type="radio" name="age" value="9"><b>9+</b><span data-t="age.9"></span></label>
      <label class="card"><input type="radio" name="age" value="12"><b>12+</b><span data-t="age.12"></span></label>
    </div>
    <p class="note" data-t="s3.note"></p>
    <h3 data-t="s3.intl"></h3>
    <p class="note" data-t="s3.intlnote"></p>
    <div class="cards" role="radiogroup">
      <label class="card"><input type="radio" name="intl" value="us" checked><b data-t="intl.us"></b><span data-t="intl.us.d"></span></label>
      <label class="card"><input type="radio" name="intl" value="two"><b data-t="intl.two"></b><span data-t="intl.two.d"></span></label>
      <label class="card"><input type="radio" name="intl" value="any"><b data-t="intl.any"></b><span data-t="intl.any.d"></span></label>
    </div>
  </section>

  <section data-step="4" hidden>
    <h2 data-t="s4.title"></h2>
    <div class="cards" role="radiogroup">
      <label class="card"><input type="radio" name="tlang" value="es-MX"><b>Español (Latinoamérica)</b></label>
      <label class="card"><input type="radio" name="tlang" value="es-ES"><b>Español (España)</b></label>
      <label class="card"><input type="radio" name="tlang" value="en-US"><b>English</b></label>
    </div>
  </section>

  <section data-step="5" hidden>
    <h2 data-t="s5.title"></h2>
    <p id="status" role="status"></p>
    <div id="result" hidden>
      <p data-t="s5.ready"></p>
      <div class="row"><input id="manifest" type="text" readonly><button type="button" id="copy" data-t="s5.copy"></button></div>
      <p><a id="installStremio" class="btn" href="#" data-t="s5.stremio"></a></p>
      <p class="note" data-t="s5.nuvio"></p>
      <h3 data-t="next.title"></h3>
      <ol class="howto">
        <li data-t="next.profile"></li>
        <li data-t="next.aio"></li>
        <li data-t="next.subs"></li>
        <li data-t="next.pin"></li>
        <li data-t="next.tmdb"></li>
        <li data-t="next.stremio"></li>
      </ol>
      <p class="note" data-t="s5.keep"></p>
      <p class="donate"><a href="https://ko-fi.com/jonathanmercutio" target="_blank" rel="noopener noreferrer" data-t="s5.donate"></a></p>
    </div>
  </section>

  <nav class="nav">
    <button type="button" id="back" data-t="nav.back"></button>
    <button type="button" id="next" class="primary" data-t="nav.next"></button>
  </nav>
</main>
<footer>
  <p><a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer">TMDB</a> · <span data-t="foot.tmdb"></span></p>
  <p data-t="foot.disclaimer"></p>
  <p><a href="https://github.com/jonathanmercutio2013/kids-plus" id="repo" target="_blank" rel="noopener noreferrer">GitHub</a> · MIT · <a href="https://ko-fi.com/jonathanmercutio" target="_blank" rel="noopener noreferrer" data-t="foot.donate"></a></p>
</footer>
<script src="/assets/app.js"></script>
</body>
</html>`;

export const APP_CSS = `
:root{--bg:#f6f5ff;--fg:#1d1b2f;--muted:#5d5a73;--accent:#5b4bdb;--card:#fff;--line:#dcd8f5}
@media (prefers-color-scheme:dark){:root{--bg:#14131d;--fg:#ecebf5;--muted:#a7a4bd;--card:#1f1d2b;--line:#34314a}}
*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--bg);color:var(--fg)}
header{display:flex;align-items:center;gap:12px;padding:16px 20px;max-width:760px;margin:0 auto}
header h1{font-size:1.4rem;margin:0;flex:1}header small{color:var(--muted);font-weight:400}
.lang button{border:1px solid var(--line);background:var(--card);color:var(--fg);padding:6px 10px;border-radius:8px;cursor:pointer}
.lang button[aria-pressed=true]{border-color:var(--accent);color:var(--accent);font-weight:600}
main{max-width:760px;margin:0 auto;padding:0 20px 24px}
section{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px}
h2{margin-top:0}.note{color:var(--muted);font-size:.92rem}
.steps{display:flex;gap:8px;list-style:none;padding:0;margin:0 0 14px}
.steps li{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--line);color:var(--muted);font-size:.9rem}
.steps li.on{background:var(--accent);border-color:var(--accent);color:#fff}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.card{display:flex;flex-direction:column;gap:4px;border:1px solid var(--line);border-radius:12px;padding:12px;cursor:pointer}
.card:has(input:checked){border-color:var(--accent);box-shadow:0 0 0 2px var(--accent) inset}
.card input{margin:0 0 4px}.card span{color:var(--muted);font-size:.9rem}
.row{display:flex;gap:8px}.row input{flex:1;min-width:0;padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--fg);font-family:ui-monospace,monospace}
button,.btn{border:1px solid var(--line);background:var(--card);color:var(--fg);padding:10px 16px;border-radius:10px;cursor:pointer;font-size:1rem;text-decoration:none;display:inline-block}
.primary,.btn{background:var(--accent);border-color:var(--accent);color:#fff}
.nav{display:flex;justify-content:space-between;margin-top:14px}
#status.err,#keyStatus.err{color:#c62828}
#keyStatus.ok{color:#2e7d32}
.formhelp{margin:.5rem 0 1rem}.formhelp summary{cursor:pointer;font-weight:600}
.formhelp dl{display:grid;grid-template-columns:auto 1fr;gap:.3rem .8rem;margin:.6rem 0}.formhelp dt{font-weight:600}.formhelp dd{margin:0;word-break:break-word}
footer{max-width:760px;margin:0 auto;padding:0 20px 30px;color:var(--muted);font-size:.85rem}
footer a{color:inherit}a{color:var(--accent)}
.donate{margin-top:18px;padding:12px 14px;border:1px dashed var(--line);border-radius:10px}
`;

export const APP_JS = String.raw`
(function () {
  'use strict';
  var T = {
    es: {
      's1.title': 'Bienvenido a Kids+',
      's1.p1': 'Kids+ agrega a Stremio o Nuvio catálogos de películas y series aptos para la edad que elijas, en español o inglés.',
      's1.li1': 'Usa la clasificación oficial de EE. UU. (G, PG, TV-Y, TV-Y7...). Lo que no tiene clasificación queda fuera.',
      's1.li2': 'Excluye lo que TMDB etiqueta como terror o crimen. La búsqueda también está filtrada y, dentro de Kids+, la ficha de un título no apto no se abre.',
      's1.li3': 'Solo da catálogos: para reproducir necesitas un addon de fuentes (te explicamos al final).',
      's1.note': 'Ningún filtro es perfecto. Kids+ ayuda, pero no reemplaza la supervisión de un adulto.',
      's2.title': 'Tu clave gratuita de TMDB',
      's2.intro': 'TMDB es la base de datos de películas de donde salen las carátulas y las clasificaciones. La clave es gratis y se saca una sola vez, en unos 5 minutos.',
      's2.li1': 'Crea una cuenta gratis en TMDB y confirma tu correo.',
      's2.link1': 'Crear cuenta',
      's2.li2': 'Con la sesión iniciada, abre la página de API y pulsa para solicitar una clave. Elige «Developer» y acepta los términos.',
      's2.li3': 'Llena el formulario: no hace falta ser programador. Abajo tienes qué poner.',
      's2.li4': 'Al terminar, copia la «API Key» (32 letras y números) y pégala aquí.',
      's2.link': 'Abrir la página de API',
      's2.form': '¿Qué pongo en el formulario de TMDB?',
      's2.f.type': 'Type of use',
      's2.f.name': 'Application name',
      's2.f.url': 'Application URL',
      's2.f.summary': 'Application summary',
      's2.f.rest': 'El resto (nombre, correo, dirección) son tus datos. TMDB aprueba las claves personales al instante.',
      's2.checking': 'Comprobando tu clave con TMDB...',
      's2.ok': 'Clave válida.',
      's2.label': 'Clave o token de TMDB',
      's2.show': 'Mostrar',
      's2.hide': 'Ocultar',
      's2.privacy': 'El servidor no guarda tu clave: va cifrada dentro de tu enlace de instalación, que debes tratar como una contraseña. Quien opera el servidor podría descifrarla; si prefieres, aloja tu propia copia (es gratis y está explicado en GitHub). Para invalidar un enlace perdido, regenera tu clave en TMDB.',
      's3.title': '¿Para qué edad?',
      'age.0': 'Preescolar. Películas G, series TV-Y. Solo animación e infantil.',
      'age.6': 'Películas G/PG, series TV-Y, TV-Y7, TV-G. Animación, familia, infantil.',
      'age.9': 'Igual que 6+ y series TV-PG. Suma aventura, fantasía y comedia.',
      'age.12': 'Películas hasta PG-13, series hasta TV-14. Excluye terror, crimen y misterio etiquetados en TMDB.',
      's3.note': 'Puedes subir la edad más adelante creando un enlace nuevo con esta misma página.',
      's3.intl': 'Filtro extra con otros países (opcional)',
      's3.intlnote': 'Kids+ usa la clasificación oficial de EE. UU. Algunos títulos tienen esa clasificación pero en otros países son para más edad. Por ejemplo, la serie "Don Jabalí" es TV-PG en EE. UU. (entra en 9+), pero España y Alemania la clasifican para 12 años. Puedes pedir que Kids+ revise también España, México, Alemania y Reino Unido.',
      'intl.us': 'Solo EE. UU.',
      'intl.us.d': 'Como hasta ahora. Es la opción con más títulos.',
      'intl.two': 'Reforzado',
      'intl.two.d': 'Un título no sale si dos de esos países lo clasifican al menos 3 años por encima de la edad elegida. Quita pocas películas (1 a 5 %) y más series (6 a 24 %), como Don Jabalí en 9+ o Padre de Familia en 12+.',
      'intl.any': 'Estricto',
      'intl.any.d': 'Basta con que uno de esos países lo clasifique por encima de la edad elegida. Quita mucho: hasta la mitad de las series, y clásicos como Toy Story en 0+ o Pokémon y Miraculous en 6+.',
      's4.title': 'Idioma de títulos y sinopsis',
      's5.title': 'Listo para instalar',
      's5.working': 'Comprobando tu clave con TMDB...',
      's5.ready': 'Este es tu enlace de instalación:',
      's5.copy': 'Copiar',
      's5.copied': '¡Copiado!',
      's5.stremio': 'Instalar en Stremio',
      's5.nuvio': 'Nuvio: en el perfil de los niños, Configuración → Addons → agregar addon, y pega el enlace.',
      's5.keep': 'Guarda el enlace en un lugar seguro: lo necesitarás para instalarlo en otros dispositivos.',
      'next.title': 'Siguientes pasos para un perfil infantil completo',
      'next.profile': 'Crea un perfil solo para los niños (en Nuvio o Stremio) y deja ahí únicamente Kids+, un addon de fuentes y uno de subtítulos. Quita cualquier otro catálogo: su búsqueda no tiene filtro.',
      'next.aio': 'Fuentes: necesitas un servicio de debrid de pago (Real-Debrid, TorBox, AllDebrid…; desde unos €3 al mes, la guía los compara). Pon su clave en tu propia configuración de AIOStreams. Activa solo "stream" y "subtitles", sin catálogos, y pon tu idioma primero.',
      'next.subs': 'Subtítulos (opcional): OpenSubtitles v3, para cuando algo no esté doblado.',
      'next.pin': 'Pon PIN o contraseña a los perfiles de adultos para que no puedan cambiarse.',
      'next.tmdb': 'Nuvio en TV: en el perfil infantil apaga "Enriquecimiento TMDB" (si no, el reparto y "Más como esto" muestran títulos sin filtrar) y reinicia la app por completo.',
      'next.stremio': 'En Stremio, Cinemeta no se puede desinstalar, pero en el perfil infantil puedes apagar sus filas y su búsqueda en Configuración de contenido. La guía explica cómo.',
      'nav.back': 'Atrás',
      'nav.next': 'Siguiente',
      'nav.create': 'Crear enlace',
      'nav.restart': 'Empezar de nuevo',
      'err.key': 'Escribe una clave válida: 32 caracteres (Clave de la API) o un token que empieza por "eyJ".',
      'err.key-rejected': 'TMDB rechazó la clave. Revisa que la copiaste completa.',
      'err.rate': 'Demasiados intentos. Espera un minuto y vuelve a probar.',
      'err.generic': 'No se pudo crear el enlace. Intenta de nuevo en un momento.',
      'foot.tmdb': 'Este producto usa la API de TMDB pero no está respaldado ni certificado por TMDB.',
      'foot.donate': 'Invítame un café',
      's5.donate': '☕ ¿Te sirvió Kids+? Es gratis y sin anuncios. Si quieres apoyarlo, invítame un café en Ko-fi.',
      'foot.disclaimer': 'Kids+ filtra por clasificación oficial y géneros de TMDB; esos datos pueden tener errores. No guarda tu clave ni registros de peticiones; solo cuenta el uso de forma anónima (evento, edad, idioma, filtro de países, país y hora).'
    },
    en: {
      's1.title': 'Welcome to Kids+',
      's1.p1': 'Kids+ adds age-appropriate movie and series catalogs to Stremio or Nuvio, in English or Spanish.',
      's1.li1': 'Uses official US ratings (G, PG, TV-Y, TV-Y7...). Unrated titles are left out.',
      's1.li2': 'Leaves out what TMDB tags as horror or crime. Search is filtered too and, within Kids+, a title outside the age band will not open.',
      's1.li3': 'Catalogs only: to play titles you need a streams addon (explained at the end).',
      's1.note': 'No filter is perfect. Kids+ helps, but it is not a substitute for adult supervision.',
      's2.title': 'Your free TMDB key',
      's2.intro': 'TMDB is the movie database the posters and ratings come from. The key is free and you get it once, in about 5 minutes.',
      's2.li1': 'Create a free TMDB account and confirm your email.',
      's2.link1': 'Create account',
      's2.li2': 'Signed in, open the API page and click to request a key. Choose "Developer" and accept the terms.',
      's2.li3': 'Fill in the form: you do not need to be a programmer. What to enter is below.',
      's2.li4': 'When done, copy the "API Key" (32 letters and numbers) and paste it here.',
      's2.link': 'Open the API page',
      's2.form': 'What do I enter in the TMDB form?',
      's2.f.type': 'Type of use',
      's2.f.name': 'Application name',
      's2.f.url': 'Application URL',
      's2.f.summary': 'Application summary',
      's2.f.rest': 'The rest (name, email, address) is your own details. TMDB approves personal keys instantly.',
      's2.checking': 'Checking your key with TMDB...',
      's2.ok': 'Valid key.',
      's2.label': 'TMDB key or token',
      's2.show': 'Show',
      's2.hide': 'Hide',
      's2.privacy': 'The server does not store your key: it travels encrypted inside your install link, which you should treat like a password. Whoever runs the server could decrypt it; if you prefer, host your own copy (free, explained on GitHub). To invalidate a lost link, regenerate your key on TMDB.',
      's3.title': 'Which age?',
      'age.0': 'Preschool. G movies, TV-Y series. Animation and kids only.',
      'age.6': 'G/PG movies, TV-Y, TV-Y7, TV-G series. Animation, family, kids.',
      'age.9': 'Same as 6+ plus TV-PG series. Adds adventure, fantasy and comedy.',
      'age.12': 'Movies up to PG-13, series up to TV-14. Leaves out titles TMDB tags as horror, crime or mystery.',
      's3.note': 'You can raise the age later by creating a new link on this same page.',
      's3.intl': 'Extra check with other countries (optional)',
      's3.intlnote': 'Kids+ uses the official US rating. Some titles get that rating but are rated for older kids in other countries. For example, the series "Hogfather" is TV-PG in the US (so it fits 9+), but Spain and Germany rate it 12. You can ask Kids+ to also check Spain, Mexico, Germany and the UK.',
      'intl.us': 'US only',
      'intl.us.d': 'As before. The option with the most titles.',
      'intl.two': 'Reinforced',
      'intl.two.d': 'A title is left out when two of those countries rate it at least 3 years above the chosen age. Removes few movies (1 to 5%) and more series (6 to 24%), such as Hogfather in 9+ or Family Guy in 12+.',
      'intl.any': 'Strict',
      'intl.any.d': 'One of those countries rating it above the chosen age is enough. Removes a lot: up to half the series, and classics like Toy Story in 0+ or Pokémon and Miraculous in 6+.',
      's4.title': 'Language for titles and descriptions',
      's5.title': 'Ready to install',
      's5.working': 'Checking your key with TMDB...',
      's5.ready': 'This is your install link:',
      's5.copy': 'Copy',
      's5.copied': 'Copied!',
      's5.stremio': 'Install in Stremio',
      's5.nuvio': 'Nuvio: on the kids profile, Settings → Addons → add addon, and paste the link.',
      's5.keep': 'Keep the link somewhere safe: you will need it to install on other devices.',
      'next.title': 'Next steps for a complete kids profile',
      'next.profile': 'Create a profile just for the kids (in Nuvio or Stremio) and keep only Kids+, one streams addon and one subtitles addon there. Remove any other catalog: its search is not filtered.',
      'next.aio': 'Streams: you need a paid debrid service (Real-Debrid, TorBox, AllDebrid…; from about €3 a month, the guide compares them). Put its key in your own AIOStreams configuration. Enable only "stream" and "subtitles", no catalogs, and put your language first.',
      'next.subs': 'Subtitles (optional): OpenSubtitles v3, for when something is not dubbed.',
      'next.pin': 'Put a PIN or password on adult profiles so kids cannot switch to them.',
      'next.tmdb': 'Nuvio on TV: on the kids profile turn off "TMDB enrichment" (otherwise cast pages and "More like this" show unfiltered titles) and fully restart the app.',
      'next.stremio': 'In Stremio, Cinemeta cannot be uninstalled, but on the kids profile you can turn off its rows and search in Content settings. The guide explains how.',
      'nav.back': 'Back',
      'nav.next': 'Next',
      'nav.create': 'Create link',
      'nav.restart': 'Start over',
      'err.key': 'Enter a valid key: 32 characters (API Key) or a token starting with "eyJ".',
      'err.key-rejected': 'TMDB rejected the key. Check that you copied all of it.',
      'err.rate': 'Too many attempts. Wait a minute and try again.',
      'err.generic': 'Could not create the link. Please try again in a moment.',
      'foot.tmdb': 'This product uses the TMDB API but is not endorsed or certified by TMDB.',
      'foot.donate': 'Buy me a coffee',
      's5.donate': '☕ Found Kids+ useful? It is free and ad-free. If you want to support it, buy me a coffee on Ko-fi.',
      'foot.disclaimer': 'Kids+ filters by TMDB official ratings and genres; that data can contain mistakes. It keeps no keys or request logs; it only counts usage anonymously (event, age band, language, country filter, country and time).'
    }
  };

  var lang = (navigator.language || 'en').toLowerCase().indexOf('es') === 0 ? 'es' : 'en';
  var step = 1;
  var LAST = 5;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var keyRe = /^([a-f0-9]{32}|eyJ[\w-]+\.[\w-]+\.[\w-]+)$/i;

  function t(k) { return T[lang][k] || k; }

  function render() {
    document.documentElement.lang = lang;
    $$('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    $$('[data-setlang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-setlang') === lang)); });
    $$('section[data-step]').forEach(function (s) { s.hidden = Number(s.getAttribute('data-step')) !== step; });
    $$('[data-dot]').forEach(function (d) { d.classList.toggle('on', Number(d.getAttribute('data-dot')) <= step); });
    $('#back').hidden = step === 1;
    $('#next').hidden = step === LAST && !$('#result').hidden;
    $('#next').textContent = step === 4 ? t('nav.create') : (step === LAST ? t('nav.restart') : t('nav.next'));
    $('#toggleKey').textContent = $('#key').type === 'password' ? t('s2.show') : t('s2.hide');
    var tl = document.querySelector('input[name=tlang]:checked');
    if (!tl) { var def = document.querySelector('input[name=tlang][value="' + (lang === 'es' ? 'es-MX' : 'en-US') + '"]'); if (def) def.checked = true; }
  }

  function setStatus(msg, isErr) {
    var s = $('#status');
    s.textContent = msg;
    s.className = isErr ? 'err' : '';
  }

  function value(name) {
    var el = document.querySelector('input[name=' + name + ']:checked');
    return el ? el.value : null;
  }

  function keyStatus(k, cls) {
    var s = $('#keyStatus');
    s.textContent = k ? t(k) : '';
    s.className = cls || '';
  }

  // Step 2: the key is checked with TMDB before moving on, so a typo shows up here and not at the end.
  var checking = false;
  function checkKey() {
    var key = $('#key').value.trim();
    if (!keyRe.test(key)) { keyStatus('err.key', 'err'); $('#key').focus(); return; }
    if (checking) return;
    checking = true;
    keyStatus('s2.checking');
    fetch('/api/check-key', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: key }) })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); })
      .then(function (res) {
        checking = false;
        if (res.j.ok) { keyStatus('s2.ok', 'ok'); step++; render(); return; }
        if (res.j.err === 'key-rejected' || res.j.err === 'key') { keyStatus('err.key-rejected', 'err'); return; }
        if (res.status === 429) { keyStatus('err.rate', 'err'); return; }
        keyStatus(''); step++; render(); // TMDB unreachable: the key is checked again when the link is made
      })
      .catch(function () { checking = false; keyStatus(''); step++; render(); });
  }

  function create() {
    step = 5; $('#result').hidden = true; render();
    setStatus(t('s5.working'), false);
    var body = JSON.stringify({ key: $('#key').value.trim(), age: Number(value('age')), lang: value('tlang'), intl: value('intl') || 'us' });
    fetch('/api/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); })
      .then(function (res) {
        if (!res.j.ok) {
          var e = res.j.err === 'key-rejected' || res.j.err === 'key' ? 'err.key-rejected' : (res.status === 429 ? 'err.rate' : 'err.generic');
          setStatus(t(e), true);
          return;
        }
        setStatus('', false);
        $('#manifest').value = res.j.manifestUrl;
        $('#installStremio').href = res.j.manifestUrl.replace(/^https?:\/\//, 'stremio://');
        $('#result').hidden = false;
        render();
      })
      .catch(function () { setStatus(t('err.generic'), true); });
  }

  $('#next').addEventListener('click', function () {
    if (step === 2) { checkKey(); return; }
    if (step === 4) { create(); return; }
    if (step === LAST) { step = 1; $('#result').hidden = true; setStatus('', false); render(); return; }
    step++; render();
  });
  $('#back').addEventListener('click', function () { if (step > 1) { step--; $('#result').hidden = true; setStatus('', false); render(); } });
  $('#formUrl').textContent = location.origin;
  $('#key').addEventListener('input', function () { keyStatus(''); });
  $('#toggleKey').addEventListener('click', function () { var k = $('#key'); k.type = k.type === 'password' ? 'text' : 'password'; render(); });
  $('#copy').addEventListener('click', function () {
    var v = $('#manifest').value;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () {
      $('#copy').textContent = t('s5.copied');
      setTimeout(function () { $('#copy').textContent = t('s5.copy'); }, 1500);
    }, function () { $('#manifest').select(); });
  });
  $$('[data-setlang]').forEach(function (b) { b.addEventListener('click', function () { lang = b.getAttribute('data-setlang'); render(); }); });
  render();
})();
`;
