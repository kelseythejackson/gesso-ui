# `sta-steps` visual specification

**Status:** Approved 2026-12-17, before Stage 3 (no code yet). Mockup in Figma: Staple, page
"Steps – spec mockup" (rows 00 local components, a marker set of Theme × State; 01 style guide;
02 step states; 03 layouts and narrow screens; 04 theme, right-to-left, and forced colors; 05
anatomy; then a Summary), built and checked row by row on 2026-12-17.
**Inputs:** the approved API in `steps.spec.md` (decisions A–J and open questions 1–10, approved
2026-12-17) and `src/tokens/tokens.css` (values resolved in headless Chromium through Playwright
on 2026-12-17, `[data-sta-theme='light']` and `[data-sta-theme='dark']` subtrees; label widths
measured with canvas `measureText()` in the system font).
**Approval:** Kelsey Jackson, 2026-12-17, in chat ("Approve all five"): assumptions and open items
1–5 accepted as recommended; folded into `steps.spec.md` (Tokens).

## Assumptions (confirm)

| #   | Assumption                                                                                                                                                                                                                                                                            | Why                                                                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 1   | Brand colors are Staple's "Loft" palette as built in `tokens.css`. No product brand overrides.                                                                                                                                                                                        | `docs/decisions.md`                                                   |
| 2   | Font: the page's own (components inherit it). The mockup uses **SF Pro**; the right-to-left sample uses Noto Sans Arabic.                                                                                                                                                             | CLAUDE.md section 4                                                   |
| 3   | Target devices: desktop and tablet with a pointer, phones with touch. The layout follows the component's own width (measured, decision I), not the viewport.                                                                                                                          | CLAUDE.md section 2; decision I                                       |
| 4   | `tokens.css` wins over the Figma "Default style / 3 Loft" variables where they differ. The mockup's colors are drawn from `tokens.css` and not bound to Loft variables.                                                                                                               | `docs/decisions.md`                                                   |
| 5   | **Horizontal: the label sits under its marker, centered**, and the connector runs between markers on the marker's center line. Vertical: the label beside the marker, the hint under the label, the connector down from the marker. No API change: arrangement follows `orientation`. | Common reading of a process row; decision I measures one step's width |
| 6   | Horizontal steps share the row equally, each at least `--sta-steps-item-min-inline-size`; long labels wrap inside their step and never truncate.                                                                                                                                      | WCAG 1.4.10, 1.4.12                                                   |
| 7   | **The current marker is outlined, not filled**: a 2px action-colored ring with an action-colored number, so current and complete differ by shape (ring and number against fill and check), not only by icon. approved 2026-12-17 (open item 1).                                       | WCAG 1.4.1; the spec gave both the action fill                        |
| 8   | The error marker reads the danger "solid" pair (`--sta-color-danger-solid-bg` / `-solid-fg`), the role made for filled danger shapes; the values equal the spec's `danger-icon` / `text-inverse` today. **Spec fix** (open item 2).                                                   | Semantic token roles                                                  |
| 9   | Labels of every status use the text color; upcoming steps are not greyed. Their status word, open marker, and the plain-text treatment of steps that can't be chosen say enough, and greying would echo the dimmed controls decision E avoids.                                        | Decision E                                                            |
| 10  | Choosable labels aren't underlined at rest (a labeled navigation row, Pagination's assumption 5); the label underlines on hover, and the control gets the hover surface. Links and buttons look the same except in forced colors (`LinkText` / `ButtonText`).                         | WCAG 1.4.1 concerns links in running text                             |
| 11  | Status words ("Completed", "Not completed", "Has errors") are visually hidden; on screen, shapes carry them (check, danger shape, ring and number, open circle). An error's reason is the step's `hint`, shown.                                                                       | Decision G                                                            |
| 12  | **Sizes:** marker 32px (`--sta-size-control-sm`); each horizontal step at least 10rem; the host at least 16rem; the number in the label-sm role. Three new tokens and two global sizes, approved 2026-12-17 (open items 3–5).                                                         | The spec left sizes to Stage 2b                                       |

