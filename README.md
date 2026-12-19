# Kids+

**Kid-safe movie and series catalogs for Stremio and Nuvio, by age, in English, Spanish, Portuguese or French.**
[Leer en español](README.es.md) · [Parents' guide](docs/parents-guide.md)

👉 **Install:** https://kids-plus.jonathanmercutio.workers.dev/configure

Parents keep asking on Reddit how to set up a kids profile, and the answer is usually a long list of tweaks. Kids+ boils it down to three addons on a kids profile:

| Addon | What it does |
|---|---|
| **Kids+** (this one) | Home rows and search, filtered by age |
| A streams addon (e.g. your own AIOStreams config) with a **paid debrid service**, from about €3/mo ([comparison](docs/parents-guide.md#3-a-debrid-service-paid)) | Plays what Kids+ shows |
| OpenSubtitles v3 (optional) | Subtitles when something isn't dubbed |

## What Kids+ does

- **Age bands:** 0+, 3+, 6+, 9+, 12+, using official US ratings from TMDB:

  | Band | Movies | Series | Default genres |
  |---|---|---|---|
  | 0+ | G | TV-Y | Animation, Kids/Family |
  | 3+ | G | TV-Y, TV-G | Animation, Kids/Family |
  | 6+ | G, PG | TV-Y, TV-Y7, TV-G | Animation, Kids/Family |
  | 9+ | G, PG | + TV-PG | + Adventure, Fantasy, Comedy (movies) |
  | 12+ | up to PG-13 | up to TV-14 | any (ratings only) |

- **Leaves out what TMDB tags as horror or crime** (movies), crime and mystery (series), plus talk shows, reality, news and soaps. Below 12+ it also blocks thriller (movies), and at 0+, 3+ and 6+ war too. TMDB has no horror genre for series, so a scary series rated within the band and tagged e.g. Sci-Fi can still appear.
- **Unrated titles are excluded.** A movie is shown only if *every* US certification it has is allowed, so a PG film with an R-rated cut stays out.
- **Filtered search.** Typing "Deadpool" or "Chucky" in the kids catalogs returns nothing.
- **Direct links are filtered too.** If the app asks for a title outside the band (from a cast page, "More like this", a shared link), Kids+ returns nothing, so it won't open.
- **Parents' guide pages** in four languages, on the same site (`/es/…`, `/en/…`, `/pt/…`, `/fr/…`), with a sitemap for search engines.
- **Titles and descriptions** in Latin American Spanish, Spain Spanish, English, Brazilian Portuguese or French. The setup page is in those four languages too, has a link preview for sharing, and a "Recommend Kids+" button that shares only the setup page, never your install link.
- **"Seasonal movies" and "Seasonal series" rows, first on the home screen.** Each part of the year has a theme, and these two rows show its movies and series, with the same age filters; then come the usual "Movies" and "Series" rows. The theme changes on its own by the local date (from the language you picked: Mexico, Spain, the US, Brazil or France); each title's description names it. While a season lasts, its titles show only in the seasonal rows, not in the usual ones. Some themes have few kids' series on TMDB, and an empty row is simply not shown. Nuvio picks the rows up by itself. Stremio keeps the list of rows it got when the addon was installed, so a Stremio profile that installed Kids+ before version 1.3 sees the new rows and order after reinstalling the addon once. After that, nothing to reinstall: the theme changes inside the rows.

| Dates | Theme |
|---|---|
| Dec 1 – Jan 6 | Christmas |
| Jan 7 – 31 | Winter and snow |
| February | Friendship |
| March | Dinosaurs |
| April | Oceans and seas |
| May | Mom's month |
| June | Dad's month |
| July | Summer vacation |
| August | Back to school |
| September | Space adventures |
| October | Not-so-scary Halloween |
| November | Dogs |

- **Optional extra check with other countries.** On the setup page, after the age, you choose: *US only* (as before, most titles), *Reinforced* (a title is left out when two of Spain, Mexico, Germany and the UK rate it at least 3 years above the band; it removes 1–5% of movies and 6–24% of series, e.g. *Hogfather* in 9+ or *Family Guy* in 12+) or *Strict* (one of those countries rating it above the band is enough; it removes up to half the series and classics like *Toy Story* in 0+). Figures measured on the first 100 titles of each row in December 2026. Your choice travels inside your link; to change it, create a new link.
- **New releases.** Page 1 of the Movies and Series rows starts with up to 6 titles released in the last 120 days (movies out at home, digital or disc; series first aired), marked "🆕 New." and checked like everything else.
- **Bedtime.** From 7 p.m. to 6 a.m. local time, the "Seasonal movies" row keeps only calm titles: no action, adventure, sci-fi, mystery, thriller, crime, war, horror or westerns, and at most 100 minutes long. Their description starts with *"🌙 Bedtime pick."* If the theme has no calm titles, the row shows its usual list. Nothing to reinstall: only the row's contents change. The time comes from the language you picked (for English, New York time).
- **"Is the kids profile locked down?" checklist.** After creating the link, and from the setup page footer for families who already have it, a short checklist for Stremio, Nuvio or both: a kids-only profile, no other catalogs, PIN on adult profiles, Cinemeta rows off, TMDB enrichment off, and a final search test. The ticks are saved only in your browser.
- **The rating is always visible.** Every title's description starts with its official rating and the band, e.g. *"Rated PG (US), allowed for 6+."*, so the adult knows why it shows up. Seasonal titles also name the theme (*"Christmas special."*). On the title page it also shows the rating in Spain, Mexico, the UK and Germany when TMDB has it (*"Elsewhere: UK 12A · Spain 7."*), to compare at a glance.

## What it doesn't do

- It **doesn't provide streams**. Pair it with a streams addon.
- It **can't hide other addons**. Stremio/Nuvio addons can add content but can't restrict the app. Keep the kids profile clean (see the [parents' guide](docs/parents-guide.md)).
- **No filter is perfect.** It depends on TMDB's rating and genre data (e.g. a G-rated, family-tagged "Squid Game: Fireplace" video can show up in search). Kids+ helps, but it doesn't replace adult supervision.

## Privacy and your TMDB key

Each family uses **its own free TMDB key**. The setup page checks it with TMDB and builds an install link with your settings and key **encrypted (AES-GCM) inside the link**. Your settings and key are not stored server-side and request logging is off, but whoever runs the server holds the decryption secret and could decrypt links; self-host if you prefer. Treat your install link like a password. To invalidate a lost link, regenerate your TMDB key.

**Short links (optional).** On the last step you can create a short link (`/i/abcd2345/manifest.json`) and its QR code, much easier to type on a TV. Only then does the server store your link, still encrypted, under that random code (Cloudflare KV). The short link is as secret as the long one.

**Hidden titles (optional).** On the setup page ("Hide titles", or the app's Configure button) a family can hide titles for its own link only. The server stores the list of hidden titles (id and name) under a SHA-256 fingerprint of the link, never the link itself, and removes them from that family's rows, search and title pages. A new link starts with an empty list.

**Update e-mails (optional).** Parents who want news about Kids+ can leave their e-mail on the setup page, with a box they must tick. Only the address, the language and the date are kept (Cloudflare KV, under a keyed hash of the address), used only for these notices and never sold or shared. Every e-mail carries a one-click unsubscribe link (`/unsubscribe`) that deletes the address.

**Ideas from parents.** The setup page invites parents to suggest improvements (`/suggest`). An idea keeps only its text (up to 500 characters), the page language and the country, in the same anonymous counters, and is read by the maintainer.

**Title reports.** Every title page has a "⚑ Report this title" link to a form (`/report`). A report keeps the title, the reason, the optional comment, the age band, the language and the country, nothing that identifies the parent. Confirmed titles go into `src/blocklist.js` and disappear for every family without reinstalling.

**Family count.** The setup page shows "used by more than N families in M countries": a counter of links created and the list of their countries, rounded down to tens and only shown from 20.

**Anonymous usage counters.** To know how many families use it, the server counts events (setup page views, links created, manifest loads, rows loaded, searches and title pages opened) with Cloudflare Workers Analytics Engine. Each count records only the event, the age band, the language, the extra-country filter you chose, the country and the time. Setup page views and new links also record where the visit came from: a short `?ref=` tag from the link you followed (for example `whatsapp` or `guide-en`), or only the name of the site that sent you (for example `google` or `reddit.com`), never the full address. The setup page also reports how far each visit got (the step number, a missing, mistyped or rejected key, or a press of the TMDB links, Install, Copy or the TV short link), with the page language and country only, so we can see which step is hard. The counters never record your install link, your TMDB key, your IP address, what was searched or which title was opened. Separately, Cloudflare's shared edge cache keeps responses for 1 to 24 hours, keyed by age band, extra-country filter, language and the normalized request (for example a search term or a title id), never by key or link. Self-hosters can remove the `analytics_engine_datasets` binding from `wrangler.jsonc` and nothing is counted.

**Setup page visits.** The public setup page (`/configure`, only that page) also loads Cloudflare Web Analytics to see which countries visitors come from. It sets no cookies and does not fingerprint visitors; it never loads on the add-on routes or on the `/<your link>/configure` page, so your link never reaches it. Self-hosters get it only if they set the optional `WEB_ANALYTICS_TOKEN` secret.

## Self-hosting (Cloudflare Workers, free plan)

The usage counters are optional. If Workers Analytics Engine isn't enabled on your account, or you don't want them, delete the `analytics_engine_datasets` block from `wrangler.jsonc` before deploying. If you keep it, the counts go to your own Cloudflare account.

```bash
git clone https://github.com/jonathanmercutio2013/kids-plus.git && cd kids-plus
npm install
openssl rand -base64 32 | npx wrangler secret put CONFIG_SECRET
npx wrangler deploy
npm test        # 81 tests, TMDB mocked
```

For local dev, copy `.dev.vars.example` to `.dev.vars`, put a random 32-byte base64 value in it, and run `npx wrangler dev`. If you rotate `CONFIG_SECRET`, every existing install link stops working.

To read the counters, set `CF_ACCOUNT_ID` and `CF_API_TOKEN` (a token with *Account Analytics: Read*) in your environment and run `node scripts/stats.mjs 7`.

The free plan gives 100,000 requests/day. Responses are cached by age, language and normalized request, so popular rows are shared between families. Per-IP rate limits apply to link creation (10/min) and addon routes (120/min).

## Support Kids+

Kids+ is free, ad-free and has no paid plan. If it helps your family and you want to chip in for the coffee, you can do it on [Ko-fi](https://ko-fi.com/jonathanmercutio). Thank you!

## Credits and license

MIT. A fork of [Kids Content](https://github.com/manuelford/stremio-kids-addon) by Manuel Ford, ported to Cloudflare Workers, made bilingual and configurable, with stricter filters.

This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.
