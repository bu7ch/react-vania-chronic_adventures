# Thème « La Machine » pour le site du cours — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer le thème Jekyll `jekyll-theme-primer` du site GitHub Pages par une mise en page et un CSS propres au site, en DA « La Machine a ton numéro », immersion totale.

**Architecture:** Un seul layout `_layouts/default.html` (appliqué partout par `jekyll-default-layout`) qui rend le bandeau caméra, le lien vers le sommaire et le contenu Markdown ; une seule feuille `assets/css/site.css` (CSS pur, pas de Sass) qui reprend les jetons de `aventuriers/DESIGN.md`. Un script de vérification `docs/site-checks/check-site.sh` construit le site et contrôle le HTML produit.

**Tech Stack:** Jekyll 4.4, kramdown GFM + Rouge, CSS pur, Google Fonts, bash, Chrome headless pour les captures.

**Spec:** `docs/superpowers/specs/2026-12-17-site-theme-machine-design.md`

## Global Constraints

- Aucune modification des fichiers Markdown de contenu (`index.md`, `aventuriers/**/*.md` — seule exception : les ajouts documentaires de la tâche 4 dans `CHANGELOG.md`, `PRODUCT.md`, `DESIGN.md`), des démos (`code-demo/`, `projets-exemples/`) ni de `ateliers-comparatifs/*.html`.
- Références de DA : `aventuriers/DESIGN.md` et `aventuriers/chapitres/02-react-vania/code-demo/index.css` — mêmes valeurs de couleurs (`--void #07080a`, `--panel #0e1013`, `--panel-raised #15181d`, `--line #262a31`, `--line-strong #3a3f47`, `--signal #ffd600`, `--signal-ink #07080a`, `--threat #ff3b3b`, `--threat-text #ff8a8a`, `--text #e8eaee`, `--muted #c9ced6`, `--label #9aa0aa`), mêmes polices (Barlow Semi Condensed 700/800, Atkinson Hyperlegible Next 400/600/700, Atkinson Hyperlegible Mono 400/700).
- Interdits (DESIGN.md) : lueur, dégradé lumineux, coins arrondis, ombres. Trois signaux : jaune = actif/suivi, rouge = danger, blanc = stable ; le texte rouge est toujours `#ff8a8a`.
- Lignes de balayage ≤ 3 % de blanc ; colonne de texte ≤ ~72ch ; corps 1.05–1.1rem, interligne ~1.6.
- Contraste ≥ 4.5:1 pour tout texte (y compris chaque couleur de coloration syntaxique sur son fond) ; focus clavier visible en jaune ; `prefers-reduced-motion` respecté ; utilisable à 320 px de large.
- Bandeau sur chaque page : `● EN DIRECT · CAM NN · REACT-VANIA` (point rouge, `aria-hidden` sur le point). CAM : `chapitres/NN-…` → `CAM NN` ; `04-5-forge-reactomancien` → `CAM 04.5` ; toute autre page → `CAM 00`.
- Lien « sommaire » vers `{{ '/' | relative_url }}` ; `aria-current="page"` sur l'accueil.
- Garder `{% seo %}` et tous les plugins actuels ; retirer `theme: jekyll-theme-primer` de `_config.yml` et la gem du `Gemfile`/`Gemfile.lock`.
- Polices par `<link rel="preconnect">` + `<link rel="stylesheet">` dans le `<head>`, pas d'`@import`.
- Pas de JavaScript.
- `bundle exec jekyll build` passe ; supprimer `_site` et `.jekyll-cache` après chaque vérification.
- Messages de commit en français, terminés par `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- Longues lignes de code (> 80 caractères) dans un chapitre, à 320 px : défilement horizontal du bloc, la page elle-même ne déborde pas.
- Tableaux larges (ROADMAP, STRUCTURE, tests rapides) sur mobile : défilement dans le tableau, pas de la page.
- Emoji en début de titre (`# ⏳ …`) avec la police condensée en majuscules : l'emoji ne colle pas au mot (word-spacing, comme dans les démos).
- Navigation au clavier : chaque lien du contenu et le lien sommaire ont un focus jaune visible sur fond noir.
- Pages sans titre `h1` en première ligne et pages à la racine (`index.md`) : le bandeau et le `<title>` restent corrects (CAM 00).