## 1. Component overview

|                |                                                                                                                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Purpose        | A row (or column) of numbered steps in a process, each showing whether it is done, current, upcoming, or has errors; finished steps are links or buttons back                                          |
| Primary users  | People in checkout, sign-up, and long forms; keyboard users Tab through the steps they can go back to; screen reader users hear "Shipping, Completed, link" and "Payment, Not completed, current step" |
| Where it lives | Above a multi-step form or checkout, under the page heading; in a dialog or drawer header for a short flow; in a side column (vertical) for long forms                                                 |
| Not            | Order or delivery tracking (Timeline), a progress bar (Progress), the step's content or its Next / Back buttons (the page's), page numbers (Pagination)                                                |

## 2. Visual style guide

### 2.1 Color (semantic tokens, light / dark)

| Role                                | Token                                       | Light                 | Dark                  | Used for                                                                     |
| ----------------------------------- | ------------------------------------------- | --------------------- | --------------------- | ---------------------------------------------------------------------------- |
| Primary                             | `--sta-color-action-bg` / `-action-fg`      | `#b0266f` / `#ffffff` | `#f280b1` / `#171524` | Complete marker fill and check; current ring and number; completed connector |
| Neutral text                        | `--sta-color-text`                          | `#262338`             | `#edeae8`             | Labels; incomplete marker number                                             |
| Neutral subtle                      | `--sta-color-text-subtle`                   | `#5b5867`             | `#aba9ae`             | Hint; compact summary                                                        |
| Neutral border                      | `--sta-color-border`                        | `#8b8891`             | `#7a7782`             | Incomplete marker ring; connector ahead of the current step                  |
| Neutral hover                       | `--sta-color-surface-hover`                 | `#edeae8`             | `#2a283c`             | Hovered link or button                                                       |
| Page (context)                      | `--sta-color-surface` / `-surface-raised`   | `#fffdf8` / `#f6f3f0` | `#171524` / `#201d31` | Behind the steps; inside open and current markers                            |
| Error                               | `--sta-color-danger-solid-bg` / `-solid-fg` | `#c93a31` / `#ffffff` | `#ee6b62` / `#171524` | Error marker fill and shape (open item 2)                                    |
| Error text                          | `--sta-color-danger-fg`                     | `#a8281f`             | `#ff958d`             | Error step's label                                                           |
| Focus                               | `--sta-focus-ring-color`                    | `#b0266f`             | `#f280b1`             | Keyboard focus ring                                                          |
| Secondary, accent, success, warning | —                                           | —                     | —                     | Not used: "complete" is progress, not a success tone                         |

### 2.2 Typography

| Role     | Used for                                | Token prefix            | Size                   | Weight                                        | Line height | Letter spacing |
| -------- | --------------------------------------- | ----------------------- | ---------------------- | --------------------------------------------- | ----------- | -------------- |
| Label md | Step labels (`label`)                   | `--sta-type-label-md-*` | 1rem (16px), inherited | 500; current 600 (`--sta-font-weight-strong`) | 1.25 (20px) | 0              |
| Label sm | Hint (`hint`)                           | `--sta-type-label-sm-*` | 0.875rem (14px)        | 500                                           | 1.25        | 0              |
| Label sm | Marker number (open item 4)             | `--sta-type-label-sm-*` | 0.875rem (14px)        | 600                                           | 1.25        | 0              |
| Label md | Compact summary "Step 2 of 4: Shipping" | `--sta-type-label-md-*` | 1rem (16px)            | 500                                           | 1.25        | 0              |

Family is inherited (CLAUDE.md section 4). Numbers use tabular digits. Measured at 16px, 500:
"Shipping" 65.3px (67.0px at 600), "Payment" 64.8px; at 14px: "Address and delivery" 138.4px;
the summary "Step 2 of 4: Shipping" 155.5px.

