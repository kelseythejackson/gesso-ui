# Field parity visual specification

**Status:** Approved 2026-12-14, for the approved amendment in `field-parity.spec.md` (decisions A–L).
The six controls are built; this covers only what the amendment adds: a hint, an error, the
user-invalid edge, and read-only. Mockup in Figma: Staple, page "Field parity – spec mockup".
**Inputs:** `field-parity.spec.md` (Stage 2, approved 2026-12-14); `src/tokens/tokens.css` (values
resolved in Chromium on 2026-12-14, light and dark); the controls' current styles, measured in
Chromium the same day.
**Approval:** Kelsey Jackson, 2026-12-14, in chat: "Approve open items 1–4 as recommended".

## Assumptions (confirm)

| #   | Assumption                                                                                                                                                                      | Why                                          |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| 1   | Colors are the Loft palette as built in `tokens.css`; the mockup draws raw hex values from it, not Figma variables.                                                             | `docs/decisions.md`: `tokens.css` wins       |
| 2   | Font: the page's own; the mockup uses SF Pro at 16px / 24px, the test page's size.                                                                                              | CLAUDE.md section 4                          |
| 3   | Hint and error text match Input's: the page's size, not a smaller type role. Input, Textarea, Spinbutton, and Combobox draw them at 16px today, so the six controls match them. | Decision K left the type-role question to 2b |
| 4   | Existing states (hover, focus-visible, active, checked, disabled) are unchanged and not redrawn, except where read-only changes them.                                           | Amendment only                               |
| 5   | The neutral checked color for read-only, and Select's hidden chevron, are new; approved 2026-12-14 (open items 1 and 2).                                                        | Approved 2026-12-14                          |

## 1. Component overview

|                |                                                                                                                                                                                              |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Purpose        | Gives Select, Listbox, Checkbox, and Switch the hint and error the text fields have; an error on Slider and Multi-Thumb Slider; read-only on Checkbox, Switch, Radio Group, Select, Listbox  |
| Primary users  | Anyone filling in a form: sighted users see the hint and the error next to the control; screen reader users hear them as its description; keyboard users can still reach a read-only control |
| Where it lives | Forms and settings panels, beside Input and Textarea, so a form reads as one system                                                                                                          |
| Not            | An error summary (row 55), a tooltip, or a new layout: each control keeps its current geometry                                                                                               |

## 2. Visual style guide

### 2.1 Color (semantic tokens, light / dark)

| Role                       | Token                        | Light                 | Dark                  | Used for                                            |
| -------------------------- | ---------------------------- | --------------------- | --------------------- | --------------------------------------------------- |
| Page surface               | `--sta-color-surface`        | `#fffdf8`             | `#171524`             | Control fill, page                                  |
| Raised surface             | `--sta-color-surface-raised` | `#f6f3f0`             | `#201d31`             | Read-only fill                                      |
| Text                       | `--sta-color-text`           | `#262338`             | `#edeae8`             | Label, value                                        |
| Subtle text                | `--sta-color-text-subtle`    | `#5b5867`             | `#aba9ae`             | Hint; read-only checked fill (open item 1)          |
| Border                     | `--sta-color-border`         | `#8b8891`             | `#7a7782`             | Control edge                                        |
| Danger icon                | `--sta-color-danger-icon`    | `#c93a31`             | `#ee6b62`             | Error text and icon                                 |
| Danger border              | `--sta-color-danger-border`  | `#c93a31`             | `#ee6b62`             | User-invalid edge                                   |
| Action                     | `--sta-color-action-bg`      | `#b0266f`             | `#f280b1`             | Checked fill (unchanged), focus ring                |
| Action foreground          | `--sta-color-action-fg`      | `#ffffff`             | `#171524`             | Check mark, thumb on action                         |
| Selected background / text | `--sta-color-selected-bg/fg` | `#f7e8ea` / `#821c52` | `#4c1e33` / `#f9c8da` | Listbox selection (unchanged, kept while read-only) |

### 2.2 Typography

| Text  | Size / line height                | Weight  | Color       |
| ----- | --------------------------------- | ------- | ----------- |
| Label | Inherited (16 / 24 in the mockup) | Regular | text        |
| Hint  | Inherited, as Input's hint        | Regular | text-subtle |
| Error | Inherited, as Input's error       | Regular | danger-icon |

