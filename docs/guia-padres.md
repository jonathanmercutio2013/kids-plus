# Guía para padres: perfil infantil con Kids+ en Nuvio o Stremio

Unos 20 minutos. Al final los niños tendrán su propio espacio, donde solo ven y encuentran contenido para su edad.

> Ningún filtro es perfecto. Kids+ usa la clasificación oficial de EE. UU. de TMDB y puede haber errores en esos datos. Revisa de vez en cuando lo que ven.

## La regla principal: los niños nunca usan tu perfil

Antes de instalar nada, crea **un perfil para los niños**, en Nuvio o en Stremio. En las dos apps cada perfil tiene sus propios addons. Si los niños usan tu espacio, verán todo lo que tú tienes instalado, y Kids+ no lo puede ocultar.

| | Nuvio | Stremio |
|---|---|---|
| Espacio de los niños | Perfil dentro de tu cuenta | Perfil dentro de tu cuenta (hasta 3 gratis desde nov. 2026) |
| PIN para perfiles de adultos | Sí | Sin confirmar |
| Catálogo que no se puede quitar | Ninguno | Cinemeta (filas "Populares" y búsqueda sin filtro) |
| Resultado | Solo ven lo que filtra Kids+ | Kids+ suma filas infantiles, pero Cinemeta sigue mostrando todo |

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
3. Elige la edad (0+, 6+, 9+, 12+) y el idioma de los títulos.
4. Al final verás tu enlace, el botón **Instalar en Stremio** y el botón **Copiar enlace**.

Guarda el enlace como si fuera una contraseña: lleva tu clave de TMDB cifrada.

### 3. Un addon de fuentes (para reproducir)

Kids+ solo muestra catálogos. Para reproducir necesitas un addon de fuentes, normalmente con un servicio de debrid. Lo más cómodo es **una configuración de AIOStreams solo para los niños** ([proyecto](https://github.com/Viren070/AIOStreams), con instancias públicas). Al configurarla:

- Activa solo los recursos **stream** y **subtitles**. Desactiva catálogos y fichas (meta), porque si no se saltan el filtro de edad.
- En idiomas preferidos pon el tuyo primero (por ejemplo "Latino" y luego "Spanish").
- No incluyas addons de biblioteca personal ni catálogos de terceros.
- Si usas MediaFusion dentro de AIOStreams, activa sus filtros de clasificación y desnudez.

**No compartas tu enlace de AIOStreams**: lleva tu clave de debrid.

### 4. Subtítulos (opcional)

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
9. **Solo en Nuvio para TV:** en el perfil de los niños, Configuración → **Enriquecimiento TMDB → apagado**. Si está encendido, el reparto (con la filmografía de cada actor) y "Más como esto" muestran pósters sin filtrar. Kids+ igual impide abrirlos, pero se ven.
10. **Cierra la app por completo y vuelve a abrirla.** La app guarda en memoria las fichas que ya se abrieron.

**Prueba en Nuvio:**

1. En el perfil de los niños, busca "Deadpool", "Chucky" y "Juego del Calamar": no debe salir nada.
2. Abre una película infantil y un episodio de una serie: deben aparecer fuentes en tu idioma.
3. Intenta cambiarte a un perfil de adultos: debe pedir PIN.

---

## Opción B: Stremio paso a paso

Desde noviembre de 2026 Stremio incluye [hasta 3 perfiles gratis](https://blog.stremio.com/black-friday-deal-and-new-free-features/) en todas las plataformas (actualiza la app). Cada perfil tiene sus propios addons: lo que instales en el perfil de los niños no aparece en el tuyo. Si tu Stremio es una versión antigua sin perfiles, actualízalo o usa una cuenta aparte. Por si acaso, haz esta prueba primero:

**0. ¿Perfil o cuenta aparte?**

1. Crea un perfil para los niños e instala en él un addon cualquiera.
2. Vuelve a tu perfil y mira tus addons instalados.
   - **Si ese addon no aparece en tu perfil**, los addons van por perfil: sigue los pasos de abajo dentro del perfil de los niños y sáltate los pasos 1 y 2.
   - **Si aparece**, los addons se comparten en toda la cuenta y un perfil no sirve. Desinstala ese addon y usa una cuenta aparte, empezando por el paso 1.
3. Si los perfiles permiten PIN, ponle uno a tu perfil.

1. **Crea una cuenta de Stremio para los niños** (solo si el paso 0 lo indica). Hazlo en [stremio.com](https://www.stremio.com/register) o desde la app, con un correo distinto al tuyo. Con Gmail sirve `tucorreo+ninos@gmail.com`: es otra cuenta para Stremio, pero los correos te llegan a tu misma bandeja. Usa una contraseña que los niños no sepan.
2. **En el dispositivo de los niños, cierra tu sesión** (solo con cuenta aparte) (Configuración → Cerrar sesión) y entra con la cuenta nueva. No guardes tu contraseña en ese dispositivo.
3. **Instala Kids+.** Abre la página de configuración en ese mismo dispositivo y pulsa **Instalar en Stremio**. Si el botón no abre la app, copia el enlace y en Stremio ve a **Addons**, pégalo en el buscador de arriba y pulsa **Instalar**.
4. **Instala tu addon de fuentes** de la misma forma. OpenSubtitles v3 suele venir instalado; si no, agrégalo.
5. **Revisa Addons → Instalados** y desinstala todo lo que no sean Kids+, tus fuentes y OpenSubtitles. Una cuenta nueva trae varios addons por defecto:
   - **YouTube:** desinstálalo. Su búsqueda muestra cualquier canal, sin filtro.
   - **Public Domain Movies:** desinstálalo. Son películas antiguas sin clasificación, incluidas algunas de terror.
   - **WatchHub:** desinstálalo. Solo enlaza a Netflix, Amazon y otros servicios, y no aporta nada al perfil infantil.
   - **OpenSubtitles** (el oficial) y **OpenSubtitles v3:** basta con uno; deja OpenSubtitles v3.
   - **Local Files:** solo reproduce archivos de ese dispositivo; puedes dejarlo.
   - **Cinemeta:** no se puede desinstalar (ver abajo).
6. **Ordena los addons** para que Kids+ quede de primero, y así sus filas salgan arriba en el inicio. En Stremio el orden de las filas sigue el orden de los addons.

**Lo que Stremio no deja cerrar:**

- **Cinemeta sigue activo.** Sus filas de "Populares" aparecen en el inicio y su búsqueda muestra todo, aunque Kids+ esté instalado. El nuevo Addon Manager de Stremio permite ordenar los addons por catálogos, búsqueda y fuentes: ponle a Kids+ el primer lugar en cada uno. Algunas herramientas de la comunidad permiten ocultar los catálogos de Cinemeta; úsalas bajo tu responsabilidad.
- **Sin PIN, el perfil no está cerrado.** Si los perfiles de Stremio no tienen PIN, o los niños saben tu contraseña, pueden pasar a tu espacio.

**Prueba en Stremio:**

1. En el inicio deben aparecer las filas de Kids+ con títulos para la edad elegida.
2. Abre una película infantil y un episodio de una serie: deben aparecer fuentes en tu idioma.
3. Al buscar "Deadpool", **los resultados de Kids+ deben salir vacíos**. Los de Cinemeta sí van a aparecer: es la limitación de arriba.

---

## Cuando crezcan

Crea un enlace nuevo en la página de configuración con más edad. Instálalo en el perfil o la cuenta de los niños y **desinstala el anterior**.

## ¿Algo se coló?

Abre un issue en GitHub con el nombre del título, la app y la edad elegida.
