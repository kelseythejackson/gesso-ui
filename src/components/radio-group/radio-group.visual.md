# `sta-radio-group` visual specification

**Status:** Draft 2026-12-14, amended the same day (V4: no check mark), for amendment V1 in `radio-group.spec.md` (`variant="segmented"`,
V1–V12). The radio group itself is built; its default look predates Stage 2b and is not covered
here. Mockup in Figma: Staple, page "Radio Group – segmented mockup".
**Inputs:** amendment V1 in `radio-group.spec.md` (approved 2026-12-14); the built styles in
`radio-group.styles.ts` (which tokens each state reads today); `src/tokens/tokens.css` (values
resolved in Chromium on 2026-12-14, `data-sta-theme="light"` and `"dark"`).
**Approval:** Kelsey Jackson, 2026-12-14, in chat: "Approve 1–3" (open items 1–3 as recommended; the
check mark was dropped earlier the same day: "the checkmark isn't necessary").

## Assumptions (confirm)

| #   | Assumption                                                                                                                                                                                                     | Why                                                                      |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1   | Brand colors are the palette as built in `tokens.css` (magenta action color since the rename).                                                                                                                 | `docs/decisions.md`                                                      |
| 2   | Font: the page's own; the mockup uses SF Pro at 16px. Segment labels inherit the page's size and weight, as the default look's labels do; checking a segment doesn't change the weight, so widths don't shift. | Components inherit it (CLAUDE.md 4)                                      |
| 3   | Target devices: desktop and tablet with a pointer, and touch phones (the narrow layout).                                                                                                                       | CLAUDE.md section 2 browser list                                         |
| 4   | `tokens.css` wins over Figma's variables where they differ. The mockup's colors are the `tokens.css` values below, typed in where a variable doesn't match.                                                    | `docs/decisions.md`                                                      |
| 5   | The group's label, hint, and error are drawn as in the default look; only the radios change.                                                                                                                   | V2: semantics and the field parts are unchanged                          |
| 6   | Segment block padding is `--sta-space-2` (8px), so a one-line segment is 40px (`--sta-size-control-min`) and a segment with a hint grows. The spec names the minimum height but not the padding.               | V7; Button's `m` size                                                    |
| 7   | The focus ring is drawn **outside** the segment with a `surface` halo, not inset (open item 1).                                                                                                                | Computed: the ring and the checked fill are 1:1. Approved (amends V3)    |
| 8   | The switch from a row to a column is decided by measuring, not by a width token (open item 2).                                                                                                                 | A container query can't read a custom property. Approved (amends V6, V8) |

## 1. Component overview

|                |                                                                                                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Purpose        | One choice from a short set, drawn as a row (or column) of joined buttons; the same radio group underneath                                                               |
| Primary users  | Pointer and touch users (large targets), keyboard users (one Tab stop, arrows), screen reader users ("radio button, 2 of 3"), forced-colors users (Highlight fill)       |
| Where it lives | Forms (shipping method, billing period), filters and sort orders above a list, view switches over the same content (list / grid), toolbars (align start / center / end)  |
| Not            | Tabs: when each choice shows a different panel, use `sta-tabs` (V9). Not a multi-select (use checkboxes). Not for long labels, many options, or per-radio hints in a row |

## 2. Visual style guide

### 2.1 Color (semantic tokens, light / dark)

