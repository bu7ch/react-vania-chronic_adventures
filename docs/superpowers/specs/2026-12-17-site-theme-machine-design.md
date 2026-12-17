# Site du cours : thème « La Machine a ton numéro » — design

## Intention

Le site GitHub Pages du cours (https://bu7ch.github.io/react-vania-chronic_adventures/) utilise aujourd'hui le thème GitHub par défaut (`jekyll-theme-primer`). Les démos des chapitres 2 à 6 ont reçu la DA « La Machine a ton numéro » (PR #6). Le but : **une DA qui matche**, que l'apprenant passe du cours aux démos sans changer de monde.

La référence de la DA est `aventuriers/DESIGN.md` (palette, polices, crochets, règles des trois signaux) et le CSS livré `aventuriers/chapitres/02-react-vania/code-demo/index.css`.

## Décisions de l'utilisateur

- **Intensité : A, immersion totale** (choisie parmi trois maquettes : immersion totale, salle de lecture sombre, rapport imprimé clair). Tout le site est un écran de la Machine : fond `--void` à lignes de balayage, titres Barlow Semi Condensed en majuscules, crochets d'angle sur les blocs de code et les encadrés, jaune signal pour ce qui est actif.
- **Approche : mise en page et CSS propres au site** (`_layouts/default.html` + une feuille de style), à la place de `jekyll-theme-primer`. Écartée : recouvrir Primer de CSS (pas de numéro de caméra par chapitre, CSS qui se bat contre Primer).
- **Périmètre : apparence seule, sur toutes les pages publiées** (accueil, README, chapitres, quêtes, tests, ateliers, docs de `aventuriers/`). Ajouts limités au bandeau caméra et au lien vers le sommaire. **Pas** de nouvelle navigation (menu latéral, chapitre suivant/précédent).

## Objectifs

- Même palette, mêmes polices, mêmes règles que les démos (`DESIGN.md`), y compris la règle des trois signaux : jaune = actif/suivi, rouge = danger, blanc = stable.
- Lecture longue confortable malgré l'immersion : colonne de texte limitée à ~72 caractères, lignes de balayage aussi discrètes que dans les démos (≤ 3 % de blanc), corps de texte en Atkinson Hyperlegible Next ~1.05–1.1rem, interligne ~1.6.
- Code très lisible : Atkinson Hyperlegible Mono, coloration Rouge (kramdown) dans la palette de la Machine, contraste WCAG AA, défilement horizontal plutôt que retour à la ligne.
- Bandeau en tête de chaque page : `● EN DIRECT · CAM NN · REACT-VANIA` (point rouge), lien vers le sommaire.
- Accessibilité : contraste AA, focus clavier visible (jaune), pas d'information portée par la couleur seule, `prefers-reduced-motion` respecté, tout reste utilisable au clavier et sur mobile (≥ 320 px).

## Non-objectifs

- Aucun changement du contenu Markdown (texte, extraits de code, liens). Les check-scripts et les citations du cours restent valides.
- Pas de démos en ligne (refusé par l'utilisateur).
- Pas de nouvelle navigation, pas de recherche, pas de mode clair.
- Les démos et leur CSS ne bougent pas.

## Anti-objectifs (échec même si « ça marche »)

- Un site qui fatigue à la lecture d'un chapitre de 600 lignes (texte gris sur noir trop pâle, lignes trop longues, scanlines visibles sur le texte).
- Le style « hacker néon » : pas de lueur, pas de dégradé lumineux, pas de coins arrondis, pas d'ombres (comme dans `DESIGN.md`).
- Un rendu cassé de contenu existant : tableaux, blocs `<details>`, images, citations, listes imbriquées, emoji dans les titres, longues lignes de code.
- Une régression du déploiement : le workflow `.github/workflows/pages.yml` doit continuer à réussir.

## Contraintes

- Jekyll 4.4, build par GitHub Actions (`pages.yml`), `render_with_liquid: false` sur le contenu (les layouts, eux, interprètent Liquid normalement).
- Garder `jekyll-seo-tag` (`{% seo %}`) et les plugins actuels (`jekyll-relative-links`, `jekyll-readme-index`, `jekyll-titles-from-headings`, etc.).
- Polices via Google Fonts, mêmes familles que les démos.
- Pas de dépendance JS ; JS minimal toléré seulement s'il remplace une fonction existante de Primer qu'on veut garder.
- `bundle exec jekyll build` doit passer en local (seuls les avertissements Sass déjà connus sont tolérés) ; supprimer `_site` et `.jekyll-cache` ensuite.

## Le numéro de caméra

Calculé dans le layout à partir du chemin de la page :
- `aventuriers/chapitres/NN-…/…` → `CAM NN` (ex. `06-effets` → `CAM 06`) ;
- `04-5-forge-reactomancien` → `CAM 04.5` *(mon choix)* ;
- toutes les autres pages (accueil, README, ROADMAP…) → `CAM 00` *(mon choix)*.

## Ce qui est laissé au constructeur

- La structure exacte du layout (en-tête, `main`, pied de page) et le découpage CSS (un seul fichier conseillé, `assets/css/site.css` ou `.scss`).
- Comment traiter les ancres de titres (Primer charge anchor-js depuis un CDN) : les garder (ids kramdown + petit lien `#` en CSS) ou les abandonner, avec justification.
- Le traitement visuel précis des tableaux, citations (« Sans métaphore », « Où sont les solutions ? »), `<details>`, `hr`, images — dans l'esprit des panneaux à crochets des démos.
- La vérification visuelle : construire le site en local et regarder au minimum l'accueil, `aventuriers/README.md`, un chapitre long (`06-effets/README.md`), une quête, un test rapide et un atelier, sur ordinateur et mobile.

## Précisions issues de la relecture (mes choix)

- **Dépendance Primer** : retirer `theme: jekyll-theme-primer` de `_config.yml` et la gem du `Gemfile` / `Gemfile.lock`. Un seul layout, `_layouts/default.html`, que `jekyll-default-layout` applique à toutes les pages Markdown (accueil compris).
- **Pages concernées** : toutes les pages Markdown publiées, y compris `GETTING_STARTED`, `ROADMAP`, `CHANGELOG`, `CONTRIBUTE`, `STRUCTURE`, `PRODUCT` et `DESIGN` (bandeau `CAM 00`). `docs/` et `.impeccable` restent exclus du site.
- **Pages HTML autonomes** (`ateliers-comparatifs/*.html`) : non touchées. Elles n'ont pas de front matter et gardent leur propre style.
- **Badges externes** (shields.io dans `aventuriers/README.md`) : laissés tels quels, aucune image modifiée.
- **Polices** : chargées par `<link rel="preconnect">` + `<link rel="stylesheet">` dans le `<head>` du layout (pas d'`@import`), comme service tiers, à l'identique des démos.
- **Lien « sommaire »** : vers l'accueil du site (`{{ '/' | relative_url }}`). Sur l'accueil, il est marqué comme page courante (`aria-current="page"`).
- **Contraste** : vérification manuelle chiffrée des paires de couleurs utilisées (texte, libellés, coloration du code sur leurs fonds), chaque paire ≥ 4.5:1, notée dans le rapport. Pas de script dédié.
