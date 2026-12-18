---
name: React.js pour les aventuriers (demos)
description: La Machine a ton numéro, a surveillance-AI world for the course demos: a night CCTV ground with scanlines, each hero a subject on a camera screen framed by four corner brackets whose colour states its condition.
colors:
  void: "#07080a"
  panel: "#0e1013"
  panel-raised: "#15181d"
  line: "#262a31"
  line-strong: "#3a3f47"
  signal: "#ffd600"
  signal-hover: "#ffe34d"
  signal-ink: "#07080a"
  threat: "#ff3b3b"
  threat-text: "#ff8a8a"
  text: "#e8eaee"
  muted: "#c9ced6"
  label: "#9aa0aa"
  cell-off: "#1d2026"
typography:
  display:
    fontFamily: "Barlow Semi Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(2.3rem, 7vw, 4rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "0em"
  headline:
    fontFamily: "Barlow Semi Condensed, Arial Narrow, sans-serif"
    fontSize: "1.9rem"
    fontWeight: 700
    lineHeight: 1
  title:
    fontFamily: "Barlow Semi Condensed, Arial Narrow, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.05
  body:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 400
    lineHeight: 1.55
  action:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 600
    lineHeight: 1.55
  action-primary:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, Menlo, monospace"
    fontSize: "1.05rem"
    fontWeight: 700
    letterSpacing: "0.04em"
  label:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, Menlo, monospace"
    fontSize: "0.8rem"
    fontWeight: 700
    letterSpacing: "0.06em"
  readout:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, Menlo, monospace"
    fontSize: "0.8rem"
    fontWeight: 400
    letterSpacing: "0.06em"
  tag:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 700
rounded:
  none: "0px"
spacing:
  xs: "0.6rem"
  sm: "0.75rem"
  md: "1.25rem"
  lg: "1.5rem"
  xl: "2.5rem"
  bracket: "16px"
  bracket-inset: "6px"
components:
  card:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.none}"
    padding: "1.4rem 1.5rem 1.5rem"
  card-tracked:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
  card-ko:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.muted}"
  ko-tag:
    backgroundColor: "{colors.threat}"
    textColor: "{colors.signal-ink}"
    typography: "{typography.tag}"
    padding: "0.1rem 0.5rem"
  button:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    padding: "0.45rem 1rem"
    height: "44px"
  button-hover:
    backgroundColor: "{colors.panel-raised}"
    textColor: "{colors.text}"
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-ink}"
    typography: "{typography.action-primary}"
    rounded: "{rounded.none}"
    padding: "0.45rem 1rem"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.signal-hover}"
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.threat-text}"
  button-disabled:
    backgroundColor: "transparent"
    textColor: "{colors.label}"
  filter-active:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-ink}"
  input:
    backgroundColor: "{colors.void}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0.45rem 0.8rem"
    height: "44px"
  warning:
    backgroundColor: "transparent"
    textColor: "{colors.threat-text}"
    typography: "{typography.label}"
    padding: "0.3rem 0.65rem"
  health-bar:
    backgroundColor: "{colors.cell-off}"
    height: "12px"
---

# Design System: React.js pour les aventuriers (demos)

## Overview

**Creative North Star: "La Machine a ton numéro"**

The Taverne de React-vania is watched by a surveillance AI. Every hero is a subject on a night camera screen: a dark panel with faint scanlines, framed by four corner brackets whose colour states the subject's condition. White brackets are a stable subject, yellow brackets are the subject being tracked, red brackets are a subject in danger or down. The page opens on a live camera readout above a huge condensed uppercase title, and ends where the feed ends.

It is quiet infrastructure for a lesson. Learners are told the CSS is not theirs to understand; its job is to make React state legible at a glance. Health is ten counted segments, a knocked-out hero gets red brackets and a red K.O. tag, a disabled button is struck through, and the one filled yellow button is the action that commits. The world refuses the fantasy parchment card and the neon-glow hacker dashboard: no glow, no gradient light, no rounded corners, no shadows.

The ground is near-black (`#07080a`) with 1px scanlines every 3px at 2.5% white; content sits in one centered column (max 1100px). The world is dark only (`color-scheme: dark`). The fantasy lives in the course copy and the emoji, not in the chrome.

