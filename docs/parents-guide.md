# Parents' guide: a kids profile with Kids+ in Nuvio or Stremio

About 20 minutes. By the end, the kids will have their own space where they only see and find content for their age.

> No filter is perfect. Kids+ uses TMDB's official US ratings, and that data can contain mistakes. Check in on what they watch now and then.

## The main rule: kids never use your profile

Before installing anything, create **a kids profile**, in Nuvio or Stremio. In both apps each profile has its own addons. If the kids use your space, they see everything you have installed, and Kids+ can't hide it.

| | Nuvio | Stremio |
|---|---|---|
| Kids' space | A profile inside your account | A profile inside your account (up to 3 free since Nov 2026) |
| PIN for adult profiles | Yes | Yes (4 digits) |
| Catalog you can't remove | None | Cinemeta (its rows and search can be turned off per profile) |
| Result | They only see what Kids+ filters | Home and search filtered once Cinemeta is off; **Discover** still shows Cinemeta |

**Recommendation:** use Nuvio if you can. With Stremio, Kids+ helps, but it can't give you a locked-down profile (see [Option B](#option-b-stremio-step-by-step)).

---

## Common part: what you need for both apps

### 1. Your free TMDB key

1. Create an account at [themoviedb.org](https://www.themoviedb.org/signup) and confirm your email.
2. Go to your profile → **Settings** → **API**.
3. Request a **Developer** key for personal use and fill in the form.
4. Copy the **API Key** (32 characters) or the **API Read Access Token** (the long one starting with `eyJ`). Either works.

### 2. Your Kids+ link

1. Open https://kids-plus.jonathanmercutio.workers.dev/configure.
2. Paste your TMDB key.
3. Pick the age (0+, 3+, 6+, 9+, 12+) and the title language.
4. At the end you'll see your link, an **Install in Stremio** button and a **Copy link** button.

Keep the link like a password: it carries your TMDB key, encrypted.

### 3. A debrid service (paid)

To play titles you need a **debrid service**. It's a subscription of a few euros a month that downloads the video on its servers and delivers it to you fast, without buffering. **Kids+ doesn't include it and it isn't free.** You pay the service you choose directly, and its key goes into AIOStreams (step 4). Without debrid, AIOStreams finds almost no playable streams.

All of these work with AIOStreams:

| Service | Approx. price | Billing | Free plan | Good to know |
|---|---|---|---|---|
| [Real-Debrid](https://real-debrid.com) | €3 for 15 days, €4 for 30, €9 for 90, €16 for 180 | Prepaid, no auto-renewal | No | The most popular, with the most cached content. It only allows streaming from **one IP at a time**: fine at home, but if someone streams on a phone away from home while the kids watch on the TV, it can cut out. |
| [TorBox](https://torbox.app) | Essential $3/mo, Standard $5, Pro $10 | Monthly or yearly subscription | Yes, very limited | A good Real-Debrid alternative. The free plan is enough to try it. |
| [AllDebrid](https://alldebrid.com) | About €3/mo; longer packs work out cheaper | Subscription or packs | No | Similar to Real-Debrid. |
| [Debrid-Link](https://debrid-link.com) | From €3 for 15 days up to about €25 for 300 days | Packs | No | Has a daily download cap. |
| [Premiumize](https://www.premiumize.me) | About €10/mo, less if paid yearly | Subscription | No | The priciest, but includes cloud storage and a VPN. |

Prices checked in December 2026 on comparison sites, not the official pages. They change often: confirm on each service's website before paying.

**Which one?** If unsure, start with **Real-Debrid 30 days (€4)**, or try **TorBox** for free. If your household streams from several places at once, look at TorBox or AllDebrid.

To connect it:

1. Create the account with the service and pay for the plan.
2. Copy your **API key**. It's usually under "My account" or in a section called API.
3. Paste it into AIOStreams, in the services section, when you set it up (step 4).

**Your debrid key is like a password:** don't share it, and don't share your AIOStreams link, which uses it.

### 4. A streams addon (to play)

Kids+ only shows catalogs. To play what it shows you need a streams addon connected to your debrid. The easiest option is **an AIOStreams configuration just for the kids** ([project](https://github.com/Viren070/AIOStreams), with public instances). When you set it up:

- **Put your debrid key in the services section.** It won't work without it.
- Enable only the **stream** and **subtitles** resources. Turn off catalogs and meta, otherwise they bypass the age filter.
- Put your language first in preferred languages.
- Don't include personal-library addons or third-party catalogs.
- If you use MediaFusion inside AIOStreams, turn on its certification and nudity filters.

**Don't share your AIOStreams link**: it carries your debrid key.

### 5. Subtitles (optional)

OpenSubtitles v3: `https://opensubtitles-v3.strem.io/manifest.json`. Useful when something isn't dubbed.

---

## Option A: Nuvio step by step

1. **Sign in to Nuvio with your account.** That way profiles and their addons sync across your devices.
2. **Put a PIN on your profile** and on any other adult profile, from each profile's edit screen. Without a PIN, kids can switch to your profile.
3. **Create the kids profile.** On the profiles screen choose add profile, and give it a name and avatar. It must start **empty**: if the app offers to copy another profile's addons, don't.
4. **Open the kids profile** → **Settings** → **Addons**.
5. **Remove any addon** already listed on that profile.
6. **Add Kids+:** use the add addon option and paste your Kids+ link.
7. **Add your streams addon and, if you want, OpenSubtitles** the same way.
8. **Check that only those 2 or 3 addons remain.** Any other catalog brings its own unfiltered search.
9. **On every Nuvio version (TV, computer and phone):** on the kids profile, Settings → **TMDB enrichment → off**. When it's on, cast pages (with each actor's filmography) and "More like this" show unfiltered posters. Kids+ still stops them from opening, but they're visible.
10. **Fully close the app and open it again.** The app keeps already-opened titles in memory.

**Nuvio check:**

1. On the kids profile, search "Deadpool", "Chucky" and "Squid Game": nothing should come up.
2. Open a kids movie and a series episode: streams in your language should appear.
3. Try switching to an adult profile: it should ask for the PIN.

---

## Option B: Stremio step by step

Since November 2026 Stremio includes [up to 3 free profiles](https://blog.stremio.com/black-friday-deal-and-new-free-features/) on all platforms. Update the app. Each profile has its own addons, and profiles support a 4-digit PIN.

Menu names below come from the Stremio web app and may differ slightly by app and language.

1. **Put a PIN on your profile** from **Manage Profiles** → your profile → **Set a PIN**. Without a PIN, kids can switch to your profile.
2. **Create the kids profile** with **Add profile**:
   - Leave **"Clone addons" off**, so it doesn't copy your addons.
   - Leave **"Allow profile to manage addons" off**. That way the kids can't install or remove addons; you manage them from your profile.
3. **From your profile**, go to **Manage Profiles** → the kids profile → **Profile addons**. That's where you install and uninstall that profile's addons. If the profile lacks the permission, you'll see its uninstall buttons disabled when you're inside it.
4. **Install Kids+:** copy your Kids+ link and add it under **Profile addons**. Alternatively, briefly turn on the manage-addons permission, open the kids profile, press **Install in Stremio** on the setup page, then turn the permission off again.
5. **Install your streams addon** the same way. OpenSubtitles v3 usually comes preinstalled.
6. **Uninstall what isn't needed.** A new profile comes with several default addons:
   - **YouTube:** uninstall it. Its search shows any channel, unfiltered.
   - **Public Domain Movies:** uninstall it. They're old, unrated movies, some of them horror.
   - **WatchHub:** uninstall it. It only links out to Netflix, Amazon and other services and adds nothing to a kids profile.
   - **OpenSubtitles** (the official one) and **OpenSubtitles v3:** one is enough; keep OpenSubtitles v3.
   - **Local Files:** it only plays files on that device; you can keep it.
   - **Cinemeta:** it's a protected addon and can't be uninstalled (see below).
7. **Turn Cinemeta off in the kids profile's "Content settings"**, which has three tabs:
   - **Board:** turn off the 4 Cinemeta rows (Popular and Featured, movies and series). Leave only the Kids+ rows on.
   - **Search:** turn Cinemeta off and leave only Kids+. That makes search age-filtered.
   - **Streams:** keep your streams addon on.
   - To change the order within a tab, drag the dots handle (⋮⋮) on the left. The addon list itself can't be reordered in Stremio, and it doesn't need to be.

You don't need external "addon manager" tools that ask for your authKey. Those tools also only see the main account's addons, not each profile's.

If your Stremio is an older version without profiles, update it. If you can't, create a separate account for the kids with another email. With Gmail, `youremail+kids@gmail.com` works and lands in your own inbox.

**What Stremio won't let you lock down:**

- **Cinemeta can't be uninstalled.** Its rows and search can be turned off in step 7, but the addon stays installed and still provides title details. If someone reaches a title through a direct link, Stremio can open it.
- **The Discover section can't be filtered.** Content settings only has the Board, Search and Streams tabs, so Discover still shows Cinemeta's catalogs (Popular, New, Featured) with no age filter. The picker at the top of Discover lets you choose the Kids+ catalogs, but kids can switch it back. If you need a profile without that gap, use Nuvio.

**Stremio check:**

1. The home screen should show the Kids+ rows with titles for the chosen age.
2. Open a kids movie and a series episode: streams in your language should appear.
3. Search "Deadpool", "Chucky" and "Squid Game": nothing should come up. If Cinemeta results appear, check the Search tab in step 7.
4. Try switching to your profile: it should ask for the PIN.

---

## When they grow up

Create a new link on the setup page with a higher age. Install it on the kids' profile or account and **uninstall the old one**.

## Seasons and ratings

- Kids+ has two rows, **"Seasonal movies"** and **"Seasonal series"**, shown first, that change theme on their own (Christmas in December, not-so-scary Halloween in October). Nuvio shows them by itself. In Stremio, if you installed Kids+ before version 1.3, reinstall it once to see them in that order; after that, never again.
- Every title's description starts with its official rating, e.g. *"Rated PG (US), allowed for 6+."* If something looks out of place, that's the rating it came in with.
- Some titles fit by the US rating but are rated for older kids elsewhere (for example *Hogfather*: TV-PG in the US, 12 in Spain and Germany). On the setup page you can turn on the **extra check with other countries**: *Reinforced* removes what two of Spain, Mexico, Germany and the UK rate at least 3 years above the band; *Strict* removes what any of them rates above it. To change it, create a new link and reinstall.

## Did something slip through?

Every Kids+ title page has a **⚑ Report this title** link (in Stremio it shows next to the genres and cast). You can also use the form at https://kids-plus.jonathanmercutio.workers.dev/report or [open a GitHub issue](https://github.com/jonathanmercutio2013/kids-plus/issues) with the title, the app and the age you picked. Confirmed titles are removed for every family, with nothing to reinstall.
