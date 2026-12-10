# Guía para padres: perfil infantil con Kids+ en Nuvio o Stremio

Unos 20 minutos. Al final los niños tendrán su propio espacio, donde solo ven y encuentran contenido para su edad.

> Ningún filtro es perfecto. Kids+ usa la clasificación oficial de EE. UU. de TMDB y puede haber errores en esos datos. Revisa de vez en cuando lo que ven.

## La regla principal: los niños nunca usan tu perfil

Antes de instalar nada, crea **un perfil para los niños**, en Nuvio o en Stremio. En las dos apps cada perfil tiene sus propios addons. Si los niños usan tu espacio, verán todo lo que tú tienes instalado, y Kids+ no lo puede ocultar.

| | Nuvio | Stremio |
|---|---|---|
| Espacio de los niños | Perfil dentro de tu cuenta | Perfil dentro de tu cuenta (hasta 3 gratis desde nov. 2026) |
| PIN para perfiles de adultos | Sí | Sí (4 dígitos) |
| Catálogo que no se puede quitar | Ninguno | Cinemeta (sus filas y su búsqueda sí se pueden apagar por perfil) |
| Resultado | Solo ven lo que filtra Kids+ | Inicio y búsqueda filtrados si apagas Cinemeta; **Descubrir** sigue mostrando Cinemeta |

