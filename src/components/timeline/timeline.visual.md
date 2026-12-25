# `sta-timeline` visual specification

**Status:** Approved 2026-12-16 (Stage 2b done); built in Stage 6, 2026-12-16 (section 9). Mockup in Figma: Staple, page
"Timeline – spec mockup" (rows 00 local components (one marker set, Theme × Tone × Kind), 01 tones
and status, 02 vertical layouts, 03 horizontal and narrow, 04 theme and forced colors, 05 anatomy,
right-to-left, and zoom, then a Summary).
**Inputs:** the approved API in `timeline.spec.md` (decisions A–G, approved 2026-12-16) and
`src/tokens/tokens.css` (values resolved in headless Chromium through Playwright on 2026-12-16,
`[data-sta-theme='light']` and `[data-sta-theme='dark']` subtrees).
**Approval:** Kelsey Jackson, 2026-12-16, in chat: "Approve as recommended" (open items 1–2,
recorded as `timeline.spec.md` amendments V1–V2; assumptions accepted).

## Assumptions (confirm)

| #   | Assumption                                                                                                                                                                                                                                                                                                                                                             | Why                                                           |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1   | Brand colors are Staple's palette as built in `tokens.css`. No product brand overrides.                                                                                                                                                                                                                                                                                | `docs/decisions.md`                                           |
| 2   | Font: the page's own (components inherit it). The mockup uses **SF Pro**; the right-to-left sample uses Noto Sans Arabic.                                                                                                                                                                                                                                              | CLAUDE.md section 4                                           |
| 3   | Target devices: desktop and tablet with a pointer, phones with touch. The timeline changes layout by its own width (container query), not the viewport.                                                                                                                                                                                                                | CLAUDE.md section 2; spec decision E                          |
| 4   | `tokens.css` wins over the Figma Loft variables where they differ (recorded in `tag.visual.md` and `badge.visual.md`). The mockup's colors are drawn from `tokens.css` and not bound to Loft variables.                                                                                                                                                                | `docs/decisions.md`                                           |
| 5   | **Columns are shared across items.** The list is a grid and each item lays its axis, opposite, and content columns on it (`subgrid`, the rule Treegrid measured across shadow roots), so markers, dates, and content line up down the list whatever each item holds. This is what makes `--sta-timeline-opposite-inline-size: auto` mean "as wide as the widest date". | `timeline.spec.md`, Tokens; CLAUDE.md section 5, Treegrid row |
| 6   | **The axis column is always as wide as an icon marker** (`--sta-timeline-marker-icon-size`, 1em + 2 × `--sta-space-1` = 24px at 16px), so a dot and an icon marker share one centerline and the connector is straight.                                                                                                                                                 | Drawn in row 00                                               |
| 7   | **Horizontal with `opposite`:** the opposite content sits above the axis and the event below, the horizontal form of "across the axis".                                                                                                                                                                                                                                | Spec, `opposite` slot                                         |
| 8   | **Status is plain text** in the label-sm role and the tone's text color, on its own line before the content. It is not a pill: the marker already carries the tone, and text needs no second color block.                                                                                                                                                              | Spec decision C                                               |
| 9   | **The scroller's focus ring is drawn inside `base`** (offset by minus the ring width), so a page's `overflow: hidden` ancestor can't clip it.                                                                                                                                                                                                                          | Drawn in row 03                                               |
| 10  | **The marker sits on the item's first line** with `marker-alignment="start"`: its block offset is half the difference between one line (`1lh` of the item's own font) and the marker. A first line in a larger heading puts it a few pixels high, so the offset is a token (open item 2). **New, needs approval.**                                                     | Drawn in row 02                                               |
| 11  | **Horizontal items have a minimum width** (12rem), or many short items would squeeze to their longest word. **New, needs approval** (open item 1).                                                                                                                                                                                                                     | Drawn in row 03                                               |
| 12  | **Text aligns toward the axis** on whichever side it is drawn: `text-align: end` for content in `end`, and for each side of `alternate` that sits before the axis (opposite in `start`, too). Reading order is unchanged.                                                                                                                                              | Drawn in rows 01–02                                           |
| 13  | **The status line is not raised to the marker.** With a status, the 17.5px label line sits about 3px above the 24px marker's center; without one, the first 24px line is centered. Drawn as is; open item 2's token adjusts it per page.                                                                                                                               | Drawn in row 01                                               |