### 2.3 Spacing

| Token           | Value | Where                                                                                                       |
| --------------- | ----- | ----------------------------------------------------------------------------------------------------------- |
| `--sta-space-1` | 4px   | Between label and hint                                                                                      |
| `--sta-space-2` | 8px   | Gap between steps (`--sta-steps-gap`); control padding (open item 5); marker to connector gap (open item 5) |
| `--sta-space-2` | 8px   | Between marker and label (horizontal: below; vertical: beside)                                              |
| `--sta-space-6` | 24px  | Vertical: space between one step's text and the next marker (the connector spans it)                        |

### 2.4 Radius, borders, shadows, elevation

| Item              | Token                                        | Value             | Where                                               |
| ----------------- | -------------------------------------------- | ----------------- | --------------------------------------------------- |
| Marker            | `--sta-size-control-sm`, `--sta-radius-full` | 32 × 32px, circle | `marker` (open item 3)                              |
| Incomplete marker | `--sta-border-width`                         | 1px `border`      | Open circle                                         |
| Current marker    | `--sta-border-width-strong`                  | 2px action ring   | Open item 1                                         |
| Connector         | `--sta-border-width-strong`                  | 2px line          | `connector`; action-colored behind the current step |
| Control           | `--sta-radius-control`                       | 10px              | `control`: hover fill and focus ring follow it      |
| Focus ring        | `--sta-focus-ring-width` / `-offset`         | 2px / 2px outside | `control`                                           |

Elevation: none; flat, no shadow (CLAUDE.md section 5, forced colors).

### 2.5 Iconography

| Icon                        | Where                          | Size                        | Color                                                                                 |
| --------------------------- | ------------------------------ | --------------------------- | ------------------------------------------------------------------------------------- |
| `check`                     | Complete marker                | 16 × 16 (`--sta-size-icon`) | `--sta-steps-complete-marker-fg`; `aria-hidden`                                       |
| `danger` tone shape         | Error marker                   | 16 × 16                     | `--sta-steps-error-marker-fg`; `aria-hidden`                                          |
| Author icon (`marker` slot) | Incomplete and current markers | 16 × 16                     | `currentColor`; replaced by the status shape when complete or error (open question 5) |

From the shared set (`src/internal/icons.ts`, `tone-icons.ts`): outline, 16×16 viewBox, 1.5
stroke, round caps. The danger shape is drawn without its outer octagon inside the filled circle
(the cross alone), so the shape reads at 16px; the full tone icon stays the reference.

## 3. Component states

Per step (`sta-step`), then the whole set:

| State                 | `marker`                                              | `label`                           | `connector` (to the next step)                 | Notes                                                                |
| --------------------- | ----------------------------------------------------- | --------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------- |
| Complete              | Action fill, check                                    | Text, 500                         | Action                                         | Choosable: a link or button                                          |
| Current               | Surface fill, 2px action ring, action number          | Text, 600                         | Border                                         | `aria-current="step"`; still a control in link and button modes      |
| Incomplete            | Surface fill, 1px border ring, text number            | Text, 500                         | Border                                         | Text unless `nonlinear`                                              |
| Error                 | Danger solid fill, cross                              | Danger text, 500 (600 if current) | Action if before the current step, else border | The hint gives the reason                                            |
| Current with error    | Danger solid fill, cross, with the 2px ring in danger | Danger text, 600                  | Border                                         | Ring keeps "current" visible on the error shape                      |
| Disabled              | As its status                                         | As its status                     | As its status                                  | Never dimmed; text, not a control (decision E)                       |
| Hover (choosable)     | Unchanged                                             | Underlined                        | —                                              | Control fill `--sta-steps-control-bg-hover`; `@media (hover: hover)` |
| Focus (focus-visible) | Unchanged                                             | Unchanged                         | —                                              | 2px ring, 2px outside `control`, around marker and label             |
| Active (pressed)      | Unchanged                                             | Underlined                        | —                                              | Same fill as hover; nothing moves                                    |
| Loading               | None of its own                                       | —                                 | —                                              | Left out (spec, Considered and left out)                             |