---

### Task 1: Layout, dépendances et script de vérification

**Files:**
- Create: `_layouts/default.html`
- Create: `assets/css/site.css` (vide ou squelette `:root` à ce stade)
- Create: `docs/site-checks/check-site.sh`
- Modify: `_config.yml` (retirer `theme:`), `Gemfile`, `Gemfile.lock`

**Interfaces:**
- Produces: structure HTML sur laquelle s'appuient les tâches 2 et 3 :
  `body > header.site-cam` (contient `p.cam-line` avec `span.cam-dot`, le texte `EN DIRECT · CAM NN · REACT-VANIA`, et `a.site-home` « Sommaire »), puis `main.page` (`{{ content }}`), puis `footer.site-footer` (une ligne : nom du cours + lien vers le dépôt GitHub `site.repository`).
- Produces: `docs/site-checks/check-site.sh` — `bash docs/site-checks/check-site.sh` construit le site avec `--baseurl /react-vania-chronic_adventures` dans un dossier temporaire, exécute les assertions, affiche `OK` et sort en 0, ou affiche chaque échec et sort en 1 ; nettoie le dossier temporaire et `.jekyll-cache`.

- [ ] **Step 1: Écrire le script de vérification** avec ces assertions (sur le site construit) :
  - `index.html` contient `CAM 00`, `aria-current="page"` et `assets/css/site.css` ;
  - `aventuriers/chapitres/06-effets/index.html` contient `CAM 06` ; `aventuriers/chapitres/02-react-vania/quete-2.html` contient `CAM 02` ;
  - `aventuriers/chapitres/04-5-forge-reactomancien/index.html` et `…/ateliers-comparatifs/react-vs-vanilla.html` contiennent `CAM 04.5` ;
  - `aventuriers/ROADMAP.html` contient `CAM 00` ;
  - aucun fichier HTML ne référence `assets/css/style.css` ni `anchor.min.js` ;
  - chaque page Markdown construite contient `href="/react-vania-chronic_adventures/"` (lien sommaire) et une balise `<title>` non vide ;
  - `ateliers-comparatifs/vanilla-naif.html` et `vanilla-soigne.html` construits sont identiques octet pour octet à leur source ;
  - aucun fichier sous `docs/` ni `.impeccable` n'est publié.
- [ ] **Step 2: Lancer le script** — attendu : échecs (pas de `CAM`, `style.css` encore présent).
- [ ] **Step 3: Écrire le layout** (`lang="{{ site.lang }}"`, viewport, `{% seo %}`, liens polices, `assets/css/site.css` via `relative_url`), calculer CAM en Liquid depuis `page.path`, retirer Primer de `_config.yml`, du `Gemfile`, puis `bundle install` pour mettre à jour le lock.
- [ ] **Step 4: Relancer le script** — attendu : `OK`.
- [ ] **Step 5: Commit** — `feat(site): layout propre au site et bandeau caméra`.

### Task 2: CSS de base — sol, typographie, bandeau, liens

**Files:**
- Modify: `assets/css/site.css`

**Interfaces:**
- Consumes: classes de la tâche 1 (`site-cam`, `cam-line`, `cam-dot`, `site-home`, `page`, `site-footer`).
- Produces: jetons `:root` (couleurs, `--font-display`, `--font-body`, `--font-mono`, `--bracket: 16px`) et une règle de crochets réutilisable par la tâche 3 : toute boîte portant `position: relative` + les pseudo-éléments de crochets lit sa couleur dans `--edge` (défaut `var(--text)`), comme dans les démos.