| Role                                | Token                         | Light     | Dark      | Used for                                           |
| ----------------------------------- | ----------------------------- | --------- | --------- | -------------------------------------------------- |
| Neutral                             | `--sta-color-surface`         | `#fffdf8` | `#171524` | Unchecked segment; the focus ring's halo           |
| Neutral                             | `--sta-color-surface-raised`  | `#f6f3f0` | `#201d31` | Unchecked segment on hover; read-only segments     |
| Neutral                             | `--sta-color-text`            | `#262338` | `#edeae8` | Unchecked label                                    |
| Neutral                             | `--sta-color-text-subtle`     | `#5b5867` | `#aba9ae` | Unchecked hint; the checked read-only fill         |
| Neutral                             | `--sta-color-border`          | `#8b8891` | `#7a7782` | Segment edges and the lines between segments       |
| Primary                             | `--sta-color-action-bg`       | `#b0266f` | `#f280b1` | Checked fill and edge                              |
| Primary                             | `--sta-color-action-bg-hover` | `#97215f` | `#fa9dc3` | Checked fill on hover                              |
| Primary                             | `--sta-color-action-fg`       | `#ffffff` | `#171524` | Checked label and hint                             |
| Primary                             | `--sta-focus-ring-color`      | `#b0266f` | `#f280b1` | Keyboard focus ring                                |
| Neutral                             | `--sta-color-disabled-bg`     | `#edeae8` | `#201d31` | Disabled segment fill; the checked disabled label  |
| Neutral                             | `--sta-color-disabled-fg`     | `#666371` | `#8b8891` | Disabled label and edge; the checked disabled fill |
| Error                               | `--sta-color-danger-icon`     | `#c93a31` | `#ee6b62` | The group's error message and icon (unchanged)     |
| Secondary, accent, success, warning | —                             | —         | —         | Not used                                           |

Each color reaches the segment through the group's existing tokens (V8): the checked colors
through `--sta-radio-group-bg-checked` and `-indicator-color`, which fall back to Checkbox's and
then to `action-bg` / `action-fg`, so a Checkbox theme recolors both looks.

### 2.2 Typography

