---
version: 1
slug: "chapitres-02-react-vania-code-demo-index-css"
primary_target: "chapitres/02-react-vania/code-demo/index.css"
related_targets: ["chapitres/03-composants-listes/projets-exemples/hero-gallery/App.css","chapitres/04-etat/projets-exemples/tavern-vivante/App.css"]
---

# Surface brief: course demo theme (La Taverne de React-vania)

## Scope and mode
Mode: Operate. The shared theme `chapitres/02-react-vania/code-demo/index.css` plus the per-demo `App.css` files of chapters 3 to 6. CSS only; the JSX of every demo stays exactly as the course quotes it.

## Audience, task, constraints
Francophone beginners copy the CSS next to the demo JSX and run it; they read the state shown (health, K.O., counter) to understand props and state. Plain CSS, Google Fonts `@import` allowed, no build step. Class names fixed by the JSX: card, hero-card, ko, bar, bar-fill, subtitle, warning, gallery, actions, add-hero-form, quest-card, filter-bar, active.

## Direction contract
THESIS: The tavern is watched by a surveillance AI: each hero is a subject on a camera screen, framed by corner brackets whose colour states its condition. It refuses the fantasy parchment card and the neon-glow hacker dashboard.
OWN-WORLD: Night CCTV ground (#07080a) with faint scanlines, panels #0e1013 with 1px #262a31 seams and four corner brackets; yellow #ffd600 marks what is tracked or primary, red #ff3b3b what is in danger, white #e8eaee what is stable. Barlow Semi Condensed uppercase titles, Atkinson Hyperlegible Next body, Atkinson Hyperlegible Mono for labels, readouts and the primary action (the user asked for more legible faces).
STORY: A learner reads state at a glance: ten health segments, red brackets and a red K.O. tag on a knocked-out hero, a struck-through disabled button, the yellow submit as the one filled action. Hover or focus puts yellow brackets on one hero while the others recede.
FIRST VIEWPORT: Chapter 4 at desktop: "● EN DIRECT · CAM 04" readout above a huge uppercase title, the derived count as subtitle, the form panel (mono label, boxed input, yellow ENREGISTRER-style submit), then hero screens in a two-column grid (one column on phones).
FORM: "La Machine a ton numéro", the user's pick after a direction round on the design canvas (direction F), seed:440bd7c9e2491a14.
FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Unresolved decisions
None blocking.