- [ ] **Step 1: Écrire** : `color-scheme: dark` ; sol `--void` + lignes de balayage (repeating-linear-gradient, ≤ 3 %) ; colonne `main.page` centrée, texte ≤ 72ch ; corps Atkinson Next ; `h1`–`h3` en Barlow Semi Condensed majuscules (`h1` grand, `word-spacing` élargi pour les emoji), `h4`–`h6` sobres ; bandeau `site-cam` (ligne mono `--label`, point `--threat`, lien Sommaire), filet `--line` ; liens soulignés en `--text`, survol et focus jaune (`outline` 2px `--signal`) ; `::selection` jaune ; `strong`/`em` ; listes avec puces jaunes ; pied de page `--label`.
- [ ] **Step 2: Vérifier** : `bash docs/site-checks/check-site.sh` → `OK` ; capture Chrome headless de l'accueil et du chapitre 6 à 1280 px et 375 px (`--screenshot --window-size=…` sur le site servi par `bundle exec jekyll serve --baseurl /react-vania-chronic_adventures` ou ouvert depuis le dossier construit) et regarder les captures.
- [ ] **Step 3: Commit** — `style(site): sol, typographie et bandeau caméra`.

### Task 3: CSS du contenu — code, citations, tableaux, détails

**Files:**
- Modify: `assets/css/site.css`
- Modify: `_config.yml` seulement si un réglage Rouge/kramdown est nécessaire (sans toucher au contenu)

**Interfaces:**
- Consumes: jetons et règle de crochets de la tâche 2.

- [ ] **Step 1: Écrire** :
  - blocs de code (`div.highlighter-rouge pre`, `pre`) : panneau `--panel`, filet `--line`, crochets d'angle blancs, Atkinson Mono, `overflow-x: auto`, pas de retour à la ligne ; code en ligne : fond `--panel-raised`, mono ;
  - coloration Rouge (`.highlight .k`, `.s`, `.c`, `.nf`, `.nx`, `.o`, `.p`, `.na`, `.nt`, etc.) dans la palette : mots-clés jaunes, commentaires `--label`, chaînes et autres teintes choisies dans l'esprit de la palette, **chacune ≥ 4.5:1 sur `--panel`** ;
  - citations (`blockquote`, dont « Sans métaphore » et « Où sont les solutions ? ») : panneau à crochets jaunes (`--edge: var(--signal)`) ;
  - tableaux : bordures `--line`, en-tête mono majuscule `--label`, défilement horizontal sur petit écran sans faire déborder la page ;
  - `details`/`summary` : panneau, `summary` focusable avec focus jaune ; `hr` : filet `--line` ; `img` : `max-width: 100%` ;
  - `@media (prefers-reduced-motion: reduce)` : aucune transition.
- [ ] **Step 2: Vérifier les contrastes** : calculer le ratio WCAG de chaque paire texte/fond utilisée (corps, libellés, liens, chaque couleur de coloration sur `--panel`, texte de tableau) et le noter dans le rapport de tâche ; toute paire < 4.5:1 est corrigée.
- [ ] **Step 3: Vérifier** : script → `OK` ; captures 1280 px et 320 px de `06-effets/README`, `06-effets/test-rapide`, `aventuriers/ROADMAP`, `ateliers-comparatifs/react-vs-vanilla` ; la page ne déborde jamais horizontalement (comparer `document.scrollingElement.scrollWidth` à la largeur de fenêtre via Chrome headless `--dump-dom` ou un petit script Node si besoin).
- [ ] **Step 4: Commit** — `style(site): code, citations, tableaux et détails`.

### Task 4: Documentation

**Files:**
- Modify: `aventuriers/CHANGELOG.md` (entrée : le site adopte la DA « La Machine a ton numéro »)
- Modify: `aventuriers/PRODUCT.md` et `aventuriers/DESIGN.md` : une courte section indiquant que le site du cours (`_layouts/default.html`, `assets/css/site.css`) partage la DA, en immersion totale, et ses différences avec les démos (colonne de lecture, coloration du code, citations).

- [ ] **Step 1: Écrire** les trois ajouts (français pour CHANGELOG, langue existante de chaque fichier sinon).
- [ ] **Step 2: Vérifier** : script → `OK`.
- [ ] **Step 3: Commit** — `docs: le site du cours adopte la DA « La Machine »`.