| Set state      | What shows                                                                                   |
| -------------- | -------------------------------------------------------------------------------------------- |
| Compact        | List hidden; `summary` "Step 2 of 4: Shipping" in the label md role, subtle color            |
| All complete   | Every marker complete, every connector action; no current step (`current` = number of steps) |
| Indicator only | Same drawing; nothing is a control, so no hover or focus                                     |

Motion: color eases over `--sta-steps-motion-duration` (→ `--sta-motion-duration-short`, 120ms);
0s under `prefers-reduced-motion`. Nothing moves or loops.

## 4. Layout and variants

### 4.1 Breakpoints

| Piece                         | Width                                         |
| ----------------------------- | --------------------------------------------- |
| One horizontal step (minimum) | 160px (10rem, open item 3)                    |
| Gap between steps             | 8px                                           |
| 3 steps                       | 496px                                         |
| 4 steps                       | 664px                                         |
| 5 steps                       | 832px                                         |
| Compact (summary)             | 155.5px text; the host at least 256px (16rem) |

| Context                | Width      | Layout (4 horizontal steps)                          |
| ---------------------- | ---------- | ---------------------------------------------------- |
| Desktop                | ≥ 1024px   | Row, steps sharing the width                         |
| Tablet                 | 768–1023px | Row                                                  |
| Container 664px and up | —          | Row                                                  |
| Container under 664px  | 320–663px  | Compact: "Step 2 of 4: Shipping" (decision I)        |
| Vertical, any width    | —          | Column; never compact; labels wrap beside the marker |

The switch back to the row needs the measured width plus a margin (decision I); the drawing
shows both sides of 664px. `pointer: coarse` changes nothing: controls are already at least 32px
tall with padding.

### 4.2 Variants

| Variant               | What changes                                                                                                                                   | How                                                  |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Light / dark          | Colors (2.1)                                                                                                                                   | `data-sta-theme`, `prefers-color-scheme`             |
| Raised surface        | Nothing; contrast still passes (6.1)                                                                                                           | —                                                    |
| Horizontal / vertical | Arrangement (assumption 5)                                                                                                                     | `orientation`                                        |
| Link / button / text  | Hover and focus only on links and buttons; otherwise identical                                                                                 | `href`, `selectable`, decision E                     |
| Compact               | List hidden, summary shown                                                                                                                     | Measured, or `compact`                               |
| Density               | Marker size, gaps                                                                                                                              | `--sta-steps-marker-size`, `-gap`                    |
| Right-to-left         | The row starts at the right; connectors run right to left; numbers keep their own digits                                                       | Logical properties                                   |
| Forced colors         | Markers in `CanvasText` / `Canvas`; current ring `Highlight`; labels `LinkText` / `ButtonText` / `CanvasText` by kind; connectors `CanvasText` | Component tokens in `@media (forced-colors: active)` |
| 200% zoom             | At 1280px the container is 640 CSS px: 4 steps go compact, 3 stay a row                                                                        | Measured width                                       |

No `variant` values (spec, Theming).

## 5. Wireframe

Horizontal, 4 steps, current is step 3 (light). `●` filled, `◉` ringed current, `○` open:

```text
nav[part=base] "Checkout"  ol[part=list]
  li[part=item]            li[part=item]            li[part=item]            li[part=item]
     (✓)━━━━━━━━━━━━━━━━━━━━━(✓)━━━━━━━━━━━━━━━━━━━━━(◉3)──────────────────────(○4)
     Cart                    Shipping                 Payment                  Review
  part=marker  part=connector (action)               bold, current            part=label
                                                      (connector ahead: border color)
```

Vertical, step 2 has an error and is current:

```text
 (✓)  Account
  ┃
  ┃
 (✕)  Profile                ← danger label, 600, ring in danger
  │   Add a photo or skip     ← part=hint
  │
 (○3) Confirm
```