The hint and error never go below the page's size here (open item 3 asks whether they should
take `--sta-type-body-sm-*` instead, for every field at once).

### 2.3 Spacing

| Where                                                          | Value                               | Token                                         |
| -------------------------------------------------------------- | ----------------------------------- | --------------------------------------------- |
| Between label, control, hint, error (Select, Listbox, sliders) | 8px                                 | each control's existing gap (`--sta-space-2`) |
| Checkbox and Switch: label → hint → error                      | 0 (lines stack in the label column) | none (Radio Group's `radio-hint` rule)        |
| Control → label column (Checkbox, Switch)                      | 8px                                 | existing (`--sta-space-2`)                    |
| Error icon → message                                           | 4px                                 | `--sta-space-1`                               |

### 2.4 Radius, borders, shadows, elevation

| Item              | Value                           | Token                               |
| ----------------- | ------------------------------- | ----------------------------------- |
| User-invalid edge | 1px, danger-border, same radius | `--sta-<name>-border-color-invalid` |
| Read-only fill    | surface-raised, edge unchanged  | `--sta-<name>-bg-readonly`          |
| Shadows           | none added                      | —                                   |

### 2.5 Iconography

| Icon           | Size | Where                                                   | Source                                                                                                    |
| -------------- | ---- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Error          | 16px | Before the error message, top-aligned to its first line | The text fields' built-in error icon (`FieldMixin.renderError()`, `src/internal/field.ts`), `aria-hidden` |
| Select chevron | 16px | Hidden while read-only (open item 2)                    | Existing                                                                                                  |

## 3. Component states

| State                                 | Checkbox / Switch                                                                                             | Select                                           | Listbox                                                   | Slider / Multi-Thumb                  | Radio Group                                                 |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | --------------------------------------------------------- | ------------------------------------- | ----------------------------------------------------------- |
| With hint                             | Hint under the label text, in the label column                                                                | Hint under the trigger                           | Hint under the list                                       | Hint under the track (existing)       | Group hint under the legend (existing)                      |
| User-invalid (`:state(user-invalid)`) | Box or track edge danger-border; error under the hint                                                         | Trigger edge danger-border; error under the hint | List edge danger-border; error under the hint             | Error under the hint; track unchanged | Existing                                                    |
| Read-only (`:host([readonly])`)       | Unchecked: raised fill. Checked or on: text-subtle fill, surface mark or thumb (open item 1). No hover change | Raised fill; no chevron; never opens             | Raised fill; selection keeps selected-bg; no hover change | Not offered (decision F)              | Raised circles; checked circle text-subtle (open item 1)    |
| Read-only, focus-visible              | The usual 2px action ring, 2px offset                                                                         | Ring on the trigger                              | Ring on the active option, which moves without selecting  | —                                     | Ring on the focused radio; arrows move focus, not the check |
| Read-only and disabled                | Disabled wins: the disabled look, no read-only fill                                                           | Same                                             | Same                                                      | —                                     | Same                                                        |
| Hover, active, disabled               | Unchanged                                                                                                     | Unchanged                                        | Unchanged                                                 | Unchanged                             | Unchanged                                                   |

## 4. Layout and variants

### 4.1 Breakpoints

| Width           | Behavior                                                                                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop, tablet | As drawn                                                                                                                                                            |
| 320px           | Hints and errors wrap within their own column (the label column for Checkbox and Switch); nothing scrolls sideways (WCAG 1.4.10). Select and Listbox fill the width |

Right-to-left: everything mirrors through logical properties; the error icon stays before the
message in reading order (at inline-start).

### 4.2 Variants

No new variants. Light and dark are drawn; values follow `data-sta-theme`.

## 5. Wireframe

```
Checkbox / Switch                         Select / Listbox / sliders
┌──┐ Label text                           Label
└──┘ Hint text, wrapping in this column   ┌──────────────────────────┐
     (!) Error text                       │ Value                  ⌄ │  ← chevron hidden while read-only
                                          └──────────────────────────┘
                                          Hint text
                                          (!) Error text
```

## 6. Accessibility

### 6.1 Contrast (computed from the token values, WCAG 2.2)

| Pair                                            | Light | Dark | Needs |
| ----------------------------------------------- | ----- | ---- | ----- |
| Hint (text-subtle) on surface                   | 6.80  | 7.71 | 4.5   |
| Hint on surface-raised (read-only Listbox area) | 6.26  | 7.04 | 4.5   |
| Error (danger-icon) on surface                  | 5.00  | 5.91 | 4.5   |
| Error on surface-raised                         | 4.60  | 5.40 | 4.5   |
| Invalid edge (danger-border) on surface         | 5.00  | 5.91 | 3     |
| Invalid edge on surface-raised                  | 4.60  | 5.40 | 3     |
| Read-only box edge (border) on surface-raised   | 3.15  | 3.74 | 3     |
| Read-only box edge on surface                   | 3.43  | 4.10 | 3     |
| Read-only checked fill (text-subtle) on surface | 6.80  | 7.71 | 3     |
| Check mark (surface) on the read-only fill      | 6.80  | 7.71 | 3     |
| Selected text on selected background            | 7.91  | 9.28 | 4.5   |
| Focus ring (action) on surface                  | 6.16  | 7.27 | 3     |
| Focus ring on surface-raised                    | 5.67  | 6.63 | 3     |

State is never shown by color alone: user-invalid adds the icon and message; read-only is also
`aria-readonly` and, by convention, a hint saying why.

### 6.2 Focus indicator

Unchanged: `--sta-focus-ring-width` (2px) in `--sta-focus-ring-color`, offset 2px. A read-only
control keeps it, since it stays a Tab stop.

### 6.3 Targets

Unchanged sizes. Checkbox and Switch put the hint and error inside their `<label>` (`base`), so
the pointer target grows to cover them (clicking the hint toggles, decisions B and C); a
read-only one does nothing on click.

### 6.4 Also

- Forced colors: hint and error are `CanvasText` and the error icon stays; the invalid edge is
  `CanvasText` against the usual `ButtonText` edge, as Input's, so user-invalid is told mainly by
  the icon and message there. The read-only fill becomes `Canvas`: read-only is not visible in
  forced colors except through the hint and `aria-readonly` (open item 4).
- Reduced motion: nothing new moves.
- 200% zoom: drawn at 320px, the same reflow.

## 7. Theming hooks

| Token                               | Fallback                     | On                                                                    |
| ----------------------------------- | ---------------------------- | --------------------------------------------------------------------- |
| `--sta-<name>-hint-fg`              | `--sta-color-text-subtle`    | Select, Listbox, Checkbox, Switch                                     |
| `--sta-<name>-error-fg`             | `--sta-color-danger-icon`    | Select, Listbox, Checkbox, Switch, Slider, Multi-Thumb Slider         |
| `--sta-<name>-border-color-invalid` | `--sta-color-danger-border`  | Select, Listbox, Checkbox, Switch                                     |
| `--sta-<name>-bg-readonly`          | `--sta-color-surface-raised` | Checkbox, Switch, Radio Group, Select, Listbox                        |
| `--sta-<name>-bg-checked-readonly`  | `--sta-color-text-subtle`    | Checkbox, Switch, Radio Group. New, approved 2026-12-14 (open item 1) |

Parts: `hint`, `error`, `error-icon` (new, decision K). States: `:state(user-invalid)`,
`:host([readonly])`.

## 8. Open items for the reviewer

All four approved as recommended, 2026-12-14. The build applies 1 (new token), 2 (no chevron while read-only), 3 (page size), and 4 (docs say a read-only control carries a hint saying why).

1. **Read-only checked color.** A checked box, an on switch, and a checked radio use text-subtle
   instead of the action color while read-only, through a new `--sta-<name>-bg-checked-readonly`
   token. Recommendation: adopt, so read-only reads as fixed without looking disabled.
   Alternative: keep the action color and show read-only only through the raised fill of the
   unchecked state (a checked read-only control would then look editable).
2. **Select's chevron while read-only.** Not drawn, since the list never opens (decision H).
   Recommendation: hide it. Alternative: keep it (it promises a list that won't open).
3. **Hint and error type size.** Recommendation: the page's size, matching Input today; a move
   to `--sta-type-body-sm-*` would be one change for every field, a separate decision.
   Alternative: body-sm (14 / 21) for the six controls now (they would then differ from Input).
4. **Read-only in forced colors.** The fill can't show there. Recommendation: accept, and say in
   the docs that a read-only control should carry a hint saying why. Alternative: a dashed edge
   while read-only in forced colors (a new look nowhere else in the library).
