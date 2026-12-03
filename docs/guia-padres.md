# Guía para padres: perfil infantil en Nuvio (y Stremio) con Kids+

Unos 15 minutos. Al final tendrás un perfil donde los niños solo ven y encuentran contenido para su edad.

> Ningún filtro es perfecto. Kids+ usa la clasificación oficial de EE. UU. de TMDB y puede haber errores en esos datos. Revisa de vez en cuando lo que ven.

## Por qué Nuvio

Nuvio tiene **perfiles con PIN**, y cada perfil tiene sus propios addons. Stremio no tiene perfiles, y su catálogo oficial (Cinemeta) no se puede desinstalar desde la app, así que su búsqueda muestra todo. Si usas Stremio, crea una **cuenta aparte** para los niños y lee el punto 6.

## 1. Crea el perfil de los niños

En Nuvio, crea un perfil nuevo vacío, que no copie nada del tuyo.

## 2. Instala Kids+

1. Abre https://kids-plus.jonathanmercutio.workers.dev/configure.
2. Pega tu clave gratuita de TMDB. Se consigue en themoviedb.org → Configuración → API.
3. Elige la edad (0+, 6+, 9+, 12+) y el idioma.
4. Copia el enlace. En Nuvio, entra al perfil de los niños → Configuración → Addons → agregar addon → pega el enlace.

Guarda el enlace como si fuera una contraseña: lleva tu clave de TMDB cifrada. Cuando crezcan, crea un enlace nuevo con más edad y reemplaza el anterior.

## 3. Agrega un addon de fuentes (para reproducir)

Kids+ solo muestra catálogos. Para reproducir necesitas un addon de fuentes, normalmente con un servicio de debrid. Lo más cómodo es **tu propia configuración de AIOStreams** ([proyecto](https://github.com/Viren070/AIOStreams), con instancias públicas). Al configurarla:

- Activa solo los recursos **stream** y **subtitles**. Desactiva catálogos y fichas (meta), porque si no se saltan el filtro de edad.
- En idiomas preferidos pon el tuyo primero (por ejemplo "Latino" y luego "Spanish").
- No incluyas addons de biblioteca personal ni catálogos de terceros.
- Si usas MediaFusion dentro de AIOStreams, activa sus filtros de clasificación y desnudez.

**No compartas tu enlace de AIOStreams**: lleva tu clave de debrid.

## 4. Subtítulos (opcional)

OpenSubtitles v3: `https://opensubtitles-v3.strem.io/manifest.json`. Sirve para cuando algo no está doblado.

## 5. Cierra las puertas

- **Deja solo esos 3 addons** en el perfil infantil. Cualquier otro catálogo trae su propia búsqueda sin filtro.
- **Pon PIN a los perfiles de adultos**, para que no puedan cambiarse a ellos.
- **Nuvio en TV:** en el perfil infantil, Configuración → **Enriquecimiento TMDB → apagado**. Si está encendido, el reparto (con la filmografía de cada actor) y "Más como esto" muestran títulos sin filtrar. Kids+ igual impide abrirlos, pero se ven los pósters.
- **Reinicia la app por completo** después de cambiar ajustes. La app guarda en memoria las fichas ya abiertas.

## 6. Si usas Stremio

- Usa una **cuenta de Stremio solo para los niños**.
- Cinemeta no se puede desinstalar desde la app y su búsqueda no está filtrada. Algunas herramientas de la comunidad permiten ocultar sus catálogos; úsalas bajo tu responsabilidad.

## Prueba final

1. Busca "Deadpool", "Chucky" y "Juego del Calamar": no debe salir nada.
2. Abre una película infantil y un episodio de una serie: deben aparecer fuentes en tu idioma.
3. Intenta cambiarte a un perfil de adulto: debe pedir PIN.

¿Algo se coló? Abre un issue en GitHub con el nombre del título y la edad elegida.
