# `sta-color-picker` specification

**Status:** Approved 2026-12-17 (Stage 2), amended 2026-12-17 by Stage 2b (amendments V1–V2,
below); Stage 2b done (`color-picker.visual.md`); Stages 3–8 done; Stage 9 in progress (test page and automated pass done 2026-12-17; the screen reader matrix and the manual cross-browser pass need a person)
**Approval:** Kelsey Jackson, 2026-12-17, in chat: "Approve as recommended" (decisions A–I and
open questions 10–11, each the recommended option; below). Decision A adds Color Picker to the
CLAUDE.md section 1 exceptions, dated 2026-12-17.

## Assumptions

- WCAG 2.2 AA; the last 2 versions of Chrome, Edge, Firefox, and Safari (macOS and iOS); Lit 3.3,
  shadow DOM (CLAUDE.md section 2).
- Backlog row 58 (`docs/robustness-backlog.plan.md` C7). It re-implements `<input type="color">`,
  so this spec must name the gap it fills (CLAUDE.md section 1) and the reviewer must approve a
  dated exception (decision A), or the component is dropped.
- Dependencies built: Slider and `src/internal/range.ts`, Multi-Thumb Slider, Input's text field
  (`src/internal/text-field.ts`), Popover (`anchored-popup.ts`, `open-contract.ts`), Radio Group,
  the format module (row 50) and field parity (row 51). New: an internal `src/internal/color.ts`
  (parsing, conversion, gamut mapping, serialization).
- **Measured** items were run on 2026-12-17 with Playwright 1.65.0 in Chromium 158.0.8127.18,
  Firefox 159.0, and WebKit 27.2 (macOS), headless: a native `<input type="color">` (value
  sanitization, `alpha` and `colorspace`, `list`, Tab and click focus, form data, Chromium's tree
  through CDP), `EyeDropper` on a secure origin, CSS color support, and a 2D canvas's `fillStyle`
  as a color parser. Scripts: the session scratchpad (`color-probe.mjs`, `ed.mjs`, `canvas.mjs`).
  Native pickers (the popups) can't be driven headless; what they show is **verify**.
- No APG pattern covers a two-dimensional area; its keyboard model (decision C) is Staple's own and
  is checked by people in Stage 9.

## Summary

|                 |                                                                                                                                                                                                                                                                                                                 |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Element         | `sta-color-picker` (swatches are `sta-option` children, decision D; no new sub-element)                                                                                                                                                                                                                         |
| Class           | `StaColorPicker`                                                                                                                                                                                                                                                                                                |
| APG pattern     | None for the whole. Parts follow [Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) (area axes, hue, opacity), [Radio Group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) (swatches), and [Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) as Popover adapts it (the panel) |
| Native element  | `<input type="color">`; the gap is below (decision A)                                                                                                                                                                                                                                                           |
| Form-associated | yes                                                                                                                                                                                                                                                                                                             |
| Open contract   | yes, except with `inline` (decision B)                                                                                                                                                                                                                                                                          |

**Purpose.** Choose a color, optionally with transparency, by pointer, keyboard, typed value, or
preset swatch, with the same controls and the same keys in every engine.

**The gap over `<input type="color">`** (CLAUDE.md section 1 asks Stage 1 to name it; all
**measured** 2026-12-17 unless marked):

1. **Transparency.** The native `alpha` attribute works only in WebKit (`'alpha' in input` is
   `false` in Chromium and Firefox). Without it, `#11223344` is cut to `#112233` in all three.
2. **One format, and the format differs by engine.** Without `colorspace`, every engine gives
   `#rrggbb`. With `colorspace="display-p3"`, Firefox and WebKit give
   `color(display-p3 …)` and Chromium ignores it (no `colorSpace` property). There is no `rgb`,
   `hsl`, or `oklch` output, so a page that stores `oklch()` converts it itself.
3. **No typed entry, and a different picker in every engine** (Chromium's popup, Safari's floating
   macOS color panel, Firefox's operating-system dialog; **verify**, they can't be driven
   headless). None can be styled, none keeps the page's language or theme, and the macOS panel
   stays open, apart from the page.
4. **Swatches.** `<datalist>` resolves (`input.list`) in all three engines, but whether each
   picker shows its options is **verify** (Firefox's dialog is believed not to).
5. **Eyedropper only in Chromium:** `EyeDropper` exists on a secure origin in Chromium and not in
   Firefox or WebKit.
6. **Keyboard reach.** WebKit leaves the native color input out of the Tab order (as it does
   buttons; a click focuses it in all three).

None of these can be fixed around a native color input, because the picker is the browser's. The
pieces Staple builds on are native (ranges, a text field, radios, a button), so keyboard, touch
screen reader, and form behavior stay the platform's where it can.

**Use cases**

- A theme or brand editor: pick an accent color, see it, type an exact `oklch()` value.
- Annotations, labels, and calendar categories: choose from a few named swatches, or any color.
- A design tool panel: an inline picker always on screen, with opacity.

**Non-goals**

- Wide-gamut (`display-p3`) picking: colors are sRGB; `oklch()` is a notation for them
  (decision I).
- Gradients, palettes of several colors, or color-harmony tools.
- Naming colors in words ("dark blue"): see "Considered and left out".
- A "no color" value: see decision E.

## APG pattern link

- Patterns: [Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) (each axis of the area,
  hue, opacity), [Radio Group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) (swatches),
  [Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) as adapted by
  `popover.spec.md` (a non-modal panel). The text field follows `input.spec.md`.
- Examples read (for the parts): APG's Color Viewer Slider example (three RGB sliders, each a
  `slider` named "Red", "Green", "Blue", with the resulting color shown as text and a swatch);
  Slider's and Radio Group's examples as recorded in `slider.spec.md` and
  `radio-group.spec.md`. The Color Viewer example confirms the approach of naming each channel
  and showing the result as text (**verify**: re-read in Stage 4; w3.org is blocked to the
  fetch proxy, as noted in `multi-thumb-slider.spec.md`).
- Native element: `<input type="color">`.
- What the native element already does (**measured**):
  - Role: Chromium exposes `ColorWell` named by `aria-label`, its value the hex text
    (`#000000`), `settable`.
  - Value: never empty. Default `#000000`. Assigning `#ABC` or `#AABBCC` gives `#aabbcc`; `red`
    gives `#ff0000` (named colors accepted in all three); `#11223344` gives `#112233`.
  - Validity: always valid, even with `required` and `value = ''` (the value is sanitized back to
    `#000000`).
  - Form data: `name=#000000`.
  - Focus: a click focuses it in all three engines; Tab reaches it in Chromium and Firefox, not in
    WebKit.
  - `showPicker()` exists in all three.
- Where browsers diverge: items 1–6 of the gap above.

## Deviations

| Deviation                                                                                                                                                                      | Reason                                                                                                                                                                           | Source / evidence                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| A two-dimensional area made of two native ranges, one Tab stop, Up / Down acting on the brightness range even when focus is on the saturation range (Staple moves focus there) | No APG pattern has two axes; the arrows should move the thumb the way they point; moving focus to the range that changed makes the screen reader read that axis's name and value | Decision C; Stage 9 checks it               |
| Page Up / Page Down move a page step (a tenth) on the focused axis, hue, or opacity                                                                                            | Engines move one step natively (CLAUDE.md section 5, Slider row)                                                                                                                 | Slider's rule, `rangeKeyDelta()`            |
| Swatch radios wrap and follow the writing direction in every engine                                                                                                            | WebKit's native radios don't (section 5, Radio Group row)                                                                                                                        | Radio Group's rule                          |
| The text field commits on Enter or when focus leaves, not on each keystroke                                                                                                    | A half-typed `#1e4` is a valid short hex; committing it would jump the area while the user types                                                                                 | Decision G                                  |
| The inner controls' native `input` and `change` are stopped at the shadow root; the host fires its own                                                                         | The value is the color, not any one part's value; a keystroke in the field doesn't change the color                                                                              | Decision G; section 6, native-shaped events |
| Never empty, as native                                                                                                                                                         | Native parity; a "no color" choice is a separate control                                                                                                                         | Decision E                                  |

## Roles, states, and properties

| Item                  | Value(s)                                                                                            | Set on                                                               | Driven by                                     | APG requirement                                |
| --------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | ---------------------------------------------- |
| Group (inline)        | `group` (native `<fieldset>`), named by the label                                                   | shadow `<fieldset part="base">` with `<legend>`                      | `inline`                                      | none; related controls grouped                 |
| Text field            | `textbox` (native `<input type="text">`), named by the label                                        | shadow input                                                         | always present                                | Input's rules                                  |
| Field state           | `aria-invalid` once user-invalid; `readonly`; `disabled`; described by hint and error               | shadow input                                                         | `FieldMixin`, `readonly`, `disabled`, `error` | Input's rules                                  |
| Trigger (popup)       | `button` (native), `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`                       | shadow `<button part="trigger">`                                     | `open`                                        | Dialog: the invoker                            |
| Trigger name          | the label and "Choose color" ("Accent color Choose color")                                          | `aria-labelledby` (label, a visually hidden term), same shadow tree  | `label`, `chooseColor` term                   | —                                              |
| Panel (popup)         | `dialog` (non-modal), named by the label                                                            | shadow `<div role="dialog" popover="manual" part="panel">`           | `open`                                        | Popover amendment C1                           |
| Area, saturation axis | `slider` (native range, 0–100), `aria-valuetext` "40%"                                              | shadow `<input type="range" part="saturation">`                      | the color's HSV saturation                    | Slider: role, value, min, max, valuetext       |
| Area, brightness axis | `slider` (native range, 0–100), `aria-valuetext` "60%"                                              | shadow `<input type="range" part="brightness">`                      | HSV value (brightness)                        | as above                                       |
| Area names            | "Accent color Saturation", "Accent color Brightness"                                                | `aria-labelledby` (label, a hidden term)                             | `colorSaturation`, `colorBrightness` terms    | each slider named                              |
| Hue                   | `slider` (native range, 0–359), `aria-valuetext` "200°"                                             | shadow `<input type="range" part="hue">`                             | HSV hue                                       | Slider                                         |
| Opacity               | `slider` (native range, 0–100), `aria-valuetext` "50%"                                              | shadow `<input type="range" part="alpha">`, only with `alpha`        | the color's alpha                             | Slider                                         |
| Orientation           | horizontal (all four ranges; the brightness range is drawn vertically but is a hidden native range) | native default                                                       | —                                             | `aria-orientation` only when vertical          |
| Swatches              | `radiogroup` named "Swatches"; each a native radio named by its `sta-option` text                   | shadow `<fieldset role="radiogroup" part="swatches">`, native radios | `sta-option` children (decision D)            | Radio Group: one checked at most               |
| Swatch checked        | checked when the color equals the swatch's (in 8-bit sRGB, alpha included)                          | native radio                                                         | the value                                     | `aria-checked` (native)                        |
| Eyedropper            | `button` named "Pick a color from the screen"                                                       | shadow `<button part="eyedropper">`                                  | `eyedropper` and `'EyeDropper' in window`     | —                                              |
| Disabled              | every inner control disabled                                                                        | each native control                                                  | `disabled`, a disabled fieldset               | native                                         |
| Read-only             | field `readonly`; ranges and radios change nothing; trigger doesn't open                            | field (`readonly`); ranges and radiogroup (`aria-readonly`)          | `readonly`                                    | ARIA 1.2 `aria-readonly` on slider, radiogroup |

