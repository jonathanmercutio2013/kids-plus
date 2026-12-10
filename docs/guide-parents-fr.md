# Guide pour les parents : un profil enfant dans Stremio ou Nuvio avec Kids+

Environ 20 minutes. À la fin, les enfants auront leur propre espace, où ils ne voient et ne trouvent que du contenu adapté à leur âge.

> Aucun filtre n'est parfait. Kids+ utilise la classification officielle américaine publiée par TMDB, et ces données peuvent contenir des erreurs. Jetez un œil de temps en temps à ce qu'ils regardent.

## La règle principale : les enfants n'utilisent jamais votre profil

Avant d'installer quoi que ce soit, créez **un profil pour les enfants**, dans Nuvio ou dans Stremio. Dans les deux apps, chaque profil a ses propres addons. Si les enfants utilisent votre espace, ils verront tout ce que vous avez installé, et Kids+ ne peut pas le cacher.

**Recommandation :** utilisez Nuvio si possible. Dans Stremio, Kids+ aide, mais la section Découvrir continue d'afficher Cinemeta sans filtre.

## Ce qu'il vous faut (pour les deux apps)

### 1. Votre clé TMDB gratuite

1. Créez un compte sur [themoviedb.org](https://www.themoviedb.org/signup) et confirmez votre e-mail.
2. Allez dans votre profil → **Paramètres** → **API** et demandez une clé de type **Developer**, pour un usage personnel.
3. Copiez la **API Key** (32 caractères).

La page de configuration de Kids+ explique le formulaire champ par champ.

### 2. Votre lien Kids+

1. Ouvrez https://kids-plus.jonathanmercutio.workers.dev/configure.
2. Collez votre clé TMDB, choisissez l'âge (0+, 3+, 6+, 9+, 12+) et la langue (par exemple Français).
3. À la fin, vous aurez votre lien, le bouton **Installer dans Stremio** et, pour la TV, un **lien court** avec QR code.

Gardez le lien comme un mot de passe : il contient votre clé TMDB chiffrée.

### 3. Un service debrid (payant) et un addon de sources

Kids+ n'affiche que des catalogues. Pour regarder, il faut un **service debrid** (Real-Debrid, TorBox, AllDebrid… ; à partir d'environ 3 € par mois) et un addon de sources, par exemple une configuration [AIOStreams](https://github.com/Viren070/AIOStreams) réservée aux enfants :

- Mettez la clé debrid dans la section des services.
- Activez seulement les ressources **stream** et **subtitles** : sans catalogues ni métadonnées, sinon elles contournent le filtre d'âge.
- Mettez votre langue en premier (par exemple « French »).

Sous-titres (facultatif) : OpenSubtitles v3.

## Nuvio pas à pas

1. Mettez un **code PIN** sur votre profil et sur les autres profils adultes.
2. Créez le profil des enfants **vide** (sans copier les addons d'un autre profil).
3. Dans le profil des enfants → **Paramètres** → **Addons** : retirez ce qui s'y trouve et ajoutez Kids+, l'addon de sources et, si vous voulez, OpenSubtitles.
4. Sur toutes les versions de Nuvio (TV, ordinateur et téléphone) : dans le profil des enfants, désactivez **Enrichissement TMDB** (sinon « Plus comme ça » montre des titres non filtrés).
5. Fermez complètement l'app puis rouvrez-la.

**Test :** cherchez « Deadpool » et « Chucky » : rien ne doit apparaître. Essayez de passer à un profil adulte : le code PIN doit être demandé.

## Stremio pas à pas

Depuis novembre 2026, Stremio propose jusqu'à 3 profils gratuits, avec un code PIN à 4 chiffres.

1. Mettez un **code PIN** sur votre profil.
2. Créez le profil des enfants avec **« Cloner les modules »** et **« Autoriser le profil à gérer les modules »** désactivés.
3. Depuis votre profil, dans **Gérer les profils** → profil des enfants → **Modules du profil**, installez Kids+ et l'addon de sources.
4. Désinstallez YouTube, Public Domain Movies et WatchHub de ce profil.
5. Dans les **paramètres de contenu** du profil des enfants, désactivez les rangées et la recherche de Cinemeta (il ne peut pas être désinstallé).

## Quand ils grandissent

Créez un nouveau lien avec un âge plus élevé sur la page de configuration, installez-le et **désinstallez l'ancien**.

## Quelque chose est passé à travers ?

Sur la fiche de chaque titre Kids+, il y a un lien **⚑ Signaler ce titre**. Vous pouvez aussi utiliser le formulaire sur https://kids-plus.jonathanmercutio.workers.dev/report. Ce qui est confirmé est retiré pour toutes les familles, sans rien réinstaller.
