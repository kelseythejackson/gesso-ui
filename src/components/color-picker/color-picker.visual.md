# `sta-color-picker` visual specification

**Status:** Approved 2026-12-17 (Stage 2b done), before Stage 3 (no code yet). Mockup in Figma: Staple, page
"Color Picker – spec mockup" (rows 00 local components (Thumb; Swatch, Trigger, and Eyedropper
button, each Theme × State), 01 popup, 02 area, sliders, and swatches, 03 field states, 04 inline
and narrow, 05 dark theme and forced colors, 06 anatomy, right-to-left, and zoom, then a Summary).
**Inputs:** the approved API in `color-picker.spec.md` (decisions A–I, approved 2026-12-17) and
`src/tokens/tokens.css` (values resolved in headless Chromium through Playwright on 2026-12-17,
`[data-sta-theme='light']` and `[data-sta-theme='dark']` subtrees; contrast computed from those
values with the WCAG 2.2 formula).
**Approval:** Kelsey Jackson, 2026-12-17, in chat: "Approve as recommended" (open items 1–2,
recorded as `color-picker.spec.md` amendments V1–V2; assumptions accepted).

## Assumptions (confirm)

| #   | Assumption                                                                                                                                                                                                                                                                                                                                                                                            | Why                                                    |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | Brand colors are Staple's palette as built in `tokens.css`. No product brand overrides.                                                                                                                                                                                                                                                                                                               | `docs/decisions.md`                                    |
| 2   | Font: the page's own (components inherit it). The mockup uses **SF Pro**; the right-to-left sample uses Noto Sans Arabic.                                                                                                                                                                                                                                                                             | CLAUDE.md section 4                                    |
| 3   | Target devices: desktop and tablet with a pointer, phones with touch. The picker has a fixed natural width (the area's) and shrinks to its container below it; it has no breakpoint of its own.                                                                                                                                                                                                       | CLAUDE.md section 2; section 5, inline-size containers |
| 4   | `tokens.css` wins over the Figma Loft variables where they differ (recorded in `tag.visual.md` and `badge.visual.md`). The mockup's colors are drawn from `tokens.css` and not bound to Loft variables.                                                                                                                                                                                               | `docs/decisions.md`                                    |
| 5   | **The field is Input's field** (40px, 1px border, 10px radius, the page's 16px text, the label above in weight 500), so a form of Inputs and a color picker line up.                                                                                                                                                                                                                                  | Spec: the field's tokens are Input's                   |
| 6   | **The trigger sits inside the field's border at its inline end**, as Input's show-password button: a 32px button holding a 24px swatch of the current color over the checkerboard. The Tab order (field, then trigger) matches what is seen.                                                                                                                                                          | Spec, Focus rules                                      |
| 7   | **The panel** is Popover's panel (raised surface, 1px border, 12px radius, raised shadow, 16px padding), 272px wide: a 240px area plus padding. Rows, 12px apart: area, hue, opacity, swatches, eyedropper. Inline mode stacks the same rows under the label, with the field between opacity and the swatches (the spec's Tab order).                                                                 | Spec, Focus rules and Tokens                           |
| 8   | **The area thumb is a 16px ring, not 24px**: a 2px white inner ring and a 1px `#171524` outer ring around the color itself, so it hides little of the area. The area's whole surface is the pointer target, so the thumb needs no target size of its own. Hue and opacity thumbs are the same ring, and each slider row is at least 24px tall (Slider's rule). **New, needs approval** (open item 1). | Drawn in row 01                                        |
| 9   | **The checked swatch** has a 2px ring in `--sta-color-action-bg`, 2px outside its edge, and a check mark in white or `#171524`, whichever has more contrast with the swatch, so the state isn't the ring's color alone.                                                                                                                                                                               | Spec: color alone; drawn in row 02                     |
| 10  | **Swatches wrap in rows** of 32px squares with 8px gaps: six fit the 240px width.                                                                                                                                                                                                                                                                                                                     | Drawn in row 02                                        |
| 11  | **The eyedropper** is a 32px quiet icon button (Button's tertiary look) on its own last row, at the inline start, with the house-style outline icon. A new built-in icon, `eyedropper`, joins `src/internal/icons.ts` (open item 2).                                                                                                                                                                  | Drawn in row 02                                        |
| 12  | **Disabled:** the field and trigger take Input's disabled look; the area and the hue and opacity tracks are filled with `--sta-color-disabled-bg` instead of their gradients, edges and thumbs in `--sta-color-disabled-fg`; swatches keep their colors with disabled edges. The trigger's swatch keeps the current color, so the value is still seen. No new token.                                  | Drawn in row 03                                        |
| 13  | **Read-only:** the field takes Input's read-only look (raised background); the trigger is drawn normally but doesn't open (spec). Inline: the area and sliders keep their colors, with no hover look.                                                                                                                                                                                                 | Drawn in row 03                                        |
| 14  | **The hue track is the sRGB hue ramp** at full saturation and brightness; the opacity track is the current color from transparent to opaque over the checkerboard. Gradients are drawn, not tokens (spec, Tokens).                                                                                                                                                                                    | Spec                                                   |
| 15  | **Checkerboard:** 8px squares of `#ffffff` and `#dedcdb` in both themes (the color under a transparent value is what matters, not the page's theme).                                                                                                                                                                                                                                                  | Spec tokens `--sta-color-picker-checker-*`             |
| 16  | **A focused swatch that is also checked** draws its focus ring outside the checked ring (2px ring, 2px gap, then the focus ring 2px further out), so focus moving onto the checked swatch is still visible (WCAG 2.4.7) although both rings use the same color by default.                                                                                                                            | Drawn in row 02                                        |
| 17  | **The open panel covers the hint** (it is in the top layer, 4px below the field), as Popover does; the hint is read with the field either way.                                                                                                                                                                                                                                                        | Drawn in row 01                                        |

## 1. Component overview

|                |                                                                                                                                                                                               |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Purpose        | Choose a color, optionally with opacity, by dragging, keys, typing, or a preset swatch                                                                                                        |
| Primary users  | Pointer users drag the area; keyboard users use the area's arrows or type a value; screen reader users hear each axis as a named slider and can always type; touch users drag or tap swatches |
| Where it lives | Theme and brand editors, label and category colors, design-tool panels                                                                                                                        |
| Not            | Wide-gamut picking, gradients, palette tools, "no color" (decision E)                                                                                                                         |

## 2. Visual style guide

### 2.1 Color (semantic tokens, light / dark)

| Role                   | Token                             | Light                 | Dark                  | Used for                                                    |
| ---------------------- | --------------------------------- | --------------------- | --------------------- | ----------------------------------------------------------- |
| Page (context)         | `--sta-color-surface`             | `#fffdf8`             | `#171524`             | Behind the field and an inline picker                       |
| Panel                  | `--sta-color-surface-raised`      | `#f6f3f0`             | `#201d31`             | Popup panel (Popover's background)                          |
| Text                   | `--sta-color-text`                | `#262338`             | `#edeae8`             | Label, field text                                           |
| Hint                   | `--sta-color-text-subtle`         | `#5b5867`             | `#aba9ae`             | Hint                                                        |
| Edges                  | `--sta-color-border`              | `#8b8891`             | `#7a7782`             | Field, area, tracks, swatches, trigger swatch, panel border |
| Accent (checked)       | `--sta-color-action-bg`           | `#b0266f`             | `#f280b1`             | Checked swatch ring; field hover border (Input)             |
| Focus                  | `--sta-focus-ring-color`          | `#b0266f`             | `#f280b1`             | Every focus ring                                            |
| Error                  | `--sta-color-danger-icon`         | `#c93a31`             | `#ee6b62`             | Error text and icon, invalid field border                   |
| Disabled               | `--sta-color-disabled-fg` / `-bg` | `#666371` / `#edeae8` | `#8b8891` / `#201d31` | Disabled text, edges, thumbs; disabled area and tracks      |
| Thumb rings            | `--sta-color-gray-0` / `-950`     | `#ffffff` / `#171524` | same                  | Inner / outer thumb ring, both themes                       |
| Checkerboard           | `--sta-color-gray-0` / `-200`     | `#ffffff` / `#dedcdb` | same                  | Under transparent colors, both themes                       |
| Hover (buttons)        | `--sta-color-surface-hover`       | `#edeae8`             | `#2a283c`             | Trigger and eyedropper hover                                |
| Success, warning, info | —                                 | —                     | —                     | Not used                                                    |

### 2.2 Typography

| Role    | Used for    | Token prefix            | Size              | Weight | Line height | Letter spacing |
| ------- | ----------- | ----------------------- | ----------------- | ------ | ----------- | -------------- |
| Inherit | Label       | the page's              | the page's (16px) | 500    | the page's  | —              |
| Field   | Typed value | `--sta-input-font-size` | 1rem (16px)       | 400    | 1.25        | 0              |
| Body sm | Hint, error | `--sta-type-body-sm-*`  | 0.875rem (14px)   | 400    | normal      | 0              |

The field text never goes below 1rem (iOS zoom). Values are shown as typed or as serialized
(`#1e40af`, `oklch(0.512 0.143 263.2)`); no monospace face is added.

### 2.3 Spacing

| Token                         | Value         | Where                                                                 |
| ----------------------------- | ------------- | --------------------------------------------------------------------- |
| `--sta-space-1`               | 4px           | Trigger inset inside the field; panel offset from the field (Popover) |
| `--sta-space-2`               | 8px           | Gap between swatches; label to field; field to hint                   |
| `--sta-space-3`               | 12px          | Gap between the picker's rows; slider track thickness                 |
| `--sta-space-4`               | 16px          | Panel padding                                                         |
| `--sta-size-color-area`       | 15rem (240px) | Area width (new token, approved in the spec)                          |
| `--sta-size-color-area-block` | 10rem (160px) | Area height (new token, approved)                                     |

### 2.4 Radius, borders, shadows, elevation

| Item                     | Token                       | Value                                                                                                     | Where                                  |
| ------------------------ | --------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| Field                    | `--sta-radius-control`      | 10px                                                                                                      | `field-box` (amendment P1)             |
| Area                     | `--sta-radius-box`          | 6px                                                                                                       | `area`                                 |
| Tracks                   | `--sta-radius-full`         | 9999px                                                                                                    | `hue`, `alpha` tracks                  |
| Swatches, trigger swatch | `--sta-radius-sm`           | 2px                                                                                                       | `swatch`, `trigger-swatch`             |
| Panel                    | `--sta-radius-popup`        | 12px                                                                                                      | `panel`                                |
| Edges                    | `--sta-border-width`        | 1px                                                                                                       | Field, area, tracks, swatches, panel   |
| Checked swatch ring      | `--sta-border-width-strong` | 2px                                                                                                       | Checked `swatch`, 2px outside its edge |
| Panel shadow             | `--sta-shadow-raised`       | light: `0 1px 2px rgb(20 23 22 / 0.08), 0 0.625rem 1.75rem rgb(20 23 22 / 0.16)`; dark: the `-dark` scale | `panel`                                |

Elevation: the panel is raised (Popover's level); an inline picker is flat.

### 2.5 Iconography

| Icon               | Where          | Size | Color                                       |
| ------------------ | -------------- | ---- | ------------------------------------------- |
| `eyedropper` (new) | `eyedropper`   | 16px | `currentColor` (`--sta-color-text`)         |
| `check`            | Checked swatch | 16px | `#ffffff` or `#171524`, the higher contrast |
| `danger`           | `error-icon`   | 16px | `--sta-color-danger-icon` (field parity)    |

House style: outline, 16×16 viewBox, 1.5 stroke, round caps and joins, `aria-hidden`.

## 3. Component states

| State                 | `field` / `trigger`                                       | `area` / `hue` / `alpha`                                                    | `swatch`                              | Notes                                     |
| --------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------- | ----------------------------------------- |
| Default               | Input's field; trigger shows the color                    | Gradients, 16px ring thumbs                                                 | 32px square, 1px edge                 |                                           |
| Hover                 | Field border `action-bg` (Input); trigger `surface-hover` | Cursor `crosshair` on the area, `grab` on thumbs; no color change           | Edge `text` color                     | Pointer only                              |
| Focus (focus-visible) | Field: Input's ring; trigger: 2px ring, 2px offset        | 2px ring, 2px outside the focused thumb (the area's ring sits on the thumb) | Ring around the focused swatch        | `--sta-focus-ring-*`                      |
| Active (dragging)     | —                                                         | Cursor `grabbing`; thumb follows the pointer                                | —                                     | No size change                            |
| Checked               | —                                                         | —                                                                           | 2px `action-bg` ring and a check mark | Swatch equal to the color                 |
| Open                  | Trigger drawn pressed (`surface-hover`)                   | Panel shown below the field, aligned to its inline start                    | —                                     | `:host([open])`                           |
| Disabled              | Input's disabled; trigger edge `disabled-fg`, swatch kept | `disabled-bg` fill, `disabled-fg` edges and thumbs                          | Colors kept, `disabled-fg` edges      | Assumption 12                             |
| Read-only             | Input's read-only (raised background)                     | Unchanged, no hover                                                         | Unchanged                             | Trigger doesn't open                      |
| Error                 | Input's invalid border and the error row with its icon    | Unchanged                                                                   | Unchanged                             | Typed text that doesn't parse, or `error` |
| Loading               | None of its own                                           | —                                                                           | —                                     | Nothing loads                             |
| Transparent value     | Trigger swatch over the checkerboard                      | Opacity track over the checkerboard                                         | Swatch over the checkerboard          | With `alpha`                              |

Motion: the panel fades in and out with Popover's `--sta-motion-duration-short` (120ms), zeroed
by reduced motion. The thumbs move with the pointer, with no easing.

## 4. Layout and variants

### 4.1 Breakpoints

| Context | Width (the container's) | Layout                                                                                           |
| ------- | ----------------------- | ------------------------------------------------------------------------------------------------ |
| Desktop | ≥ 272px                 | Popup: field as wide as its container; panel 272px. Inline: 240px column                         |
| Tablet  | ≥ 272px                 | As desktop                                                                                       |
| Mobile  | < 272px (rare)          | The area and tracks shrink to the container (`min(token, 100%)`); swatches wrap to fewer per row |

Pointer: coarse changes nothing; every target is already 24px or more.

### 4.2 Variants

| Variant         | What changes                                                                                           | How                              |
| --------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------- |
| Popup           | Field and trigger; controls in the panel                                                               | Default                          |
| Inline          | Controls in place under the label; no trigger                                                          | `inline`                         |
| With opacity    | Opacity row; transparent swatches over the checkerboard                                                | `alpha`                          |
| With swatches   | Swatch rows                                                                                            | `sta-option` children            |
| With eyedropper | Eyedropper row (Chromium only)                                                                         | `eyedropper`                     |
| Light / dark    | Surface, text, edge, and ring colors; gradients and checkerboard unchanged                             | `data-sta-theme`                 |
| Right-to-left   | Saturation, hue, and opacity run from the inline end; the trigger at the field's inline end (the left) | `:dir(rtl)`                      |
| Forced colors   | Gradients and swatches kept; edges `CanvasText`, rings `Highlight`                                     | `@media (forced-colors: active)` |
| 200% zoom       | All sizes in rem or px scale; the panel caps at the popup's maximum and scrolls (Popover)              | —                                |
| Density         | None: no size attribute                                                                                | Tokens                           |

## 5. Wireframe

Popup, closed and open (light):

```text
 Accent color                                   label
┌──────────────────────────────────┬────┐
│ #1e40af                          │ ▣  │      field · trigger (trigger-swatch)
└──────────────────────────────────┴────┘
 Used for links and buttons.                    hint
┌───────────────────────────────────────┐
│ ┌───────────────────────────────────┐ │      panel
│ │ white → color                     │ │
│ │   ↓            ◯                  │ │      area · area-thumb
│ │ black                             │ │
│ └───────────────────────────────────┘ │
│ (═══ hue ramp ══════◯═══════════════) │      hue
│ (▒▒▒ transparent → color ═══◯═══════) │      alpha (with alpha)
│ ▣ ▣ ▣ ▣ ▣ ▣                           │      swatches · swatch (checked: ring ✓)
│ ▣ ▣                                   │
│ [⌖]                                   │      eyedropper
└───────────────────────────────────────┘
```

Inline:

```text
 Accent color                                   label (legend)
┌───────────────────────────────────┐
│               ◯                   │          area
└───────────────────────────────────┘
(═══════════◯══════════════════════)            hue
(▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒◯══════════════)            alpha
┌───────────────────────────────────┐
│ #1e40af80                         │          field
└───────────────────────────────────┘
 ▣ ▣ ▣ ▣ ▣ ▣                                     swatches
 [⌖]                                             eyedropper
```

Error:

```text
 Accent color
┌──────────────────────────────────┬────┐
│ #1e40ag                          │ ▣  │      invalid border
└──────────────────────────────────┴────┘
 ⚠ Enter a color, such as #1e40af               error · error-icon
```

## 6. Accessibility

### 6.1 Contrast (computed from the token values, WCAG 2.2)

| Pair                                                                                           | Light   | Dark    | Needs         |
| ---------------------------------------------------------------------------------------------- | ------- | ------- | ------------- |
| Label and field text on the page                                                               | 14.97:1 | 15.00:1 | 4.5:1         |
| Hint on the page                                                                               | 6.80:1  | 7.71:1  | 4.5:1         |
| Error text on the page                                                                         | 5.00:1  | 5.91:1  | 4.5:1         |
| Disabled text on the page                                                                      | 5.76:1  | 5.16:1  | none (exempt) |
| Field, area, track, and swatch edges on the page                                               | 3.43:1  | 4.10:1  | 3:1           |
| The same edges on the panel                                                                    | 3.15:1  | 3.74:1  | 3:1           |
| Text on the panel                                                                              | 13.77:1 | 13.68:1 | 4.5:1         |
| Focus ring on the page                                                                         | 6.16:1  | 7.27:1  | 3:1           |
| Focus ring and checked ring on the panel                                                       | 5.67:1  | 6.63:1  | 3:1           |
| Thumb: the better of its two rings against any color under it (worst case, mid gray `#7b7b7b`) | 4.24:1  | 4.24:1  | 3:1           |
| Check mark (white or `#171524`, the better) on any swatch (same worst case)                    | 4.24:1  | 4.24:1  | 3:1           |

Swatches and gradients are the content, not UI boundaries; their own edges carry the 3:1.

### 6.2 Focus indicator

2px ring (`--sta-color-picker-focus-ring-color` → `--sta-focus-ring-color`), 2px offset. On the
area it's drawn around the thumb (the ranges are invisible), on the sliders around their thumbs,
on swatches and buttons around the element; the field uses Input's. It sits on the page or the
panel, never on a gradient's color alone: the thumb's dark outer ring separates it. Forced colors:
`Highlight`.

### 6.3 Targets

| Target               | Size                               |
| -------------------- | ---------------------------------- |
| Area                 | 240 × 160 (the whole area)         |
| Hue and opacity rows | full width × 24 (thumb 16, row 24) |
| Swatch               | 32 × 32, 8px apart                 |
| Trigger              | 32 × 32                            |
| Eyedropper           | 32 × 32                            |

### 6.4 Also

- Forced colors: the area, tracks, trigger swatch, and swatch fills keep their colors
  (`forced-color-adjust: none` on those fills only); edges `CanvasText`, thumb rings
  `Canvas` / `CanvasText`, focus and checked rings `Highlight`, `box-shadow: none` on the panel.
- Reduced motion: only the panel's fade, zeroed.
- Right-to-left: saturation, hue, and opacity mirror; brightness (vertical) doesn't; the field's
  text stays left-to-right (`dir="ltr"` on the field: color values are code), with the field's
  alignment following the page.
- Reflow at 320px: the picker shrinks (row 4.1); the panel caps at the viewport (Popover).
- Text spacing: the label, hint, and error wrap; the field's height grows with its line height.

## 7. Theming hooks

The tokens approved in the spec (`color-picker.spec.md`, Tokens), unchanged except for open
item 1. The field reads Input's tokens; the panel reads Popover's through its own.

| Custom property                                      | Fallback                                                      | Controls                          |
| ---------------------------------------------------- | ------------------------------------------------------------- | --------------------------------- |
| `--sta-color-picker-area-inline-size`                | `--sta-size-color-area` (15rem)                               | Area width                        |
| `--sta-color-picker-area-block-size`                 | `--sta-size-color-area-block` (10rem)                         | Area height                       |
| `--sta-color-picker-area-radius`                     | `--sta-radius-box`                                            | Area corners                      |
| `--sta-color-picker-thumb-size`                      | `--sta-control-size` (16px) (amendment V1)                    | Thumbs                            |
| `--sta-color-picker-thumb-inner-color`               | `--sta-color-gray-0`                                          | Inner thumb ring                  |
| `--sta-color-picker-thumb-outer-color`               | `--sta-color-gray-950`                                        | Outer thumb ring                  |
| `--sta-color-picker-track-size`                      | `--sta-space-3`                                               | Track thickness                   |
| `--sta-color-picker-track-border-color`              | `--sta-color-border`                                          | Area, track, trigger-swatch edges |
| `--sta-color-picker-checker-light`, `-dark`, `-size` | `--sta-color-gray-0`, `--sta-color-gray-200`, `--sta-space-2` | Checkerboard                      |
| `--sta-color-picker-swatch-size`                     | `--sta-size-control-sm`                                       | Swatch                            |
| `--sta-color-picker-swatch-radius`                   | `--sta-radius-sm`                                             | Swatch corners                    |
| `--sta-color-picker-swatch-border-color`             | `--sta-color-border`                                          | Swatch edge                       |
| `--sta-color-picker-swatch-checked-color`            | `--sta-color-action-bg`                                       | Checked ring                      |
| `--sta-color-picker-gap`                             | `--sta-space-3`                                               | Between rows                      |
| `--sta-color-picker-panel-padding`                   | `--sta-space-4`                                               | Panel padding                     |
| `--sta-color-picker-panel-*`                         | `--sta-popover-*`, then theirs                                | Panel                             |
| `--sta-color-picker-hint-fg`, `-error-fg`            | field parity's                                                | Hint, error                       |
| `--sta-color-picker-focus-ring-*`                    | `--sta-focus-ring-*`                                          | Focus rings                       |

Parts for `::part()`: `base`, `label`, `field-box` (amendment P1, the popup's bordered box), `field`, `trigger`, `trigger-swatch`, `panel`, `area`,
`area-thumb`, `saturation`, `brightness`, `hue`, `alpha`, `swatches`, `swatch`, `eyedropper`,
`hint`, `error`, `error-icon`. States: `:state(user-invalid)`, `:state(light)`, `:state(dark)`.

## 7b. Built (Stage 6, 2026-12-17)

Built as drawn, with the differences recorded in `color-picker.spec.md`, "Stage 6 results": the
hue and opacity focus rings go around the slider, the panel is as tall as the space available,
the picker is at least the area's width, and the checked ring's gap is the focus ring offset.

## 8. Open items for the reviewer (approved 2026-12-17)

1. **Thumb size: 16px, not 24px** (assumption 8). The approved spec has
   `--sta-color-picker-thumb-size` falling back to `--sta-target-size-min` (24px). A 24px thumb
   hides a lot of a 240 × 160 area, and the area itself is the target. Recommendation: fall back to
   `--sta-control-size` (16px), as Slider's thumb, with each slider row at least 24px. Amends the
   spec's Tokens table.
2. **Follow-up: a new built-in icon, `eyedropper`,** in `src/internal/icons.ts` (assumption 11).
   Recommendation: add it in Stage 6; `ICON_NAMES` is public through `<sta-icon>`, so it is a minor
   addition with a changeset.