Compact (container under 664px with 4 steps, or `compact`):

```text
p[part=summary]  Step 2 of 4: Shipping
```

Focus on a completed step (link mode):

```text
 ╔══════════╗  2px ring, 2px outside part=control, 10px radius
 ║   (✓)    ║
 ║   Cart   ║
 ╚══════════╝
```

## 6. Accessibility

### 6.1 Contrast (computed from the token values, WCAG 2.2)

| Pair                                                                     | Light           | Dark            | Needs                                     |
| ------------------------------------------------------------------------ | --------------- | --------------- | ----------------------------------------- |
| Label on page (`text` / `surface`)                                       | 14.97:1         | 15.00:1         | 4.5:1                                     |
| Label on raised surface                                                  | 13.77:1         | 13.68:1         | 4.5:1                                     |
| Label on hover fill                                                      | 12.71:1         | 11.95:1         | 4.5:1                                     |
| Hint / summary on page (`text-subtle` / `surface`)                       | 6.80:1          | 7.71:1          | 4.5:1                                     |
| Hint / summary on raised surface                                         | 6.26:1          | 7.04:1          | 4.5:1                                     |
| Error label on page (`danger-fg` / `surface`)                            | 6.91:1          | 8.50:1          | 4.5:1                                     |
| Error label on raised surface                                            | 6.36:1          | 7.75:1          | 4.5:1                                     |
| Check on complete fill (`action-fg` / `action-bg`)                       | 6.26:1          | 7.27:1          | 3:1 (graphic)                             |
| Complete fill, current ring and number on page (`action-bg` / `surface`) | 6.16:1          | 7.27:1          | 3:1 graphic; 4.5:1 number                 |
| The same on raised surface                                               | 5.67:1          | 6.63:1          | 4.5:1                                     |
| Incomplete ring on page (`border` / `surface`)                           | 3.43:1          | 4.10:1          | 3:1 (1.4.11)                              |
| Incomplete ring on raised surface                                        | 3.15:1          | 3.74:1          | 3:1                                       |
| Incomplete number in its marker (`text` / `surface`)                     | 14.97:1         | 15.00:1         | 4.5:1                                     |
| Error shape on its fill (`danger-solid-fg` / `danger-solid-bg`)          | 5.08:1          | 5.91:1          | 3:1                                       |
| Error fill on page (`danger-solid-bg` / `surface`)                       | 5.00:1          | 5.91:1          | 3:1                                       |
| Error fill on raised surface (`danger-icon` value)                       | 4.60:1          | 5.40:1          | 3:1                                       |
| Focus ring on page / raised                                              | 6.16:1 / 5.67:1 | 7.27:1 / 6.63:1 | 3:1                                       |
| Completed connector against the next one (`action-bg` / `border`)        | 1.80:1          | 1.77:1          | None: decorative, `aria-hidden`           |
| Error fill against complete fill                                         | 1.23:1          | 1.23:1          | None: told apart by shape (cross / check) |

Every status differs by shape as well as color (WCAG 1.4.1): check, cross, ring with a number,
open circle with a number; the current step also by weight, and for screen readers by
`aria-current` and the status word.

### 6.2 Focus indicator

A 2px outline (`--sta-steps-focus-ring-width` → `--sta-focus-ring-width`) in
`--sta-steps-focus-ring-color` → `--sta-focus-ring-color`, 2px outside `control`
(`-offset`), following its 10px radius, on `:focus-visible` only. It surrounds marker and label
together. On the current step the ring and the marker's ring share a color but sit 10px+ apart
(control padding plus offset). Forced colors: `CanvasText`.

### 6.3 Targets

