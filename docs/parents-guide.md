# Parents' guide: a kids profile in Nuvio (and Stremio) with Kids+

About 15 minutes. You'll end up with a profile where kids only see and find content for their age.

> No filter is perfect. Kids+ uses TMDB's official US ratings, and that data can contain mistakes. Check in on what they watch now and then.

## Why Nuvio

Nuvio has **profiles with PINs**, and each profile has its own addons. Stremio has no profiles, and its official catalog (Cinemeta) can't be uninstalled from the app, so its search shows everything. If you use Stremio, make a **separate account** for the kids and read step 6.

## 1. Create the kids profile

In Nuvio, create a new, empty profile that doesn't copy anything from yours.

## 2. Install Kids+

1. Open https://kids-plus.jonathanmercutio.workers.dev/configure.
2. Paste your free TMDB key. You get it at themoviedb.org → Settings → API.
3. Pick the age (0+, 6+, 9+, 12+) and the language.
4. Copy the link. In Nuvio, go to the kids profile → Settings → Addons → add addon → paste the link.

Keep the link like a password: it carries your TMDB key, encrypted. When they grow up, create a new link with a higher age and replace the old one.

## 3. Add a streams addon (to play)

Kids+ only shows catalogs. To play titles you need a streams addon, usually with a debrid service. The easiest option is **your own AIOStreams configuration** ([project](https://github.com/Viren070/AIOStreams), with public instances). When you set it up:

- Enable only the **stream** and **subtitles** resources. Turn off catalogs and meta, otherwise they bypass the age filter.
- Put your language first in preferred languages.
- Don't include personal-library addons or third-party catalogs.
- If you use MediaFusion inside AIOStreams, turn on its certification and nudity filters.

**Don't share your AIOStreams link**: it carries your debrid key.

## 4. Subtitles (optional)

OpenSubtitles v3: `https://opensubtitles-v3.strem.io/manifest.json`. Useful when something isn't dubbed.

## 5. Close the doors

- **Keep only those 3 addons** on the kids profile. Any other catalog brings its own unfiltered search.
- **Put a PIN on adult profiles**, so kids can't switch to them.
- **Nuvio on TV:** on the kids profile, Settings → **TMDB enrichment → off**. When it's on, cast pages (with each actor's filmography) and "More like this" show unfiltered titles. Kids+ still stops them from opening, but the posters are visible.
- **Fully restart the app** after changing settings. The app keeps already-opened titles in memory.

## 6. If you use Stremio

- Use a **Stremio account just for the kids**.
- Cinemeta can't be uninstalled from the app, and its search isn't filtered. Some community tools can hide its catalogs; use them at your own risk.

## Final check

1. Search "Deadpool", "Chucky" and "Squid Game": nothing should come up.
2. Open a kids movie and a series episode: streams in your language should appear.
3. Try switching to an adult profile: it should ask for the PIN.

Did something slip through? Open a GitHub issue with the title and the age you picked.