## 1. Component overview

|                |                                                                                                                                                                               |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Purpose        | Dated events in order on a line, each with a marker, an optional status word, and the author's content                                                                        |
| Primary users  | Everyone scanning a history; screen reader users hear "list, N items" and each status word; keyboard users reach links inside items, and a horizontal timeline that overflows |
| Where it lives | Order tracking, activity and audit logs on record pages, project milestones, release histories                                                                                |
| Not            | Progress through a task (Steps), an endless activity stream (Feed), anything selectable                                                                                       |

## 2. Visual style guide

### 2.1 Color (semantic tokens, light / dark)

| Role               | Token                              | Light                 | Dark                  | Used for                                         |
| ------------------ | ---------------------------------- | --------------------- | --------------------- | ------------------------------------------------ |
| Neutral marker     | `--sta-color-text-subtle`          | `#5b5867`             | `#aba9ae`             | Marker with no `variant`                         |
| Info marker / text | `--sta-color-info-icon` / `-fg`    | `#2a5ea8` / `#1f4a85` | `#8fb2e8` / `#b5ccf0` | `variant="info"`                                 |
| Success            | `--sta-color-success-icon` / `-fg` | `#047857` / `#055a41` | `#4cc79a` / `#9eddbf` | `variant="success"`                              |
| Warning            | `--sta-color-warning-icon` / `-fg` | `#966000` / `#714700` | `#e5b550` / `#f0cb7a` | `variant="warning"`                              |
| Danger (error)     | `--sta-color-danger-icon` / `-fg`  | `#c93a31` / `#a8281f` | `#ee6b62` / `#ff958d` | `variant="danger"`                               |
| Icon in a marker   | `--sta-color-text-inverse`         | `#ffffff`             | `#171524`             | `marker` slot content (`currentColor`)           |
| Connector          | `--sta-color-border`               | `#8b8891`             | `#7a7782`             | The line                                         |
| Status, neutral    | `--sta-color-text`                 | `#262338`             | `#edeae8`             | Status with no `variant`                         |
| Opposite text      | `--sta-color-text-subtle`          | `#5b5867`             | `#aba9ae`             | `opposite` column                                |
| Focus              | `--sta-focus-ring-color`           | `#b0266f`             | `#f280b1`             | The scroller, while it is a Tab stop             |
| Page (context)     | `--sta-color-surface` / `-raised`  | `#fffdf8` / `#f6f3f0` | `#171524` / `#201d31` | Behind the timeline (a page, or inside a Card)   |
| Primary, accent    | —                                  | —                     | —                     | Not used: the timeline has no actions of its own |

### 2.2 Typography

| Role     | Used for                   | Token prefix            | Size            | Weight | Line height   | Letter spacing |
| -------- | -------------------------- | ----------------------- | --------------- | ------ | ------------- | -------------- |
| Label sm | Status text                | `--sta-type-label-sm-*` | 0.875rem (14px) | 500    | 1.25 (17.5px) | 0              |
| Inherit  | Content and opposite slots | the page's              | the page's      | —      | the page's    | —              |

The author's content keeps the page's type (their headings, `<time>`, and paragraphs). The
mockup's examples use a 16px / 1.5 body, a 1rem / 600 heading, and 0.875rem `<time>` text in the
opposite column, as a page would.

### 2.3 Spacing

| Token                 | Value | Where                                                            |
| --------------------- | ----- | ---------------------------------------------------------------- |
| `--sta-space-1`       | 4px   | Marker padding around an icon; connector gap from the marker     |
| `--sta-space-3`       | 12px  | Dot diameter; gap between the axis and content (and opposite)    |
| `--sta-space-6`       | 24px  | Gap between items (the connector runs through it)                |
| `--sta-size-timeline` | 12rem | Minimum inline size of the timeline (new token, spec decision F) |

### 2.4 Radius, borders, shadows, elevation

| Item       | Token                       | Value  | Where                                         |
| ---------- | --------------------------- | ------ | --------------------------------------------- |
| Marker     | `--sta-radius-full`         | 9999px | `marker`: a circle, dot or icon               |
| Connector  | `--sta-border-width-strong` | 2px    | `connector`                                   |
| Focus ring | `--sta-focus-ring-width`    | 2px    | `base` while a Tab stop, inset (assumption 9) |

