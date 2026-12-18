#!/usr/bin/env bash
# Vérifie le layout du site : construit Jekyll dans un dossier temporaire
# puis exécute les assertions. Affiche OK (code 0) ou chaque échec (code 1).
set -u
cd "$(dirname "$0")/../.." || exit 1
ROOT=$(pwd)
BASE=/react-vania-chronic_adventures
OUT=$(mktemp -d)
FAILS=0

cleanup() { rm -rf "$OUT" "$ROOT/.jekyll-cache"; }
trap cleanup EXIT

fail() { echo "ECHEC : $*"; FAILS=$((FAILS + 1)); }

if ! bundle exec jekyll build --baseurl "$BASE" --destination "$OUT" >"$OUT.log" 2>&1; then
  cat "$OUT.log"; rm -f "$OUT.log"
  echo "ECHEC : jekyll build"; exit 1
fi
rm -f "$OUT.log"

has() { # fichier motif
  [ -f "$OUT/$1" ] || { fail "$1 absent"; return; }
  grep -qF -- "$2" "$OUT/$1" || fail "$1 ne contient pas « $2 »"
}

has index.html "EN DIRECT · CAM 00 · REACT-VANIA"
has index.html 'aria-current="page"'
has index.html "assets/css/site.css"
has index.html '<link rel="canonical" href="https://bu7ch.github.io/react-vania-chronic_adventures/" />'
[ -s "$OUT/assets/css/site.css" ] || fail "assets/css/site.css absent ou vide"
has aventuriers/chapitres/06-effets/index.html "EN DIRECT · CAM 06 · REACT-VANIA"
has aventuriers/chapitres/07-combat/index.html "EN DIRECT · CAM 07 · REACT-VANIA"
has aventuriers/chapitres/08-hooks/index.html "EN DIRECT · CAM 08 · REACT-VANIA"
has aventuriers/chapitres/02-react-vania/quete-2.html "EN DIRECT · CAM 02 · REACT-VANIA"
has aventuriers/chapitres/04-5-forge-reactomancien/index.html "EN DIRECT · CAM 04.5 · REACT-VANIA"
has aventuriers/chapitres/04-5-forge-reactomancien/ateliers-comparatifs/react-vs-vanilla.html "EN DIRECT · CAM 04.5 · REACT-VANIA"
has aventuriers/ROADMAP.html "EN DIRECT · CAM 00 · REACT-VANIA"

# Aucune trace de Primer ni d'anchor-js
while IFS= read -r f; do
  fail "${f#"$OUT"/} référence style.css ou anchor.min.js"
done < <(grep -rlE 'assets/css/style\.css|anchor\.min\.js' --include='*.html' "$OUT")

# Chaque page Markdown : lien sommaire et <title> non vide
while IFS= read -r md; do
  rel=${md#./}
  case "$(basename "$rel")" in
    README.md|readme.md) html="${rel%/*}/index.html"; [ "$rel" = "$(basename "$rel")" ] && html=index.html ;;
    *) html="${rel%.md}.html" ;;
  esac
  [ "$rel" = "index.md" ] && html=index.html
  [ -f "$OUT/$html" ] || { fail "$html (issu de $rel) absent"; continue; }
  grep -qF "href=\"$BASE/\"" "$OUT/$html" || fail "$html sans lien sommaire"
  grep -qE '<title>[^<]+</title>' "$OUT/$html" || fail "$html sans <title> non vide"
done < <(find . \( -path ./vendor -o -path ./docs -o -path ./_site -o -path ./.git -o -path './.*' -o -path '*/node_modules' -o -path '*/.impeccable' \) -prune -o -name '*.md' -print \
  | grep -vE '/LICENSE[^/]*$' )

# Fichiers HTML statiques intacts
for n in vanilla-naif vanilla-soigne; do
  p=aventuriers/chapitres/04-5-forge-reactomancien/ateliers-comparatifs/$n.html
  cmp -s "$ROOT/$p" "$OUT/$p" || fail "$p modifié à la construction"
done

# Rien de docs/ ni .impeccable publié
[ -e "$OUT/docs" ] && fail "docs/ publié"
if find "$OUT" -name '.impeccable' -o -name 'site-checks' | grep -q .; then
  fail ".impeccable ou site-checks publié"
fi

if [ "$FAILS" -eq 0 ]; then echo OK; exit 0; fi
exit 1