**Key Characteristics:**
- Night CCTV ground with faint horizontal scanlines; panels carry their own scanlines at 3%.
- Four 16px corner brackets (2px thick, inset 6px) on every panel, coloured by state through one custom property, `--edge`.
- Three signal colours with fixed meanings: yellow tracked or primary, red danger, white stable.
- Barlow Semi Condensed uppercase titles; Atkinson Hyperlegible Next for reading; Atkinson Hyperlegible Mono for labels, readouts, tags and the primary action.
- Square everything: zero radius, 1px seams, 44px minimum control height.
- State is never carried by colour alone: alerts carry text, K.O. carries a tag, disabled carries a strikethrough.

## Colors

A black-and-grey monitor wall with three signal colours on its brackets: white for what is stable, yellow for what the machine is tracking, red for what is in danger.

### Primary
- **Signal Yellow** (#ffd600): the filled submit button, the active filter, tracked-card brackets on hover or focus, button hover borders, focus rings, input focus border, list markers, text selection, caret, `accent-color`, the Réinitialiser outline and the tavern clock. Hover fill lifts to Signal Hover (#ffe34d). Text on yellow is Signal Ink (#07080a).

### Secondary
- **Threat Red** (#ff3b3b): danger only. Brackets and health fill of a card holding a `.warning`, brackets and K.O. tag of a `.ko` card, the `.warning` border, and the border of destructive buttons (Blesser, Supprimer). The K.O. card seam is the same red at 45% alpha. Red text is always Threat Text (#ff8a8a), the lighter tint that stays legible on the dark panels.

### Neutral
- **Void** (#07080a): page ground and input fill.
- **Panel** (#0e1013): every `.card` screen. **Panel Raised** (#15181d): button hover fill.
- **Seam** (#262a31, `--line`): 1px panel border, header and footer rules. **Seam Strong** (#3a3f47, `--line-strong`): input border, disabled button border, Renvoyer's dashed border, scrollbar thumb.
- **Stable White** (#e8eaee, `--text`): body text, headings, the health-bar fill of a healthy subject, and the corner brackets of every panel at rest.
- **Muted** (#c9ced6): subtitles, K.O. headings, default button border.
- **Label Grey** (#9aa0aa): labels, the camera readout, `em`, placeholders, disabled labels, footer.
- **Cell Off** (#1d2026): unlit health segments.

### Named Rules
**The Three Signals Rule.** Yellow means tracked or primary, red means danger, white means stable. A colour never borrows another's meaning: no yellow warnings, no red decoration, no white emphasis fills.

**The Red Speaks Twice Rule.** Red always arrives with a text cue: the `.warning` message, the K.O. tag, or a button label that names the harm. Red text uses #ff8a8a, never #ff3b3b.

**The One Filled Action Rule.** A filled yellow rectangle is reserved for the submit that commits (and the active filter, which marks the tracked view). Every other button is an outline.

## Typography

**Display Font:** Barlow Semi Condensed (Arial Narrow, sans-serif), weights 700 and 800, uppercase.
**Body Font:** Atkinson Hyperlegible Next (system-ui, sans-serif), weights 400, 600 and 700.
**Label/Mono Font:** Atkinson Hyperlegible Mono (ui-monospace, Menlo, monospace), weights 400 and 700.

**Character:** The faces were chosen for legibility, at the user's request, because the audience is beginners who copy code by eye. Atkinson Hyperlegible was drawn to keep easily confused glyphs apart (I, l and 1; O and 0), which matters when a learner retypes `useState(0)` or `list[1]`. The mono cut gives readouts and labels the machine's voice with the same disambiguation. Barlow Semi Condensed gives the titles the tall, compressed caption of a surveillance overlay without sacrificing letter clarity. All three load from Google Fonts via `@import` (needs Internet on first load). Tabular figures are on at the root.

### Hierarchy
- **Display** (800, clamp(2.3rem, 7vw, 4rem), 0.98, uppercase): the page `h1`.
- **Headline** (700, 1.9rem, 1, uppercase): hero names and column titles (`h2`); muted on K.O.
- **Title** (700, 1.5rem, 1.05, uppercase): quest names (`h3`).
- **Body** (400, 1.05rem, 1.55): running text, capped at 70ch.
- **Action** (600, 1.05rem): every outline button.
- **Action Primary** (Mono 700, 1.05rem, +0.04em, uppercase): the submit button and the Réinitialiser button.
- **Label** (Mono 700, 0.8rem, +0.06em, uppercase): form labels; the `.warning` uses the same mono 700 at 0.85rem.
- **Readout** (Mono 400, 0.8rem, +0.06em): the camera line above the title and the footer.
- **Tag** (Mono 700, 0.75rem): the K.O. tag.

### Named Rules
**The Machine Speaks Mono Rule.** Anything the machine reports (labels, readouts, tags, the clock, the primary command) is set in Atkinson Hyperlegible Mono. Anything the learner reads as prose is Atkinson Hyperlegible Next. Barlow is for headings only.

**The Legibility First Rule.** No face may replace Atkinson in body, labels or buttons unless it distinguishes I/l/1 and O/0 as clearly.

## Layout

A single centered column, `min(1100px, 100%)`, padded `clamp(1.25rem, 4vw, 2.5rem)` top, `clamp(1rem, 4vw, 1.5rem)` sides, 3rem bottom. The `header` closes with a 1px seam (1.25rem below its content). Hero screens sit in `.gallery`, a grid of `repeat(auto-fit, minmax(min(100%, 22rem), 1fr))` with a 1.25rem gap; quest boards use `.board` with a 20rem minimum. Two columns at desktop, one on phones, no breakpoints. Standalone cards have 1.25rem vertical margin, zero inside a grid, 1rem below inside a quest column. Action rows (`.actions`, `.filter-bar`) wrap with a 0.6rem gap; forms (`.add-hero-form`, `.quest-form`) wrap with 0.75rem, inputs grow from a 12rem basis, labels take a full row. The footer sits 2.5rem below content behind a 1px seam.

## Elevation & Depth

Flat. There are no shadows, no glows and no gradient light. Depth is tonal (Void ground, Panel screens, Panel Raised on hover) and structural (seams and brackets). The scanline texture is surface, not elevation.

### Named Rules
**The No Glow Rule.** Nothing emits light. Tracking and danger are shown by bracket colour, never by `box-shadow`, `text-shadow` or blur.

## Shapes

Zero radius everywhere. Panels are rectangles with a 1px seam and four L-shaped corner brackets drawn by `.card::before` as eight 2px gradient strokes, 16px long, inset 6px; the bracket colour is `--edge`, so state changes one variable. Health is a 12px bar masked into ten segments with 3px gaps. Buttons and inputs are plain rectangles at least 44px tall. The K.O. tag is a small filled red rectangle pinned top-right.

## Components

### Camera Screen (`.card`)
- **Character:** a subject on a monitor.
- Panel fill with 3% scanlines, 1px Seam border, padding 1.4rem 1.5rem 1.5rem, four brackets in Stable White at rest.
- **Tracked** (`.hero-card:hover`, `:focus-within`): brackets turn Signal Yellow; sibling screens in the same `.gallery` fade to 60% opacity.
- **Danger** (contains `.warning`): brackets and health fill turn Threat Red.
- **Critical** (Taverne only, health 1–25%): read from the bar's inline `style="width: N%"`, since the JSX sends no warning before K.O.; red brackets and health fill, and a "CRITIQUE" tag (red outline, Threat Text mono) where the K.O. tag sits. It keeps red brackets when hovered.
- **K.O.** (`.ko`): red brackets, red seam at 45%, muted heading, and a "K.O." tag (red fill, Signal Ink mono text). A K.O. card keeps red brackets even when hovered.
- Border colour transitions 0.25s, opacity 0.3s.

### Health Bar (`.bar`, `.bar-fill`)
- Ten counted segments, 12px high, unlit in Cell Off; lit in Stable White, Threat Red when the card holds a warning. Width transitions 0.5s; on mount the segments light left to right (`cells-in`, 0.8s clip-path reveal).

### Buttons
- **Default:** transparent, 1px Muted border, Stable White label, Atkinson 600, padding 0.45rem 1rem, min-height 44px, nowrap. Hover: Panel Raised fill and yellow border. Active: 1px down.
- **Primary** (`button[type="submit"]`): Signal Yellow fill and border, Signal Ink mono uppercase label (+0.04em). Hover #ffe34d.
- **Danger** (Blesser, Supprimer): Threat Red border, Threat Text label.
- **Dismiss** (Renvoyer): dashed Seam Strong border, Label Grey text.
- **Global** (Réinitialiser, after `.gallery` or `.subtitle`): yellow outline and yellow mono uppercase label, 1.75rem above.
- **Disabled:** transparent, Seam Strong border, Label Grey text struck through (2px), not-allowed cursor. Primary loses its yellow fill when disabled.
- **Focus:** 2px Signal Yellow outline, 3px offset.

### Filter Bar (`.filter-bar`)
- Wrapping row of outline buttons; the `.active` filter takes the yellow fill and Signal Ink 700 label.

### Inputs / Fields
- Void fill, 1px Seam Strong border, square, padding 0.45rem 0.8rem, min-height 44px. Focus: yellow border and yellow 2px outline. Placeholder Label Grey. Labels in the mono Label style.

### Alert (`.warning`)
- Inline box, 1px Threat Red border, Threat Text mono 700 at 0.85rem, padding 0.3rem 0.65rem.

### Camera Readout (`header::before`)
- One line of mono 0.8rem Label Grey, "● EN DIRECT · CAM 0N · OBSERVATION", hidden from assistive tech (`/ ""`). The camera number comes from `--cam` ("CAM 02" in the shared theme); each demo's `App.css` sets it to its chapter. It is the camera's on-screen display, once per page, in the header only.

### Tavern Clock (`.tavern-clock`)
- Mono 0.9rem in Signal Yellow, tabular figures, inline in the header (chapter 6).

### Footer
- 1px Seam top rule, mono 0.8rem Label Grey, centered.

### Motion
- One easing, `cubic-bezier(0.16, 1, 0.3, 1)`. Durations: 0.15s press, 0.2s button colour, 0.25s bracket colour, 0.3s card opacity, 0.5s health width, 0.8s `cells-in`. All transitions and animations are disabled under `prefers-reduced-motion`.

## Course Site (`_layouts/default.html`, `assets/css/site.css`)

The Jekyll course site no longer uses `jekyll-theme-primer`: it has its own layout and one stylesheet, in the same world at full immersion. Same tokens, fonts and rules as the demos; the page is the camera feed, not a document with a themed demo inside.

**Differences from the demos:**
- **Reading column.** Fixed at `--column: 40rem` instead of 1100px; banner, code blocks, tables and footer share it. Prose (paragraphs, lists, blockquotes, headings) stops at `--measure: 33rem`, about 72 characters per line.
- **CAM banner.** Every page opens on `● EN DIRECT · CAM NN · REACT-VANIA` (red dot, `aria-hidden`). `NN` is the chapter number (`CAM 04.5` for the forge chapter, `CAM 00` for the index and any other page), with a "Sommaire" link back to the index.
- **Brackets.** Code blocks carry them on their non-scrolling wrapper (`div.highlighter-rouge`), so they stay put while the code scrolls. Blockquotes and `details` are panels with yellow brackets (tracked content). `--edge` works as in the demos.
- **Code colouring (code only).** Keywords Signal Yellow; strings and numbers `#9fdcc4`; attributes `#b4c3ff`; comments Label Grey (italic); names white; punctuation Muted. The mint and the periwinkle are syntax colours only, never states, so they do not break the Three Signals Rule. Every hue holds at least 4.5:1 on Panel.
- **No JavaScript**, fonts through `<link>` in the head rather than `@import`.

**Known limits:**
- Tables use `display: block` so they scroll sideways on narrow screens; some older screen-reader combinations may lose the table semantics.
- Scrollable code blocks and tables have no `tabindex` (kramdown cannot add one); they rely on the browser making scrollers keyboard-focusable.
- The hover `#` heading links from anchor-js were dropped to keep the site free of JavaScript; kramdown heading ids still work for deep links.

## Do's and Don'ts

### Do:
- **Do** build every new panel as a `.card` screen and express its state by setting `--edge` (Seam Strong, Signal Yellow or Threat Red).
- **Do** keep one filled yellow action per context: the submit that commits.
- **Do** pair every red state with text: a `.warning`, the K.O. tag, or a button label naming the harm; set red text in #ff8a8a.
- **Do** set labels, readouts and tags in Atkinson Hyperlegible Mono and prose in Atkinson Hyperlegible Next.
- **Do** keep controls square and at least 44px tall.
- **Do** show disabled with a 2px strikethrough, never with grey alone.

### Don't:
- **Don't** add rounded corners, shadows, glows or gradient light.
- **Don't** use yellow for warnings or red for decoration.
- **Don't** add a second filled yellow button beside the submit.
- **Don't** swap Atkinson for a face that confuses I, l, 1 or O, 0.
- **Don't** repeat the camera readout as a label above sections or cards; it exists once, in the header.
- **Don't** bring back parchment, serif inscriptions or neon dashboard styling.