Elevation: none. A timeline is flat; no shadow (also avoids the forced-colors shadow defect,
CLAUDE.md section 5).

### 2.5 Iconography

| Icon   | Where    | Size                                         | Color                                                                       |
| ------ | -------- | -------------------------------------------- | --------------------------------------------------------------------------- |
| Author | `marker` | `--sta-size-icon` (1em) inside a 24px circle | `currentColor` = `--sta-timeline-marker-fg` on the tone fill; `aria-hidden` |

The component draws no icons of its own. The mockup uses house-style outline icons (16×16
viewBox, 1.5 stroke): a check, a box, a truck, an alert.

## 3. Component states

The timeline isn't interactive, so it has no hover, active, disabled, loading, or error state
of its own. Its only focusable part is the scroller.

| State                                      | `marker`                             | `connector`         | `status`                    | Notes                                                                  |
| ------------------------------------------ | ------------------------------------ | ------------------- | --------------------------- | ---------------------------------------------------------------------- |
| Default (neutral)                          | 12px dot, `text-subtle`              | 2px `border`        | `text`, label sm            | No `variant`                                                           |
| Info / success / warning / danger          | Dot in the tone's icon color         | unchanged           | Tone's `-fg` text           | `variant`                                                              |
| No status                                  | as above                             | as above            | Not rendered                | No `status`, empty slot                                                |
| Hidden status                              | as above                             | as above            | Visually hidden, still read | `hide-status`                                                          |
| Icon marker                                | 24px circle, tone fill, inverse icon | starts 4px below it | as above                    | `marker` slot                                                          |
| Last item                                  | as above                             | None                | as above                    | `:state(last)`                                                         |
| Opposite content                           | —                                    | —                   | —                           | `opposite` column, `text-subtle` by the author's `<time>` or the token |
| Scroller focused (horizontal, overflowing) | —                                    | —                   | —                           | 2px ring inside `base`; `:focus-visible`                               |
| Stacked (narrow)                           | —                                    | —                   | —                           | `:state(stacked)`; drawn as `start`, vertical                          |
| Hover, active, disabled                    | None of its own                      | —                   | —                           | Items' links and buttons draw their own                                |
| Loading, error                             | None of its own                      | —                   | —                           | An in-progress or failed event is a status word and tone               |

Motion: none (spec, "Theming, right-to-left, and motion").

## 4. Layout and variants

### 4.1 Breakpoints