| Target                  | Size                                                                                            |
| ----------------------- | ----------------------------------------------------------------------------------------------- |
| Horizontal step control | At least 48 × 76px (8px padding around the 32px marker and a 20px label line, plus 8px between) |
| Vertical step control   | At least 48px tall (8 + 32 + 8), as wide as marker and label                                    |
| Spacing                 | 8px between steps; every target already meets 24 × 24 (WCAG 2.5.8)                              |

### 6.4 Also

- **Forced colors:** complete and error markers `CanvasText` fill with `Canvas` shapes (told apart
  by check and cross); the current ring `Highlight`; incomplete rings `CanvasText`; labels by kind;
  `box-shadow: none`. Drawn in row 04.
- **Reduced motion:** the color ease becomes 0s; nothing else animates.
- **Right-to-left:** row 04, with Arabic labels and digits.
- **Reflow:** compact below the measured width; vertical wraps labels; nothing scrolls sideways at
  320px.
- **Text spacing (1.4.12):** labels wrap inside their step; steps grow taller, never clip.

## 7. Theming hooks

| Custom property                                                                                                | Fallback                                                                     | Controls                                            |
| -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------- |
| `--sta-steps-gap`                                                                                              | `--sta-space-2`                                                              | Space between steps                                 |
| `--sta-steps-item-min-inline-size`                                                                             | `--sta-size-steps-item` (new global, 10rem; open item 3)                     | Narrowest horizontal step; drives decision I        |
| `--sta-steps-min-inline-size`                                                                                  | `--sta-size-steps` (new global, 16rem; open item 3)                          | Narrowest host in a shrink-to-fit parent            |
| `--sta-steps-marker-size`                                                                                      | `--sta-size-control-sm` (32px; open item 3)                                  | Marker diameter                                     |
| `--sta-steps-marker-font-size` (and `-line-height`, `-font-weight`) (new)                                      | `--sta-type-label-sm-*`; weight `--sta-font-weight-strong`                   | The marker's number (open item 4)                   |
| `--sta-steps-marker-bg` / `-fg` / `-border-color`                                                              | `--sta-color-surface` / `--sta-color-text` / `--sta-color-border`            | Incomplete marker                                   |
| `--sta-steps-current-marker-bg` / `-fg`                                                                        | `--sta-color-surface` / `--sta-color-action-bg` (open item 1)                | Current marker                                      |
| `--sta-steps-current-marker-border-color` (new)                                                                | `--sta-color-action-bg`                                                      | Current marker ring (open item 1)                   |
| `--sta-steps-complete-marker-bg` / `-fg`                                                                       | `--sta-color-action-bg` / `--sta-color-action-fg`                            | Complete marker and check                           |
| `--sta-steps-error-marker-bg` / `-fg`                                                                          | `--sta-color-danger-solid-bg` / `-solid-fg` (open item 2)                    | Error marker and cross                              |
| `--sta-steps-connector-color` / `-complete-color` / `-width`                                                   | `--sta-color-border` / `--sta-color-action-bg` / `--sta-border-width-strong` | The line                                            |
| `--sta-steps-connector-gap` (new)                                                                              | `--sta-space-2`                                                              | Space between a marker and its line (open item 5)   |
| `--sta-steps-label-color` / `-current-font-weight`                                                             | `--sta-color-text` / `--sta-font-weight-strong`                              | Labels                                              |
| `--sta-steps-error-color`                                                                                      | `--sta-color-danger-fg`                                                      | Error label                                         |
| `--sta-steps-hint-font-size` (and `-line-height`, `-font-weight`, `-letter-spacing`), `--sta-steps-hint-color` | `--sta-type-label-sm-*`, `--sta-color-text-subtle`                           | Hint                                                |
| `--sta-steps-summary-font-size` (and `-line-height`), `--sta-steps-summary-color`                              | `--sta-type-label-md-*`, `--sta-color-text-subtle`                           | Compact summary                                     |
| `--sta-steps-control-padding` (new)                                                                            | `--sta-space-2`                                                              | Padding inside a step's control (open item 5)       |
| `--sta-steps-control-radius` (new)                                                                             | `--sta-radius-control`                                                       | Control corners, hover fill, and ring (open item 5) |
| `--sta-steps-control-bg-hover`                                                                                 | `--sta-color-surface-hover`                                                  | Hovered or pressed link or button                   |
| `--sta-steps-focus-ring-color` / `-width` / `-offset`                                                          | `--sta-focus-ring-*`                                                         | Keyboard focus                                      |
| `--sta-steps-motion-duration`                                                                                  | `--sta-motion-duration-short`                                                | Color ease                                          |
| `--sta-steps-line-height`, `--sta-steps-font-weight`                                                           | `--sta-type-label-md-line-height` / `-font-weight`                           | Label text                                          |