## Keyboard

| Key                          | Focus on              | Action                                                                                                                                                                                                        | Provided natively?                                       | Test    |
| ---------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------- |
| Right Arrow / Left Arrow     | area                  | Saturation up / down one step (reversed in right-to-left); focus moves to the saturation range if it was on brightness                                                                                        | Yes on the saturation range, LTR; **No** from brightness | Stage 5 |
| Up Arrow / Down Arrow        | area                  | Brightness up / down one step; focus moves to the brightness range if it was on saturation                                                                                                                    | Yes on the brightness range; **No** from saturation      | Stage 5 |
| Page Up / Page Down          | area                  | The focused axis up / down a page step (10)                                                                                                                                                                   | **No** (one step natively)                               | Stage 5 |
| Home / End                   | area                  | The focused axis to 0 / 100                                                                                                                                                                                   | Yes                                                      | Stage 5 |
| Arrows, Page keys, Home, End | hue, opacity          | Slider's table (`slider.spec.md`)                                                                                                                                                                             | Partly (as Slider)                                       | Stage 5 |
| Enter                        | field                 | Commits the typed text (decision F), then implicit submission as Input (only when the text was already committed)                                                                                             | **No** (shadow input has no form owner)                  | Stage 5 |
| Escape                       | field                 | With uncommitted text: puts back the current value and is consumed. Otherwise passes on (closes the panel, or a dialog)                                                                                       | No                                                       | Stage 5 |
| Arrow keys                   | swatches              | Next / previous swatch, wrapping, and picks it (Radio Group's rule)                                                                                                                                           | Partly (WebKit doesn't wrap or flip)                     | Stage 5 |
| Space                        | swatches              | Picks the focused swatch if none is checked                                                                                                                                                                   | Yes                                                      | Stage 5 |
| Enter / Space                | trigger               | Opens or closes the panel (open contract)                                                                                                                                                                     | Yes (native button)                                      | Stage 5 |
| Escape                       | anywhere in the panel | Closes it; focus returns to the trigger. Consumed only while open                                                                                                                                             | No                                                       | Stage 5 |
| Enter / Space                | eyedropper            | Starts the browser's eyedropper; Escape there cancels it (the browser's own)                                                                                                                                  | Yes (native button)                                      | Stage 5 |
| Tab / Shift + Tab            | any                   | Through the stops in DOM order: inline: area, hue, opacity, field, swatches, eyedropper; popup: field, trigger; in the panel: area, hue, opacity, swatches, eyedropper; leaving the panel closes it (Popover) | Yes                                                      | Stage 5 |

Keys with Control, Alt, or Meta are left to the engine (Radio Group's and Slider's rule). Read-only:
the arrows, Page keys, Home, and End change nothing and are not canceled (field parity: cancel the
change, not the key).

## Focus rules

- Focusable: the shadow controls. No `delegatesFocus`: `focus()` goes to the text field in both
  modes (Radio Group's rule for a target that isn't first in DOM order; CLAUDE.md section 5,
  "All (delegated focus)"). An external `<label for>` focuses the field the same way.
- Tab stops (inline): the area (one stop: the saturation range, `tabindex="0"`; the brightness
  range `tabindex="-1"`, decision C), hue, opacity, the field, the swatch group (one stop, Radio
  Group), the eyedropper.
