# Kids+

**Catálogos de películas y series aptos para niños en Stremio y Nuvio, por edad, en español, inglés, portugués o francés.**
[Read in English](README.md) · [Guía para padres](docs/guia-padres.md)

👉 **Instalar:** https://kids-plus.jonathanmercutio.workers.dev/configure

En Reddit los padres preguntan a cada rato cómo armar un perfil infantil, y la respuesta suele ser una lista larga de ajustes. Con Kids+ se reduce a tres addons en el perfil de los niños:

| Addon | Qué hace |
|---|---|
| **Kids+** (este) | Filas del inicio y búsqueda, filtradas por edad |
| Un addon de fuentes (p. ej. tu propia configuración de AIOStreams) con un **servicio de debrid de pago**, desde unos €3/mes ([comparativa](docs/guia-padres.md#3-un-servicio-de-debrid-de-pago)) | Reproduce lo que muestra Kids+ |
| OpenSubtitles v3 (opcional) | Subtítulos cuando algo no está doblado |

## Qué hace Kids+

- **Bandas de edad:** 0+, 3+, 6+, 9+, 12+, con la clasificación oficial de EE. UU. que publica TMDB:

  | Banda | Películas | Series | Géneros por defecto |
  |---|---|---|---|
  | 0+ | G | TV-Y | Animación, infantil/familia |
  | 3+ | G | TV-Y, TV-G | Animación, infantil/familia |
  | 6+ | G, PG | TV-Y, TV-Y7, TV-G | Animación, infantil/familia |
  | 9+ | G, PG | + TV-PG | + aventura, fantasía, comedia (películas) |
  | 12+ | hasta PG-13 | hasta TV-14 | cualquiera (solo clasificación) |

- **Excluye lo que TMDB etiqueta como terror o crimen** (películas), crimen y misterio (series), además de programas de entrevistas, reality, noticias y telenovelas. Por debajo de 12+ también bloquea suspenso (películas), y en 0+, 3+ y 6+ también bélico. TMDB no tiene género de terror para series, así que una serie de miedo clasificada dentro de la banda y etiquetada, por ejemplo, como ciencia ficción, podría aparecer.
- **Lo que no tiene clasificación queda fuera.** Una película aparece solo si *todas* sus clasificaciones de EE. UU. están permitidas, así que una PG con versión R queda fuera.
- **Búsqueda filtrada.** Si buscan "Deadpool" o "Chucky" en los catálogos infantiles no sale nada.
- **Los enlaces directos también se filtran.** Si la app pide un título fuera de la banda (desde el reparto, "Más como esto" o un enlace compartido), Kids+ no lo entrega y no se abre.
- **Guía para padres en cuatro idiomas**, en el mismo sitio (`/es/…`, `/en/…`, `/pt/…`, `/fr/…`), con sitemap para los buscadores.
- **Títulos y sinopsis** en español latino, español de España, inglés, portugués de Brasil o francés. La página de configuración también está en esos cuatro idiomas, tiene vista previa al compartir el enlace y un botón «Recomendar Kids+» que comparte solo la página de configuración, nunca tu enlace de instalación.
- **Filas "Películas de temporada" y "Series de temporada", primero en el inicio.** Cada época del año tiene un tema, y estas dos filas muestran sus películas y series, con los mismos filtros de edad; después vienen las filas habituales de "Películas" y "Series". El tema cambia solo según la fecha local (por el idioma elegido: México, España, EE. UU., Brasil o Francia), y la descripción de cada título lo dice. Mientras dura una temporada, sus títulos salen solo en las filas de temporada, no en las habituales. Algunos temas tienen pocas series infantiles en TMDB, y una fila vacía simplemente no aparece. Nuvio muestra las filas solo. Stremio guarda la lista de filas que tenía el addon cuando se instaló, así que un perfil de Stremio que instaló Kids+ antes de la versión 1.3 ve las filas nuevas y el orden nuevo después de reinstalar el addon una vez. De ahí en adelante no hay que reinstalar nada: el tema cambia dentro de las filas.

| Fechas | Tema |
|---|---|
| 1 dic – 6 ene | Navidad |
| 7 – 31 ene | Invierno y nieve |
| Febrero | Amistad |
| Marzo | Dinosaurios |
| Abril | Océanos y mares |
| Mayo | Mes de mamá |
| Junio | Mes de papá |
| Julio | Vacaciones de verano |
| Agosto | Regreso a clases |
| Septiembre | Aventuras en el espacio |
| Octubre | Halloween sin sustos |
| Noviembre | Perros |

- **Filtro extra opcional con otros países.** En la página de configuración, después de la edad, eliges: *Solo EE. UU.* (como antes, la opción con más títulos), *Reforzado* (un título no sale si dos de España, México, Alemania y Reino Unido lo clasifican al menos 3 años por encima de la banda; quita entre 1 y 5 % de las películas y entre 6 y 24 % de las series, por ejemplo *Don Jabalí* en 9+ o *Padre de Familia* en 12+) o *Estricto* (basta con que uno de esos países lo clasifique por encima de la banda; quita hasta la mitad de las series y clásicos como *Toy Story* en 0+). Cifras medidas sobre los primeros 100 títulos de cada fila en diciembre de 2026. Tu elección va dentro de tu enlace; para cambiarla, crea un enlace nuevo.
- **Estrenos.** La primera página de las filas de Películas y Series empieza con hasta 6 títulos estrenados en los últimos 120 días (películas ya disponibles en casa, digital o disco; series que empezaron a emitirse), marcados "🆕 Estreno." y revisados como todo lo demás.
- **Hora de dormir.** De 7 p. m. a 6 a. m., hora local, la fila "Películas de temporada" deja solo títulos tranquilos: sin acción, aventura, ciencia ficción, misterio, suspenso, crimen, guerra, terror ni western, y de máximo 100 minutos. Su descripción empieza con *"🌙 Para antes de dormir."* Si el tema no tiene títulos tranquilos, la fila muestra su lista de siempre. No hay que reinstalar nada: solo cambia el contenido de la fila. La hora sale del idioma elegido (en inglés, hora de Nueva York).
- **Lista "¿Está bien cerrado el perfil infantil?".** Después de crear el enlace, y desde el pie de la página de configuración para quienes ya lo tienen, una lista corta para Stremio, Nuvio o los dos: perfil solo para niños, sin otros catálogos, PIN en los perfiles de adultos, filas de Cinemeta apagadas, enriquecimiento de TMDB apagado y una prueba final de búsqueda. Lo que marques se guarda solo en tu navegador.
- **La clasificación siempre a la vista.** La descripción de cada título empieza con su clasificación oficial y la banda, por ejemplo *"Clasificación PG (EE. UU.), permitida en 6+."*, para que el adulto sepa por qué aparece. Los títulos de temporada además dicen el tema (*"Especial de Navidad."*). En la ficha del título también aparece la clasificación en España, México, Reino Unido y Alemania cuando TMDB la tiene (*"En otros países: España 7 · Reino Unido 12A."*), para comparar de un vistazo.

## Qué no hace

- **No da fuentes** para reproducir. Se combina con un addon de fuentes.
- **No puede ocultar otros addons.** Los addons de Stremio/Nuvio pueden agregar contenido, pero no restringir la app. Mantén limpio el perfil infantil (ver la [guía para padres](docs/guia-padres.md)).
- **Ningún filtro es perfecto.** Depende de los datos de clasificación y género de TMDB (por ejemplo, un video "Squid Game: Fireplace" clasificado G y etiquetado como familiar puede salir en la búsqueda). Kids+ ayuda, pero no reemplaza la supervisión de un adulto.

## Privacidad y tu clave de TMDB

Cada familia usa **su propia clave gratuita de TMDB**. La página de configuración la comprueba con TMDB y arma un enlace de instalación con tus ajustes y tu clave **cifrados (AES-GCM) dentro del enlace**. Tus ajustes y tu clave no se guardan en el servidor y los registros de peticiones están apagados, pero quien opera el servidor tiene el secreto para descifrar los enlaces; si prefieres, aloja tu propia copia. Trata tu enlace como una contraseña. Para invalidar un enlace perdido, regenera tu clave en TMDB.

**Enlaces cortos (opcional).** En el último paso puedes crear un enlace corto (`/i/abcd2345/manifest.json`) y su código QR, mucho más fáciles de escribir en un TV. Solo en ese caso el servidor guarda tu enlace, igual de cifrado, bajo ese código aleatorio (Cloudflare KV). El enlace corto es tan secreto como el largo.

**Títulos ocultos (opcional).** En la página de configuración («Ocultar títulos», o el botón Configurar de la app) una familia puede ocultar títulos solo para su enlace. El servidor guarda la lista de títulos ocultos (id y nombre) bajo una huella SHA-256 del enlace, nunca el enlace, y los quita de las filas, la búsqueda y las fichas de esa familia. Un enlace nuevo empieza con la lista vacía.

**Correos de novedades (opcional).** Los padres que quieran enterarse de las novedades pueden dejar su correo en la página de configuración, marcando una casilla. Solo se guardan el correo, el idioma y la fecha (Cloudflare KV, bajo un hash con clave del correo), solo se usan para estos avisos y nunca se venden ni se ceden. Cada correo lleva un enlace para darse de baja con un clic (`/unsubscribe`) que borra el correo.

**Ideas de los padres.** La página de configuración invita a sugerir mejoras (`/suggest`). Una idea guarda solo su texto (hasta 500 caracteres), el idioma de la página y el país, en los mismos contadores anónimos, y la lee quien mantiene Kids+.

**Reportes de títulos.** La ficha de cada título tiene un enlace «⚑ Reportar este título» a un formulario (`/report`). Un reporte guarda el título, el motivo, el comentario opcional, la edad, el idioma y el país; nada que identifique al padre. Los títulos confirmados van a `src/blocklist.js` y desaparecen para todas las familias sin reinstalar.

**Conteo de familias.** La página de configuración muestra «ya lo usan más de N familias en M países»: un contador de enlaces creados y la lista de sus países, redondeado hacia abajo a decenas y visible solo desde 20.

**Contadores anónimos de uso.** Para saber cuántas familias lo usan, el servidor cuenta eventos (visitas a la página de configuración, enlaces creados, cargas del manifiesto, filas cargadas, búsquedas y fichas abiertas) con Cloudflare Workers Analytics Engine. Cada conteo guarda solo el evento, la edad, el idioma, el filtro de países que elegiste, el país y la hora. Las visitas a la página de configuración y los enlaces nuevos guardan también de dónde llegó la visita: una etiqueta corta `?ref=` del enlace que seguiste (por ejemplo `whatsapp` o `guide-es`), o solo el nombre del sitio que te envió (por ejemplo `google` o `reddit.com`), nunca la dirección completa. La página de configuración también avisa hasta qué paso llegó cada visita (el número de paso, una clave vacía, mal escrita o rechazada, o si se pulsaron los enlaces a TMDB, Instalar, Copiar o el enlace corto para TV), solo con el idioma de la página y el país, para saber qué paso cuesta más. Los contadores nunca guardan tu enlace de instalación, tu clave de TMDB, tu IP, lo que se buscó ni qué título se abrió. Aparte, la caché compartida de Cloudflare guarda respuestas entre 1 y 24 horas, organizadas por edad, filtro de países, idioma y la petición normalizada (por ejemplo un término de búsqueda o el id de un título), nunca por clave ni por enlace. Si alojas tu propia copia, quita el enlace `analytics_engine_datasets` de `wrangler.jsonc` y no se cuenta nada.

**Visitas a la página de configuración.** La página pública de configuración (`/configure`, solo esa página) también carga Cloudflare Web Analytics para ver de qué países llegan las visitas. No usa cookies ni huella digital del navegador, y nunca se carga en las rutas del addon ni en la página `/<tu enlace>/configure`, así que tu enlace nunca le llega. En una copia propia solo se activa si defines el secreto opcional `WEB_ANALYTICS_TOKEN`.

## Alojarlo tú mismo (Cloudflare Workers, plan gratis)

Los contadores de uso son opcionales. Si tu cuenta no tiene activado Workers Analytics Engine, o no los quieres, borra el bloque `analytics_engine_datasets` de `wrangler.jsonc` antes de desplegar. Si lo dejas, los conteos van a tu propia cuenta de Cloudflare.

```bash
git clone https://github.com/jonathanmercutio2013/kids-plus.git && cd kids-plus
npm install
openssl rand -base64 32 | npx wrangler secret put CONFIG_SECRET
npx wrangler deploy
npm test        # 81 pruebas, TMDB simulado
```

Para desarrollo local, copia `.dev.vars.example` a `.dev.vars`, pon un valor aleatorio de 32 bytes en base64 y ejecuta `npx wrangler dev`. Si cambias `CONFIG_SECRET`, todos los enlaces de instalación existentes dejan de funcionar.

Para ver los contadores, define `CF_ACCOUNT_ID` y `CF_API_TOKEN` (un token con el permiso *Account Analytics: Read*) en tu entorno y ejecuta `node scripts/stats.mjs 7`.

El plan gratis da 100.000 peticiones al día. Las respuestas se guardan en caché por edad, idioma y petición normalizada, así que las filas populares se comparten entre familias. Hay límites por IP para crear enlaces (10/min) y para las rutas del addon (120/min).

## Apoyar Kids+

Kids+ es gratis, sin anuncios y sin plan de pago. Si le sirve a tu familia y quieres aportar para el café, puedes hacerlo en [Ko-fi](https://ko-fi.com/jonathanmercutio). ¡Gracias!

## Créditos y licencia

MIT. Fork de [Kids Content](https://github.com/manuelford/stremio-kids-addon) de Manuel Ford, adaptado a Cloudflare Workers, bilingüe y configurable, con filtros más estrictos.

Este sitio usa TMDB y las API de TMDB, pero TMDB no lo respalda, certifica ni aprueba.