Parts for `::part()`: `sta-steps`: `base`, `list`, `item`, `summary`, `status`; `sta-step`: `base`,
`control`, `marker`, `label`, `hint`, `connector`. States for `:state()`: `sta-steps`: `compact`,
`complete`; `sta-step`: `current`, `complete`, `incomplete`, `error`, `choosable`, `link`, `first`,
`last`.

## 8. Open items for the reviewer (approved 2026-12-17: each as recommended)

1. **Current marker outlined (amends the spec's current-marker tokens).** The approved tokens give
   the current and complete markers the same action fill, so they differ only by number against
   check. Recommendation: the current marker is the surface color with a 2px action ring and an
   action-colored number: `--sta-steps-current-marker-bg` → `--sta-color-surface`, `-fg` →
   `--sta-color-action-bg`, and a new `--sta-steps-current-marker-border-color` →
   `--sta-color-action-bg`; forced colors: a `Highlight` ring and a `CanvasText` number (no
   `forced-color-adjust` needed, as nothing sits on a Highlight fill). With an error, the ring is
   drawn in the danger color around the error fill. Alternative: keep the fill and rely on number
   versus check plus the label's weight.
2. **Error marker reads the danger solid pair (spec fix).** `--sta-steps-error-marker-bg` /
   `-fg` → `--sta-color-danger-solid-bg` / `-solid-fg` instead of `--sta-color-danger-icon` /
   `--sta-color-text-inverse`. Same values today (2.1), but the solid pair is the role for filled
   danger shapes, so a theme that changes it updates the marker. Recommendation: adopt.
3. **Sizes (two global tokens and a fallback).** `--sta-size-steps-item` = 10rem
   (`--sta-scale-size-160`): "Address and delivery" (138.4px) fits under a marker; 4 steps need
   664px. `--sta-size-steps` = 16rem (`--sta-scale-size-256`): the compact summary (155.5px) with
   room to grow. `--sta-steps-marker-size` → `--sta-size-control-sm` (32px). Recommendation: adopt
   all three. Alternative: 12rem steps (more room for labels, compact sooner).
4. **Marker number type (new tokens).** `--sta-steps-marker-font-size`, `-line-height` →
   `--sta-type-label-sm-*` and `--sta-steps-marker-font-weight` → `--sta-font-weight-strong`, so the
   number doesn't inherit a heading's size and stays inside 32px. Recommendation: add.
5. **Control and connector spacing (new tokens).** `--sta-steps-control-padding` → `--sta-space-2`,
   `--sta-steps-control-radius` → `--sta-radius-control`, and `--sta-steps-connector-gap` →
   `--sta-space-2` (Timeline's `-connector-gap`), so the hover fill, focus ring, and line spacing
   can be themed. Recommendation: add.

## 9. Built styles (Stage 6, 2026-12-17)

The built styles match this spec, with these differences:

- **Status icons draw at 14px, not 16px.** `--sta-size-icon` is `1em`, and the marker's text is
  the label-sm role (14px). Kept: the shapes still read inside the 32px marker, and a fixed size
  would be a raw value.
- **Vertical connectors are 8px long** at the default spacing: 24px between markers less a
  connector gap at each end. The mockup's column drew longer lines. Pages wanting more set
  `--sta-steps-gap`.