| Context | Width (the timeline's own) | Layout                                                                                                                                  |
| ------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop | ≥ 30rem (480px)            | As set: `start`, `end`, `alternate`, or horizontal (scrolls inside `base` when it overflows)                                            |
| Tablet  | ≥ 30rem                    | As desktop                                                                                                                              |
| Mobile  | < 30rem                    | Stacked: vertical, axis at the start; `opposite` content moves into the content column, before the status and event (its reading order) |

Pointer: coarse changes nothing (nothing to press).

### 4.2 Variants

| Variant                           | What changes                                                                                      | How                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Neutral                           | Default colors                                                                                    | No `variant`                                                    |
| Info / Success / Warning / Danger | Marker fill, status text                                                                          | `variant` on the item; token-only `:host([variant='…'])`        |
| `layout="start"`                  | `[opposite] axis content`                                                                         | Shared grid (assumption 5)                                      |
| `layout="end"`                    | `content axis [opposite]`                                                                         | Same grid, columns reversed in CSS; DOM and Tab order unchanged |
| `layout="alternate"`              | `side axis side`; odd items' content at the end, even at the start; opposite takes the other side | `:state(opposite-side)`                                         |
| `orientation="horizontal"`        | Axis across the block start; items in a row; opposite above (assumption 7)                        | `:host([orientation='horizontal'])`                             |
| `marker-alignment="center"`       | Marker centered on the item's block size                                                          | `align-self: center` on the axis                                |
| Light / dark                      | Token values                                                                                      | `data-sta-theme`, `prefers-color-scheme`                        |
| Density                           | Gap, axis gap, marker size                                                                        | Component tokens; no `size` attribute                           |
| Right-to-left                     | Columns and the horizontal axis mirror                                                            | Logical properties                                              |
| Forced colors                     | Marker and connector `CanvasText`; icon `Canvas`; status `CanvasText`                             | `@media (forced-colors: active)` after the variant blocks       |
| 200% zoom                         | Everything doubles; a 720px desktop column at 200% is under 30rem, so it stacks                   | rem-based tokens; container query                               |

## 5. Wireframe

```text
layout="start" (axis 24px wide; dots centered in it)
                 axis   content
 Dec 1   [opp]    ●  ─  Done                       ← status (label sm, success fg)
                  │     Ordered                    ← author's heading
                  │     Order 1042 placed.
                  │  24px gap
 Dec 3            ◉  ─  In progress                ← icon marker (24px, info fill)
                  │     Shipped
                  │     Track the package (link)
                  │
 Dec 5            ●     Delivery                    ← last item: no connector
                         Expected Friday.

layout="alternate"
        Ordered  Done ─ ●
                        │
                        ◉ ─ In progress  Shipped
                        │
       Delivery         ●

orientation="horizontal" (scrolls inside base when wider than its container)
  Dec 1          Dec 3          Dec 5          ← opposite (above)
  ●──────────────◉──────────────●              ← axis; connector from each marker to the next
  Done           In progress    Delivery
  Ordered        Shipped        Expected Fri.
  ┄┄ min 12rem ┄┄
╔═════════════════════════════════════╗  ← focus ring inside base (Tab stop only while
║ ●─────────◉─────────●─────────●───  ║    overflowing with nothing focusable)
╚═════════════════════════════════════╝

Narrow (< 30rem): stacked
  ●  Dec 1                                 ← opposite moves into the content column,
  │  Done                                     first, as it is read (shadow order:
  │  Ordered                                  opposite, status, content)
  ◉  In progress
     …
```

## 6. Accessibility

### 6.1 Contrast (computed from the token values, WCAG 2.2)

| Pair                                                              | Light                             | Dark                                 | Needs                              |
| ----------------------------------------------------------------- | --------------------------------- | ------------------------------------ | ---------------------------------- |
| Marker on `surface` — neutral / info / success / warning / danger | 6.80 / 6.33 / 5.39 / 5.20 / 5.00  | 7.71 / 8.30 / 8.50 / 9.46 / 5.91     | 3:1 (1.4.11)                       |
| Neutral marker on `surface-raised`                                | 6.26                              | 7.04                                 | 3:1                                |
| Status on `surface` — neutral / info / success / warning / danger | 14.97 / 8.69 / 8.12 / 7.93 / 6.91 | 15.00 / 11.00 / 11.59 / 11.57 / 8.50 | 4.5:1                              |
| Status on `surface-raised` — info / success / warning / danger    | 7.99 / 7.46 / 7.30 / 6.36         | 10.04 / 10.57 / 10.56 / 7.75         | 4.5:1                              |
| Opposite text on `surface` / `surface-raised`                     | 6.80 / 6.26                       | 7.71 / 7.04                          | 4.5:1                              |
| Icon on its marker — neutral / info / success / warning / danger  | 6.92 / 6.43 / 5.48 / 5.29 / 5.08  | 7.71 / 8.30 / 8.50 / 9.46 / 5.91     | none (`aria-hidden`); shown anyway |
| Connector on `surface`                                            | 3.43                              | 4.10                                 | none (decorative); 3:1 met         |
| Focus ring on `surface`                                           | 6.16                              | 7.27                                 | 3:1                                |

Every pair meets its threshold in both themes.

### 6.2 Focus indicator

Only `base`, while it is a Tab stop (horizontal, overflowing, nothing focusable inside):
`--sta-focus-ring-width` (2px) in `--sta-focus-ring-color`, drawn inside the scroller
(assumption 9), 6.16:1 / 7.27:1 against the surface; `Highlight` in forced colors. Items'
links and buttons draw their own rings.

### 6.3 Targets

| Target                     | Size                                                            |
| -------------------------- | --------------------------------------------------------------- |
| Markers, connector, status | None: not interactive                                           |
| The scroller               | Its whole box                                                   |
| Links in items             | The author's; the docs examples use Staple Link at 24px or more |

### 6.4 Also

- Forced colors: row 04. Tones collapse to `CanvasText`, so the status word carries the meaning
  (WCAG 1.4.1); markers keep their shape.
- Reduced motion: nothing moves.
- Right-to-left: row 05; columns and the horizontal axis mirror; DOM order is reading order.
- Reflow: stacked below 30rem; nothing scrolls sideways at 320px.
- Text spacing (1.4.12): no fixed heights; the connector stretches with the item.

## 7. Theming hooks

| Custom property                                                                       | Fallback                                        | Controls                               |
| ------------------------------------------------------------------------------------- | ----------------------------------------------- | -------------------------------------- |
| `--sta-timeline-gap`                                                                  | `--sta-space-6`                                 | Space between items                    |
| `--sta-timeline-axis-gap`                                                             | `--sta-space-3`                                 | Axis to content and opposite           |
| `--sta-timeline-marker-size`                                                          | `--sta-space-3`                                 | Dot                                    |
| `--sta-timeline-marker-icon-size`                                                     | `--sta-size-icon` + 2 × `--sta-space-1`         | Icon marker, and the axis width        |
| `--sta-timeline-marker-bg`                                                            | `--sta-color-text-subtle`; tones `-<tone>-icon` | Marker fill                            |
| `--sta-timeline-marker-fg`                                                            | `--sta-color-text-inverse`                      | Icon color                             |
| `--sta-timeline-marker-offset` (new)                                                  | half of (`1lh` − the marker's size)             | Marker on the first line (open item 2) |
| `--sta-timeline-connector-color`                                                      | `--sta-color-border`                            | Line                                   |
| `--sta-timeline-connector-width`                                                      | `--sta-border-width-strong`                     | Line thickness                         |
| `--sta-timeline-connector-gap`                                                        | `--sta-space-1`                                 | Marker to line                         |
| `--sta-timeline-status-fg`                                                            | `--sta-color-text`; tones `-<tone>-fg`          | Status text                            |
| `--sta-timeline-status-font-size` (`-line-height`, `-font-weight`, `-letter-spacing`) | `--sta-type-label-sm-*`                         | Status type                            |
| `--sta-timeline-opposite-fg`                                                          | `--sta-color-text-subtle`                       | Opposite text                          |
| `--sta-timeline-opposite-inline-size`                                                 | `auto`                                          | Opposite column                        |
| `--sta-timeline-item-min-inline-size` (new)                                           | `--sta-size-timeline`                           | Horizontal item width (open item 1)    |
| `--sta-timeline-min-inline-size`                                                      | `--sta-size-timeline` (12rem)                   | The timeline's minimum                 |

Parts for `::part()`: timeline `base`, `list`, `item`; item `base`, `axis`, `marker`,
`connector`, `content`, `opposite`, `status`. States for `:state()`: timeline `stacked`; item
`first`, `last`, `opposite-side`.

## 8. Open items for the reviewer

1. **Horizontal item width (new token).** `--sta-timeline-item-min-inline-size` →
   `--sta-size-timeline` (12rem): each horizontal item is at least that wide, so a long timeline
   overflows into the scroller instead of squeezing items to their longest word.
   Recommendation: adopt. Alternative: items share the width equally and wrap their text, which
   makes dense timelines unreadable.
2. **Marker offset (new token).** `--sta-timeline-marker-offset`, falling back to half of one line
   (`1lh`) minus the marker, places the marker on the item's first line; an author whose first
   line is a larger heading sets it once. Recommendation: adopt. Alternative: no token; authors
   use `::part(marker)` margins.
3. Follow-up: re-sync the Figma Loft variables from `tokens.css` (assumption 4; also open in
   `tag.visual.md`, `badge.visual.md`, and `file-upload.visual.md`).

## 9. Built styles: differences (Stage 6, 2026-12-16)

The built styles match this spec and the Figma page in both themes, every layout, horizontal
(fitting and scrolling), stacked, and right-to-left (compared in Chromium against rows 01–05),
except (details in `timeline.spec.md`, Stage 6 results):

1. With `marker-alignment="center"`, the marker is centered on the whole item, including the
   24px space to the next item, so it sits a little below the middle of the text, as the Figma
   row 02 drawing does.
2. In a horizontal timeline the dot is centered in the 24px axis cell, so it sits 6px in from the
   date's start, as drawn in row 03.

The Figma mockup needn't change.