| Role       | Used for                       | Token prefix               | Size                | Weight          | Line height                              | Letter spacing |
| ---------- | ------------------------------ | -------------------------- | ------------------- | --------------- | ---------------------------------------- | -------------- |
| Label      | Segment labels                 | Inherited (the page's)     | 16px in the mockup  | Inherited (400) | 1.25 (`--sta-type-label-md-line-height`) | 0              |
| Body small | A radio's hint in a segment    | As the default look's hint | As the default look | Inherited       | As the default look                      | 0              |
| Label      | The group's label, hint, error | Unchanged                  | Unchanged           | Unchanged       | Unchanged                                | Unchanged      |

The line height is the label role's, as Button's (CLAUDE.md section 5, Button sizes), so a
page's tall line height can't make a segment taller than 40px.

### 2.3 Spacing

| Token           | Value | Where                                                               |
| --------------- | ----- | ------------------------------------------------------------------- |
| `--sta-space-2` | 8px   | Segment block padding                                               |
| `--sta-space-4` | 16px  | Segment inline padding (`--sta-radio-group-segment-padding-inline`) |
| `--sta-space-0` | 0     | Gap between segments: they share an edge                            |

The group's own gaps (label, hint, radios, error) are unchanged (`--sta-radio-group-gap`).

### 2.4 Radius, borders, shadows, elevation

| Item          | Token                                                      | Value    | Where                                                                                      |
| ------------- | ---------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------ |
| Outer corners | `--sta-radio-group-segment-radius` → `--sta-radius-button` | 6px      | Row: the first segment's start corners, the last one's end corners. Column: top and bottom |
| Edge          | `--sta-radio-group-border-width` → `--sta-border-width`    | 1px      | Every segment; neighbors share one line                                                    |
| Focus ring    | `--sta-focus-ring-width`, `--sta-focus-ring-offset`        | 2px, 2px | Outside the segment, with a 2px `surface` halo in the offset (open item 1)                 |

Elevation: none. A focused segment is raised above its neighbors in stacking order only
(`z-index`), so its ring isn't covered.

### 2.5 Iconography

None in the segments (V4, amended 2026-12-14: no check mark). The group's error icon is
unchanged. The `indicator` part (the default look's dot) isn't drawn in `segmented`.

## 3. Component states

| State                  | Segment fill           | Label, hint                        | Edge              | Notes                                                                                |
| ---------------------- | ---------------------- | ---------------------------------- | ----------------- | ------------------------------------------------------------------------------------ |
| Default (unchecked)    | `surface`              | `text`; hint `text-subtle`         | `border`          |                                                                                      |
| Hover (unchecked)      | `surface-raised`       | As default                         | `border`          | Devices that hover only (`@media (hover: hover)`), as now                            |
| Checked                | `action-bg`            | `action-fg`                        | `action-bg`       | Fill and text colors (V4)                                                            |
| Checked hover          | `action-bg-hover`      | `action-fg`                        | `action-bg-hover` |                                                                                      |
| Focus (focus-visible)  | Unchanged              | Unchanged                          | Unchanged         | 2px ring, outside, 2px `surface` halo; the segment above its neighbors (open item 1) |
| Active (pressed)       | None of its own        |                                    |                   | A press checks at once, as a native radio                                            |
| Disabled radio         | `disabled-bg`          | `disabled-fg`                      | `disabled-fg`     | Not focusable, skipped by the arrows                                                 |
| Disabled, checked      | `disabled-fg`          | `disabled-bg`                      | `disabled-fg`     | The fill keeps the state visible                                                     |
| Disabled group         | Every segment as above | Group label and hint `disabled-fg` |                   | As the default look                                                                  |
| Read-only              | `surface-raised`       | `text`                             | `border`          | No hover change; still focusable                                                     |
| Read-only, checked     | `text-subtle`          | `surface`                          | `text-subtle`     | Neutral, not the action color, as the default look's read-only dot                   |
| User-invalid / `error` | Unchanged              | Unchanged                          | Unchanged         | Only the error message shows, as the default look                                    |
| Loading                | None of its own        |                                    |                   | A radio group has no loading state                                                   |

Motion: fill, edge, and text colors ease over `--sta-motion-duration-short` (120ms,
`--sta-motion-easing`), as the circle does; `0s` under `prefers-reduced-motion`.

## 4. Layout and variants

### 4.1 Breakpoints

The layout follows the group's own width, not the viewport.

| Context | Width                | Layout                                                                                                               |
| ------- | -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Desktop | 720px frame          | `orientation="horizontal"`: one joined row, each segment as wide as its content                                      |
| Tablet  | 480px frame          | The same row while it fits                                                                                           |
| Mobile  | 343px (375 viewport) | When the joined row doesn't fit, it becomes a joined column that fills the width (open item 2); labels start-aligned |

`orientation="vertical"` (the default) is a joined column at every width, as wide as the widest
segment.

### 4.2 Variants

| Variant       | What changes                                                                                                                                                                                          | How                                              |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `default`     | Circles with labels (unchanged; no attribute)                                                                                                                                                         | —                                                |
| `segmented`   | Joined buttons, as this spec                                                                                                                                                                          | `variant="segmented"` (V1); token blocks only    |
| Orientation   | Row or column of segments                                                                                                                                                                             | `orientation` (V5)                               |
| Light / dark  | Colors                                                                                                                                                                                                | Semantic tokens                                  |
| Right-to-left | The row starts at the right; the outer corners follow the inline direction                                                                                                                            | Logical properties                               |
| Forced colors | Canvas segments, ButtonText edges and labels; checked Highlight fill, HighlightText label; disabled GrayText, a disabled checked segment a GrayText fill with a Canvas label; ring Highlight, no halo | `forced-color-adjust: none` on the segment (V11) |
| Toolbar       | Unchanged look; the toolbar's keys                                                                                                                                                                    | V10                                              |
| 200% zoom     | Segments grow; the row becomes a column sooner                                                                                                                                                        | The same measurement                             |

## 5. Wireframe

```text
Row (orientation="horizontal"), Express checked
Shipping method                                      ← label
Delivery times are in business days.                 ← hint
╭──────────────┬────────────────┬───────────────╮
│   Standard   │    Express     │   Overnight   │    ← radios; each cell is part="radio"
╰──────────────┴────────────────┴───────────────╯
                 └ action-bg fill, action-fg text

Focus on Express (keyboard)
              ┏━━━━━━━━━━━━━━━━━━┓  ← 2px ring, outside
              ┃ ░░░░░░░░░░░░░░░░ ┃  ← 2px surface halo
╭─────────────┃─┬──────────────┬─┃──────────────╮
│   Standard  ┃ │   Express    │ ┃  Overnight   │
╰─────────────┃─┴──────────────┴─┃──────────────╯
              ┗━━━━━━━━━━━━━━━━━━┛

Column (orientation="vertical", or a row that doesn't fit at 343px)
╭───────────────────────────────╮
│ Standard                      │
│ 5–7 days, free                │  ← radio-hint
├───────────────────────────────┤
│ Express                       │
│ 2–3 days, $9.99               │
├───────────────────────────────┤
│ Overnight                     │
│ Next day, $24.99              │
╰───────────────────────────────╯
Something went wrong ⓘ                                ← error (unchanged)
```

## 6. Accessibility

### 6.1 Contrast (computed from the token values, WCAG 2.2)

| Pair                                                               | Light      | Dark       | Needs                                              |
| ------------------------------------------------------------------ | ---------- | ---------- | -------------------------------------------------- |
| Unchecked label (`text` on `surface`)                              | 14.97:1    | 15.00:1    | 4.5:1                                              |
| Hover / read-only label (`text` on `surface-raised`)               | 13.77:1    | 13.68:1    | 4.5:1                                              |
| Unchecked hint (`text-subtle` on `surface`)                        | 6.80:1     | 7.71:1     | 4.5:1                                              |
| Checked label, hint (`action-fg` on `action-bg`)                   | 6.26:1     | 7.27:1     | 4.5:1                                              |
| Checked hover (`action-fg` on `action-bg-hover`)                   | 7.78:1     | 9.13:1     | 4.5:1                                              |
| Read-only checked label (`surface` on `text-subtle`)               | 6.80:1     | 7.71:1     | 4.5:1                                              |
| Segment edge (`border` vs `surface`)                               | 3.43:1     | 4.10:1     | 3:1 (WCAG 1.4.11, the control's boundary)          |
| Checked vs unchecked fill (`action-bg` vs `surface`)               | 6.16:1     | 7.27:1     | 3:1 (V4)                                           |
| Checked hover vs hover (`action-bg-hover` vs `surface-raised`)     | 7.04:1     | 8.33:1     | 3:1                                                |
| Read-only checked vs read-only (`text-subtle` vs `surface-raised`) | 6.26:1     | 7.04:1     | 3:1                                                |
| Disabled label (`disabled-fg` on `disabled-bg`)                    | 4.89:1     | 4.70:1     | None (WCAG exempts disabled controls)              |
| Focus ring vs halo (`focus-ring-color` vs `surface`)               | 6.16:1     | 7.27:1     | 3:1                                                |
| Focus ring vs checked fill (`focus-ring-color` vs `action-bg`)     | **1.00:1** | **1.00:1** | 3:1: why the ring can't touch a fill (open item 1) |
| Error (`danger-icon` on `surface`)                                 | 5.00:1     | 5.91:1     | 4.5:1 (unchanged)                                  |

### 6.2 Focus indicator

A 2px ring in `--sta-focus-ring-color`, 2px outside the segment (`--sta-focus-ring-offset`), with
the offset filled by a 2px `--sta-color-surface` halo, so the ring is always next to the halo
(6.16:1 / 7.27:1) whatever it crosses: the page, an unchecked neighbor, or a checked one. The
focused segment is drawn above its neighbors. Forced colors: the ring is Highlight and the halo is
removed (`box-shadow: none`, set directly; CLAUDE.md section 5, forced colors row).

### 6.3 Targets

| Target                                       | Size                                                                                                       |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| A segment                                    | At least 40px tall (`--sta-size-control-min`), and as wide as its label plus 32px padding; well over 24×24 |
| A segment with a short label (one character) | 40px tall, about 42px wide                                                                                 |

### 6.4 Also

- **Color alone:** the checked segment differs in lightness, not only hue (fill 6.16:1 / 7.27:1
  against an unchecked one), and its text flips between dark and light (V4). Some auditors read
  WCAG 1.4.1 strictly and ask for a non-color cue; the native radio's checked state is announced
  either way. In forced colors the Highlight fill shows it, and a disabled checked segment is a
  GrayText fill.
- **Reflow (1.4.10):** at 320px the row becomes a column; nothing scrolls sideways.
- **Text spacing (1.4.12):** segments grow with their text; labels wrap inside a segment in the
  column layout.
- **Right-to-left:** logical properties throughout.
- **Reduced motion:** color transitions drop to 0s.

## 7. Theming hooks

| Custom property                                                          | Fallback                                                     | Controls                                   |
| ------------------------------------------------------------------------ | ------------------------------------------------------------ | ------------------------------------------ |
| `--sta-radio-group-segment-bg`                                           | `--sta-color-surface`                                        | Unchecked segment fill                     |
| `--sta-radio-group-segment-fg`                                           | `--sta-color-text`                                           | Unchecked label                            |
| `--sta-radio-group-segment-bg-hover`                                     | `--sta-color-surface-raised`                                 | Unchecked fill on hover                    |
| `--sta-radio-group-segment-radius`                                       | `--sta-radius-button`                                        | Outer corners                              |
| `--sta-radio-group-segment-padding-inline`                               | `--sta-space-4`                                              | Inline padding                             |
| `--sta-radio-group-bg-checked`, `-bg-checked-hover`, `-indicator-color`  | Checkbox's, then `action-bg`, `action-bg-hover`, `action-fg` | Checked fill, hover fill, label (existing) |
| `--sta-radio-group-border-color`, `-border-width`                        | Checkbox's, then `border`, `border-width`                    | Edges (existing)                           |
| `--sta-radio-group-bg-readonly`, `-bg-checked-readonly`, disabled tokens | As now                                                       | Read-only and disabled (existing)          |
| `--sta-radio-group-focus-ring-*`                                         | As now                                                       | Ring color, width, offset (existing)       |
| ~~`--sta-radio-group-segmented-min-inline-size`~~                        | —                                                            | Dropped (open item 2)                      |

Parts for `::part()`: unchanged (`base`, `label`, `hint`, `radios`, `radio`, `control`,
`indicator`, `radio-label`, `radio-hint`, `error`, `error-icon`). In `segmented`, `radio` is the
segment and `indicator` isn't drawn. States for `:state()`: `stacked` (new, open item 2).

## 8. Open items for the reviewer

Items 1–3 approved 2026-12-14 as recommended and folded into the spec (V3, V6, V7, V8).

1. **Focus ring outside, with a halo (amends V3).** V3 drew the ring inset. Computed, the ring
   color equals the checked fill (1.00:1 in both themes), so an inset ring vanishes on the checked
   segment, which is the one usually focused. Recommendation: the ring outside (2px offset), the
   offset filled by a 2px `surface` halo (a `box-shadow`, removed in forced colors), and the
   focused segment above its neighbors. Alternative: an inset ring in `action-fg` on the checked
   segment only (two ring colors to theme).
2. **Measure instead of a width token (amends V6 and V8).** A container query's condition can't
   read a custom property, so `--sta-radio-group-segmented-min-inline-size` can't set the switch
   point. Recommendation: drop that token; a `ResizeObserver` on the `radios` part (and the
   segments) checks whether the joined row fits and sets a `stacked` custom state, measured in
   the next frame as Toolbar's overflow does (CLAUDE.md section 5, Toolbar row); `:state(stacked)`
   draws the column. It follows the content, so long labels and zoom switch sooner. Alternative:
   a fixed container query at a rem width, which is a raw value and ignores label length.
3. **Segment block padding `--sta-space-2` (assumption 6).** Recommendation: as drawn, no token
   of its own (the 40px minimum governs one-line segments). Alternative: a
   `--sta-radio-group-segment-padding-block` token.
4. **Follow-up, Figma variables.** Where the Figma file's color variables don't match the
   `tokens.css` values above, the mockup uses typed-in values; updating the variables is a
   separate task.
