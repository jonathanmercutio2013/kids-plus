# Parents' guide: a kids profile with Kids+ in Nuvio or Stremio

About 20 minutes. By the end, the kids will have their own space where they only see and find content for their age.

> No filter is perfect. Kids+ uses TMDB's official US ratings, and that data can contain mistakes. Check in on what they watch now and then.

## The main rule: kids never use your profile

Before installing anything, create **a separate space for the kids**: a **profile** in Nuvio or an **account** in Stremio. Addons belong to a profile (Nuvio) or an account (Stremio). If the kids use yours, they see everything you have installed, and Kids+ can't hide it.

| | Nuvio | Stremio |
|---|---|---|
| Kids' space | A profile inside your account | A separate account (another email) |
| PIN for adult profiles | Yes | Doesn't exist |
| Catalog you can't remove | None | Cinemeta ("Popular" rows and unfiltered search) |
| Result | They only see what Kids+ filters | Kids+ adds kids rows, but Cinemeta still shows everything |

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
3. Pick the age (0+, 6+, 9+, 12+) and the title language.
4. At the end you'll see your link, an **Install in Stremio** button and a **Copy link** button.

Keep the link like a password: it carries your TMDB key, encrypted.

### 3. A streams addon (to play)

Kids+ only shows catalogs. To play titles you need a streams addon, usually with a debrid service. The easiest option is **an AIOStreams configuration just for the kids** ([project](https://github.com/Viren070/AIOStreams), with public instances). When you set it up:

- Enable only the **stream** and **subtitles** resources. Turn off catalogs and meta, otherwise they bypass the age filter.
- Put your language first in preferred languages.
- Don't include personal-library addons or third-party catalogs.
- If you use MediaFusion inside AIOStreams, turn on its certification and nudity filters.

**Don't share your AIOStreams link**: it carries your debrid key.

### 4. Subtitles (optional)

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
9. **Nuvio on TV only:** on the kids profile, Settings → **TMDB enrichment → off**. When it's on, cast pages (with each actor's filmography) and "More like this" show unfiltered posters. Kids+ still stops them from opening, but they're visible.
10. **Fully close the app and open it again.** The app keeps already-opened titles in memory.

**Nuvio check:**

1. On the kids profile, search "Deadpool", "Chucky" and "Squid Game": nothing should come up.
2. Open a kids movie and a series episode: streams in your language should appear.
3. Try switching to an adult profile: it should ask for the PIN.

---

## Option B: Stremio step by step

Stremio has no profiles: the kids' space is **another account**.

1. **Create a Stremio account for the kids.** Do it at [stremio.com](https://www.stremio.com/register) or in the app, with an email other than yours. With Gmail, `youremail+kids@gmail.com` works: Stremio sees a different account, but the emails land in your own inbox. Use a password the kids don't know.
2. **On the kids' device, sign out** (Settings → Log out) and sign in with the new account. Don't save your password on that device.
3. **Install Kids+.** Open the setup page on that same device and press **Install in Stremio**. If the button doesn't open the app, copy the link, go to **Addons** in Stremio, paste it into the search box at the top and press **Install**.
4. **Install your streams addon** the same way. OpenSubtitles v3 usually comes preinstalled; if not, add it.
5. **Check Addons → Installed** and uninstall everything except Kids+, your streams addon and OpenSubtitles. Cinemeta and some system addons can't be uninstalled.
6. **Reorder the addons** so Kids+ is first and its rows show at the top of the home screen. In Stremio, home rows follow the addon order.

**What Stremio won't let you lock down:**

- **Cinemeta stays on.** Its "Popular" rows show on the home screen and its search shows everything, even with Kids+ installed. Some community tools can hide its catalogs; use them at your own risk.
- **There's no PIN.** If the kids know your password, or your session is open on the device, they can get into your account.

**Stremio check:**

1. The home screen should show the Kids+ rows with titles for the chosen age.
2. Open a kids movie and a series episode: streams in your language should appear.
3. When you search "Deadpool", **the Kids+ results should be empty**. Cinemeta's results will still appear: that's the limitation above.

---

## When they grow up

Create a new link on the setup page with a higher age. Install it on the kids' profile or account and **uninstall the old one**.

## Did something slip through?

Open a GitHub issue with the title, the app and the age you picked.
