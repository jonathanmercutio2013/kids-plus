// Setup wizard (ES/EN/PT/FR). Static strings served by the Worker. No inline scripts (strict CSP).
// The client JS below deliberately avoids template literals so it can live inside a JS string.

export const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#5b4bdb"/><circle cx="24" cy="26" r="5" fill="#fff"/><circle cx="40" cy="26" r="5" fill="#fff"/><path d="M20 40c3 5 7 7 12 7s9-2 12-7" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M46 8h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="#ffd34d"/></svg>`;

export const PAGE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kids+ · Películas y series para niños por edad · Kids movies & series by age</title>
<meta name="description" content="Kids+: free Stremio addon with kid-safe movie and series catalogs by age (0+, 3+, 6+, 9+, 12+), using official ratings. Español, English, Português, Français.">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Kids+">
<meta property="og:title" content="Kids+ · Películas y series para niños, por edad">
<meta property="og:description" content="Addon gratuito para Stremio: catálogos infantiles por edad (0+, 3+, 6+, 9+, 12+) con clasificación oficial. Free kids catalogs by age · Grátis · Gratuit.">
<meta property="og:url" content="__ORIGIN__/configure">
<meta property="og:image" content="__ORIGIN__/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Kids+: películas y series para niños por edad, 0+ 3+ 6+ 9+ 12+">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/logo.svg">
<link rel="stylesheet" href="/assets/app.css">
</head>
<body>
<header>
  <img src="/logo.svg" alt="" width="40" height="40">
  <h1>Kids+</h1>
  <div class="lang" role="group" aria-label="Language">
    <button type="button" data-setlang="es">Español</button>
    <button type="button" data-setlang="en">English</button>
    <button type="button" data-setlang="pt">Português</button>
    <button type="button" data-setlang="fr">Français</button>
  </div>
</header>
<main>
  <ol class="steps" aria-hidden="true"><li data-dot="1">1</li><li data-dot="2">2</li><li data-dot="3">3</li><li data-dot="4">4</li><li data-dot="5">5</li></ol>

  <section data-step="1">
    <div id="haveLink" class="share" hidden>
      <p data-t="hide.here"></p>
      <p><button type="button" class="openHide primary" data-t="hide.manage"></button> <a class="openCheck" href="#check" data-t="foot.check"></a></p>
    </div>
    <h2 data-t="s1.title"></h2>
    <p data-t="s1.p1"></p>
    <ul><li data-t="s1.li1"></li><li data-t="s1.li2"></li><li data-t="s1.li3"></li></ul>
    <p class="need" data-t="s1.need"></p>
    <p><button type="button" id="start" class="primary big" data-t="s1.start"></button></p>
    <p class="proof" id="proof" hidden></p>
    <p class="note" data-t="s1.note"></p>
    <p><a class="guideLink" href="#" data-t="s1.guide"></a></p>
    <p><a class="openCheck" href="#check" data-t="chk.open"></a></p>
    <div class="notify">
      <h3 data-t="notify.title"></h3>
      <p data-t="notify.p"></p>
      <div class="row"><input type="email" class="nEmail" autocomplete="email" maxlength="254" data-ph="notify.label"><button type="button" class="nBtn primary" data-t="notify.btn"></button></div>
      <label class="nConsentL"><input type="checkbox" class="nConsent"> <span data-t="notify.consent"></span></label>
      <p class="nStatus" role="status" aria-live="polite"></p>
      <p class="note" data-t="notify.privacy"></p>
    </div>
  </section>

  <section data-step="2" hidden>
    <h2 data-t="s2.title"></h2>
    <p data-t="s2.intro"></p>
    <ol class="howto">
      <li><span data-t="s2.li1"></span> <a href="https://www.themoviedb.org/signup" target="_blank" rel="noopener noreferrer" data-mark="tmdbsignup" data-t="s2.link1"></a></li>
      <li><span data-t="s2.li2"></span> <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer" data-mark="tmdbapi" data-t="s2.link"></a></li>
      <li data-t="s2.li3"></li>
      <li data-t="s2.li4"></li>
    </ol>
    <div class="desk"><p data-t="s2.desk"></p><p><span id="deskUrl" class="mono"></span> <button type="button" class="cp" data-t="s2.copy"></button></p></div>
    <details class="formhelp" open><summary data-t="s2.form"></summary>
      <dl>
        <dt data-t="s2.f.type"></dt><dd>Personal</dd>
        <dt data-t="s2.f.name"></dt><dd><span>Kids+</span> <button type="button" class="cp" data-t="s2.copy"></button></dd>
        <dt data-t="s2.f.url"></dt><dd><span id="formUrl"></span> <button type="button" class="cp" data-t="s2.copy"></button></dd>
        <dt data-t="s2.f.summary"></dt><dd><span>Personal use: a kid-safe movie and series catalog for my family in Stremio.</span> <button type="button" class="cp" data-t="s2.copy"></button></dd>
      </dl>
      <p class="note" data-t="s2.f.rest"></p>
    </details>
    <figure class="mock">
      <figcaption data-t="s2.mock"></figcaption>
      <div class="on"><b>API Key</b><code>3f9a0c…7be21d</code><span data-t="s2.mock.key"></span></div>
      <div><b>API Read Access Token</b><code>eyJhbGciOi…</code><span data-t="s2.mock.token"></span></div>
    </figure>
    <label for="key" data-t="s2.label"></label>
    <div class="row"><input id="key" type="text" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="1024"><button type="button" id="toggleKey" data-t="s2.show"></button></div>
    <p id="keyStatus" role="status" aria-live="polite"></p>
    <p class="note" data-t="s2.privacy"></p>
  </section>

  <section data-step="3" hidden>
    <h2 data-t="s3.title"></h2>
    <div class="cards" role="radiogroup">
      <label class="card"><input type="radio" name="age" value="0"><b>0+</b><span data-t="age.0"></span></label>
      <label class="card"><input type="radio" name="age" value="3"><b>3+</b><span data-t="age.3"></span></label>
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
      <label class="card"><input type="radio" name="tlang" value="pt-BR"><b>Português (Brasil)</b></label>
      <label class="card"><input type="radio" name="tlang" value="fr-FR"><b>Français</b></label>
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
      <div class="share">
        <p data-t="s5.tv"></p>
        <p><button type="button" id="makeShort" data-t="s5.tvBtn"></button></p>
        <div id="shortBox" hidden>
          <div class="row"><input id="shortUrl" type="text" readonly><button type="button" id="copyShort" data-t="s5.copy"></button></div>
          <img id="qr" class="qr" alt="QR">
          <p class="note" data-t="s5.tvNote"></p>
        </div>
      </div>
      <p class="note" data-t="s5.keep"></p>
      <p class="proof" data-t="chk.next"></p>
      <div class="kofi">
        <h3 data-t="donate.title"></h3>
        <p data-t="donate.p"></p>
        <p><a class="btn kofiBtn" href="https://ko-fi.com/jonathanmercutio" target="_blank" rel="noopener noreferrer" data-t="donate.btn"></a></p>
      </div>
      <div class="idea"><p data-t="idea.p"></p><p><a class="btn ideaLink" href="/suggest" data-t="idea.btn"></a></p></div>
      <div class="notify">
      <h3 data-t="notify.title"></h3>
      <p data-t="notify.p"></p>
      <div class="row"><input type="email" class="nEmail" autocomplete="email" maxlength="254" data-ph="notify.label"><button type="button" class="nBtn primary" data-t="notify.btn"></button></div>
      <label class="nConsentL"><input type="checkbox" class="nConsent"> <span data-t="notify.consent"></span></label>
      <p class="nStatus" role="status" aria-live="polite"></p>
      <p class="note" data-t="notify.privacy"></p>
    </div>
      <div class="share">
        <p data-t="s5.share"></p>
        <p><button type="button" id="share" data-t="s5.shareBtn"></button> <a class="shareWa" href="#" target="_blank" rel="noopener noreferrer" data-t="s5.wa"></a></p>
        <p class="note" data-t="s5.shareNote"></p>
      </div>
    </div>
  </section>

  <section data-step="6" hidden>
    <h2 data-t="chk.title"></h2>
    <p data-t="chk.intro"></p>
    <h3 data-t="chk.app"></h3>
    <div class="cards" role="radiogroup">
      <label class="card"><input type="radio" name="chkapp" value="stremio"><b>Stremio</b></label>
      <label class="card"><input type="radio" name="chkapp" value="nuvio"><b>Nuvio</b></label>
      <label class="card"><input type="radio" name="chkapp" value="both" checked><b data-t="chk.both"></b></label>
    </div>
    <ul class="checklist">
      <li data-app="both"><label><input type="checkbox" data-chk="profile"><span data-t="next.profile"></span></label></li>
      <li data-app="both"><label><input type="checkbox" data-chk="aio"><span data-t="next.aio"></span></label></li>
      <li data-app="both"><label><input type="checkbox" data-chk="pin"><span data-t="next.pin"></span></label></li>
      <li data-app="stremio"><label><input type="checkbox" data-chk="cinemeta"><span data-t="next.stremio"></span></label></li>
      <li data-app="nuvio"><label><input type="checkbox" data-chk="tmdb"><span data-t="next.tmdb"></span></label></li>
      <li data-app="both"><label><input type="checkbox" data-chk="test"><span data-t="next.test"></span></label></li>
      <li data-app="both"><label><input type="checkbox" data-chk="devices"><span data-t="next.devices"></span></label></li>
    </ul>
    <p id="chkProgress" class="proof" role="status" aria-live="polite"></p>
    <div class="kofi" id="chkKofi" hidden>
      <h3 data-t="donate.title"></h3>
      <p data-t="donate.p"></p>
      <p><a class="btn kofiBtn" href="https://ko-fi.com/jonathanmercutio" target="_blank" rel="noopener noreferrer" data-t="donate.btn"></a></p>
    </div>
    <div class="idea"><p data-t="idea.p"></p><p><a class="btn ideaLink" href="/suggest" data-t="idea.btn"></a></p></div>
    <p class="note" data-t="next.subs"></p>
    <p><a class="guideLink" href="#" data-t="chk.how"></a></p>
  </section>

  <section data-step="7" hidden>
    <h2 data-t="hide.title"></h2>
    <p data-t="hide.intro"></p>
    <div id="hideLinkBox">
      <label for="hideLink" data-t="hide.linkLabel"></label>
      <div class="row"><input id="hideLink" type="password" autocomplete="off" spellcheck="false" maxlength="2200"><button type="button" id="hideOpen" data-t="hide.open"></button></div>
    </div>
    <p id="hideStatus" role="status" aria-live="polite"></p>
    <div id="hideMain" hidden>
      <h3 data-t="hide.listTitle"></h3>
      <ul id="hideList" class="hlist"></ul>
      <label for="hideQ" data-t="hide.searchLabel"></label>
      <div class="row"><input id="hideQ" type="search" maxlength="100"><button type="button" id="hideSearch" data-t="hide.search"></button></div>
      <ul id="hideResults" class="hlist"></ul>
      <p class="note" data-t="hide.note"></p>
    </div>
    <p class="note" data-t="hide.privacy"></p>
  </section>

  <nav class="nav">
    <button type="button" id="back" data-t="nav.back"></button>
    <button type="button" id="next" class="primary" data-t="nav.next"></button>
  </nav>