**Recomendación:** usa Nuvio si puedes. Con Stremio, Kids+ ayuda, pero no logra un perfil cerrado (ver [Opción B](#opción-b-stremio-paso-a-paso)).

---

## Parte común: lo que necesitas para ambas apps

### 1. Tu clave gratuita de TMDB

1. Crea una cuenta en [themoviedb.org](https://www.themoviedb.org/signup) y confirma tu correo.
2. Entra a tu perfil → **Configuración** → **API**.
3. Solicita una clave de tipo **Developer**, para uso personal, y llena el formulario.
4. Copia la **Clave de la API** (32 caracteres) o el **Token de acceso de lectura** (el largo que empieza por `eyJ`). Sirve cualquiera de los dos.

### 2. Tu enlace de Kids+

1. Abre https://kids-plus.jonathanmercutio.workers.dev/configure.
2. Pega tu clave de TMDB.
3. Elige la edad (0+, 3+, 6+, 9+, 12+) y el idioma de los títulos.
4. Al final verás tu enlace, el botón **Instalar en Stremio** y el botón **Copiar enlace**.

Guarda el enlace como si fuera una contraseña: lleva tu clave de TMDB cifrada.

### 3. Un servicio de debrid (de pago)

Para reproducir necesitas un **servicio de debrid**. Es una suscripción de pocos euros al mes que descarga el video en sus servidores y te lo entrega rápido y sin cortes. **Kids+ no lo incluye y no es gratis.** Lo pagas tú directamente al servicio que elijas, y su clave se pone en AIOStreams (paso 4). Sin debrid, AIOStreams casi no encuentra fuentes que se puedan reproducir.

Todos estos funcionan con AIOStreams:

| Servicio | Precio aproximado | Forma de pago | Plan gratis | Para tener en cuenta |
|---|---|---|---|---|
| [Real-Debrid](https://real-debrid.com) | €3 por 15 días, €4 por 30, €9 por 90, €16 por 180 | Prepago, no se renueva solo | No | El más usado y con más contenido en caché. Solo permite reproducir desde **una IP a la vez**: en casa no hay problema, pero si alguien ve desde el celular fuera de casa mientras los niños ven en la TV, puede cortarse. |
| [TorBox](https://torbox.app) | Essential $3/mes, Standard $5, Pro $10 | Suscripción mensual o anual | Sí, muy limitado | Buena alternativa a Real-Debrid. El plan gratis sirve para probar. |
| [AllDebrid](https://alldebrid.com) | Unos €3/mes; los paquetes largos salen más baratos | Suscripción o paquetes | No | Similar a Real-Debrid. |
| [Debrid-Link](https://debrid-link.com) | Desde €3 por 15 días hasta unos €25 por 300 días | Paquetes | No | Tiene un límite de descarga diario. |
| [Premiumize](https://www.premiumize.me) | Unos €10/mes, o menos pagando el año | Suscripción | No | El más caro, pero incluye almacenamiento en la nube y VPN. |

Precios consultados en diciembre de 2026 en páginas comparativas, no en las oficiales. Cambian seguido: confírmalos en la web de cada servicio antes de pagar.

**¿Cuál elegir?** Si no sabes, empieza con **Real-Debrid 30 días (€4)**, o prueba gratis con **TorBox**. Si en tu casa ven desde varios lugares a la vez, mira TorBox o AllDebrid.

Para conectarlo:

1. Crea la cuenta en el servicio y paga el plan.
2. Copia tu **clave de API**. Suele estar en "Mi cuenta" o en una sección llamada API.
3. Pégala en AIOStreams, en la sección de servicios, al configurarlo (paso 4).

**Tu clave de debrid es como una contraseña:** no la compartas, ni compartas tu enlace de AIOStreams, que la usa.

### 4. Un addon de fuentes (para reproducir)

Kids+ solo muestra catálogos. Para reproducir lo que muestra necesitas un addon de fuentes conectado a tu debrid. Lo más cómodo es **una configuración de AIOStreams solo para los niños** ([proyecto](https://github.com/Viren070/AIOStreams), con instancias públicas). Al configurarla:

- **Pon tu clave de debrid en la sección de servicios.** Sin eso no funciona.
- Activa solo los recursos **stream** y **subtitles**. Desactiva catálogos y fichas (meta), porque si no se saltan el filtro de edad.
- En idiomas preferidos pon el tuyo primero (por ejemplo "Latino" y luego "Spanish").
- No incluyas addons de biblioteca personal ni catálogos de terceros.
- Si usas MediaFusion dentro de AIOStreams, activa sus filtros de clasificación y desnudez.

**No compartas tu enlace de AIOStreams**: lleva tu clave de debrid.

### 5. Subtítulos (opcional)

OpenSubtitles v3: `https://opensubtitles-v3.strem.io/manifest.json`. Sirve para cuando algo no está doblado.

---

## Opción A: Nuvio paso a paso

1. **Entra a Nuvio con tu cuenta.** Así los perfiles y sus addons se sincronizan entre tus dispositivos.
2. **Ponle PIN a tu perfil** y a cualquier otro perfil de adultos, desde la edición de cada perfil. Sin PIN, los niños pueden cambiarse a tu perfil.
3. **Crea el perfil de los niños.** En la pantalla de perfiles elige agregar perfil, y ponle nombre y avatar. Debe quedar **vacío**: si la app ofrece copiar los addons de otro perfil, no lo actives.
4. **Entra al perfil de los niños** → **Configuración** → **Addons**.
5. **Quita cualquier addon** que ya aparezca en ese perfil.
6. **Agrega Kids+:** usa la opción de agregar addon y pega tu enlace de Kids+.
7. **Agrega tu addon de fuentes y, si quieres, OpenSubtitles**, de la misma forma.
8. **Revisa que queden solo esos 2 o 3 addons.** Cualquier otro catálogo trae su propia búsqueda sin filtro.
9. **En todas las versiones de Nuvio (TV, computador y celular):** en el perfil de los niños, Configuración → **Enriquecimiento TMDB → apagado**. Si está encendido, el reparto (con la filmografía de cada actor) y "Más como esto" muestran pósters sin filtrar. Kids+ igual impide abrirlos, pero se ven.
10. **Cierra la app por completo y vuelve a abrirla.** La app guarda en memoria las fichas que ya se abrieron.

**Prueba en Nuvio:**

1. En el perfil de los niños, busca "Deadpool", "Chucky" y "Juego del Calamar": no debe salir nada.
2. Abre una película infantil y un episodio de una serie: deben aparecer fuentes en tu idioma.
3. Intenta cambiarte a un perfil de adultos: debe pedir PIN.

---

## Opción B: Stremio paso a paso

Desde noviembre de 2026 Stremio incluye [hasta 3 perfiles gratis](https://blog.stremio.com/black-friday-deal-and-new-free-features/) en todas las plataformas. Actualiza la app. Cada perfil tiene sus propios addons, y los perfiles admiten un PIN de 4 dígitos.

Los nombres de los menús salen de la versión web de Stremio y pueden variar un poco según la app y el idioma.

1. **Ponle PIN a tu perfil** desde **Administrar perfiles** → tu perfil → **Establezca un PIN**. Sin PIN, los niños pueden cambiarse a tu perfil.
2. **Crea el perfil de los niños** con **Agregar perfil**:
   - Deja **apagado "Clonar complementos"**, para que no copie tus addons.
   - Deja **apagado "Permitir que el perfil administre complementos"**. Así los niños no pueden instalar ni quitar addons; los manejas tú desde tu perfil.
3. **Desde tu perfil**, entra a **Administrar perfiles** → el perfil de los niños → **Complementos del perfil**. Ahí instalas y desinstalas los addons de ese perfil. Si el perfil no tiene permiso, entrando a él verás los botones de desinstalar desactivados.
4. **Instala Kids+:** copia tu enlace de Kids+ y agrégalo en **Complementos del perfil**. Otra forma es activar un momento el permiso de administrar complementos, entrar al perfil de los niños, pulsar **Instalar en Stremio** en la página de configuración y volver a apagar el permiso.
5. **Instala tu addon de fuentes** de la misma forma. OpenSubtitles v3 suele venir instalado.
6. **Desinstala lo que no sirve.** Un perfil nuevo trae varios addons por defecto:
   - **YouTube:** desinstálalo. Su búsqueda muestra cualquier canal, sin filtro.
   - **Public Domain Movies:** desinstálalo. Son películas antiguas sin clasificación, incluidas algunas de terror.
   - **WatchHub:** desinstálalo. Solo enlaza a Netflix, Amazon y otros servicios, y no aporta nada al perfil infantil.
   - **OpenSubtitles** (el oficial) y **OpenSubtitles v3:** basta con uno; deja OpenSubtitles v3.
   - **Local Files:** solo reproduce archivos de ese dispositivo; puedes dejarlo.
   - **Cinemeta:** es un addon protegido y no se puede desinstalar (ver abajo).
7. **Apaga Cinemeta en "Configuración de contenido"** del perfil de los niños. En inglés la sección se llama "Content settings" y tiene tres pestañas:
   - **Board (inicio):** apaga las 4 filas de Cinemeta (Popular y Featured, de películas y de series). Deja encendidas solo las de Kids+.
   - **Search (búsqueda):** apaga Cinemeta y deja solo Kids+. Así la búsqueda queda filtrada por edad.
   - **Streams (fuentes):** deja encendido tu addon de fuentes.
   - Para cambiar el orden dentro de cada pestaña, arrastra el ícono de puntos (⋮⋮) de la izquierda. La lista de addons como tal no se puede reordenar en Stremio, y no hace falta.

No necesitas herramientas externas de "addon manager" que piden tu authKey. Además, esas herramientas solo ven los addons de la cuenta principal, no los de cada perfil.

Si tu Stremio es una versión antigua sin perfiles, actualízalo. Si no puedes, crea una cuenta aparte para los niños con otro correo. Con Gmail sirve `tucorreo+ninos@gmail.com`, que llega a tu misma bandeja.

**Lo que Stremio no deja cerrar:**

- **Cinemeta no se puede desinstalar.** Sus filas y su búsqueda se pueden apagar en el paso 7, pero el addon sigue instalado y sigue dando las fichas de los títulos. Si alguien llega a un título por un enlace directo, Stremio lo puede abrir.
- **La sección Descubrir no se puede filtrar.** La Configuración de contenido solo tiene las pestañas Board, Search y Streams, así que Descubrir sigue mostrando los catálogos de Cinemeta (Popular, Nuevo, Destacado) sin filtro de edad. En la parte de arriba de Descubrir hay un selector: ahí se pueden elegir los catálogos de Kids+, pero los niños pueden volver a cambiarlo. Si necesitas un perfil sin esa puerta, usa Nuvio.

**Prueba en Stremio:**

1. En el inicio deben aparecer las filas de Kids+ con títulos para la edad elegida.
2. Abre una película infantil y un episodio de una serie: deben aparecer fuentes en tu idioma.
3. Busca "Deadpool", "Chucky" y "Juego del Calamar": no debe salir nada. Si sale algo de Cinemeta, revisa la pestaña Search del paso 7.
4. Intenta cambiarte a tu perfil: debe pedir PIN.

---

## Cuando crezcan

Crea un enlace nuevo en la página de configuración con más edad. Instálalo en el perfil o la cuenta de los niños y **desinstala el anterior**.

## Temporadas y clasificación

- Kids+ tiene dos filas, **"Películas de temporada"** y **"Series de temporada"**, que salen primero y cambian solas de tema (en diciembre, Navidad; en octubre, Halloween sin sustos). En Nuvio aparecen solas. En Stremio, si instalaste Kids+ antes de la versión 1.3, reinstálalo una vez para verlas en ese orden; después no hay que volver a hacerlo.
- La descripción de cada título empieza con su clasificación oficial, por ejemplo *"Clasificación PG (EE. UU.), permitida en 6+."* Si algo te parece fuera de lugar, ahí ves con qué clasificación entró.
- Algunos títulos son aptos según EE. UU. pero en otros países son para más edad (por ejemplo, *Don Jabalí*: TV-PG en EE. UU., 12 en España y Alemania). En la configuración puedes activar el **filtro extra con otros países**: *Reforzado* quita lo que dos de España, México, Alemania y Reino Unido clasifican al menos 3 años por encima; *Estricto* quita lo que cualquiera de ellos clasifica por encima. Para cambiarlo, crea un enlace nuevo y reinstala.

## ¿Algo se coló?

En la ficha de cada título de Kids+ hay un enlace **⚑ Reportar este título** (en Stremio aparece junto a los géneros y el reparto). También puedes usar el formulario en https://kids-plus.jonathanmercutio.workers.dev/report o [abrir un issue en GitHub](https://github.com/jonathanmercutio2013/kids-plus/issues) con el nombre del título, la app y la edad elegida. Lo que se confirme se quita para todas las familias, sin reinstalar nada.