- Tab stops (popup): the field, then the trigger, drawn at the field's inline end so the Tab order
  matches what is seen. The panel follows the trigger in the Tab order (Popover's rule).
- On open: focus moves to the area. On close by Escape or the trigger: focus goes to the trigger.
  On close by a press outside or focus leaving: focus stays where the user put it (Popover).
- A pointer press on the area focuses the saturation range, so keys follow a click in every engine
  (Multi-Thumb Slider's rule for WebKit).
- Nothing focusable is removed while focused, except: the opacity slider when `alpha` is removed
  and the eyedropper when `eyedropper` is removed, which move focus to the field; and the panel's
  content on close (above).
- Disabled while focused: native behavior (CLAUDE.md 3.5 exception).
- Indicator: `:focus-visible` on each control; for the area, the ring is drawn around the area's
  thumb (the ranges are invisible), as Comparison draws its ring on the handle; 3:1.

## Flagged risks

| Source (section 5 row or "new")            | Difficulty                                                                                                                                                                                              | Mitigation                                                                                                                                                                                                                                       | Status |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| All (IDREFs)                               | Label, field, trigger, panel, and ranges must share a tree                                                                                                                                              | All in one shadow root; the trigger's `aria-controls` is a same-tree ID                                                                                                                                                                          | Design |
| All form-associated                        | `formDisabledCallback` arrives before `disabled` reflects                                                                                                                                               | `fieldset-disabled.ts` in `willUpdate`                                                                                                                                                                                                           | Design |
| All (testing)                              | CDP doesn't report `aria-valuetext`; WebKit doesn't match `:focus-visible` on a range focused by script; arrow keys on a range differ by engine                                                         | Assert attributes in the DOM; compare focus rings with a native range focused the same way; Stage 9 confirms value text                                                                                                                          | Design |
| All (registration), All (server rendering) | Loaded twice; no Lit SSR                                                                                                                                                                                | `define.ts`; imports safely in Node; `host-attributes.test.ts` entry                                                                                                                                                                             | Design |
| All (reflected properties)                 | `value` and `format` defaults must not be written onto the host                                                                                                                                         | `useDefault: true` for `format`; `defaultValue` stored `undefined` until set                                                                                                                                                                     | Design |
| All (delegated focus)                      | The field isn't first in DOM order inline                                                                                                                                                               | Override `focus()`; no `delegatesFocus`                                                                                                                                                                                                          | Design |
| All (pointer capture)                      | `setPointerCapture()` throws for a pointer made by script                                                                                                                                               | Guard it (Window Splitter's rule)                                                                                                                                                                                                                | Design |
| All (visually hidden native controls)      | WebKit keeps a hidden native range larger than its box                                                                                                                                                  | The area's ranges are transparent and sized to the area (below), with `appearance: none`                                                                                                                                                         | Design |
| Slider (whole row)                         | Page keys, RTL arrows, engine pseudo-elements, Safari's Tab and click focus on a range, Firefox's `change` with no `input`                                                                              | `range.ts` (`rangeKeyDelta()`); hue and opacity drawn as Slider's track; the host fires `change` only after an `input`                                                                                                                           | Design |
| Multi-Thumb Slider, Comparison             | Two ranges for one surface; a range invisible over a drawn surface                                                                                                                                      | The area's ranges take no pointer events; Staple handles the pointer on the area (both axes at once) and sets both ranges                                                                                                                        | Design |
| Radio Group                                | Native radios differ by engine (wrap, RTL, modified arrows); Enter clicks the default button                                                                                                            | Radio Group's handling, shared code; Enter in the swatches clicks the default button (`whenKeyUnhandled()`)                                                                                                                                      | Design |
| Input                                      | Shadow input has no form owner (Enter submits nothing); autofill                                                                                                                                        | `text-field.ts` implicit submission; `autocomplete="off"` on the field (a color is never autofilled)                                                                                                                                             | Design |
| Popover, Anchored popups                   | Focus on show, Tab order of slotted content in WebKit, `aria-expanded` on the trigger, edge placement                                                                                                   | The panel is a shadow `role="dialog"` `popover="manual"` placed by `anchored-popup.ts` with the shadow trigger as anchor; no slotted content in the panel except swatches, whose radios are shadow elements                                      | Design |
| Select (Escape in a modal dialog)          | Escape must close the panel, not the dialog around it                                                                                                                                                   | Consume Escape only while open; the field's Escape is consumed only with uncommitted text                                                                                                                                                        | Design |
| Description controller                     | `<sta-tooltip for>` on the picker                                                                                                                                                                       | `[ariaTarget]()` returns the field                                                                                                                                                                                                               | Design |
| Forced colors (Card row)                   | System colors replace the gradients and swatch fills, which _are_ the content                                                                                                                           | `forced-color-adjust: none` on the area, the hue and opacity tracks, the trigger's swatch, and each swatch's fill only; their borders, thumbs, and focus rings in system colors; `box-shadow: none` set directly                                 | Design |
| Form-associated hosts                      | Chromium exposes a form-associated host as invalid from validity before interaction                                                                                                                     | `internals.ariaInvalid = 'false'` until user-invalid (field parity)                                                                                                                                                                              | Design |
| new: color parsing differs by engine       | A 2D canvas's `fillStyle` keeps `oklch()` and `color(display-p3 …)` in Chromium and WebKit but converts them to sRGB hex in Firefox (**measured**); `getComputedStyle()` keeps `oklch()` (**measured**) | `color.ts` parses hex (3, 4, 6, 8 digits), `rgb()` / `rgba()`, `hsl()` / `hsla()`, `hwb()`, `oklch()`, and the 148 named colors itself, in both the legacy (comma) and modern (space, `/ alpha`) syntaxes; anything else is invalid (decision F) | Design |
| new: round trips                           | HSV, sRGB, and OKLCH conversions round; an `oklch()` value typed and read back may differ in its last digit; dragging the hue at zero saturation loses the hue                                          | Keep the parsed color and the HSV state separately: the HSV hue is kept while saturation or brightness is 0; a value is re-serialized only when the user changes it; serialization precision is fixed (below)                                    | Design |
| new: out-of-gamut `oklch()`                | Many `oklch()` values are outside sRGB                                                                                                                                                                  | Gamut-map to sRGB with CSS Color 4's chroma reduction (decision I); the field then shows the mapped value                                                                                                                                        | Design |
| new: two-axis keyboard                     | No APG pattern; screen readers announce one range at a time                                                                                                                                             | Decision C; Stage 9 checks NVDA, VoiceOver macOS, and VoiceOver iOS on the area                                                                                                                                                                  | Verify |
| new: touch screen readers                  | VoiceOver iOS finds an element by touch only where it is drawn; a 1px hidden range can't be found by touch                                                                                              | Each area range is transparent and covers half the area (saturation the block-start half, brightness the block-end half), so touch exploration finds both; swipe up / down adjusts the found one                                                 | Verify |
| new: thumb contrast                        | The area thumb sits on any color, so no single color meets 3:1 against all of them (WCAG 1.4.11)                                                                                                        | Two rings: an inner light ring and an outer dark ring (`--sta-color-picker-thumb-inner-color`, `-outer-color`); one of them meets 3:1 on any color                                                                                               | Design |
| new: swatch edges                          | A swatch near the page's color has no visible edge                                                                                                                                                      | Each swatch has an inner border (`--sta-color-picker-swatch-border-color`) with 3:1 against the surface; the checked swatch adds a check mark, not only a ring (color alone)                                                                     | Design |
| new: transparency is invisible on its own  | A 50% color on a white page looks like a lighter color                                                                                                                                                  | The opacity track, the trigger's swatch, and swatches draw a checkerboard under the color (two tokens)                                                                                                                                           | Design |
| new: `EyeDropper`                          | Chromium only, secure contexts only (**measured**); needs a user activation; rejects with `AbortError` when the user presses Escape                                                                     | Shown only where `'EyeDropper' in window` (decision H); an abort changes nothing; the open call takes an `AbortSignal` aborted on disconnect                                                                                                     | Design |
| new: inner events                          | Ranges' and the field's native `input` (composed) would reach page listeners for changes that aren't the color's                                                                                        | Stop them at the shadow root; the host dispatches `input` / `change` (decision G)                                                                                                                                                                | Design |

## Semantics placement decision

- Branch: **A, native elements in the shadow root**, several of them: a text field, a button, up
  to four ranges, radios, a button, inside a `<fieldset>` (inline) or a `<div role="dialog">`
  panel (popup). Nothing on the host but `ElementInternals` for the form.
- Why: every part has a native element with the right role, keys, and touch screen reader
  adjustment (Slider decision A's reason for native ranges applies to the area too: APG warns
  that an ARIA slider may not be adjustable with touch screen readers).
- Accessible names: the `label` slot (or the `label` attribute as its fallback text) names the
  field (`<label for>`, same tree), the inline group (`<legend>`), and the panel; each range, the
  trigger, and the swatch group are named by the label plus a hidden term through
  `aria-labelledby` (Multi-Thumb Slider's rule: a name that still makes sense reached alone);
  each swatch by its `sta-option`'s text.
- Descriptions: the hint and error describe the field (`FieldMixin`); the panel is described by
  nothing.
- Cross-tree relationships: none; the swatches' radios are shadow elements mirrored from the
  `sta-option` children (Select's mirroring), and the `sta-option`s are taken out of the flat tree
  (not assigned to any slot).

## API

Element `<sta-color-picker>`, class `StaColorPicker`, in `src/components/color-picker/`.
Form-associated through `ReadOnlyMixin(FieldMixin(FormControlMixin(LitElement)))` (field parity's
stack), with the text field from `text-field.ts`.

### Properties and attributes

| Property                                                                                          | Attribute                                                                                               | Type                                                  | Default        | Reflects | Native equivalent     | Description                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | -------------- | -------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`                                                                                           | none                                                                                                    | `string`                                              | `defaultValue` | n/a      | `input.value`         | The live color, written in `format`. Setting it takes any color `color.ts` parses; an unparsable value becomes `#000000` and warns once (native sanitization). Fires nothing                                                                |
| `defaultValue`                                                                                    | `value`                                                                                                 | `string`                                              | `'#000000'`    | No       | `input.defaultValue`  | The starting color, restored on form reset (Input's rule: the attribute is the default)                                                                                                                                                     |
| `format`                                                                                          | `format`                                                                                                | `'hex' \| 'rgb' \| 'hsl' \| 'oklch'`                  | `'hex'`        | Yes      | `colorspace` (partly) | How `value` is written, shown in the field, and submitted. Unknown values read as `hex` and warn once. Exported `COLOR_PICKER_FORMATS`, `StaColorPickerFormat`                                                                              |
| `alpha`                                                                                           | `alpha`                                                                                                 | `boolean`                                             | `false`        | Yes      | `alpha` (WebKit only) | Adds the opacity slider; `value` keeps transparency. Without it, any alpha is dropped (as native)                                                                                                                                           |
| `inline`                                                                                          | `inline`                                                                                                | `boolean`                                             | `false`        | Yes      | none                  | Shows the controls in place instead of in a panel opened from the trigger (decision B)                                                                                                                                                      |
| `open`                                                                                            | `open`                                                                                                  | `boolean`                                             | `false`        | Yes      | none                  | Whether the panel is shown (open contract). Ignored with `inline`                                                                                                                                                                           |
| `eyedropper`                                                                                      | `eyedropper`                                                                                            | `boolean`                                             | `false`        | Yes      | none                  | Shows the eyedropper button where the browser has one (decision H)                                                                                                                                                                          |
| `label`                                                                                           | `label`                                                                                                 | `string \| undefined`                                 | none           | No       | none                  | The visible label as plain text; the `label` slot wins                                                                                                                                                                                      |
| `hideLabel`                                                                                       | `hide-label`                                                                                            | `boolean`                                             | `false`        | Yes      | none                  | Hides the label visually; it stays the name                                                                                                                                                                                                 |
| `hint`                                                                                            | `hint`                                                                                                  | `string \| undefined`                                 | none           | No       | none                  | Hint text; the `hint` slot wins. Describes the field                                                                                                                                                                                        |
| `error`                                                                                           | `error`                                                                                                 | `string \| undefined`                                 | none           | No       | none                  | An author's error: shown under the hint, blocks the form while set                                                                                                                                                                          |
| `name`                                                                                            | `name`                                                                                                  | `string`                                              | `''`           | Yes      | `name`                | Form field name; nothing is submitted while empty                                                                                                                                                                                           |
| `disabled`                                                                                        | `disabled`                                                                                              | `boolean`                                             | `false`        | Yes      | `disabled`            | Every part disabled, not submitted; a disabled fieldset disables it                                                                                                                                                                         |
| `readonly`                                                                                        | `readonly`                                                                                              | `boolean`                                             | `false`        | Yes      | none for color        | Focusable and submitted; the value can't change; the trigger doesn't open (Select decision H). Disabled wins                                                                                                                                |
| `swatchesLabel`                                                                                   | `swatches-label`                                                                                        | `string \| undefined`                                 | none           | No       | none                  | Name of the swatch group. Default: the locale's `colorSwatches` term ("Swatches")                                                                                                                                                           |
| `triggerLabel`, `saturationLabel`, `brightnessLabel`, `hueLabel`, `alphaLabel`, `eyedropperLabel` | `trigger-label`, `saturation-label`, `brightness-label`, `hue-label`, `alpha-label`, `eyedropper-label` | `string \| undefined`                                 | none           | No       | none                  | Each part's name after the label (the eyedropper's alone). Default: the locale's `chooseColor`, `colorSaturation`, `colorBrightness`, `colorHue`, `colorOpacity`, `pickFromScreen` terms (open question 11; added to this table in Stage 4) |
| `invalidMessage`                                                                                  | `invalid-message`                                                                                       | `string \| undefined`                                 | none           | No       | none                  | Message for typed text that isn't a color. Default: the locale's `colorInvalid` term (open question 11)                                                                                                                                     |
| `valueFormatter`                                                                                  | none                                                                                                    | `(value: number, axis: StaColorPickerAxis) => string` | none           | n/a      | none                  | Words read for a slider's value. Default: a percentage, or degrees for hue, in the element's language (open question 11, as Slider)                                                                                                         |
| `form`, `labels`, `validity`, `validationMessage`, `willValidate`                                 | none                                                                                                    | as native                                             |                | n/a      | same                  | From the shared mixins                                                                                                                                                                                                                      |

Methods: `show()`, `hide()`, `toggle(force?)` (open contract, no events; nothing with `inline`);
`focus()` (the field), `blur()`, `checkValidity()`, `reportValidity()`, `setCustomValidity()`.

No `required`: the value is never empty (decision E). No `min` / `max` / `step`. No `variant`
(see "Considered and left out").

**Serialization** (fixed, so values compare as strings): `hex` lowercase `#rrggbb`, or
`#rrggbbaa` with `alpha` when the alpha isn't 1; `rgb` as browsers serialize, `rgb(30, 64, 175)` /
`rgba(30, 64, 175, 0.5)`; `hsl` as `hsl(226, 71%, 40%)` / `hsla(…, 0.5)`, whole numbers; `oklch`
as `oklch(0.512 0.143 263.2)` / `oklch(… / 0.5)` (L and C three decimals, H one, wrapped so it is never 360). Alpha has
at most two decimals in `rgb`, `hsl`, and `oklch`; `hex` keeps the alpha byte, so an eight-digit
value reads back as written (amended in the Stage 10 pre-review, 2026-12-17).

### Events

Native events from inner controls (`input`, `change`) stop at the shadow root (decision G).
`focus`, `blur`, `keydown`, and `click` pass through, retargeted to the host.

| Event              | Type / detail                     | Bubbles | Composed | Cancelable | Fired when                                                                                                                                              |
| ------------------ | --------------------------------- | ------- | -------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `input`            | `Event`                           | Yes     | Yes      | No         | The color changed by the user: each step of a drag or key on the area, hue, or opacity; a swatch picked; an eyedropper result; a typed value committed  |
| `change`           | `Event`                           | Yes     | No       | No         | The user committed a color: after each key, at the end of a drag, a swatch picked, an eyedropper result, a typed value committed. Only after an `input` |
| `sta-before-open`  | `CustomEvent<StaOpenEventDetail>` | Yes     | Yes      | Yes        | The trigger was activated while closed. `detail: { open: true }`                                                                                        |
| `sta-open`         | `CustomEvent<StaOpenEventDetail>` | Yes     | Yes      | No         | The panel is shown and focus is in the area                                                                                                             |
| `sta-before-close` | `CustomEvent<StaOpenEventDetail>` | Yes     | Yes      | Yes        | The trigger, Escape, a press outside, or focus leaving is about to close it (not cancelable when focus is already leaving, as Select)                   |
| `sta-close`        | `CustomEvent<StaOpenEventDetail>` | Yes     | Yes      | No         | The panel is hidden and focus has moved                                                                                                                 |

The open events reuse the existing `StaOpenEventDetail` map entry (Disclosure's). Changes made in
code fire nothing.

### Slots

| Slot    | Expected content                                                                                                                                                                           | Fallback              | Empty behavior                                              |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------- | ----------------------------------------------------------- |
| `label` | The label, for markup                                                                                                                                                                      | the `label` attribute | Warns once per page when there is no label at all (no name) |
| `hint`  | Instructions, for markup                                                                                                                                                                   | the `hint` attribute  | Hidden                                                      |
| (none)  | `sta-option` children are swatches (decision D): `<sta-option value="#1e40af">Brand blue</sta-option>`. Not slotted: mirrored into shadow radios. Other children are ignored and warn once | —                     | No swatch group drawn                                       |

### Parts

| Part                          | Element                                         | Description                                                                                                        |
| ----------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `base`                        | `<fieldset>` (inline) or `<div>` (popup)        | Root                                                                                                               |
| `label`                       | `<legend>` or `<label>` around the `label` slot | Visible label                                                                                                      |
| `field`                       | `<input type="text">`                           | The typed value                                                                                                    |
| `field-box`                   | `<div>`                                         | Popup only: the bordered box around the field and the trigger; draws the field's focus ring (Stage 4 amendment P1) |
| `trigger`                     | `<button>`                                      | Popup only: opens the panel; shows the current color                                                               |
| `trigger-swatch`              | `<span>` inside the trigger                     | The current color over the checkerboard                                                                            |
| `panel`                       | `<div role="dialog" popover="manual">`          | Popup only: holds the controls below                                                                               |
| `area`                        | `<div>`                                         | The saturation and brightness surface                                                                              |
| `area-thumb`                  | `<div>`                                         | The area's thumb; draws the focus ring                                                                             |
| `saturation`, `brightness`    | `<input type="range">`                          | The area's two transparent native ranges                                                                           |
| `hue`                         | `<input type="range">`                          | Hue slider; its track and thumb drawn from tokens, as Slider                                                       |
| `alpha`                       | `<input type="range">`                          | Opacity slider, with `alpha`                                                                                       |
| `swatches`                    | `<fieldset role="radiogroup">`                  | The swatch group                                                                                                   |
| `swatch`                      | `<label>` around each radio                     | One swatch                                                                                                         |
| `eyedropper`                  | `<button>`                                      | With `eyedropper`, where supported                                                                                 |
| `hint`, `error`, `error-icon` | as field parity                                 | Hint, error, its icon                                                                                              |

### Custom states and host selectors

| Selector                         | When it matches                                               | Use                                                                                                                   |
| -------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `:host([disabled])`              | disabled                                                      | Dimmed look                                                                                                           |
| `:host([readonly])`              | read-only                                                     | Read-only look                                                                                                        |
| `:host([open])`                  | panel shown                                                   | Trigger pressed look                                                                                                  |
| `:host([inline])`                | inline layout                                                 | Layout                                                                                                                |
| `:state(user-invalid)`           | the field parity rule                                         | Error look                                                                                                            |
| `:state(light)` / `:state(dark)` | the current color's contrast with white is under / over 4.5:1 | Lets a page draw text on the trigger's swatch; Staple uses it for the check mark on swatches (per swatch, internally) |

### Tokens

| Component token                                                                        | Semantic fallback                                          | Used for                                      | Forced-colors value |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------- | ------------------- |
| `--sta-color-picker-area-inline-size`                                                  | `--sta-size-color-area` (new, 15rem)                       | Area width                                    | —                   |
| `--sta-color-picker-area-block-size`                                                   | `--sta-size-color-area-block` (new, 10rem)                 | Area height                                   | —                   |
| `--sta-color-picker-area-radius`                                                       | `--sta-radius-box`                                         | Area corners                                  | —                   |
| `--sta-color-picker-thumb-size`                                                        | `--sta-control-size` (V1)                                  | Area, hue, and opacity thumbs (16px)          | —                   |
| `--sta-color-picker-thumb-inner-color`                                                 | `--sta-color-gray-0`                                       | Inner thumb ring                              | `Canvas`            |
| `--sta-color-picker-thumb-outer-color`                                                 | `--sta-color-gray-950`                                     | Outer thumb ring                              | `CanvasText`        |
| `--sta-color-picker-track-size`                                                        | `--sta-space-3`                                            | Hue and opacity track thickness               | —                   |
| `--sta-color-picker-track-border-color`                                                | `--sta-color-border`                                       | Edges of the area, tracks, and trigger swatch | `CanvasText`        |
| `--sta-color-picker-checker-light`                                                     | `--sta-color-gray-0`                                       | Checkerboard                                  | — (adjust none)     |
| `--sta-color-picker-checker-dark`                                                      | `--sta-color-gray-200`                                     | Checkerboard                                  | —                   |
| `--sta-color-picker-checker-size`                                                      | `--sta-space-2`                                            | Checkerboard square                           | —                   |
| `--sta-color-picker-swatch-size`                                                       | `--sta-size-control-sm`                                    | Swatch (32px; never under 24px)               | —                   |
| `--sta-color-picker-swatch-radius`                                                     | `--sta-radius-sm`                                          | Swatch corners                                | —                   |
| `--sta-color-picker-swatch-border-color`                                               | `--sta-color-border`                                       | Swatch edge, 3:1 against the surface          | `CanvasText`        |
| `--sta-color-picker-swatch-checked-color`                                              | `--sta-color-action-bg`                                    | Checked swatch ring                           | `Highlight`         |
| `--sta-color-picker-gap`                                                               | `--sta-space-3`                                            | Space between parts                           | —                   |
| `--sta-color-picker-panel-padding`                                                     | `--sta-space-4`                                            | Panel padding                                 | —                   |
| `--sta-color-picker-panel-bg`, `-panel-border-color`, `-panel-shadow`, `-panel-radius` | Popover's tokens (`--sta-popover-*`), then their fallbacks | Panel                                         | Popover's           |
| `--sta-color-picker-hint-fg`, `-error-fg`                                              | field parity's                                             | Hint, error                                   | as field parity     |
| `--sta-color-picker-focus-ring-color`, `-width`, `-offset`                             | `--sta-focus-ring-*`                                       | Focus rings                                   | `Highlight`         |

The field's tokens are Input's (`--sta-input-*`), so a page that themes Input themes this field.
Hue and opacity tracks are gradients computed from the color (no token); the area's gradients
likewise.

### Form behavior

- Form-associated: yes.
- Value submitted: `name=value` in `format` (`#1e40af`, `oklch(…)`); nothing while disabled or
  without a name. Read-only is submitted.
- Validity: always valid by itself (as native); invalid while the field holds text that doesn't
  parse (`badInput`, decision F, message from the locale's `colorInvalid` term), or while `error`
  is set, or after `setCustomValidity()`. Validation target: the field; anchor: the field (popup)
  or the field (inline). Read-only is barred from validation (field parity).
- `formDisabledCallback`: `requestUpdate()`; fieldset state computed in `willUpdate`
  (`fieldset-disabled.ts`).
- `formResetCallback`: `value = defaultValue`, the field's text reset, no events.
- `formStateRestoreCallback`: the saved value, parsed; an unparsable one is ignored.
- Implicit submission: Enter in the field, as Input, after any commit; Enter on a swatch clicks the
  default button (Radio Group's rule).

## Lifecycle and reactivity

- Shadow root: open; no `delegatesFocus` (Focus rules).
- Constructor: `attachInternals()`, controllers (localize, description, open contract), host
  listeners.
- `connectedCallback`: `customElements.upgrade(this)` (it reads `sta-option` children); a
  `childList` / `characterData` / `attributes` `MutationObserver` on the host's subtree for the
  swatches (Select's mirroring).
- `disconnectedCallback`: the observer, a drag's listeners, the popup's document listeners
  (open contract), and the eyedropper's `AbortController` are released.
- `willUpdate`: parse `defaultValue` on first update; derive HSV, the field text, and each
  swatch's checked state from the value; fieldset-disabled.
- Attribute changes: `format` re-serializes the value (no events); `alpha` off drops the alpha;
  `inline` switches layout and closes the panel silently.
- Reconnection: the observer is restarted and the swatches re-read.

## Theming, right-to-left, and motion

- Theming surface: the tokens above; parts for every structural element.
- Variants: none (see "Considered and left out").
- Right-to-left: the area's saturation axis, the hue track, and the opacity track mirror (the low
  end at the inline start), so the arrows follow what is drawn, as Slider; brightness is vertical
  and doesn't mirror. Gradients are drawn with `to inline-end` / mirrored under `:dir(rtl)`.
- Reduced motion: no motion except the panel's open fade (Popover's tokens, zeroed by reduced
  motion).
- Forced colors: see Flagged risks; check marks and focus rings in `Highlight` / `CanvasText`.

## Browser support and progressive enhancement

- Platform features (all **measured** present in the three engines, 2026-12-17, unless marked):
  `ElementInternals`, custom states, `popover`, CSS anchor positioning (as Popover), `oklch()`,
  `color-mix()`, relative color syntax, `contrast-color()` (CSS.supports true in all three; not
  relied on: `:state(light)` is computed in script), `EyeDropper` (Chromium only).
- Before definition: the `sta-option` children would show as text; the docs give the
  `sta-defined` utility and a `<noscript>` or hidden fallback.
- Without JavaScript: nothing; the docs suggest a native `<input type="color">` fallback for
  pages that must work without scripts.
- Engine differences and chosen behavior: Tab and click focus on the ranges and buttons follow each
  engine (Safari's defaults), except a press on the area, which focuses it everywhere.

## Considered and left out

| Feature                                          | Why not                                                                                                                                                                                              |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wrapping the native `<input type="color">`       | The picker is the browser's: no alpha, no typed entry, no swatches in every engine, unreachable by Tab in Safari (gap above)                                                                         |
| Wide gamut (`display-p3`, `colorspace`)          | The area and sliders would need a second gamut and a way to show where sRGB ends; few pages need it. Decision I                                                                                      |
| A format switcher for the user                   | The field accepts every format typed; the page chooses what is stored. A switcher is one more control for a rare need; can be added (minor)                                                          |
| Color names in value text ("dark vivid blue")    | Needs a localized naming model per language; the exact value is always in the field. A later amendment if Stage 9 users ask for it                                                                   |
| A `swatches` array property                      | `sta-option` children work in plain HTML and every framework renders children; two ways to give swatches doubles the API (decision D)                                                                |
| `required` and an empty value                    | Decision E                                                                                                                                                                                           |
| `variant` on the field                           | The field takes Input's default look; adding `variant` later is a minor change                                                                                                                       |
| Uppercase hex                                    | Native gives lowercase; `value.toUpperCase()` is the page's choice                                                                                                                                   |
| A hue wheel                                      | A circle has no native control and no keyboard model; a linear hue slider is a native range                                                                                                          |
| Separate channel fields (R, G, B, A spinbuttons) | The single field takes any format; a page needing channels can compose Spinbuttons                                                                                                                   |
| Recently used colors                             | Storage is the page's (it can write `sta-option`s)                                                                                                                                                   |
| A "2D slider" role description on the area       | `aria-roledescription` replaces the role screen readers would otherwise say, and each range already says "slider" with its axis name; Stage 9 decides whether the area needs a group name of its own |
| Shift + arrow for a bigger step                  | Not in APG's slider table; Page Up / Page Down already give the page step on the axis last used                                                                                                      |
| Home / End moving the other axis                 | Home and End go to the minimum and maximum on a native range and in APG; Staple keeps that on whichever axis is focused                                                                              |

## Amendments from Stage 2b (approved 2026-12-17)

Approved by Kelsey Jackson, 2026-12-17, in chat: "Approve as recommended" (`color-picker.visual.md`
open items 1–2, with its assumptions).

- **V1: thumb size.** `--sta-color-picker-thumb-size` falls back to `--sta-control-size` (16px), not
  `--sta-target-size-min` (24px): a 24px thumb hides too much of the area, and the area's whole
  surface is the pointer target. Each hue and opacity row stays at least 24px tall (Slider's rule).
- **V2: a new built-in icon, `eyedropper`,** in `src/internal/icons.ts` for the eyedropper button.
  `ICON_NAMES` is public through `<sta-icon>`, so it ships as a minor addition with a changeset in
  Stage 6.
- Also adopted from the drawing (`color-picker.visual.md` assumptions 5–17, no API change): the
  field is Input's field; the trigger sits inside it at its inline end; the panel is Popover's,
  272px wide, covering the hint while open; a checked swatch has a ring and a check mark, and its
  focus ring is drawn outside the checked ring; disabled replaces the gradients with
  `--sta-color-disabled-bg`; the checkerboard is the same in both themes.

## Reviewer decisions (approved 2026-12-17)

All approved as recommended by Kelsey Jackson, 2026-12-17. The alternatives are kept for the
record.

1. **Decision A: section 1 exception.** Recommendation: approve a dated exception ("Color
   Picker, 2026-12-17") on the gap above: transparency and output formats work in one engine or
   none, there is no typed entry, the picker differs by engine and can't be styled, and Safari
   can't Tab to it. Alternative: drop the component and document `<input type="color">` with a
   text field beside it.
2. **Decision B: popup by default, `inline` opt-in, field always visible.** Recommendation:
   popup (a trigger at the field's inline end opening a panel), because pickers usually sit in
   forms; the field stays outside the panel so the value is always visible and typeable without
   opening anything. Alternative: inline by default.
3. **Decision C: the area's keyboard.** Recommendation: one Tab stop; Left / Right act on
   saturation and Up / Down on brightness, Staple moving focus between the two native ranges so
   the screen reader reads the axis that changed. Alternative: two Tab stops with purely native
   keys (Up on the saturation range moves the thumb sideways).
4. **Decision D: swatches as `sta-option` children** (Select's shared option), mirrored into
   shadow native radios named by the option's text; a swatch with no text is named by its value
   and warns once. Recommendation: as written, no new element. Alternatives: a
   `sta-color-picker-swatch` sub-element, or a `swatches` array property.
5. **Decision E: never empty.** Recommendation: native parity: always a color (default
   `#000000`); clearing the field and leaving it puts the current value back; no `required`.
   Alternative: allow `''` (no color) with `required`, which a native color input can't do.
6. **Decision F: typed text that doesn't parse.** Recommendation: keep the text, set `badInput`
   with the `colorInvalid` message ("Enter a color, such as #1e40af"), keep the last good color
   in the surfaces. Alternative: put the last good color back silently.
7. **Decision G: host-dispatched `input` / `change`; the field commits on Enter or focus
   leaving.** Recommendation: as written. Alternative: commit on each keystroke that parses.
8. **Decision H: eyedropper opt-in** (`eyedropper`), shown only where `EyeDropper` exists.
   Recommendation: opt-in, so the picker looks the same in every engine unless the page asks.
   Alternative: on by default with `no-eyedropper`.
9. **Decision I: sRGB only; `oklch()` gamut-mapped.** Recommendation: as written. Alternative:
   keep the typed out-of-gamut `oklch()` as the value while the surfaces show the mapped color.
10. **New tokens** `--sta-size-color-area` (15rem) and `--sta-size-color-area-block` (10rem) in
    `tokens.css`. Recommendation: add them. Alternative: reuse `--sta-size-meter` (10rem) for both.
11. **New locale terms** (`docs/localization.spec.md`): `chooseColor` ("Choose color"),
    `colorSaturation` ("Saturation"), `colorBrightness` ("Brightness"), `colorHue` ("Hue"),
    `colorOpacity` ("Opacity"), `colorSwatches` ("Swatches"), `pickFromScreen` ("Pick a color
    from the screen"), `colorInvalid` ("Enter a color, such as #1e40af"), and value text through
    the format module (percent; degrees as a unit). Recommendation: add them, each with a
    per-element override property (`*Label` attributes for the names, `valueFormatter` for value
    text, as Slider). Alternative: names only through attributes.

## Spec readiness: 7/10

Every template section is filled from measured or cited sources; the API depends on decisions A–I,
and the two-axis keyboard and touch-reader layout (C) can only be confirmed by people in Stage 9.

## Stage 3 results (2026-12-17)

- **Files:** `color-picker.ts` (`StaColorPicker`, `COLOR_PICKER_FORMATS`, `StaColorPickerFormat`),
  `color-picker.styles.ts` (display and `[hidden]` only), `color-picker.test.ts`. Exported from
  `staple-ui` and as `staple-ui/color-picker`; importing it registers the element.
- **Class:** `ReadOnlyMixin(FieldMixin(OpenContractMixin(FormControlMixin(LitElement))))`, Select's
  stack, since the popup has an open state. FieldMixin's `required` is left out of the docs
  (`@omit`, as Slider) and does nothing (decision E).
- **Renders:** `<div part="base">` only. The field, trigger, panel, area, sliders, swatches, and
  eyedropper come with Stage 4; so do the color model (`color.ts`: parsing, sanitizing an
  unparsable value to `#000000` with a warning, and serializing in `format`), the eight locale
  terms, and the swatch mirroring. The two size tokens join `tokens.css` in Stage 6.
- **Refinements to the approved text** (no API change), for the reviewer:
  - The text field is the field from `field.ts` (`FieldMixin` and `ReadOnlyMixin`), not
    `TextFieldMixin`, whose `placeholder`, `autocomplete`, and `start` / `end` slots aren't in the
    approved API. Its Enter handling (`whenKeyUnhandled()`, `clickDefaultButton()`) and styles are
    shared from `text-field.ts`, as Radio Group and Listbox share them.
  - `defaultValue` uses `useDefault: true`, so the default `#000000` writes no `value` attribute
    and removing the attribute restores it (CLAUDE.md section 5, reflected properties).
  - `format` uses `variantConverter()` with `useDefault`, so an unknown value reads as `hex` and
    warns once per page.
- **Checks:** `npm run typecheck`, `npm run build`, ESLint, and Prettier pass; the manifest lists
  the approved attributes (no `required`), events with their types, 18 parts, and the `label` and
  `hint` slots; `color-picker.test.ts` passes 6 tests in Chromium, Firefox, and WebKit
  (registration and formats, defaults with no host attributes, the `value` attribute as the
  default, form value and reset, reflection, an unknown format); `src/internal/host-attributes.test.ts`
  passes with the element in the regenerated manifest.

## Stage 4 results (2026-12-17)

Semantics in place: the popup's field, trigger, and non-modal dialog; the inline group; the area's
two ranges (one Tab stop), hue, and opacity, each named by the label and its axis with value
text; the swatches as a named radio group checked by color; the eyedropper where the browser has
one; hint and error describing the field; disabled and read-only on every inner control; the
`light` / `dark` custom states; the color model.

**Chromium's accessibility tree, via CDP** (`Accessibility.getFullAXTree`; `color-picker.ts`
bundled with esbuild into a Playwright page with `tokens.css`; generic, ignored, and text nodes
omitted; script: the session scratchpad, `color-picker-ax.mjs`). The first picker is open with
`alpha`; the second is inline with `alpha`, a translucent value, and an `error`; the third is
read-only:

```text
main
  textbox "Accent color" value=#1e40af desc="Used for links."
  button "Accent color Choose color" expanded=true
  dialog "Accent color"
    slider "Accent color Saturation" value=83
    slider "Accent color Brightness" value=69
    slider "Accent color Hue" value=226
    slider "Accent color Opacity" value=100
    radiogroup "Accent color Swatches"
      radio "Brand blue" checked=true
      radio "Berry"
  group "Background"
    slider "Background Saturation" value=78
    slider "Background Brightness" value=69
    slider "Background Hue" value=328
    slider "Background Opacity" value=50
    textbox "Background" value=#b0266f80 desc="Too light." invalid=true
    radiogroup "Background Swatches"
      radio "Brand blue"
      radio "Berry"
  textbox "Border" value=#047857 readonly=true
  button "Border Choose color"
```

- The dialog is not modal; nothing on the host has a role. CDP doesn't report `aria-valuetext`
  or `aria-haspopup` (CLAUDE.md section 5): the tests assert the attributes ("83%", "226°") and
  Stage 9 hears them.
- An opaque swatch isn't checked for a translucent value (the comparison includes alpha, as the
  roles table says).
- Firefox's and WebKit's trees are a Stage 9 check.

**Refinements to the approved text, for the reviewer:**

- **Name overrides added to the API table.** Open question 11 approved a per-element override for
  each new term, but the table listed only `swatches-label`. Added: `trigger-label`,
  `saturation-label`, `brightness-label`, `hue-label`, `alpha-label`, `eyedropper-label`,
  `invalid-message` (Combobox's `restrict-message` naming), and the `valueFormatter` property,
  with an exported `StaColorPickerAxis` type.
- **The swatch group's name is the label plus "Swatches"** ("Accent color Swatches"), as the
  placement decision gives every part, where the roles table said "Swatches" alone.
- **P1: a `field-box` part** (approved by Kelsey Jackson, 2026-12-17, in chat: "New field-box
  part"). The popup's bordered box around the field and trigger (visual spec, assumption 6) is
  `field-box`; `field` stays the native input, as the approved Parts table has it. Input's names
  differ (its box is `field`, its native input `input`); the docs say so in Stage 8.
- **The value is always written in the fixed serialization**, from the parsed color: `#1E40AF`
  reads back `#1e40af`, `REBECCAPURPLE` `#663399`. An `oklch()` value set in code may read back
  with its last digit changed (spec, Flagged risks, round trips); keeping the author's in-gamut
  `oklch()` text as written is left for Stage 7's round-trip tests.
- **A range's `change` follows its native `change`** (the end of a drag, or each key), and only
  after an `input`; a swatch, the eyedropper, and typed text fire `input` then `change` at once.
- **The read-only trigger stays enabled** (focusable, drawn normally) and doesn't open, as Select
  does; it isn't exposed as disabled.
- Built ahead of Stage 5 because they are the parts' activation, not keys: the trigger opens and
  closes through the open contract, and the eyedropper reads a color (`EyeDropper.open()` with an
  `AbortSignal` aborted on disconnect; an Escape there changes nothing). Focus on open and close,
  Escape, a press outside, the area's arrows, pointer dragging, and Enter are Stage 5.
- New: a warning when a picker has no label, and one for children other than `sta-option` and the
  label and hint slots (the slots table promised the second).

**Color model** (`src/internal/color.ts`, package-internal): parsing, HSV and OKLCH conversion,
gamut mapping, and serialization, tested in `src/internal/color.test.ts` against what each engine
computes for the same text (`getComputedStyle()`), for rejected input, for every format's
serialization, and for round trips through every format.

**Checks:** `color-picker.test.ts` passes 27 tests and `color.test.ts` 7, in Chromium, Firefox,
and WebKit; axe passes for the popup closed and open, inline with alpha, swatches, and the
eyedropper, an error, disabled, read-only, and a hidden label. `host-attributes.test.ts`,
`localize.test.ts`, ESLint, Prettier, and `npm run typecheck` pass. No new section 5 difficulty.

## Stage 5 results (2026-12-17)

Every row of the keyboard table has a test with real key events (`sendKeys`), in Chromium,
Firefox, and WebKit:

| Keyboard row                         | Test (`color-picker.test.ts`)                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Right / Left Arrow, area             | "Right / Left Arrow move saturation…"; "Right Arrow decreases saturation in right-to-left"              |
| Up / Down Arrow, area                | "Up / Down Arrow move brightness…" (also: the area stays one Tab stop)                                  |
| Page Up / Page Down, area            | "Page Up / Page Down move the focused axis by 10"                                                       |
| Home / End, area                     | "Home / End move the focused axis to 0 / 100"                                                           |
| Modified keys; read-only             | "modified keys are left to the engine, and read-only changes nothing"                                   |
| Hue and opacity (Slider's table)     | "follow Slider: arrows step, Page keys by a tenth, Home / End, Left / Right mirrored in right-to-left"  |
| Enter, field                         | "Enter commits typed text, then submits the form when nothing is left to commit"                        |
| Escape, field                        | "Escape with uncommitted text puts the value back and is consumed; otherwise it passes on"              |
| Arrow keys, swatches                 | "arrows move to the next or previous swatch…"; "Left / Right follow the direction; read-only…"          |
| Space, swatches                      | "Space picks the focused swatch when none is checked"                                                   |
| Enter, swatches (Radio Group's rule) | "Enter clicks the form default button"                                                                  |
| Enter / Space, trigger               | "Enter and Space on the trigger open and close the panel…"                                              |
| Escape, panel                        | "Escape anywhere in the panel closes it and focus goes to the trigger; consumed only while open"        |
| Enter / Space, eyedropper            | "Enter and Space on the eyedropper pick a color; Escape in it changes nothing" (a stubbed `EyeDropper`) |
| Tab / Shift + Tab                    | "Tab order: field then trigger (popup)…"; "inline Tab order is…"; "focus leaving the picker closes…"    |

Focus rules, tested: focus moves to the area on open, before `sta-open`; back to the trigger on
close by Escape, the trigger, or `hide()` with focus in the panel; a press outside on something
focusable keeps focus there, and on nothing focusable returns it to the trigger (Popover's rule,
read after the press's own focus change); focus leaving closes the panel without moving focus,
with a `sta-before-close` that isn't cancelable (Select's rule); removing `alpha` or `eyedropper`
while focused moves focus to the field; a press on the area focuses the saturation range in every
engine; an external `<label for>` and `host.click()` focus the field (Radio Group's rule).

**Built as specified, with these details for the reviewer:**

- **The area's ranges take no pointer events.** The area handles the press and drag for both
  axes at once (pointer capture, guarded per CLAUDE.md section 5), so a press moves both values
  to the point and only the release fires `change`. `touch-action: none` on the area keeps a
  drag from scrolling the page. Two rules in `color-picker.styles.ts` ahead of Stage 6.
- **The area's Tab stop follows the focused axis** while focus is in the area and goes back to
  the saturation range when focus leaves it, so Tab always lands on saturation first.
- **Escape in the field with nothing to undo, while the panel is open**, closes the panel and
  leaves focus on the field: the field isn't in the panel, so there is no focus to restore.
- **Enter in the field** counts the picker as a field that blocks implicit submission, as Input
  does (`blocksImplicitSubmission`). Text that isn't a color stays in the field and isn't
  submitted.
- **Hue and opacity use Slider's key rule** (`rangeKeyDelta()`): Page keys move a tenth of the
  range (36 degrees, 10%), Left / Right follow the direction, Up / Down / Home / End stay native.
- **The Tab test compares with a native button in the same engine**: with Safari's defaults
  WebKit leaves the trigger out of the Tab order, as it does a native button (CLAUDE.md section 5,
  Button row).

**Checks:** `color-picker.test.ts` passes 53 tests in Chromium, Firefox, and WebKit, three runs in
a row alongside the Slider and Popover files (which runs them in side-by-side tabs);
`color.test.ts`, `host-attributes.test.ts`, `localize.test.ts`, ESLint, Prettier, and
`npm run typecheck` pass. No new section 5 difficulty.

## Stage 6 results (2026-12-17)

Styled to `color-picker.visual.md` from component tokens with semantic fallbacks; the field reads
Input's tokens and the panel Popover's. Raw values left in `color-picker.styles.ts`: the 1px of
the visually-hidden technique, and the colors the picker draws (the area's white and black, the
hue ramp's six primaries), which are the color model, not a theme (Tokens: "gradients computed
from the color"). New: `--sta-size-color-area` (15rem), `--sta-size-color-area-block` (10rem), the
global step `--sta-scale-size-240`, and the `eyedropper` icon (amendment V2), with a changeset
(`.changeset/add-eyedropper-icon.md`).

Checked in screenshots (Chromium, Firefox, WebKit; light, dark, forced colors, right-to-left,
320px): every state in the visual spec's table, the panel below the field, every focus ring.

**Differences from the visual spec, for the reviewer:**

- **Hue and opacity focus rings go around the whole slider**, as Slider's do, not around the
  thumb: the thumb is an engine pseudo-element, and an outline there isn't drawn the same in
  every engine. The area's ring is on its thumb, as drawn.
- **The panel's height is the space available**, not the popup token's 20rem: with opacity,
  seven swatches, and the eyedropper the controls are 392px tall, so the 20rem cap made the panel
  scroll on every screen. It scrolls only where the viewport is short (at 320 × 400 it is 318px
  tall and scrolls).
- **The panel is anchored to the field's box**, by an anchor name in the shadow root, so it lines
  up with the field's inline start (assumption 7) though the trigger opens it. The trigger is still
  the popover's source, so the Tab order is unchanged.
- **The picker is at least the area's width (240px), never wider than its container.** In a flex
  row the popup otherwise shrank to its trigger: the field has no width of its own (Firefox gave
  a text input one, which pushed the picker out of a narrow column). CLAUDE.md section 5,
  inline-size containers.
- **The checked ring's 2px gap is the focus ring offset token** (2px): there is no 2px spacing
  token. A focused checked swatch draws its focus ring 6px out (assumption 16).
- **The check mark is chosen per swatch** (white or `--sta-color-picker-thumb-outer-color`, the
  higher contrast, a translucent swatch judged over white), and the thumbs' outer ring and the
  dark mark share a token, as the inner ring and the light mark do.
- **The eyedropper icon** is a bulb, collar, and hollow tube in the house style (outline, 16 ×
  16, 1.5 stroke, round caps).

**Tests added** (`color-picker.test.ts`, "styling (Stage 6)", `tokens.css` loaded, one instance
kept connected for the media rules): sizes and targets (area 240 × 160, sliders 24 tall, swatches,
trigger, and eyedropper 32, Input's 40px field); component and Input tokens; contrast in both
themes (field text 4.5:1, edges and the checked ring 3:1 on the page and the panel); the check
mark's color; every focus ring, compared with a native range and radio in WebKit, which leaves both
out of the Tab order with Safari's defaults; the field's ring on its box and the open trigger;
the panel's place and width; invalid, read-only, and disabled; right-to-left; a 200px container
and a flex row; reduced motion; forced colors; axe in both themes with every part shown.

**Checks:** `color-picker.test.ts` passes 67 tests in Chromium, Firefox, and WebKit, three runs in
a row with the Icon and Popover files; the full suite passes (3,655 tests in each engine);
`npm run typecheck`, ESLint, and Prettier pass for the changed files. No new section 5 difficulty.

## Stage 7 results (2026-12-17)

`color-picker.test.ts` has 99 tests and `src/internal/color.test.ts` 7, passing in Chromium,
Firefox, and WebKit, three runs in a row alongside the Slider, Popover, and host-attributes files.

**Roles, states, and properties → tests:**

| Row                     | Test                                                                                                                              |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Group (inline)          | "inline: a group named by the label, with no trigger or panel"                                                                    |
| Text field              | "popup: a named text field and a trigger…"; "hide-label keeps the label as the name…"                                             |
| Field state             | "describes the field with the hint and error…"; "typed text that is not a color is badInput…"; "aria-invalid waits for the user…" |
| Trigger and its name    | "popup: a named text field and a trigger…"; "opening shows the panel and sets aria-expanded"                                      |
| Panel                   | "popup: … a named dialog"; "the panel lines up with the field box, below it"                                                      |
| Area axes, hue, opacity | "names each slider with the label and its axis, with value and value text"; "valueFormatter is called with each axis"             |
| Orientation             | "names each slider…": no `aria-orientation` written, so the native default (horizontal) stands                                    |
| Swatches and checked    | "swatches: a named radio group…"; "swatches: a disabled option or one that is not a color…"                                       |
| Eyedropper              | "shows the eyedropper only where the browser has one"; the eyedropper key and error tests                                         |
| Disabled                | "disabled and read-only reach every inner control"; "a disabled fieldset disables it"                                             |
| Read-only               | the same; "modified keys are left to the engine, and read-only changes nothing"; swatch read-only test                            |

**Keyboard:** each row maps to a test (Stage 5 results, table). **API:** every property in the
table (each format's serialization, alpha on and off, every value syntax, the overrides,
`valueFormatter`, `hide-label`), every method (`show()`, `hide()`, `toggle(force)`, `focus()`,
`blur()`, `checkValidity()`, `setCustomValidity()`, `formStateRestoreCallback`), and every event
(flags, detail, cancelation, nothing for code changes, `change` only after `input`, inner events
stopped). **Form:** submitted value and format, nothing while disabled or unnamed, read-only
submitted and barred from validation, reset (no events, typed text and error state cleared),
state restore, `error`, `setCustomValidity()`, `invalid-message`. **axe:** 17 states, including
every format, right-to-left, the label and hint slots, both themes styled.

**Found and fixed:**

- **`hsl` values didn't round-trip.** `#047857` read as `hsl(163, 94%, 24%)`, and that value set
  back read `hsl(163, 93%, 24%)`: the text was computed from the 8-bit color, and whole-number HSL
  doesn't land on 8-bit values. A framework that writes the value back on each render would drift.
  `formatColor()` now computes HSL from the exact color, so a value set from `hsl()` reads back as
  written; an 8-bit color gives the same numbers as before. The test sets every format's value
  back for six colors, and checks the color stays within one 8-bit step of the original.
- **`blur()` did nothing in Firefox** while a part inside had focus (the host has no
  `delegatesFocus`). The picker now blurs its focused part, as Radio Group does (CLAUDE.md
  section 5, blur on hosts).

**Round-trip risk (Flagged risks) closed:** the value stays the fixed serialization, and setting
any value the picker gives back leaves it unchanged in every format, so keeping an author's
`oklch()` text as written isn't needed.

Not tested automatically: property values set before the element is defined (Lit's property
upgrade, shared by every component), and the screen reader matrix (Stage 9).

## Stage 8 results (2026-12-17)

- **JSDoc** covers every public attribute, property, event, slot, part, and token (26 `@cssprop`
  entries, added in Stage 6); `npm run docs:manifest` regenerates `custom-elements.json`, and
  `build:types` and `check:types` pass for React, Preact, Solid, Vue, and Svelte.
- **`color-picker.docs.md`**: a hero (a preview that follows the color), then the panel, inline,
  transparency, formats, swatches, eyedropper, errors, read-only and disabled, a form, events with
  `:state(light)`, and theming; Keyboard, Accessibility notes, Known limits, Do and don't, and API.
  Every example was rendered on the built site (15 pickers, no console errors); the panel and the
  inline picker were checked in the dark theme. Values quoted in the text (`oklch(0.424 0.181
265.6)` and the rest) were read from `formatColor()`.
- **Docs site**: an entry in `site/src/data/components.mjs` under Form controls, Choice (after
  Combobox), extending Input, Slider, and Popover, with Radio Group as an alternative (declared on
  both sides). `npm run docs:build` passes, with its drift checks and link check.
- **Not done here:** the Stage 9 test page (`demos/color-picker-example.html`), written with the
  screen reader scenarios in Stage 9.

## Stage 10 pre-review (2026-12-17)

Run at the user's request before Stage 9's screen reader matrix and manual pass, so it is **not**
Stage 10: the checklist item for screen reader results and the reviewer's approval stay open, and
the review is repeated once Stage 9 is recorded.

**Checklist (CLAUDE.md section 8):**

| Item                                                              | State                                                                                                                 |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Spec links the APG pattern; deviations listed with reasons        | Done (APG pattern link, Deviations)                                                                                   |
| Visual spec approved; styles match or differences recorded        | Done (Stage 2b approval; Stage 6 results, differences)                                                                |
| Semantics follow the placement rule; no unnecessary ARIA          | Done: native controls in the shadow root; nothing written on the host (checked)                                       |
| Every APG key implemented and tested                              | Done (Stage 5 results, mapping table)                                                                                 |
| Focus visible, never lost, restored                               | Done, with two gaps fixed here (finding 10)                                                                           |
| axe passes every state in three engines                           | Done (17 states; the test page in light, dark, and open)                                                              |
| Screen reader results for the full matrix                         | **Open** (Stage 9, needs a person)                                                                                    |
| Only tokens; parts documented; forced colors, RTL, reduced motion | Done; every rendered part documented, the only raw values the visually-hidden 1px (checked)                           |
| Works in plain HTML; form behavior tested                         | Done (Stage 7, form)                                                                                                  |
| JSDoc complete; manifest current; docs examples for all states    | Done; a hidden-label example added here                                                                               |
| No breaking change without a changelog entry                      | Done: `check:api` finds none; changesets `add-color-picker.md`, `add-eyedropper-icon.md`, `anchor-visible-keyword.md` |
| Section 5 updated                                                 | Done: Color Picker row added; blur on hosts and Anchored popups rows amended                                          |

**Checks run:** the full suite in Chromium, Firefox, and WebKit (3,698 / 3,693 / 3,697 passed after the fixes below; an earlier
run had a Select type-ahead failure in Firefox, a 500ms timer under load, passing alone six times
and in the next full run); `color-picker.test.ts`, `color.test.ts`, and `anchored-popup.test.ts`
in CI's Linux browsers (`ci:local`); lint, typecheck, `build:cdn` and `check:cdn`, `build:types`
and `check:types`, `check:package`, `check:api`, `test:frameworks`, and `docs:build`.

**Independent code review:** a separate reviewer read the element and the color model against
this spec and CLAUDE.md and reported 11 defects. All 11 were confirmed and fixed, each with a
regression test ("pre-review fixes" in `color-picker.test.ts`; `color.test.ts`):

1. **Gamut mapping chose the wrong color** for out-of-sRGB `oklch()`: linear-to-sRGB mishandled
   negative channels, so chroma was cut too far (`oklch(0.5 0.3 260)` gave `#0051e9`, CSS Color 4
   gives `#0046fe`). Fixed with the odd extension below zero.
2. **Moved while open, the panel stayed hidden** with `open` true (removing a showing popover hides
   it, and Lit doesn't render on reconnect). Reconnecting now renders, which shows it again.
3. **A swatch with no text had no name.** It is named by its value and warns once (decision D).
4. **Both area ranges covered the whole square**, so touch exploration found only brightness. Each
   now covers its half, as the flagged risk and Stage 9's S19 expect.
5. **In a dark Contrast theme the check mark disappeared** (CanvasText is white, on a light
   swatch). The mark keeps the light or dark color chosen for its swatch.
6. **Changing opacity at brightness 0 reset saturation to 0.** Opacity alone no longer re-derives
   the square, and black keeps its saturation as a gray keeps its hue.
7. **A dropped opacity came back** when `alpha` was turned on again. `alpha` off now drops a set
   value's opacity, as the Lifecycle section says; the `value` attribute stays as written.
8. **Eight-digit hex didn't round-trip** (`#ff000081` read `#ff000082`, `#00000001` read
   `#00000000`). Hex keeps the alpha byte (serialization amended above).
9. **Read-only canceled an arrow that changed axis**, against field parity. It no longer does; the
   native change is put back.
10. **Focus was lost** when the swatches were removed while one had focus, or `inline` changed
    while a part had focus. Focus moves to the field.
11. **An `oklch()` hue could be written as 360.** It is rounded, then wrapped.

## Screen reader results

<!-- Stage 9, CLAUDE.md 3.7. Steps and expected results written 2026-12-17 by the build agent,
which cannot run screen readers. Every "Actual" and "Result" cell is for the human tester. -->

### Test page

1. `npm install && npm run build`.
2. `demos/color-picker-example.html` was generated on 2026-12-17 from the thirteen examples in
   `color-picker.docs.md`, in order (script: `gen-color-picker-page.py` in the session
   scratchpad), with two sections added: right-to-left (a popup and an inline picker with opacity
   and swatches, labeled in Arabic) and a native baseline (`<input type="color">` and
   `<input type="range">`). Each example has an `<h2>` ("Example: hero"); "Start here" and "End
   here" fields give Tab fixed ends; a Theme menu at the top switches light and dark.
3. Automated pre-pass on that page, 2026-12-17 (Playwright, 1280×900): axe reports nothing in
   Chromium, Firefox, or WebKit, in light, dark, and with a panel open; no console messages; the
   eyedropper shows in Chromium only. Found and fixed on the way: the docs' hero colored its link
   with the picked color, which failed contrast in the dark theme (now a decorative edge only).
4. `python3 -m http.server 8000` from the repository root; open
   `http://localhost:8000/demos/color-picker-example.html` (on iOS, the computer's LAN address).

### How to read "Expected"

"Must convey" lists what the screen reader has to communicate; record exactly what is spoken. A
row passes when the name, role, value, and state are conveyed. Extra or wrong includes:

- a slider without its axis name ("Accent color" alone), or the axes not told apart
- a percentage or degree read wrongly, or a raw number where the value text should be read
- anything read for a thumb, a gradient, the checkerboard, the button's swatch, or a check mark
- a swatch read by its color value instead of its name
- the dialog announced as modal, or the page around it reported as unavailable
- focus lost (nothing read, or "document") after Escape, a press outside, or Tab out of the panel
- for S4: moving from saturation to brightness that says nothing about the new slider (the
  two-axis design, decision C, depends on it)

### Scenarios (same for every pairing)

| #   | Element (example)                                                                        | Must convey                                                                                                                                                                                                                                                   |
| --- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1  | "hero": Tab to the field                                                                 | "Accent color", edit text (or text field), "#1e40af". No hint on this one                                                                                                                                                                                     |
| S2  | "hero": Tab to the button in the field                                                   | "Accent color Choose color", button, collapsed, has popup (dialog / pop-up)                                                                                                                                                                                   |
| S3  | "hero": activate the button                                                              | The panel opens and focus is on the square: "Accent color Saturation", slider, **83%**. Record whether the dialog ("Accent color") is announced on the way in                                                                                                 |
| S4  | "hero": on the square, Right Arrow ×2, Up Arrow, Down Arrow, Left Arrow                  | 84%, 85%; Up moves to the other axis: "Accent color Brightness", slider, **70%**; Down 69%; Left back to "Accent color Saturation", 84%. **The axis change must be heard** (decision C): record exactly what is said when focus moves between the two sliders |
| S5  | "hero": Tab to hue; Page Up; Home                                                        | "Accent color Hue", slider, 226 degrees (226°); Page Up 262°; Home 0°                                                                                                                                                                                         |
| S6  | "hero": Tab to the swatches; Space; Right Arrow                                          | Radio group "Accent color Swatches"; "Harbor blue", radio, not checked, 1 of 4 (the color no longer matches); Space checks it; Right Arrow: "Berry", checked, 2 of 4. No color value read for a swatch, only its name                                         |
| S7  | "hero": Escape                                                                           | The panel closes; focus on "Accent color Choose color", button, collapsed. The field now reads "#b0266f"                                                                                                                                                      |
| S8  | "default": in the field, select all, type `teal`, Enter; then type `nope`, Tab           | Enter: the field becomes "#008080" (record whether the new text is read). After `nope` and Tab: on returning to the field, invalid entry, "Enter a color, such as #1e40af" after the hint "Used behind selected text."                                        |
| S9  | "alpha": open the panel; Tab to opacity; Left Arrow ×3                                   | "Overlay Opacity", slider, 50%; 49%, 48%, 47%. The field reads "#1e40af78" afterwards                                                                                                                                                                         |
| S10 | "formats": Tab to both fields                                                            | "Shadow (rgb)", "rgba(0, 0, 0, 0.2)"; "Brand (oklch)", "oklch(0.514 0.184 353.7)". Record how each is spoken (character by character or as words)                                                                                                             |
| S11 | "inline": browse into it from its heading                                                | Group ("Fill"), then "Fill Saturation" slider, "Fill Brightness" slider, "Fill Hue" slider, then the field "Fill", "#047857". Nothing read for the thumb or the gradient                                                                                      |
| S12 | "swatches": browse the swatch group                                                      | "Label color Swatches", radio group, 6 items; "Berry" checked. Record whether the check mark is read (it shouldn't be)                                                                                                                                        |
| S13 | "error": Tab to the field                                                                | "Text color", invalid entry, "#d4d4d4", then "Text is shown on white." and "This color is too light to read on white. Choose a darker one."                                                                                                                   |
| S14 | "states": Tab to the read-only picker; activate its button; then browse the disabled one | "Brand color", read only, "#1e40af"; its button doesn't open anything. "Accent color" disabled / dimmed / unavailable, and not a Tab stop                                                                                                                     |
| S15 | "form": in "Background", Enter                                                           | The form submits (the text "Saved: …" appears below; it isn't a live region, so nothing is announced: record it)                                                                                                                                              |
| S16 | "rtl": Tab to both; open the first; on the square Left Arrow                             | Arabic names ("لون التمييز", with "Choose color" in English, since the page's locale terms are English: record it). On the square, **Left Arrow increases** saturation in right-to-left. The field reads left to right ("#047857")                            |
| S17 | Baseline: the native color field and range                                               | Record exactly what is said for each. The native range should match S5's shape (name, slider, value)                                                                                                                                                          |
| S18 | Tab from "Start here" to "End here" (after a reload)                                     | **Measured** with Playwright (2026-12-17): Chromium 47 stops, Firefox 46 (no eyedropper), WebKit with default settings 16 (each field only). Panels stay closed; inline pickers stop on the square, hue, opacity, the field, then the swatches                |
| S19 | Touch only (iOS): explore the inline "Fill" square by touch                              | The top half finds "Fill Saturation", the bottom half "Fill Brightness"; swipe up / down changes each (Semantics placement, touch screen readers)                                                                                                             |

### NVDA + Firefox (Windows)

Steps: start NVDA; open the test page in Firefox. In browse mode, `H` moves to each example's
heading, `Down Arrow` reads on; `Tab` moves between focusable elements and switches to focus mode
on a slider or field. `Insert` is the NVDA key.

| #   | Steps                                                                                                | Actual announcement | Result |
| --- | ---------------------------------------------------------------------------------------------------- | ------------------- | ------ |
| S1  | `H` to "Example: hero"; `Tab` into the field                                                         |                     |        |
| S2  | `Tab`                                                                                                |                     |        |
| S3  | `Enter`                                                                                              |                     |        |
| S4  | `Right Arrow` ×2, `Up Arrow`, `Down Arrow`, `Left Arrow` (NVDA switches to focus mode)               |                     |        |
| S5  | `Tab`; `Page Up`; `Home`                                                                             |                     |        |
| S6  | `Tab`; `Space`; `Right Arrow`                                                                        |                     |        |
| S7  | `Escape`                                                                                             |                     |        |
| S8  | `H` to "Example: default"; `Tab`; `Control+A`, type `teal`, `Enter`; type `nope`, `Tab`, `Shift+Tab` |                     |        |
| S9  | `H` to "Example: alpha"; `Tab` ×2, `Enter`; `Tab` ×2; `Left Arrow` ×3; `Escape`                      |                     |        |
| S10 | `H` to "Example: formats"; `Tab`, `Tab` ×2                                                           |                     |        |
| S11 | `H` to "Example: inline"; `Down Arrow` through                                                       |                     |        |
| S12 | `H` to "Example: swatches"; `Down Arrow` to the swatches                                             |                     |        |
| S13 | `H` to "Example: error"; `Tab`                                                                       |                     |        |
| S14 | `H` to "Example: states"; `Tab` ×2, `Enter`; `Down Arrow` to the disabled one                        |                     |        |
| S15 | `H` to "Example: form"; `Tab`; `Enter`                                                               |                     |        |
| S16 | `H` to "Example: rtl"; `Tab` ×2, `Enter`; `Left Arrow`                                               |                     |        |
| S17 | `H` to "Baseline"; `Tab` to each                                                                     |                     |        |
| S18 | Reload; click "Start here"; `Tab` repeatedly to "End here"; count                                    |                     |        |
| S19 | n/a (touch only)                                                                                     |                     |        |

Versions tested: NVDA \_\_\_, Firefox \_\_\_, Windows \_\_\_

### VoiceOver + Safari (macOS)

Steps: turn on VoiceOver (`Cmd+F5`); open the test page in Safari. Turn on Safari's "Press Tab to
highlight each item on a webpage" (Settings, Advanced), so buttons, sliders, and radios are Tab
stops as in the other browsers (CLAUDE.md section 5, Button row); record S18 with it off as well.
`VO` = `Control+Option`; `VO+Command+H` moves to the next heading, `VO+Right Arrow` reads on,
`VO+Space` activates.

| #   | Steps                                                                                                  | Actual announcement | Result |
| --- | ------------------------------------------------------------------------------------------------------ | ------------------- | ------ |
| S1  | `VO+Command+H` to "Example: hero"; `Tab`                                                               |                     |        |
| S2  | `Tab`                                                                                                  |                     |        |
| S3  | `VO+Space`                                                                                             |                     |        |
| S4  | `Right Arrow` ×2, `Up Arrow`, `Down Arrow`, `Left Arrow` (or `VO+Up`/`VO+Down` if VoiceOver interacts) |                     |        |
| S5  | `Tab`; `Page Up`; `Home`                                                                               |                     |        |
| S6  | `Tab`; `Space`; `Right Arrow`                                                                          |                     |        |
| S7  | `Escape`                                                                                               |                     |        |
| S8  | Heading "Example: default"; `Tab`; `Command+A`, type `teal`, `Return`; type `nope`, `Tab`, `Shift+Tab` |                     |        |
| S9  | Heading "Example: alpha"; open the panel; `Tab` to opacity; `Left Arrow` ×3; `Escape`                  |                     |        |
| S10 | Heading "Example: formats"; `Tab` to each field                                                        |                     |        |
| S11 | Heading "Example: inline"; `VO+Right Arrow` through                                                    |                     |        |
| S12 | Heading "Example: swatches"; `VO+Right Arrow` to the swatches                                          |                     |        |
| S13 | Heading "Example: error"; `Tab`                                                                        |                     |        |
| S14 | Heading "Example: states"; `Tab`, then the button and `VO+Space`; `VO+Right Arrow` to the disabled one |                     |        |
| S15 | Heading "Example: form"; `Tab`; `Return`                                                               |                     |        |
| S16 | Heading "Example: rtl"; `Tab` to each, open the first; `Left Arrow`                                    |                     |        |
| S17 | Heading "Baseline"; `VO+Right Arrow` to each                                                           |                     |        |
| S18 | Reload; click "Start here"; `Tab` to "End here" (setting on, then off); count                          |                     |        |
| S19 | n/a (touch only)                                                                                       |                     |        |

Versions tested: macOS \_\_\_, Safari \_\_\_

### VoiceOver + Safari (iOS)

Steps: turn on VoiceOver (Settings, Accessibility, VoiceOver); open the test page in Safari. Swipe
right / left moves between items; double-tap activates; swipe up / down adjusts a slider; the
rotor (two-finger twist) offers Headings and Form controls; a two-finger scrub is Escape.

| #   | Steps                                                                                               | Actual announcement | Result |
| --- | --------------------------------------------------------------------------------------------------- | ------------------- | ------ |
| S1  | Rotor to Headings, "Example: hero"; swipe right to the field                                        |                     |        |
| S2  | Swipe right                                                                                         |                     |        |
| S3  | Double-tap                                                                                          |                     |        |
| S4  | On the square: swipe up ×2 (saturation); swipe right to brightness; swipe up, down; swipe left back |                     |        |
| S5  | Swipe right to hue; swipe up (one step; record it); n/a for Page Up and Home                        |                     |        |
| S6  | Swipe right to the swatches; double-tap "Harbor blue"; swipe right; double-tap "Berry"              |                     |        |
| S7  | Two-finger scrub (Escape)                                                                           |                     |        |
| S8  | Heading "Example: default"; double-tap the field; type `teal`, Return                               |                     |        |
| S9  | Heading "Example: alpha"; open; swipe to opacity; swipe down ×3                                     |                     |        |
| S10 | Heading "Example: formats"; swipe to each field                                                     |                     |        |
| S11 | Heading "Example: inline"; swipe right through                                                      |                     |        |
| S12 | Heading "Example: swatches"; swipe right through the swatches                                       |                     |        |
| S13 | Heading "Example: error"; swipe to the field                                                        |                     |        |
| S14 | Heading "Example: states"; swipe through both; double-tap the read-only button                      |                     |        |
| S15 | Heading "Example: form"; double-tap the field; Return (Go)                                          |                     |        |
| S16 | Heading "Example: rtl"; swipe through; open the first; swipe up on the square                       |                     |        |
| S17 | Heading "Baseline"; swipe to each                                                                   |                     |        |
| S18 | n/a (no Tab)                                                                                        |                     |        |
| S19 | Touch the top half, then the bottom half, of the "Fill" square; swipe up on each                    |                     |        |

Versions tested: iOS \_\_\_, device \_\_\_

## Cross-browser results

<!-- Stage 9 manual pass. Pass / fail / defect link, with notes. Same test page as above. Record
each browser's version under the table. -->

| Check                 | How to check                                                                                                                                                                                     | Chrome | Edge | Firefox | Safari (macOS) | Safari (iOS) |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | ---- | ------- | -------------- | ------------ |
| Rendering             | Every example, light and dark (Theme menu): gradients smooth, thumbs ringed and visible on any color, checkerboards under translucent colors, the checked swatch's ring and check mark           |        |      |         |                |              |
| Panel                 | "default": the panel opens below the field, aligned with its start, above other content; Escape, a click outside, and Tab out close it, focus going back to the button (Escape)                  |        |      |         |                |              |
| Dragging              | "inline": press and drag on the square (mouse, trackpad, touch); the thumb follows, the page doesn't scroll on touch; the hue and opacity thumbs drag                                            |        |      |         |                |              |
| Keys                  | S4–S6 without a screen reader: each key moves what the spec says; Left / Right reversed in "rtl"                                                                                                 |        |      |         |                |              |
| Typing                | "default": type `rgb(0 128 128)`, `hsl(180 100% 25%)`, `teal`, `oklch(0.6 0.1 190)`; each is accepted and rewritten as hex on Enter or Tab                                                       |        |      |         |                |              |
| Eyedropper            | "eyedropper": Chrome and Edge show the button; picking a color anywhere on screen sets it; Escape changes nothing. Firefox and Safari: no button                                                 |        |      |         |                |              |
| Tab order             | S18                                                                                                                                                                                              |        |      |         |                |              |
| Narrow / reflow       | Narrow the window to 320 CSS px, and separately zoom to 200%: nothing scrolls sideways; an open panel scrolls inside itself when the window is short                                             |        |      |         |                |              |
| Forced colors         | Windows: Settings, Accessibility, Contrast themes, pick one. The square, sliders, and swatches keep their colors; edges, rings, focus rings, and the panel use the theme's colors. Others: "n/a" |        |      |         |                |              |
| Reduced motion        | Turn on reduced motion: the panel appears with no fade                                                                                                                                           |        |      |         |                |              |
| Autofill and spelling | The field offers no autofill suggestions and no spelling underline                                                                                                                               |        |      |         |                |              |

Versions tested: Chrome \_\_\_, Edge \_\_\_, Firefox \_\_\_, Safari (macOS) \_\_\_, Safari (iOS)
\_\_\_

Defects and workarounds:

- Chromium logged "The `position-visibility: anchors-visible` value has been deprecated…" from
  `src/internal/anchored-popup.ts`, which every anchored popup shares (found 2026-12-17 on this
  test page; not a picker defect). Fixed the same day: the keyword is chosen with
  `CSS.supports()` (CLAUDE.md section 5, Anchored popups); the page now logs nothing in any
  engine.