</main>
<footer>
  <p><a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer"><img class="tmdbLogo" src="/assets/tmdb.svg" alt="TMDB" width="92" height="12"></a> · <span data-t="foot.tmdb"></span></p>
  <p data-t="foot.disclaimer"></p>
  <p><a class="guideLink" href="#" data-t="foot.guide"></a> · <a class="openCheck" href="#check" data-t="foot.check"></a> · <a class="openHide" href="#hide" data-t="hide.foot"></a> · <a id="reportLink" href="/report" data-t="foot.report"></a> · <a class="ideaLink" href="/suggest" data-t="idea.foot"></a></p>
  <p><a href="https://github.com/jonathanmercutio2013/kids-plus" id="repo" target="_blank" rel="noopener noreferrer">GitHub</a> · MIT · <a class="shareWa" href="#" target="_blank" rel="noopener noreferrer" data-t="foot.share"></a> · <a href="https://ko-fi.com/jonathanmercutio" target="_blank" rel="noopener noreferrer" data-t="foot.donate"></a></p>
</footer>
<script src="/assets/app.js"></script>
</body>
</html>`;

export const APP_CSS = `
:root{--bg:#f6f5ff;--fg:#1d1b2f;--muted:#5d5a73;--accent:#5b4bdb;--card:#fff;--line:#dcd8f5}
@media (prefers-color-scheme:dark){:root{--bg:#14131d;--fg:#ecebf5;--muted:#a7a4bd;--card:#1f1d2b;--line:#34314a}}
*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--bg);color:var(--fg)}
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
.need{border-left:4px solid var(--accent);padding:6px 12px}.big{font-size:1.1em;padding:12px 28px}
.nav{display:flex;justify-content:space-between;margin-top:14px}.nav #next{margin-left:auto}
#status.err,#keyStatus.err{color:#c62828}
#keyStatus.ok{color:#2e7d32;font-weight:600}
.cp{padding:2px 10px;font-size:.85rem;border-radius:8px}
.desk{margin:1rem 0;padding:10px 14px;border-left:4px solid #01b4e4;background:var(--bg);border-radius:8px}.desk p{margin:.3rem 0}#deskUrl{word-break:break-all}
.tmdbLogo{height:12px;width:auto;vertical-align:middle}
.mock{margin:1rem 0;padding:12px 14px;border:1px dashed var(--line);border-radius:12px}.mock figcaption{margin-bottom:8px}
.mock div{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;border:1px solid var(--line);border-radius:8px;padding:8px 12px;margin:6px 0;color:var(--muted)}
.mock div.on{border:2px solid var(--accent);color:var(--fg)}.mock .on span{color:var(--accent);font-weight:600}
.formhelp{margin:.5rem 0 1rem}.formhelp summary{cursor:pointer;font-weight:600}
.formhelp dl{display:grid;grid-template-columns:auto 1fr;gap:.3rem .8rem;margin:.6rem 0}.formhelp dt{font-weight:600}.formhelp dd{margin:0;word-break:break-word}
footer{max-width:760px;margin:0 auto;padding:0 20px 30px;color:var(--muted);font-size:.85rem}
footer a{color:inherit}a{color:var(--accent)}
.lang{display:flex;flex-wrap:wrap;gap:6px}
.full{width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--fg);font:inherit}.mono{font-family:ui-monospace,monospace}
.qr{display:block;width:200px;height:200px;background:#fff;border-radius:8px;margin:.5rem 0}
.proof{font-weight:600;color:var(--accent)}
.guide{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 24px;line-height:1.6}
.guide h1{font-size:1.6rem;line-height:1.3}.guide h2{margin-top:1.8rem}.guide img{max-width:100%}
.guide blockquote{margin:1rem 0;padding:.6rem 1rem;border-left:4px solid var(--accent);background:var(--bg);border-radius:6px}
.tablewrap{overflow-x:auto}.guide table{border-collapse:collapse;width:100%;font-size:.92rem}.guide th,.guide td{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}
.guide code{background:var(--bg);padding:1px 4px;border-radius:4px;word-break:break-all}.cta{text-align:center;margin:1rem 0}
header nav.lang a{margin:0 2px}
.share{margin-top:18px;padding:12px 14px;border:1px solid var(--line);border-radius:10px}.share p{margin:.4rem 0}
.checklist{list-style:none;padding:0;margin:1rem 0}.checklist li{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:8px 0}
.checklist label{display:flex;gap:10px;align-items:flex-start;cursor:pointer}.checklist input{margin-top:.3rem;flex:none;width:18px;height:18px}
.checklist li:has(input:checked){border-color:#2e7d32}.checklist li:has(input:checked) span{color:var(--muted)}
.notify{margin-top:20px;padding:16px 18px;border:2px solid var(--accent);border-radius:14px}.notify h3{margin:0 0 .4rem;font-size:1.2rem}
.notify .row input{font-family:inherit}.nConsentL{display:flex;gap:8px;align-items:flex-start;margin:.6rem 0;cursor:pointer}.nConsentL input{margin-top:.3rem}
.nStatus.ok{color:#2e7d32;font-weight:600}.nStatus.err,#hideStatus.err{color:#c62828}
.hlist{list-style:none;padding:0;margin:.6rem 0 1rem}.hlist li{display:flex;justify-content:space-between;align-items:center;gap:10px;border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin:6px 0}
.hlist li button{padding:6px 12px;font-size:.9rem;flex:none}.hlist .meta{color:var(--muted);font-size:.85rem}
.idea{margin-top:18px;padding:12px 16px;border:1px solid var(--line);border-radius:12px}.idea p{margin:6px 0}
.kofi{margin-top:18px;padding:14px 18px;border:2px solid #ff5e5b;border-radius:12px}.kofi h3{margin:0 0 6px}.kofiBtn{background:#ff5e5b;border-color:#ff5e5b;color:#fff;font-size:1.05em;padding:10px 24px;display:inline-block}
`;

export const APP_JS = String.raw`
(function () {
  'use strict';
  var T = {
    es: {
      's1.title': 'Un perfil infantil para Stremio, listo en unos minutos',
      's1.p1': 'Tus hijos ven solo películas y series aptas para su edad. Gratis, sin anuncios y sin crear cuentas.',
      's1.li1': 'Eliges la edad (0+, 3+, 6+, 9+ o 12+) y cada título se revisa uno por uno con su clasificación oficial de EE. UU. Lo que no está clasificado queda fuera.',
      's1.li2': 'Nada de terror ni crimen, y la búsqueda también está filtrada: si un título no es para su edad, no se abre.',
      's1.li3': 'Estrenos recientes, especiales de temporada y, desde las 7 p. m., solo películas tranquilas para antes de dormir.',
      's1.note': 'Ningún filtro es perfecto. Kids+ ayuda, pero no reemplaza la supervisión de un adulto.',
      's1.need': 'Qué necesitas: unos 5 minutos, Stremio o Nuvio, y una clave gratuita de TMDB (no pide tarjeta y te guiamos paso a paso). Para reproducir, tu addon de fuentes de siempre: Kids+ solo pone los catálogos.',
      's1.start': 'Empezar',
      's2.title': 'Tu clave gratuita de TMDB',
      's2.intro': 'Es gratis, no pide tarjeta y se hace una sola vez, en unos 5 minutos. TMDB es la base de datos de donde salen las carátulas y las clasificaciones. ¿Ya tienes una clave? Pégala abajo y listo.',
      's2.desk': '💻 Saca la clave desde un computador: TMDB avisa que su formulario no funciona bien en el celular. Si estás en el celular, copia esta dirección, ábrela en el computador y sigue desde ahí:',
      's2.li1': 'Crea una cuenta gratis en TMDB y confirma tu correo.',
      's2.link1': 'Crear cuenta',
      's2.li2': 'Con la sesión iniciada, abre la página de API y pulsa para solicitar una clave. Elige «Developer» y acepta los términos.',
      's2.li3': 'Llena el formulario: no hace falta ser programador. Abajo tienes qué poner.',
      's2.li4': 'Al terminar, vuelve a esta página, copia la «API Key» y pégala abajo.',
      's2.link': 'Abrir la página de API',
      's2.form': '¿Qué pongo en el formulario de TMDB?',
      's2.f.type': 'Type of use',
      's2.f.name': 'Application name',
      's2.f.url': 'Application URL',
      's2.f.summary': 'Application summary',
      's2.f.rest': 'El resto (nombre, correo, dirección) son tus datos. TMDB aprueba las claves personales al instante.',
      's2.checking': 'Comprobando tu clave con TMDB...',
      's2.ok': '✓ Clave válida. Pulsa «Siguiente».',
      's2.label': 'Clave o token de TMDB',
      's2.show': 'Mostrar',
      's2.hide': 'Ocultar',
      's2.privacy': 'El servidor no guarda tu clave: va cifrada dentro de tu enlace de instalación, que debes tratar como una contraseña. Quien opera el servidor podría descifrarla; si prefieres, aloja tu propia copia (es gratis y está explicado en GitHub). Para invalidar un enlace perdido, regenera tu clave en TMDB.',
      's3.title': '¿Para qué edad?',
      'age.0': 'Los más pequeños. Películas G, series TV-Y. Solo animación e infantil.',
      'age.3': 'Preescolar (3 a 5). Igual que 0+ y series TV-G para todo público, sin TV-Y7.',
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
      'next.tmdb': 'Nuvio (TV, computador y celular): en el perfil infantil apaga "Enriquecimiento TMDB" (si no, el reparto y "Más como esto" muestran títulos sin filtrar) y reinicia la app por completo.',
      'next.stremio': 'En Stremio, Cinemeta no se puede desinstalar, pero en el perfil infantil puedes apagar sus filas y su búsqueda en Configuración de contenido. La guía explica cómo.',
      'notify.title': '📬 ¿Te avisamos de las novedades?',
      'notify.p': 'Déjanos tu correo y te escribimos cuando haya una actualización de Kids+ o algo que debas cambiar en tu app. Es opcional, sin publicidad, y te das de baja con un clic.',
      'notify.label': 'tu@correo.com',
      'notify.consent': 'Acepto recibir correos de Kids+ sobre actualizaciones.',
      'notify.btn': 'Avisarme',
      'notify.ok': '¡Listo! Te avisaremos cuando haya novedades.',
      'notify.bad': 'Revisa el correo: parece incompleto.',
      'notify.needConsent': 'Marca la casilla para aceptar los correos.',
      'notify.privacy': 'Guardamos solo tu correo, el idioma y la fecha. Solo lo usamos para estos avisos y nunca lo vendemos ni lo cedemos.',
      'hide.title': 'Ocultar títulos para tu familia',
      'hide.intro': 'Si un título pasa el filtro pero no quieres que tus hijos lo vean, ocúltalo aquí. Solo afecta a tu instalación (tu enlace), no a otras familias. Si algo no es apto para nadie, usa mejor "Reportar un título".',
      'hide.linkLabel': 'Pega tu enlace de instalación de Kids+ (el largo o el corto):',
      'hide.open': 'Abrir',
      'hide.linkBad': 'No reconocemos ese enlace. Cópialo completo desde la app o desde donde lo guardaste.',
      'hide.listTitle': 'Títulos ocultos',
      'hide.none': 'Todavía no ocultaste ningún título.',
      'hide.searchLabel': 'Busca el título que quieres ocultar:',
      'hide.search': 'Buscar',
      'hide.noResults': 'No encontramos ese título entre lo que tus hijos pueden ver.',
      'hide.hide': 'Ocultar',
      'hide.show': 'Mostrar de nuevo',
      'hide.movie': 'Película',
      'hide.series': 'Serie',
      'hide.note': 'El título deja de aparecer en las filas, en la búsqueda y en su ficha. Puede tardar unos minutos; si sigue apareciendo, cierra y abre la app. Si creas un enlace nuevo, la lista empieza vacía.',
      'hide.privacy': 'Guardamos solo los títulos ocultos, asociados a una huella de tu enlace (no al enlace en sí).',
      'hide.foot': 'Ocultar títulos',
      'hide.here': 'Ya tienes Kids+ instalado con este enlace. Desde aquí puedes ocultar títulos para tu familia o revisar el perfil infantil.',
      'hide.manage': 'Ocultar títulos',
      'proof.removed': '{r} títulos retirados para todos gracias a reportes de padres.',
      'chk.title': 'Revisa que el perfil infantil esté bien cerrado',
      'chk.intro': 'Kids+ filtra sus propias filas y su búsqueda, pero no lo que muestran otros addons ni la app. Marca cada paso cuando lo tengas listo. Lo que marques se guarda solo en este navegador.',
      'chk.app': '¿Dónde lo ven los niños?',
      'chk.both': 'En los dos',
      'chk.progress': '{d} de {n} pasos listos',
      'chk.done': '✅ Perfil bien cerrado. Ningún filtro es perfecto: si algo se cuela, repórtalo desde la ficha del título.',
      'chk.how': '¿No sabes cómo hacer algún paso? La guía para padres lo explica con detalle.',
      'chk.open': '¿Ya instalaste Kids+? Revisa que el perfil infantil esté bien cerrado',
      'chk.next': 'Último paso: revisa que el perfil infantil esté bien cerrado. Toma unos minutos.',
      'nav.check': 'Revisar el perfil infantil',
      'foot.check': 'Revisar mi perfil infantil',
      'next.test': 'Prueba final: en el perfil infantil busca "Deadpool" y "Terrifier"; no debe aparecer nada. Abre una película y revisa que el reparto y "Más como esto" no lleven a títulos para adultos.',
      'next.devices': 'Repite la prueba en cada aparato que usen los niños (TV, tablet, celular, computador): algunas opciones, como el enriquecimiento de TMDB en Nuvio, se guardan en cada aparato.',
      'nav.back': 'Atrás',
      'nav.next': 'Siguiente',
      'nav.create': 'Crear enlace',
      'nav.restart': 'Empezar de nuevo',
      'err.key': 'Eso no parece una clave de TMDB. Busca «API Key» (o «Clave de la API») en la página de API: son 32 letras y números, sin espacios.',
      's2.copy': 'Copiar',
      's2.copied': 'Copiado',
      's2.mock': 'Al final, la página de API de TMDB te muestra dos códigos (ejemplo):',
      's2.mock.key': '← Copia este',
      's2.mock.token': 'Este también sirve',
      'err.key.empty': 'Pega aquí tu clave de TMDB. Si aún no la tienes, sigue los pasos de arriba.',
      'err.key.mail': 'Eso es un correo. Aquí va la «API Key» de TMDB, no tu usuario ni tu contraseña.',
      'err.key.url': 'Eso es un enlace. Abre la página de API y copia el código de 32 letras y números que aparece en «API Key».',
      'err.key.size': 'La clave debe tener 32 caracteres y esta tiene {n}. Cópiala otra vez completa.',
      'err.key.token': 'El token está incompleto. Cópialo entero o, más fácil, copia la «API Key», que es más corta.',
      'err.key-rejected': 'La clave tiene el formato correcto, pero TMDB no la reconoce. Cópiala otra vez desde la página de API.',
      'err.rate': 'Demasiados intentos. Espera un minuto y vuelve a probar.',
      'err.generic': 'No se pudo crear el enlace. Intenta de nuevo en un momento.',
      'foot.tmdb': 'Este sitio usa TMDB y las API de TMDB, pero TMDB no lo respalda, certifica ni aprueba.',
      'foot.donate': '☕ Invítame un café',
      's1.guide': 'Guía para padres: cómo armar un perfil infantil paso a paso',
      'foot.guide': 'Guía para padres',
      'foot.report': 'Reportar un título',
      'idea.p': '💡 ¿Qué más te gustaría que hiciera Kids+? Las mejores ideas vienen de los padres.',
      'idea.btn': 'Sugerir una mejora',
      'idea.foot': 'Sugerir una mejora',
      'proof': 'Ya lo usan más de {n} familias en {c} países.',
      's5.tv': '¿Lo vas a instalar en un TV? Crea un enlace corto: es mucho más fácil de escribir con el control remoto, o escanea el código QR con el celular.',
      's5.tvBtn': 'Crear enlace corto',
      's5.tvNote': 'El enlace corto vale lo mismo que el largo: trátalo como una contraseña. Para crearlo, el servidor guarda tu enlace cifrado (tu clave sigue cifrada dentro).',
      'foot.share': 'Recomendar por WhatsApp',
      's5.share': '¿Conoces a otra familia a la que le sirva? Compárteles esta página (no tu enlace: ese es solo tuyo).',
      's5.shareBtn': 'Recomendar Kids+',
      's5.wa': 'Enviar por WhatsApp',
      's5.shareNote': 'Se comparte solo la página de configuración. Cada familia crea su propio enlace con su propia clave.',
      'share.text': 'Kids+: catálogos de películas y series para niños en Stremio, filtrados por edad. Gratis:',
      'donate.title': '☕ ¿Kids+ te dio tranquilidad?',
      'donate.p': 'Lo hago yo solo, en mis ratos libres, y siempre será gratis y sin anuncios. Si te sirvió, un café me ayuda a seguir mejorándolo y a revisar cada título que reportan los padres.',
      'donate.btn': 'Invitarme un café',
      'foot.disclaimer': 'Kids+ filtra por clasificación oficial y géneros de TMDB; esos datos pueden tener errores. No guarda tu clave ni registros de peticiones; solo cuenta el uso de forma anónima (evento, edad, idioma, filtro de países, país y hora).'
    },
    en: {
      's1.title': 'A kids profile for Stremio, ready in minutes',
      's1.p1': 'Your kids see only movies and series right for their age. Free, no ads, no accounts.',
      's1.li1': 'Pick the age (0+, 3+, 6+, 9+ or 12+) and every title is checked one by one against its official US rating. Unrated titles are left out.',
      's1.li2': 'No horror or crime, and search is filtered too: a title outside the age band will not open.',
      's1.li3': 'Recent releases, seasonal specials and, from 7 p.m., only calm movies for bedtime.',
      's1.note': 'No filter is perfect. Kids+ helps, but it is not a substitute for adult supervision.',
      's1.need': 'What you need: about 5 minutes, Stremio or Nuvio, and a free TMDB key (no card needed, we walk you through it). To play titles, your usual streams addon: Kids+ only adds the catalogs.',
      's1.start': 'Get started',
      's2.title': 'Your free TMDB key',
      's2.intro': 'It is free, needs no card and you do it once, in about 5 minutes. TMDB is the database the posters and ratings come from. Already have a key? Paste it below and you are done.',
      's2.desk': '💻 Get the key on a computer: TMDB says its form does not work well on phones. If you are on a phone, copy this address, open it on a computer and continue there:',
      's2.li1': 'Create a free TMDB account and confirm your email.',
      's2.link1': 'Create account',
      's2.li2': 'Signed in, open the API page and click to request a key. Choose "Developer" and accept the terms.',
      's2.li3': 'Fill in the form: you do not need to be a programmer. What to enter is below.',
      's2.li4': 'When done, come back to this page, copy the "API Key" and paste it below.',
      's2.link': 'Open the API page',
      's2.form': 'What do I enter in the TMDB form?',
      's2.f.type': 'Type of use',
      's2.f.name': 'Application name',
      's2.f.url': 'Application URL',
      's2.f.summary': 'Application summary',
      's2.f.rest': 'The rest (name, email, address) is your own details. TMDB approves personal keys instantly.',
      's2.checking': 'Checking your key with TMDB...',
      's2.ok': '✓ Valid key. Press "Next".',
      's2.label': 'TMDB key or token',
      's2.show': 'Show',
      's2.hide': 'Hide',
      's2.privacy': 'The server does not store your key: it travels encrypted inside your install link, which you should treat like a password. Whoever runs the server could decrypt it; if you prefer, host your own copy (free, explained on GitHub). To invalidate a lost link, regenerate your key on TMDB.',
      's3.title': 'Which age?',
      'age.0': 'The youngest. G movies, TV-Y series. Animation and kids only.',
      'age.3': 'Preschool (3 to 5). Same as 0+ plus TV-G all-ages series, no TV-Y7.',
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
      'next.tmdb': 'Nuvio (TV, computer and phone): on the kids profile turn off "TMDB enrichment" (otherwise cast pages and "More like this" show unfiltered titles) and fully restart the app.',
      'next.stremio': 'In Stremio, Cinemeta cannot be uninstalled, but on the kids profile you can turn off its rows and search in Content settings. The guide explains how.',
      'notify.title': '📬 Want to hear about updates?',
      'notify.p': 'Leave your e-mail and we will write when there is a Kids+ update or something you need to change in your app. Optional, no ads, and you can leave with one click.',
      'notify.label': 'you@email.com',
      'notify.consent': 'I agree to receive e-mails from Kids+ about updates.',
      'notify.btn': 'Notify me',
      'notify.ok': 'Done! We will let you know when there is news.',
      'notify.bad': 'Check the e-mail address: it looks incomplete.',
      'notify.needConsent': 'Tick the box to agree to the e-mails.',
      'notify.privacy': 'We keep only your e-mail, the language and the date. We use it only for these notices and never sell or share it.',
      'hide.title': 'Hide titles for your family',
      'hide.intro': 'If a title passes the filter but you do not want your kids to watch it, hide it here. It only affects your install (your link), not other families. If something is not right for anyone, use "Report a title" instead.',
      'hide.linkLabel': 'Paste your Kids+ install link (long or short):',
      'hide.open': 'Open',
      'hide.linkBad': 'We do not recognise that link. Copy it in full from the app or from where you saved it.',
      'hide.listTitle': 'Hidden titles',
      'hide.none': 'You have not hidden any title yet.',
      'hide.searchLabel': 'Search for the title you want to hide:',
      'hide.search': 'Search',
      'hide.noResults': 'We could not find that title among what your kids can see.',
      'hide.hide': 'Hide',
      'hide.show': 'Show again',
      'hide.movie': 'Movie',
      'hide.series': 'Series',
      'hide.note': 'The title stops showing in rows, in search and on its page. It can take a few minutes; if it still shows, close and reopen the app. If you create a new link, the list starts empty.',
      'hide.privacy': 'We keep only the hidden titles, tied to a fingerprint of your link (not the link itself).',
      'hide.foot': 'Hide titles',
      'hide.here': 'You already have Kids+ installed with this link. From here you can hide titles for your family or check the kids profile.',
      'hide.manage': 'Hide titles',
      'proof.removed': '{r} titles removed for everyone thanks to parents\' reports.',
      'chk.title': 'Check that the kids profile is locked down',
      'chk.intro': 'Kids+ filters its own rows and search, but not what other addons or the app show. Tick each step once it is done. Your ticks are saved only in this browser.',
      'chk.app': 'Where do the kids watch?',
      'chk.both': 'Both',
      'chk.progress': '{d} of {n} steps done',
      'chk.done': '✅ Kids profile locked down. No filter is perfect: if something slips through, report it from the title page.',
      'chk.how': 'Not sure how to do a step? The parents\' guide explains each one in detail.',
      'chk.open': 'Already installed Kids+? Check that the kids profile is locked down',
      'chk.next': 'Last step: check that the kids profile is locked down. It takes a few minutes.',
      'nav.check': 'Check the kids profile',
      'foot.check': 'Check my kids profile',
      'next.test': 'Final test: on the kids profile search for "Deadpool" and "Terrifier"; nothing should come up. Open a movie and check that its cast and "More like this" do not lead to adult titles.',
      'next.devices': 'Repeat the test on every device the kids use (TV, tablet, phone, computer): some options, like TMDB enrichment in Nuvio, are saved per device.',
      'nav.back': 'Back',
      'nav.next': 'Next',
      'nav.create': 'Create link',
      'nav.restart': 'Start over',
      'err.key': 'That does not look like a TMDB key. Look for "API Key" on the API page: 32 letters and numbers, no spaces.',
      's2.copy': 'Copy',
      's2.copied': 'Copied',
      's2.mock': 'At the end, the TMDB API page shows you two codes (example):',
      's2.mock.key': '← Copy this one',
      's2.mock.token': 'This one works too',
      'err.key.empty': 'Paste your TMDB key here. If you do not have one yet, follow the steps above.',
      'err.key.mail': 'That is an email address. This box needs the TMDB "API Key", not your username or password.',
      'err.key.url': 'That is a link. Open the API page and copy the code of 32 letters and numbers shown under "API Key".',
      'err.key.size': 'The key must be 32 characters and this one has {n}. Copy all of it again.',
      'err.key.token': 'The token is incomplete. Copy all of it or, easier, copy the "API Key", which is shorter.',
      'err.key-rejected': 'The key has the right format, but TMDB does not recognize it. Copy it again from the API page.',
      'err.rate': 'Too many attempts. Wait a minute and try again.',
      'err.generic': 'Could not create the link. Please try again in a moment.',
      'foot.tmdb': 'This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.',
      'foot.donate': '☕ Buy me a coffee',
      's1.guide': 'Parents\' guide: set up a kids profile step by step',
      'foot.guide': 'Parents\' guide',
      'foot.report': 'Report a title',
      'idea.p': '💡 What else would you like Kids+ to do? The best ideas come from parents.',
      'idea.btn': 'Suggest an improvement',
      'idea.foot': 'Suggest an improvement',
      'proof': 'Already used by more than {n} families in {c} countries.',
      's5.tv': 'Installing on a TV? Create a short link: much easier to type with a remote, or scan the QR code with your phone.',
      's5.tvBtn': 'Create short link',
      's5.tvNote': 'The short link works just like the long one: treat it like a password. To create it, the server stores your encrypted link (your key stays encrypted inside).',
      'foot.share': 'Share on WhatsApp',
      's5.share': 'Know another family who could use it? Share this page with them (not your link: that one is yours only).',
      's5.shareBtn': 'Recommend Kids+',
      's5.wa': 'Send on WhatsApp',
      's5.shareNote': 'Only the setup page is shared. Each family creates its own link with its own key.',
      'share.text': 'Kids+: kids movie and series catalogs for Stremio, filtered by age. Free:',
      'donate.title': '☕ Did Kids+ give you peace of mind?',
      'donate.p': 'I build it on my own, in my free time, and it will always be free and ad-free. If it helped, a coffee helps me keep improving it and checking every title parents report.',
      'donate.btn': 'Buy me a coffee',
      'foot.disclaimer': 'Kids+ filters by TMDB official ratings and genres; that data can contain mistakes. It keeps no keys or request logs; it only counts usage anonymously (event, age band, language, country filter, country and time).'
    },
    pt: {
      's1.title': 'Um perfil infantil para o Stremio, pronto em poucos minutos',
      's1.p1': 'Seus filhos veem só filmes e séries adequados para a idade. Grátis, sem anúncios e sem criar contas.',
      's1.li1': 'Você escolhe a idade (0+, 3+, 6+, 9+ ou 12+) e cada título é verificado um a um com a classificação oficial dos EUA. O que não tem classificação fica de fora.',
      's1.li2': 'Nada de terror nem crime, e a busca também é filtrada: um título fora da faixa não abre.',
      's1.li3': 'Lançamentos recentes, especiais de temporada e, a partir das 19h, só filmes tranquilos para antes de dormir.',
      's1.note': 'Nenhum filtro é perfeito. O Kids+ ajuda, mas não substitui a supervisão de um adulto.',
      's1.need': 'Do que você precisa: uns 5 minutos, Stremio ou Nuvio, e uma chave gratuita do TMDB (não pede cartão e mostramos passo a passo). Para assistir, o seu addon de fontes de sempre: o Kids+ só adiciona os catálogos.',
      's1.start': 'Começar',
      's2.title': 'Sua chave gratuita do TMDB',
      's2.intro': 'É grátis, não pede cartão e você faz uma única vez, em uns 5 minutos. O TMDB é o banco de dados de onde vêm as capas e as classificações. Já tem uma chave? Cole abaixo e pronto.',
      's2.desk': '💻 Pegue a chave em um computador: o TMDB avisa que o formulário não funciona bem no celular. Se estiver no celular, copie este endereço, abra no computador e continue por lá:',
      's2.li1': 'Crie uma conta grátis no TMDB e confirme seu e-mail.',
      's2.link1': 'Criar conta',
      's2.li2': 'Com a sessão iniciada, abra a página da API e clique para solicitar uma chave. Escolha "Developer" e aceite os termos.',
      's2.li3': 'Preencha o formulário: não precisa ser programador. Abaixo está o que colocar.',
      's2.li4': 'No final, volte a esta página, copie a "API Key" e cole abaixo.',
      's2.link': 'Abrir a página da API',
      's2.form': 'O que eu coloco no formulário do TMDB?',
      's2.f.type': 'Type of use',
      's2.f.name': 'Application name',
      's2.f.url': 'Application URL',
      's2.f.summary': 'Application summary',
      's2.f.rest': 'O resto (nome, e-mail, endereço) são seus dados. O TMDB aprova chaves pessoais na hora.',
      's2.checking': 'Verificando sua chave com o TMDB...',
      's2.ok': '✓ Chave válida. Toque em "Próximo".',
      's2.label': 'Chave ou token do TMDB',
      's2.show': 'Mostrar',
      's2.hide': 'Ocultar',
      's2.privacy': 'O servidor não guarda sua chave: ela vai criptografada dentro do seu link de instalação, que você deve tratar como uma senha. Quem opera o servidor poderia descriptografá-la; se preferir, hospede sua própria cópia (é grátis e está explicado no GitHub). Para invalidar um link perdido, gere uma nova chave no TMDB.',
      's3.title': 'Para qual idade?',
      'age.0': 'Os menores. Filmes G, séries TV-Y. Só animação e infantil.',
      'age.3': 'Pré-escola (3 a 5). Igual a 0+ mais séries TV-G livres, sem TV-Y7.',
      'age.6': 'Filmes G/PG, séries TV-Y, TV-Y7, TV-G. Animação, família, infantil.',
      'age.9': 'Igual a 6+ mais séries TV-PG. Inclui aventura, fantasia e comédia.',
      'age.12': 'Filmes até PG-13, séries até TV-14. Exclui terror, crime e mistério marcados no TMDB.',
      's3.note': 'Você pode aumentar a idade depois criando um novo link nesta mesma página.',
      's3.intl': 'Filtro extra com outros países (opcional)',
      's3.intlnote': 'O Kids+ usa a classificação oficial dos EUA. Alguns títulos têm essa classificação, mas em outros países são para mais velhos. Por exemplo, a série "Hogfather" é TV-PG nos EUA (entra em 9+), mas Espanha e Alemanha a classificam para 12 anos. Você pode pedir que o Kids+ confira também Espanha, México, Alemanha e Reino Unido.',
      'intl.us': 'Só EUA',
      'intl.us.d': 'Como sempre. É a opção com mais títulos.',
      'intl.two': 'Reforçado',
      'intl.two.d': 'Um título não aparece se dois desses países o classificam pelo menos 3 anos acima da idade escolhida. Tira poucos filmes (1 a 5%) e mais séries (6 a 24%), como Hogfather em 9+ ou Uma Família da Pesada em 12+.',
      'intl.any': 'Rígido',
      'intl.any.d': 'Basta um desses países classificá-lo acima da idade escolhida. Tira muito: até metade das séries, e clássicos como Toy Story em 0+ ou Pokémon e Miraculous em 6+.',
      's4.title': 'Idioma dos títulos e sinopses',
      's5.title': 'Pronto para instalar',
      's5.working': 'Verificando sua chave com o TMDB...',
      's5.ready': 'Este é o seu link de instalação:',
      's5.copy': 'Copiar',
      's5.copied': 'Copiado!',
      's5.stremio': 'Instalar no Stremio',
      's5.nuvio': 'Nuvio: no perfil das crianças, Configurações → Addons → adicionar addon, e cole o link.',
      's5.keep': 'Guarde o link em um lugar seguro: você vai precisar dele para instalar em outros aparelhos.',
      'next.title': 'Próximos passos para um perfil infantil completo',
      'next.profile': 'Crie um perfil só para as crianças (no Nuvio ou no Stremio) e deixe nele apenas o Kids+, um addon de fontes e um de legendas. Tire qualquer outro catálogo: a busca dele não tem filtro.',
      'next.aio': 'Fontes: você precisa de um serviço de debrid pago (Real-Debrid, TorBox, AllDebrid…; a partir de uns €3 por mês, o guia compara). Coloque a chave dele na sua própria configuração do AIOStreams. Ative só "stream" e "subtitles", sem catálogos, e coloque seu idioma primeiro.',
      'next.subs': 'Legendas (opcional): OpenSubtitles v3, para quando algo não estiver dublado.',
      'next.pin': 'Coloque PIN ou senha nos perfis de adultos para que as crianças não possam trocar.',
      'next.tmdb': 'Nuvio (TV, computador e celular): no perfil infantil desligue "Enriquecimento TMDB" (senão o elenco e "Mais como este" mostram títulos sem filtro) e reinicie o app por completo.',
      'next.stremio': 'No Stremio, o Cinemeta não pode ser desinstalado, mas no perfil infantil você pode desligar as fileiras e a busca dele em Configurações de conteúdo. O guia explica como.',
      'notify.title': '📬 Quer saber das novidades?',
      'notify.p': 'Deixe seu e-mail e escrevemos quando houver uma atualização do Kids+ ou algo que você precise mudar no app. É opcional, sem publicidade, e você cancela com um clique.',
      'notify.label': 'voce@email.com',
      'notify.consent': 'Aceito receber e-mails do Kids+ sobre atualizações.',
      'notify.btn': 'Avise-me',
      'notify.ok': 'Pronto! Vamos avisar quando houver novidades.',
      'notify.bad': 'Confira o e-mail: parece incompleto.',
      'notify.needConsent': 'Marque a caixa para aceitar os e-mails.',
      'notify.privacy': 'Guardamos só seu e-mail, o idioma e a data. Usamos apenas para estes avisos e nunca vendemos nem cedemos.',
      'hide.title': 'Ocultar títulos para sua família',
      'hide.intro': 'Se um título passa pelo filtro mas você não quer que seus filhos assistam, oculte aqui. Só afeta a sua instalação (seu link), não outras famílias. Se algo não serve para ninguém, use "Denunciar um título".',
      'hide.linkLabel': 'Cole seu link de instalação do Kids+ (o longo ou o curto):',
      'hide.open': 'Abrir',
      'hide.linkBad': 'Não reconhecemos esse link. Copie-o completo do app ou de onde você o guardou.',
      'hide.listTitle': 'Títulos ocultos',
      'hide.none': 'Você ainda não ocultou nenhum título.',
      'hide.searchLabel': 'Busque o título que quer ocultar:',
      'hide.search': 'Buscar',
      'hide.noResults': 'Não encontramos esse título entre o que seus filhos podem ver.',
      'hide.hide': 'Ocultar',
      'hide.show': 'Mostrar de novo',
      'hide.movie': 'Filme',
      'hide.series': 'Série',
      'hide.note': 'O título deixa de aparecer nas fileiras, na busca e na página dele. Pode levar alguns minutos; se continuar aparecendo, feche e abra o app. Se você criar um link novo, a lista começa vazia.',
      'hide.privacy': 'Guardamos só os títulos ocultos, associados a uma impressão digital do seu link (não ao link em si).',
      'hide.foot': 'Ocultar títulos',
      'hide.here': 'Você já tem o Kids+ instalado com este link. Daqui você pode ocultar títulos para sua família ou conferir o perfil infantil.',
      'hide.manage': 'Ocultar títulos',
      'proof.removed': '{r} títulos retirados para todos graças a denúncias de pais.',
      'chk.title': 'Confira se o perfil infantil está bem fechado',
      'chk.intro': 'O Kids+ filtra as próprias fileiras e a busca, mas não o que outros addons ou o app mostram. Marque cada passo quando estiver pronto. O que você marcar fica salvo só neste navegador.',
      'chk.app': 'Onde as crianças assistem?',
      'chk.both': 'Nos dois',
      'chk.progress': '{d} de {n} passos prontos',
      'chk.done': '✅ Perfil bem fechado. Nenhum filtro é perfeito: se algo escapar, denuncie pela página do título.',
      'chk.how': 'Não sabe como fazer algum passo? O guia para pais explica cada um em detalhe.',
      'chk.open': 'Já instalou o Kids+? Confira se o perfil infantil está bem fechado',
      'chk.next': 'Último passo: confira se o perfil infantil está bem fechado. Leva alguns minutos.',
      'nav.check': 'Conferir o perfil infantil',
      'foot.check': 'Conferir meu perfil infantil',
      'next.test': 'Teste final: no perfil infantil busque "Deadpool" e "Terrifier"; nada deve aparecer. Abra um filme e confira se o elenco e "Mais como este" não levam a títulos adultos.',
      'next.devices': 'Repita o teste em cada aparelho que as crianças usam (TV, tablet, celular, computador): algumas opções, como o enriquecimento do TMDB no Nuvio, ficam salvas em cada aparelho.',
      'nav.back': 'Voltar',
      'nav.next': 'Próximo',
      'nav.create': 'Criar link',
      'nav.restart': 'Começar de novo',
      'err.key': 'Isso não parece uma chave do TMDB. Procure "API Key" na página da API: são 32 letras e números, sem espaços.',
      's2.copy': 'Copiar',
      's2.copied': 'Copiado',
      's2.mock': 'No final, a página da API do TMDB mostra dois códigos (exemplo):',
      's2.mock.key': '← Copie este',
      's2.mock.token': 'Este também serve',
      'err.key.empty': 'Cole aqui sua chave do TMDB. Se ainda não tem, siga os passos acima.',
      'err.key.mail': 'Isso é um e-mail. Aqui vai a "API Key" do TMDB, não seu usuário nem sua senha.',
      'err.key.url': 'Isso é um link. Abra a página da API e copie o código de 32 letras e números que aparece em "API Key".',
      'err.key.size': 'A chave deve ter 32 caracteres e esta tem {n}. Copie de novo, inteira.',
      'err.key.token': 'O token está incompleto. Copie inteiro ou, mais fácil, copie a "API Key", que é mais curta.',
      'err.key-rejected': 'A chave tem o formato certo, mas o TMDB não a reconhece. Copie de novo na página da API.',
      'err.rate': 'Muitas tentativas. Espere um minuto e tente de novo.',
      'err.generic': 'Não foi possível criar o link. Tente de novo em um momento.',
      'foot.tmdb': 'Este site usa o TMDB e as APIs do TMDB, mas não é endossado, certificado nem aprovado pelo TMDB.',
      'foot.donate': '☕ Me pague um café',
      's1.guide': 'Guia para pais: como montar um perfil infantil passo a passo',
      'foot.guide': 'Guia para pais',
      'foot.report': 'Denunciar um título',
      'idea.p': '💡 O que mais você gostaria que o Kids+ fizesse? As melhores ideias vêm dos pais.',
      'idea.btn': 'Sugerir uma melhoria',
      'idea.foot': 'Sugerir uma melhoria',
      'proof': 'Já usado por mais de {n} famílias em {c} países.',
      's5.tv': 'Vai instalar numa TV? Crie um link curto: é muito mais fácil de digitar com o controle remoto, ou escaneie o QR code com o celular.',
      's5.tvBtn': 'Criar link curto',
      's5.tvNote': 'O link curto vale o mesmo que o longo: trate-o como uma senha. Para criá-lo, o servidor guarda seu link criptografado (sua chave continua criptografada dentro).',
      'foot.share': 'Recomendar pelo WhatsApp',
      's5.share': 'Conhece outra família que pode gostar? Compartilhe esta página com ela (não o seu link: ele é só seu).',
      's5.shareBtn': 'Recomendar o Kids+',
      's5.wa': 'Enviar pelo WhatsApp',
      's5.shareNote': 'Só a página de configuração é compartilhada. Cada família cria o próprio link com a própria chave.',
      'share.text': 'Kids+: catálogos de filmes e séries para crianças no Stremio, filtrados por idade. Grátis:',
      'donate.title': '☕ O Kids+ te deu tranquilidade?',
      'donate.p': 'Eu faço sozinho, no meu tempo livre, e ele sempre será grátis e sem anúncios. Se ajudou, um café me ajuda a continuar melhorando e a revisar cada título que os pais denunciam.',
      'donate.btn': 'Me pague um café',
      'foot.disclaimer': 'O Kids+ filtra pela classificação oficial e pelos gêneros do TMDB; esses dados podem ter erros. Não guarda sua chave nem registros de pedidos; só conta o uso de forma anônima (evento, idade, idioma, filtro de países, país e hora).'
    },
    fr: {
      's1.title': 'Un profil enfant pour Stremio, prêt en quelques minutes',
      's1.p1': 'Vos enfants ne voient que des films et séries adaptés à leur âge. Gratuit, sans publicité, sans compte.',
      's1.li1': 'Vous choisissez l’âge (0+, 3+, 6+, 9+ ou 12+) et chaque titre est vérifié un par un avec sa classification officielle américaine. Les titres non classés sont exclus.',
      's1.li2': 'Ni horreur ni crime, et la recherche est filtrée aussi : un titre hors tranche d’âge ne s’ouvre pas.',
      's1.li3': 'Nouveautés, spéciaux de saison et, dès 19 h, uniquement des films calmes avant de dormir.',
      's1.note': 'Aucun filtre n’est parfait. Kids+ aide, mais ne remplace pas la surveillance d’un adulte.',
      's1.need': 'Ce qu’il vous faut : environ 5 minutes, Stremio ou Nuvio, et une clé TMDB gratuite (sans carte bancaire, on vous guide pas à pas). Pour lire, votre addon de sources habituel : Kids+ ajoute seulement les catalogues.',
      's1.start': 'Commencer',
      's2.title': 'Votre clé TMDB gratuite',
      's2.intro': 'C’est gratuit, sans carte bancaire, et à faire une seule fois, en 5 minutes environ. TMDB est la base de données d’où viennent les affiches et les classifications. Vous avez déjà une clé ? Collez-la ci-dessous, c’est tout.',
      's2.desk': '💻 Obtenez la clé sur un ordinateur : TMDB indique que son formulaire fonctionne mal sur téléphone. Si vous êtes sur téléphone, copiez cette adresse, ouvrez-la sur un ordinateur et continuez là-bas :',
      's2.li1': 'Créez un compte TMDB gratuit et confirmez votre e-mail.',
      's2.link1': 'Créer un compte',
      's2.li2': 'Une fois connecté, ouvrez la page API et cliquez pour demander une clé. Choisissez « Developer » et acceptez les conditions.',
      's2.li3': 'Remplissez le formulaire : pas besoin d’être développeur. Quoi mettre est indiqué ci-dessous.',
      's2.li4': 'À la fin, revenez sur cette page, copiez la « API Key » et collez-la ci-dessous.',
      's2.link': 'Ouvrir la page API',
      's2.form': 'Que mettre dans le formulaire TMDB ?',
      's2.f.type': 'Type of use',
      's2.f.name': 'Application name',
      's2.f.url': 'Application URL',
      's2.f.summary': 'Application summary',
      's2.f.rest': 'Le reste (nom, e-mail, adresse) correspond à vos informations. TMDB approuve les clés personnelles immédiatement.',
      's2.checking': 'Vérification de votre clé auprès de TMDB...',
      's2.ok': '✓ Clé valide. Appuyez sur « Suivant ».',
      's2.label': 'Clé ou jeton TMDB',
      's2.show': 'Afficher',
      's2.hide': 'Masquer',
      's2.privacy': 'Le serveur ne conserve pas votre clé : elle est chiffrée dans votre lien d’installation, à traiter comme un mot de passe. Celui qui gère le serveur pourrait la déchiffrer ; si vous préférez, hébergez votre propre copie (gratuit, expliqué sur GitHub). Pour invalider un lien perdu, régénérez votre clé sur TMDB.',
      's3.title': 'Pour quel âge ?',
      'age.0': 'Les tout-petits. Films G, séries TV-Y. Animation et jeunesse uniquement.',
      'age.3': 'Maternelle (3 à 5 ans). Comme 0+ avec les séries TV-G tous publics, sans TV-Y7.',
      'age.6': 'Films G/PG, séries TV-Y, TV-Y7, TV-G. Animation, famille, jeunesse.',
      'age.9': 'Comme 6+ avec les séries TV-PG. Ajoute aventure, fantastique et comédie.',
      'age.12': 'Films jusqu’à PG-13, séries jusqu’à TV-14. Exclut l’horreur, le crime et le mystère selon TMDB.',
      's3.note': 'Vous pourrez augmenter l’âge plus tard en créant un nouveau lien sur cette même page.',
      's3.intl': 'Contrôle supplémentaire avec d’autres pays (facultatif)',
      's3.intlnote': 'Kids+ utilise la classification officielle américaine. Certains titres l’obtiennent mais sont classés pour plus âgés ailleurs. Par exemple, la série « Les Contes du Disque-monde : Le Père Porcher » est TV-PG aux États-Unis (donc 9+), mais l’Espagne et l’Allemagne la classent 12 ans. Vous pouvez demander à Kids+ de vérifier aussi l’Espagne, le Mexique, l’Allemagne et le Royaume-Uni.',
      'intl.us': 'États-Unis seulement',
      'intl.us.d': 'Comme avant. L’option avec le plus de titres.',
      'intl.two': 'Renforcé',
      'intl.two.d': 'Un titre est exclu si deux de ces pays le classent au moins 3 ans au-dessus de l’âge choisi. Retire peu de films (1 à 5 %) et plus de séries (6 à 24 %), comme Le Père Porcher en 9+ ou Les Griffin en 12+.',
      'intl.any': 'Strict',
      'intl.any.d': 'Il suffit qu’un de ces pays le classe au-dessus de l’âge choisi. Retire beaucoup : jusqu’à la moitié des séries, et des classiques comme Toy Story en 0+ ou Pokémon et Miraculous en 6+.',
      's4.title': 'Langue des titres et résumés',
      's5.title': 'Prêt à installer',
      's5.working': 'Vérification de votre clé auprès de TMDB...',
      's5.ready': 'Voici votre lien d’installation :',
      's5.copy': 'Copier',
      's5.copied': 'Copié !',
      's5.stremio': 'Installer dans Stremio',
      's5.nuvio': 'Nuvio : dans le profil des enfants, Paramètres → Addons → ajouter un addon, et collez le lien.',
      's5.keep': 'Gardez le lien en lieu sûr : il vous servira pour installer sur d’autres appareils.',
      'next.title': 'Étapes suivantes pour un profil enfant complet',
      'next.profile': 'Créez un profil réservé aux enfants (dans Nuvio ou Stremio) avec seulement Kids+, un addon de sources et un de sous-titres. Retirez tout autre catalogue : sa recherche n’est pas filtrée.',
      'next.aio': 'Sources : il faut un service debrid payant (Real-Debrid, TorBox, AllDebrid… ; à partir d’environ 3 € par mois, le guide les compare). Mettez sa clé dans votre propre configuration AIOStreams. Activez seulement « stream » et « subtitles », sans catalogues, et mettez votre langue en premier.',
      'next.subs': 'Sous-titres (facultatif) : OpenSubtitles v3, quand un titre n’est pas doublé.',
      'next.pin': 'Mettez un code PIN ou un mot de passe sur les profils adultes pour que les enfants ne puissent pas changer.',
      'next.tmdb': 'Nuvio (TV, ordinateur et téléphone) : dans le profil enfant, désactivez « Enrichissement TMDB » (sinon la distribution et « Plus comme ça » montrent des titres non filtrés) et redémarrez complètement l’app.',
      'next.stremio': 'Dans Stremio, Cinemeta ne peut pas être désinstallé, mais dans le profil enfant vous pouvez désactiver ses rangées et sa recherche dans les paramètres de contenu. Le guide explique comment.',
      'notify.title': '📬 Être prévenu des nouveautés ?',
      'notify.p': 'Laissez votre e-mail et nous vous écrirons lors d’une mise à jour de Kids+ ou si vous devez changer quelque chose dans votre application. Facultatif, sans publicité, désinscription en un clic.',
      'notify.label': 'vous@email.com',
      'notify.consent': 'J’accepte de recevoir des e-mails de Kids+ sur les mises à jour.',
      'notify.btn': 'Me prévenir',
      'notify.ok': 'C’est fait ! Nous vous préviendrons des nouveautés.',
      'notify.bad': 'Vérifiez l’adresse : elle semble incomplète.',
      'notify.needConsent': 'Cochez la case pour accepter les e-mails.',
      'notify.privacy': 'Nous gardons seulement votre e-mail, la langue et la date. Il ne sert qu’à ces annonces et n’est jamais vendu ni cédé.',
      'hide.title': 'Masquer des titres pour votre famille',
      'hide.intro': 'Si un titre passe le filtre mais que vous ne voulez pas que vos enfants le regardent, masquez-le ici. Cela ne concerne que votre installation (votre lien), pas les autres familles. Si un titre ne convient à personne, utilisez plutôt « Signaler un titre ».',
      'hide.linkLabel': 'Collez votre lien d’installation Kids+ (long ou court) :',
      'hide.open': 'Ouvrir',
      'hide.linkBad': 'Nous ne reconnaissons pas ce lien. Copiez-le en entier depuis l’application ou là où vous l’avez gardé.',
      'hide.listTitle': 'Titres masqués',
      'hide.none': 'Vous n’avez encore masqué aucun titre.',
      'hide.searchLabel': 'Cherchez le titre à masquer :',
      'hide.search': 'Chercher',
      'hide.noResults': 'Nous ne trouvons pas ce titre parmi ce que vos enfants peuvent voir.',
      'hide.hide': 'Masquer',
      'hide.show': 'Afficher à nouveau',
      'hide.movie': 'Film',
      'hide.series': 'Série',
      'hide.note': 'Le titre disparaît des rangées, de la recherche et de sa fiche. Cela peut prendre quelques minutes ; s’il apparaît encore, fermez et rouvrez l’application. Avec un nouveau lien, la liste repart de zéro.',
      'hide.privacy': 'Nous gardons seulement les titres masqués, liés à une empreinte de votre lien (pas au lien lui-même).',
      'hide.foot': 'Masquer des titres',
      'hide.here': 'Kids+ est déjà installé avec ce lien. Ici, vous pouvez masquer des titres pour votre famille ou vérifier le profil enfant.',
      'hide.manage': 'Masquer des titres',
      'proof.removed': '{r} titres retirés pour tous grâce aux signalements des parents.',
      'chk.title': 'Vérifiez que le profil enfant est bien verrouillé',
      'chk.intro': 'Kids+ filtre ses propres rangées et sa recherche, mais pas ce qu\'affichent les autres addons ou l\'application. Cochez chaque étape une fois faite. Vos cases sont enregistrées uniquement dans ce navigateur.',
      'chk.app': 'Où les enfants regardent-ils ?',
      'chk.both': 'Les deux',
      'chk.progress': '{d} étapes faites sur {n}',
      'chk.done': '✅ Profil enfant bien verrouillé. Aucun filtre n\'est parfait : si quelque chose passe, signalez-le depuis la fiche du titre.',
      'chk.how': 'Vous ne savez pas faire une étape ? Le guide pour les parents les explique en détail.',
      'chk.open': 'Kids+ déjà installé ? Vérifiez que le profil enfant est bien verrouillé',
      'chk.next': 'Dernière étape : vérifiez que le profil enfant est bien verrouillé. Cela prend quelques minutes.',
      'nav.check': 'Vérifier le profil enfant',
      'foot.check': 'Vérifier mon profil enfant',
      'next.test': 'Test final : dans le profil enfant, cherchez « Deadpool » et « Terrifier » ; rien ne doit apparaître. Ouvrez un film et vérifiez que la distribution et « Plus comme ça » ne mènent pas à des titres pour adultes.',
      'next.devices': 'Refaites le test sur chaque appareil des enfants (TV, tablette, téléphone, ordinateur) : certaines options, comme l\'enrichissement TMDB dans Nuvio, sont enregistrées par appareil.',
      'nav.back': 'Retour',
      'nav.next': 'Suivant',
      'nav.create': 'Créer le lien',
      'nav.restart': 'Recommencer',
      'err.key': 'Cela ne ressemble pas à une clé TMDB. Cherchez « API Key » sur la page API : 32 lettres et chiffres, sans espaces.',
      's2.copy': 'Copier',
      's2.copied': 'Copié',
      's2.mock': 'À la fin, la page API de TMDB affiche deux codes (exemple) :',
      's2.mock.key': '← Copiez celui-ci',
      's2.mock.token': 'Celui-ci marche aussi',
      'err.key.empty': 'Collez ici votre clé TMDB. Si vous n’en avez pas encore, suivez les étapes ci-dessus.',
      'err.key.mail': 'C’est une adresse e-mail. Ici, il faut la « API Key » de TMDB, pas votre identifiant ni votre mot de passe.',
      'err.key.url': 'C’est un lien. Ouvrez la page API et copiez le code de 32 lettres et chiffres affiché sous « API Key ».',
      'err.key.size': 'La clé doit comporter 32 caractères et celle-ci en a {n}. Copiez-la à nouveau en entier.',
      'err.key.token': 'Le jeton est incomplet. Copiez-le en entier ou, plus simple, copiez la « API Key », plus courte.',
      'err.key-rejected': 'Le format est correct, mais TMDB ne reconnaît pas cette clé. Copiez-la à nouveau depuis la page API.',
      'err.rate': 'Trop de tentatives. Attendez une minute et réessayez.',
      'err.generic': 'Impossible de créer le lien. Réessayez dans un instant.',
      'foot.tmdb': 'Ce site utilise TMDB et les API de TMDB, mais n’est ni soutenu, ni certifié, ni approuvé par TMDB.',
      'foot.donate': '☕ Offrez-moi un café',
      's1.guide': 'Guide pour les parents : créer un profil enfant pas à pas',
      'foot.guide': 'Guide pour les parents',
      'foot.report': 'Signaler un titre',
      'idea.p': '💡 Qu’aimeriez-vous de plus dans Kids+ ? Les meilleures idées viennent des parents.',
      'idea.btn': 'Suggérer une amélioration',
      'idea.foot': 'Suggérer une amélioration',
      'proof': 'Déjà utilisé par plus de {n} familles dans {c} pays.',
      's5.tv': 'Vous installez sur une TV ? Créez un lien court : bien plus simple à taper avec la télécommande, ou scannez le QR code avec votre téléphone.',
      's5.tvBtn': 'Créer un lien court',
      's5.tvNote': 'Le lien court vaut autant que le long : traitez-le comme un mot de passe. Pour le créer, le serveur conserve votre lien chiffré (votre clé reste chiffrée à l\u2019intérieur).',
      'foot.share': 'Partager sur WhatsApp',
      's5.share': 'Vous connaissez une autre famille que ça pourrait aider ? Partagez-lui cette page (pas votre lien : il est à vous seul).',
      's5.shareBtn': 'Recommander Kids+',
      's5.wa': 'Envoyer sur WhatsApp',
      's5.shareNote': 'Seule la page de configuration est partagée. Chaque famille crée son propre lien avec sa propre clé.',
      'share.text': 'Kids+ : catalogues de films et séries pour enfants dans Stremio, filtrés par âge. Gratuit :',
      'donate.title': '☕ Kids+ vous a rassuré ?',
      'donate.p': 'Je le développe seul, sur mon temps libre, et il restera toujours gratuit et sans publicité. S’il vous a aidé, un café m’aide à continuer à l’améliorer et à vérifier chaque titre signalé par les parents.',
      'donate.btn': 'Offrez-moi un café',
      'foot.disclaimer': 'Kids+ filtre selon la classification officielle et les genres TMDB ; ces données peuvent contenir des erreurs. Il ne conserve ni votre clé ni de journaux de requêtes ; il compte seulement l’usage de façon anonyme (événement, âge, langue, filtre de pays, pays et heure).'
    }
  };

  var nav = (navigator.language || 'en').toLowerCase().slice(0, 2);
  var lang = T[nav] ? nav : 'en';
  var DEFAULT_TLANG = { es: 'es-MX', en: 'en-US', pt: 'pt-BR', fr: 'fr-FR' };
  var SHARE_URL = location.origin + '/configure?ref=share';
  var WA_URL = location.origin + '/configure?ref=whatsapp';
  // Where this visit came from, sent with the new link (only a short tag or the referring site's name is kept).
  var REF = location.pathname === '/configure' ? (new URLSearchParams(location.search).get('ref') || '') : 'reconfigure';
  var GUIDES = { es: '/es/guia-perfil-infantil-stremio', en: '/en/kids-profile-stremio-guide', pt: '/pt/perfil-infantil-stremio', fr: '/fr/profil-enfant-stremio' };
  var families = null;
  var step = 1;
  var LAST = 5; // step 6 is the profile checklist, after the link (or opened directly from #check)
  var CHECK = 6;
  var HIDE = 7; // hidden titles for this family's link
  // Opened from the app's Configure button, the page path carries the family's link: /<link>/configure or /i/<code>/configure.
  var pm = location.pathname.match(/^\/(i\/[a-z0-9]{8}|[\w-]{20,2048})\/configure$/);
  var LINK = pm ? pm[1] : '';
  var chk = { app: 'both', done: {} };
  try { var saved = JSON.parse(localStorage.getItem('kidsplus-check') || 'null'); if (saved && saved.done) chk = saved; } catch (e) {}
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var keyRe = /^([a-f0-9]{32}|eyJ[\w-]+\.[\w-]+\.[\w-]+)$/i;
  // Setup funnel: which step a visit reached (step number or button name only). Not sent when reconfiguring.
  var marked = {};
  function mark(s) {
    if (REF === 'reconfigure' || marked[s]) return;
    marked[s] = 1;
    try { fetch('/api/step', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ s: s, lang: lang }) }).catch(function () {}); } catch (e) {}
  }

  function t(k) { return T[lang][k] || k; }

  function render() {
    document.documentElement.lang = lang;
    $$('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    $$('[data-setlang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-setlang') === lang)); });
    $$('section[data-step]').forEach(function (s) { s.hidden = Number(s.getAttribute('data-step')) !== step; });
    if (step > 1) mark('s' + step);
    try { if (step === 2) sessionStorage.setItem('kidsplus-step', '2'); else sessionStorage.removeItem('kidsplus-step'); } catch (e) {}
    $$('[data-dot]').forEach(function (d) { d.classList.toggle('on', Number(d.getAttribute('data-dot')) <= step); });
    $('#back').hidden = step === 1;
    var ready = !$('#result').hidden;
    $('#next').hidden = step === CHECK || step === HIDE;
    $('#haveLink').hidden = !LINK;
    $('#hideLinkBox').hidden = !!LINK && !$('#hideMain').hidden;
    $$('[data-ph]').forEach(function (el) { el.placeholder = t(el.getAttribute('data-ph')); el.setAttribute('aria-label', t(el.getAttribute('data-ph'))); });
    $('#next').textContent = step === 4 ? t('nav.create') : (step === LAST ? (ready ? t('nav.check') : t('nav.restart')) : t('nav.next'));
    renderCheck();
    var wa = 'https://wa.me/?text=' + encodeURIComponent(t('share.text') + ' ' + WA_URL);
    $$('.shareWa').forEach(function (a) { a.href = wa; });
    $$('.guideLink').forEach(function (a) { a.href = GUIDES[lang]; });
    $('#reportLink').href = '/report?l=' + lang;
    $$('.ideaLink').forEach(function (a) { a.href = '/suggest?l=' + lang; });
    if (families && (families.families || families.removed)) {
      var pr = families.families ? t('proof').replace('{n}', families.families).replace('{c}', families.countries) : '';
      if (families.removed) pr = (pr ? pr + ' ' : '') + t('proof.removed').replace('{r}', families.removed);
      $('#proof').textContent = pr; $('#proof').hidden = false;
    }
    $('#toggleKey').textContent = $('#key').type === 'password' ? t('s2.show') : t('s2.hide');
    var tl = document.querySelector('input[name=tlang]:checked');
    if (!tl) { var def = document.querySelector('input[name=tlang][value="' + DEFAULT_TLANG[lang] + '"]'); if (def) def.checked = true; }
  }

  // The checklist state stays in this browser only (localStorage); nothing is sent to the server.
  function renderCheck() {
    var r = document.querySelector('input[name=chkapp][value="' + chk.app + '"]');
    if (r) r.checked = true;
    var n = 0, d = 0;
    $$('.checklist li').forEach(function (li) {
      var a = li.getAttribute('data-app');
      var show = a === 'both' || chk.app === 'both' || a === chk.app;
      li.hidden = !show;
      var box = li.querySelector('input');
      box.checked = !!chk.done[box.getAttribute('data-chk')];
      if (show) { n++; if (box.checked) d++; }
    });
    $('#chkKofi').hidden = d !== n;
    $('#chkProgress').textContent = d === n ? t('chk.done') : t('chk.progress').replace('{d}', d).replace('{n}', n);
  }
  function saveCheck() { try { localStorage.setItem('kidsplus-check', JSON.stringify(chk)); } catch (e) {} }

  // ---- hidden titles (step 7): everything goes only to this same site; the list is drawn with textContent ----
  function hideStatus(k, cls) { var s = $('#hideStatus'); s.textContent = k ? t(k) : ''; s.className = cls || ''; }
  function parseLink(v) {
    var x = String(v || '').trim().replace(/^(https?|stremio):\/\/[^\/]+/, '').match(/^\/(i\/[a-z0-9]{8}|[\w-]{20,2048})(\/.*)?$/);
    return x ? x[1] : '';
  }
  function hideApi(body) {
    body.link = LINK;
    return fetch('/api/hidden', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); })
      .then(function (res) {
        if (res.j.ok) return res.j;
        if (res.j.err === 'link') { LINK = pm ? pm[1] : ''; $('#hideMain').hidden = true; hideStatus('hide.linkBad', 'err'); render(); }
        else hideStatus(res.status === 429 ? 'err.rate' : 'err.generic', 'err');
        return null;
      }, function () { hideStatus('err.generic', 'err'); return null; });
  }
  function hideRow(name, sub, btnKey, onClick) {
    var li = document.createElement('li');
    var span = document.createElement('span');
    span.textContent = name;
    if (sub) { var m = document.createElement('span'); m.className = 'meta'; m.textContent = ' · ' + sub; span.appendChild(m); }
    li.appendChild(span);
    if (btnKey) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t(btnKey); b.addEventListener('click', function () { b.disabled = true; onClick(); }); li.appendChild(b); }
    return li;
  }
  function drawHidden(items) {
    var ul = $('#hideList'); ul.textContent = '';
    if (!items.length) ul.appendChild(hideRow(t('hide.none')));
    items.forEach(function (x) { ul.appendChild(hideRow(x.name, '', 'hide.show', function () { hideApi({ action: 'remove', id: x.id }).then(function (j) { if (j) drawHidden(j.items); }); })); });
  }
  function openHidden() {
    if (!LINK) { $('#hideMain').hidden = true; render(); return; }
    hideStatus('');
    hideApi({ action: 'list' }).then(function (j) { if (!j) return; $('#hideMain').hidden = false; drawHidden(j.items); render(); });
  }
  function searchHidden() {
    var q = $('#hideQ').value.trim();
    var ul = $('#hideResults'); ul.textContent = '';
    if (!q) return;
    hideApi({ action: 'search', q: q }).then(function (j) {
      if (!j) return;
      if (!j.results.length) { ul.appendChild(hideRow(t('hide.noResults'))); return; }
      j.results.forEach(function (x) {
        var li = hideRow(x.name, [x.year, t(x.type === 'series' ? 'hide.series' : 'hide.movie')].filter(Boolean).join(' · '), 'hide.hide', function () {
          hideApi({ action: 'add', id: x.id, name: x.name }).then(function (k) { if (k) { drawHidden(k.items); li.remove(); } });
        });
        ul.appendChild(li);
      });
    });
  }
  function goHide() { step = HIDE; render(); window.scrollTo(0, 0); openHidden(); }

  // ---- optional update e-mails ----
  var emailRe = /^[^\s@<>"',;]{1,64}@[^\s@<>"',;]{1,190}\.[a-z]{2,24}$/i;
  function setupNotify(box) {
    var st = box.querySelector('.nStatus');
    var say = function (k, cls) { st.textContent = t(k); st.className = 'nStatus ' + (cls || ''); };
    box.querySelector('.nBtn').addEventListener('click', function () {
      var email = box.querySelector('.nEmail').value.trim();
      if (!emailRe.test(email)) { say('notify.bad', 'err'); return; }
      if (!box.querySelector('.nConsent').checked) { say('notify.needConsent', 'err'); return; }
      var btn = box.querySelector('.nBtn'); btn.disabled = true;
      fetch('/api/notify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, consent: true, lang: lang }) })
        .then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); })
        .then(function (res) {
          btn.disabled = false;
          if (res.j.ok) { say('notify.ok', 'ok'); box.querySelector('.nEmail').value = ''; return; }
          say(res.j.err === 'email' ? 'notify.bad' : (res.status === 429 ? 'err.rate' : 'err.generic'), 'err');
        }, function () { btn.disabled = false; say('err.generic', 'err'); });
    });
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

  // Finds the key in whatever was pasted: extra spaces, quotes or a label such as "API Key:" are ignored.
  function findKey(v) {
    var all = v.replace(/\s+/g, '');
    if (keyRe.test(all)) return all;
    var m = v.match(/eyJ[\w-]+\.[\w-]+\.[\w-]+/) || v.match(/(?:^|[^a-z0-9])([a-f0-9]{32})(?![a-z0-9])/i);
    return m ? (m[1] || m[0]) : '';
  }
  // Says what is wrong with the pasted text. Only looked at in this browser.
  function keyProblem(v) {
    var x = v.replace(/\s+/g, '');
    if (!x) return 'err.key.empty';
    if (x.indexOf('@') > 0) return 'err.key.mail';
    if (/^https?:/i.test(x)) return 'err.key.url';
    if (/^eyJ/.test(x)) return 'err.key.token';
    if (/^[a-f0-9]+$/i.test(x)) return 'err.key.size';
    return 'err.key';
  }

  // Step 2: the key is checked with TMDB as soon as it is pasted, so a typo shows up here and not at the end.
  var checking = false, goAfter = false, goodKey = '', badKey = '';
  function nextFromKey() { step = 3; render(); window.scrollTo(0, 0); }
  function verifyKey(key, go) {
    if (go) goAfter = true;
    if (checking) return;
    checking = true;
    keyStatus('s2.checking');
    var done = function (fn) {
      checking = false;
      var wants = goAfter; goAfter = false;
      if (step !== 2) return;
      if (findKey($('#key').value) !== key) { keyStatus(''); keyTyped(); return; } // edited meanwhile
      fn(wants);
    };
    // TMDB unreachable: the key is checked again when the link is made
    var skip = function (wants) { keyStatus(''); if (wants) nextFromKey(); };
    fetch('/api/check-key', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: key }) })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); })
      .then(function (res) {
        done(function (wants) {
          if (res.j.ok) { goodKey = key; keyStatus('s2.ok', 'ok'); if (wants) nextFromKey(); return; }
          if (res.j.err === 'key-rejected' || res.j.err === 'key') { badKey = key; mark('keybad'); keyStatus('err.key-rejected', 'err'); return; }
          if (res.status === 429) { keyStatus('err.rate', 'err'); return; }
          skip(wants);
        });
      }, function () { done(skip); });
  }
  function keyTyped() {
    var key = findKey($('#key').value);
    if (!key) { if (!checking) keyStatus(''); return; }
    if (key === goodKey) { keyStatus('s2.ok', 'ok'); return; }
    if (key === badKey) { keyStatus('err.key-rejected', 'err'); return; }
    verifyKey(key, false);
  }
  function checkKey() {
    var v = $('#key').value, key = findKey(v);
    if (!key) {
      var why = keyProblem(v);
      if (why === 'err.key.empty') mark('keyempty'); else mark('keyform');
      keyStatus(why, 'err');
      $('#keyStatus').textContent = t(why).replace('{n}', v.replace(/\s+/g, '').length);
      $('#key').focus();
      return;
    }
    $('#key').value = key;
    if (key === goodKey) { nextFromKey(); return; }
    verifyKey(key, true);
  }

  function create() {
    step = 5; $('#result').hidden = true; render();
    setStatus(t('s5.working'), false);
    var body = JSON.stringify({ key: $('#key').value.trim(), age: Number(value('age')), lang: value('tlang'), intl: value('intl') || 'us', ref: REF, from: document.referrer || '' });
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

  $('#start').addEventListener('click', function () { step = 2; render(); window.scrollTo(0, 0); });
  $('#next').addEventListener('click', function () {
    if (step === 2) { checkKey(); return; }
    if (step === 4) { create(); return; }
    if (step === LAST && !$('#result').hidden) { step = CHECK; render(); window.scrollTo(0, 0); return; }
    if (step === LAST) { step = 1; $('#result').hidden = true; setStatus('', false); render(); return; }
    step++; render();
  });
  $('#back').addEventListener('click', function () {
    if (step === CHECK) { step = $('#result').hidden ? 1 : LAST; render(); return; }
    if (step === HIDE) { step = 1; render(); return; }
    if (step > 1) { step--; $('#result').hidden = true; setStatus('', false); render(); }
  });
  $$('.openCheck').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); step = CHECK; render(); window.scrollTo(0, 0); }); });
  $$('input[name=chkapp]').forEach(function (r) { r.addEventListener('change', function () { chk.app = r.value; saveCheck(); renderCheck(); }); });
  $$('.checklist input').forEach(function (b) { b.addEventListener('change', function () { chk.done[b.getAttribute('data-chk')] = b.checked; saveCheck(); renderCheck(); }); });
  if (location.hash === '#check') step = CHECK;
  // Phones often reload this tab after a visit to TMDB: come back to the key step. Only the step is kept, never the key.
  else { try { if (sessionStorage.getItem('kidsplus-step') === '2') { step = 2; marked.s2 = 1; } } catch (e) {} }
  $('#key').addEventListener('input', keyTyped);
  $$('[data-mark]').forEach(function (a) { a.addEventListener('click', function () { mark(a.getAttribute('data-mark')); }); });
  $$('.cp').forEach(function (b) { b.addEventListener('click', function () {
    var el = b.previousElementSibling;
    var pick = function () { var r = document.createRange(); r.selectNodeContents(el); var g = getSelection(); g.removeAllRanges(); g.addRange(r); };
    if (!navigator.clipboard) { pick(); return; }
    navigator.clipboard.writeText(el.textContent).then(function () { b.textContent = t('s2.copied'); }, pick);
  }); });
  $$('.openHide').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); goHide(); }); });
  $('#hideOpen').addEventListener('click', function () {
    var l = parseLink($('#hideLink').value);
    if (!l) { hideStatus('hide.linkBad', 'err'); return; }
    LINK = l; $('#hideLink').value = ''; openHidden();
  });
  $('#hideSearch').addEventListener('click', searchHidden);
  $('#hideQ').addEventListener('keydown', function (e) { if (e.key === 'Enter') searchHidden(); });
  $$('.notify').forEach(setupNotify);
  $('#formUrl').textContent = location.origin;
  $('#deskUrl').textContent = location.origin + '/configure?ref=desk';
  fetch('/api/families').then(function (r) { return r.json(); }).then(function (x) { families = x; render(); }).catch(function () {});
  $('#makeShort').addEventListener('click', function () {
    mark('short');
    $('#makeShort').disabled = true;
    fetch('/api/short', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ manifestUrl: $('#manifest').value }) })
      .then(function (r) { return r.json(); })
      .then(function (x) {
        if (!x.ok) { $('#makeShort').disabled = false; setStatus(t('err.generic'), true); return; }
        $('#shortUrl').value = x.short;
        $('#qr').src = x.qr;
        $('#shortBox').hidden = false;
        $('#makeShort').hidden = true;
      })
      .catch(function () { $('#makeShort').disabled = false; setStatus(t('err.generic'), true); });
  });
  $('#copyShort').addEventListener('click', function () {
    var v = $('#shortUrl').value;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () {
      $('#copyShort').textContent = t('s5.copied');
      setTimeout(function () { $('#copyShort').textContent = t('s5.copy'); }, 1500);
    }, function () { $('#shortUrl').select(); });
  });
  // Recommending shares only the bare setup page, never the family's install link.
  $('#share').addEventListener('click', function () {
    var text = t('share.text');
    if (navigator.share) { navigator.share({ title: 'Kids+', text: text, url: SHARE_URL }).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(text + ' ' + SHARE_URL) : Promise.reject()).then(function () {
      $('#share').textContent = t('s5.copied');
      setTimeout(function () { $('#share').textContent = t('s5.shareBtn'); }, 1500);
    }, function () {});
  });
  $('#key').addEventListener('input', function () { keyStatus(''); });
  $('#toggleKey').addEventListener('click', function () { var k = $('#key'); k.type = k.type === 'password' ? 'text' : 'password'; render(); });
  $('#installStremio').addEventListener('click', function () { mark('install'); });
  $$('a[href^="https://ko-fi.com/"]').forEach(function (a) { a.addEventListener('click', function () { mark('donate'); }); });
  $('#copy').addEventListener('click', function () {
    mark('copy');
    var v = $('#manifest').value;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () {
      $('#copy').textContent = t('s5.copied');
      setTimeout(function () { $('#copy').textContent = t('s5.copy'); }, 1500);
    }, function () { $('#manifest').select(); });
  });
  $$('[data-setlang]').forEach(function (b) { b.addEventListener('click', function () { lang = b.getAttribute('data-setlang'); render(); }); });
  render();
  if (location.hash === '#hide') goHide();
})();
`;
