# Theming

This guide expands CLAUDE.md section 4. It does not override it. If anything here seems to
conflict with CLAUDE.md, CLAUDE.md wins: flag the conflict instead of picking a side.

The built-in look is neutral on purpose: plain grays, a blue accent, and small radii, meant to be
legible anywhere and easy to theme. Token values below may still change when a real token source is adopted (see `docs/decisions.md`, decision 6); the names and the
structure are what matter. Browser support statements marked **verify** were not confirmed
when this guide was written (2026-11-11).

## 1. The three token tiers

All tokens are CSS custom properties prefixed `--sta-`.

| Tier      | Purpose                                                                               | Defined in                                   | Example                                                                               |
| --------- | ------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------- |
| Global    | The raw palette and scales. No meaning attached.                                      | `src/tokens/tokens.css`                      | `--sta-color-blue-600`, `--sta-scale-space-8`, `--sta-scale-radius-4`                 |
| Semantic  | A role in the UI, pointing at a global token.                                         | `src/tokens/tokens.css`                      | `--sta-color-action-bg`, `--sta-space-2`, `--sta-radius-md`, `--sta-focus-ring-color` |
| Component | One property of one component. Not given a value by Staple; it is a hook for themers. | Read in `<name>.styles.ts`, set by consumers | `--sta-button-bg`, `--sta-switch-track-bg`                                            |

Global names describe the raw value: colors are `--sta-color-<hue>-<step>`, and the other
scales use a `--sta-scale-` prefix with the step named for its size in px at a 16px root
(`--sta-scale-space-8` is `0.5rem`). Semantic names describe the role and are the only
names components read as fallbacks.

```css
/* src/tokens/tokens.css (excerpt) */
:root {
  /* Global */
  --sta-color-gray-0: #ffffff;
  --sta-color-gray-925: #1c1d20;
  --sta-color-blue-600: #1f5fbf;
  --sta-color-blue-700: #194e9d;
  --sta-scale-space-8: 0.5rem;
  --sta-scale-radius-6: 0.375rem;
  --sta-scale-outline-width-2: 2px;
  --sta-scale-border-width-1: 1px;
  --sta-scale-size-24: 1.5rem;

  /* Semantic */
  --sta-color-action-bg: var(--sta-color-blue-600);
  --sta-color-action-bg-hover: var(--sta-color-blue-700);
  --sta-color-action-fg: var(--sta-color-gray-0);
  --sta-color-text: var(--sta-color-gray-925);
  --sta-space-2: var(--sta-scale-space-8);
  --sta-radius-control: var(--sta-scale-radius-6);
  --sta-focus-ring-width: var(--sta-scale-outline-width-2);
  --sta-border-width: var(--sta-scale-border-width-1);
  --sta-target-size-min: var(--sta-scale-size-24);
}
```

### Semantic tokens available today

The names are stable. Color roles have a light and a dark value (section 2, "Dark theme").

| Group          | Tokens                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Surfaces, text | `--sta-color-surface`, `-surface-raised`, `-surface-hover`, `-surface-inverse`, `-surface-key` (a raised key: a selected tab, Copy Button), `--sta-color-text`, `-text-subtle`, `-text-inverse`                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Borders, color | `--sta-color-border` (controls, 3:1), `--sta-color-border-subtle` (popup edges and dividers)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Primary action | `--sta-color-action-bg`, `--sta-color-action-bg-hover`, `--sta-color-action-bg-pressed`, `--sta-color-action-fg`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Selected item  | `--sta-color-selected-bg`, `--sta-color-selected-fg`; `--sta-indicator-width` for the bar at the item's inline-start edge                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Disabled       | `--sta-color-disabled-bg`, `--sta-color-disabled-fg`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Status tones   | `--sta-color-{info,success,warning,danger}-{bg,fg,border,icon}`: a tinted background, its text, a border (3:1 on the surface), and an icon (3:1 on the background), for alerts. `--sta-color-{neutral,success,warning,danger}-solid-{bg,bg-hover,bg-pressed,fg}`: filled backgrounds and their text (4.5:1), for buttons; neutral is the default button                                                                                                                                                                                                                                                                             |
| Backdrop       | `--sta-color-backdrop`: the dimmed page behind a modal dialog                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Sizes          | `--sta-size-dialog`: the default width of a modal dialog; `--sta-size-meter`: the shortest a meter's bar gets when nothing sizes it; `--sta-size-spinbutton`: the default width of a spinbutton's field; `--sta-size-check`: a checkbox's and a radio's box; `--sta-size-control-min` (40px) and `--sta-size-control-{xs,sm,lg,xl}` (24, 32, 48, 56px): button sizes; `--sta-size-switch-{inline,block,thumb}`: a switch's track and thumb; `--sta-size-grid-min`: the narrowest column `sta-grid--fit` / `--fill` make; `--sta-width-{xs,sm,md,lg,xl}`: 16, 20, 24, 32, 36rem, the widths of `sta-width--*` and `sta-max-width--*` |
| Spacing        | `--sta-space-0`, `-1`, `-2`, `-3`, `-4`, `-5`, `-6`, `-8`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Radius         | By size: `--sta-radius-none`, `-sm`, `-md`, `-lg`, `-full`. By role: `--sta-radius-box` (checkbox, tooltip), `-button` (buttons, and the buttons inside fields), `-control` (fields), `-popup`, `-panel` (Accordion, Alert, Card, Toast), `-tab`                                                                                                                                                                                                                                                                                                                                                                                    |
| Type           | `--sta-font-weight-normal`, `--sta-font-weight-medium` (buttons, field labels, tabs), `--sta-font-weight-strong`; components inherit the page font. For utilities and prose: `--sta-font-size-{xs,sm,md,lg,xl,2xl,3xl}`, `--sta-line-height-{tight,normal,loose}`, `--sta-letter-spacing-{tight,normal,wide}`, `--sta-measure`, `--sta-font-family-code`                                                                                                                                                                                                                                                                            |
| Type roles     | `--sta-type-<role>-{font-size,line-height,font-weight,letter-spacing}` for `display-{lg,md}`, `headline-{lg,md,sm}`, `title-{md,sm}`, `body-{lg,md,sm}`, `label-{md,sm}`, `caption` (section 8). Display and headline sizes are fluid                                                                                                                                                                                                                                                                                                                                                                                               |
| Links          | `--sta-color-link`, `--sta-color-link-visited` (prose links, underlined)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Motion         | `--sta-motion-duration-short`, `--sta-motion-duration-medium`, `--sta-motion-easing`, `--sta-motion-overlay-scale`, `--sta-motion-duration-loop` (section 5)                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Elevation      | `--sta-shadow-raised` (popups, dialogs); `--sta-shadow-control` and `--sta-shadow-control-pressed` (keys: a selected tab; the edge collapses while pressed); `--sta-popup-max-inline-size`, `--sta-popup-max-block-size`                                                                                                                                                                                                                                                                                                                                                                                                            |
| Borders        | `--sta-border-width`: default width for control borders, including transparent borders that only become visible in forced colors (section 6); `--sta-border-width-strong` (2px) for a boundary drawn on one side only (an underlined field)                                                                                                                                                                                                                                                                                                                                                                                         |
| Target size    | `--sta-target-size-min`: minimum inline and block size of any pointer target, 24×24 CSS px (WCAG 2.2 SC 2.5.8, CLAUDE.md 3.6); `--sta-size-control-min`: minimum block size of buttons, text fields, and select and combobox triggers, 40px; see "Target size" below                                                                                                                                                                                                                                                                                                                                                                |
| Focus ring     | `--sta-focus-ring-width`, `--sta-focus-ring-offset`, `--sta-focus-ring-color`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

`src/tokens/tokens.css` is the source of truth; its header lists the computed contrast ratio of
every text/background and non-text pair. Add a semantic token there (and a row here) when a
component needs a role that does not exist yet, rather than reading a global token or a raw
value.

Raw values (hex codes, lengths) live **only** in global tokens. Components read the
component token with a semantic fallback, and nothing else:

```ts
// button.styles.ts
export const styles = css`
  :host {
    display: inline-block;
  }
  :host([hidden]) {
    display: none;
  }
  [part='base'] {
    font: inherit;
    background: var(--sta-button-bg, var(--sta-color-action-bg));
    color: var(--sta-button-fg, var(--sta-color-action-fg));
    padding-block: var(--sta-button-padding-block, var(--sta-space-2));
    border-radius: var(--sta-button-radius, var(--sta-radius-button));
  }
`;
```

Components never reference global tokens directly. Going through a semantic token is what lets
a theme change "the action color" in one place.

Custom properties inherit through shadow boundaries, which is why tokens work as the primary
theming API without any piercing selector.

### Target size

Every interactive part sets a minimum size from a component token that falls back to
`--sta-target-size-min`, so the 24×24 CSS px floor holds even when a themer removes padding.
Buttons, text fields, and select and combobox triggers fall back to the larger
`--sta-size-control-min` (40px) instead, so they line up in a row:

```css
[part='base'] {
  min-inline-size: var(--sta-button-min-size, var(--sta-size-control-min));
  min-block-size: var(--sta-button-min-size, var(--sta-size-control-min));
}
```

A themer may raise the minimum. Lowering it below 24×24 CSS px is the themer's responsibility
under WCAG 2.5.8.

## 2. Theming order: tokens first

**Whole site:** override semantic tokens.

```css
:root {
  --sta-color-action-bg: #0f766e;
  --sta-color-action-bg-hover: #115e59;
}
```

**One component everywhere:** set its component tokens.

```css
sta-button {
  --sta-button-radius: 999px;
}
```

**One area or one instance:** scope by any selector. Inheritance does the rest.

```css
.danger-zone {
  --sta-color-action-bg: #b91c1c;
}
```

**Whole site in a different shape:** the radius role tokens change every component at once.

```css
:root {
  --sta-radius-control: 999px;
  --sta-radius-popup: 1rem;
}
```

Themers own contrast for the values they choose. Staple verifies contrast and 24×24 target
size only for its own defaults (CLAUDE.md section 3.6).

### Dark theme

Staple is light by default. Set `data-sta-theme` on any element to choose the color roles
for that subtree:

| Value      | Effect                                                   |
| ---------- | -------------------------------------------------------- |
| `"light"`  | Light roles (useful to restore light inside a dark area) |
| `"dark"`   | Dark roles                                               |
| `"system"` | Light or dark from the user's `prefers-color-scheme`     |

```html
<html data-sta-theme="system">
  …
</html>
```

Dark is opt-in so that a page which never set a dark background cannot end up with dark
components on a light page. The attribute also sets `color-scheme`, so native controls and
scrollbars inside the subtree match. Staple does not paint the page: set your own background
from `--sta-color-surface` and text from `--sta-color-text` on the themed element.

A theme of your own is the same mechanism: redefine the color role tokens under a selector of
your own, for light and for dark.

```css
[data-sta-theme='dark'] .brand {
  --sta-color-action-bg: #c9a6f2;
  --sta-color-action-fg: #120f16;
}
```

## 3. Then `::part`

Use `::part` when no token covers what you need, such as a property Staple did not expose.

```css
sta-button::part(base) {
  text-transform: uppercase;
  letter-spacing: 0.02em;
}
```

- Every structural shadow element has a part, and the root is always `base`. Parts are public
  API: renaming or removing one is a breaking change that needs a changelog entry.
- `::part()` cannot select descendants of a part (`::part(base) span` is invalid), so parts are
  the full styling surface.
- If a design need keeps coming up via `::part`, consider adding a component token for it.
- Never use selectors that pierce internals. They do not work against shadow DOM, and any
  workaround (for example injecting styles into the shadow root) is unsupported.

## 4. State styling

State is styled from the **host**, in two ways (CLAUDE.md section 4):

**Host attributes** for public, reflected properties such as `disabled` and `checked`, where
native HTML also reflects.

```css
:host([disabled]) [part='base'] {
  cursor: not-allowed;
  opacity: var(--sta-button-disabled-opacity, var(--sta-opacity-disabled));
}
```

**Custom states** (`internals.states` and `:state()`) for state that is not an attribute, such
as `indeterminate` or a transient `pressed`.

```ts
// component
private internals = this.attachInternals();
updated() {
  this.checked ? this.internals.states.add('checked') : this.internals.states.delete('checked');
}
```

```css
/* inside the component */
:host(:state(checked)) [part='control'] {
  background: var(--sta-checkbox-checked-bg, var(--sta-color-action-bg));
}

/* from outside, by a themer */
sta-checkbox:state(checked)::part(control) {
  border-radius: 2px;
}
```

`CustomStateSet` with the `:state()` syntax works in current Chrome, Edge, Firefox, and
Safari, but **verify** minimum versions; older Chromium shipped a `:--name` syntax that Staple
does not use.

Interaction states use pseudo-classes on the part:

| State          | Selector                                                  |
| -------------- | --------------------------------------------------------- |
| Hover          | `[part='base']:hover`                                     |
| Active         | `[part='base']:active`                                    |
| Focus          | `[part='base']:focus-visible` (never `:focus` alone)      |
| Disabled       | `:host([disabled])`, or `[part='base']:disabled` (below)  |
| Pattern states | `:host([checked])`, `:host([open])`, `:host(:state(...))` |

For a component that renders a native element (Branch A in `docs/guides/shadow-dom-a11y.md`), style
the disabled state with `:disabled` on that element rather than `:host([disabled])`. The inner
element is also disabled by an ancestor `<fieldset disabled>`, which does not set the host's
`disabled` attribute, so `:host([disabled])` would miss that case.

Focus indicator, using `outline` (which survives forced-colors mode, see section 6), with every
value from a token:

```css
[part='base']:focus-visible {
  outline-style: solid;
  outline-width: var(--sta-button-focus-ring-width, var(--sta-focus-ring-width));
  outline-color: var(--sta-button-focus-ring-color, var(--sta-focus-ring-color));
  outline-offset: var(--sta-button-focus-ring-offset, var(--sta-focus-ring-offset));
}
```

Wrap hover styles in `@media (hover: hover)` only when a sticky hover state would mislead on
touch devices.

## 5. Reduced motion

CLAUDE.md section 3.6 requires `prefers-reduced-motion` support.

Motion in Staple answers a user action (a toggle, a hover); nothing moves on its own, except the
two exceptions below.

- Durations live in tokens set in `tokens.css`, so one media query covers every component.
  Components read them directly, or through a component duration token that falls back to them
  (an overlay's, below, or Drawer's), and list the animated properties in `transition-property`
  with a single `transition-duration`.
- **Overlays fade and scale** as they appear and go: Tooltip, Popover, Select's and Combobox's
  lists, Menu Button's and Menubar's menus (`--sta-motion-duration-short`), and Dialog, Alert
  Dialog, and Command Palette (`--sta-motion-duration-medium`, with the backdrop fading too).
  They grow from `--sta-motion-overlay-scale` (0.96; 1 under reduced motion) as they fade in, and
  shrink back as they fade out. Each has a `--sta-<component>-motion-duration` token. The closing
  fade needs `overlay` and `display` transitions: Chromium runs it, WebKit for all but the last
  overlay, Firefox not at all (the overlay goes at once). Drawer slides instead, and Toast keeps
  its own motion.

```css
/* src/tokens/tokens.css */
:root {
  --sta-motion-duration-short: var(--sta-scale-duration-120); /* colors */
  --sta-motion-duration-medium: var(--sta-scale-duration-200); /* movement, drawing */
  --sta-motion-easing: var(--sta-scale-easing-out);
  --sta-motion-overlay-scale: var(--sta-scale-zoom-96); /* overlays grow from this */
}
@media (prefers-reduced-motion: reduce) {
  :root {
    --sta-motion-duration-short: var(--sta-scale-duration-0);
    --sta-motion-duration-medium: var(--sta-scale-duration-0);
    --sta-motion-overlay-scale: var(--sta-scale-zoom-100);
  }
}
```

- **One exception moves on its own: an indeterminate Progress** (progress.spec.md, decision H).
  Its loop reads `--sta-motion-duration-loop` (1.5s) through `--sta-progress-duration`,
  which reduced motion doesn't zero: under `prefers-reduced-motion: reduce` the component stops
  the movement and fades its segment in and out instead (WCAG 2.2.2 counts a loading indicator as
  essential while nothing else can happen; remove it when loading ends).
- **A second exception: a badge's attention motion** (badge.spec.md, decision G, approved
  2026-12-07). Badge's pulse and bounce (`attention`) move because the page asks them to, not
  on a user action. They read `--sta-motion-duration-loop`, run three times (4.5s), and stop,
  so they need no pause control (WCAG 2.2.2). Under `prefers-reduced-motion: reduce` neither
  moves nor scales: both fade a ring in and out in place, three times.
- Reduced motion uses `0s`, so nothing transitions at all and tests can assert
  `transitionDuration` is `0s`. No component waits for `transitionend`; one that ever does must
  not depend on it firing.
- Motion that would otherwise run on page load is gated to user interaction. Checkbox draws its
  checkmark from `@starting-style` only while hovered or focused.
- Reduce movement, not meaning: a fade or color change may stay; sliding, scaling, and
  parallax should go.
- Components that animate in JavaScript also check
  `matchMedia('(prefers-reduced-motion: reduce)')` and listen for changes.

## 6. Forced colors

In forced-colors mode (for example Windows Contrast themes) the browser replaces colors with
the user's palette.

- Color properties (`color`, `background-color`, `border-color`, `outline-color`, `fill`,
  `stroke`, ...) are forced; `box-shadow` and `text-shadow` compute to `none`
  ([CSS Color Adjustment Level 1](https://www.w3.org/TR/css-color-adjust-1/)).
- The `forced-colors` media feature is Baseline widely available since September 2022
  ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors)).

### Rules

1. **Tweak, do not redesign.** MDN: authors "should not be using the forced-colors media
   feature to create a separate design"; it is for "small tweaks to improve usability or
   legibility".
2. **Use system colors, through component tokens.** CLAUDE.md section 4 treats system colors as
   the user's palette, not raw values. Inside `@media (forced-colors: active)`, set component
   tokens to system colors; normal rules keep reading tokens. This is the pattern Adobe
   Spectrum CSS uses
   ([checkbox source](https://github.com/adobe/spectrum-css/blob/main/components/checkbox/index.css)).

```css
/* switch.styles.ts */
@media (forced-colors: active) {
  :host {
    --sta-switch-track-border: ButtonBorder;
    --sta-switch-thumb-bg: ButtonText;
    --sta-switch-checked-bg: Highlight;
    --sta-switch-disabled-color: GrayText;
  }
}
[part='track'] {
  border-style: solid;
  border-width: var(--sta-switch-track-border-width, var(--sta-border-width));
  border-color: var(--sta-switch-track-border, transparent);
}
```

3. **Host-role components need explicit system colors.** "User agents choose system colors
   based on native element semantics, not on added ARIA roles" (MDN). A Branch B component
   (see `docs/guides/shadow-dom-a11y.md`) such as Switch or Tab does not get `ButtonText` /
   `ButtonFace` automatically, so set them.
4. **Never carry state in `box-shadow` or background alone.** Shadows disappear and
   backgrounds are flattened. Add a transparent border, sized by `--sta-border-width`, that
   becomes visible in forced colors, and show checked/selected with `Highlight` or
   `SelectedItem`. Button does this: `--sta-button-border-color` is `transparent` normally
   and `ButtonBorder` in forced colors, and a pressed toggle uses `Highlight` / `HighlightText`
   there, because its inner-ring `box-shadow` is removed
   ([Microsoft Edge blog](https://blogs.windows.com/msedgedev/2020/09/17/styling-for-windows-high-contrast-with-new-standards-for-forced-colors/)).
5. **Focus rings use `outline`,** not `box-shadow`, so they survive (same source).
6. **`forced-color-adjust: none` only when we set every color ourselves** on that element:
   "Authors should only use this value when they are themselves adjusting the colors"
   (CSS Color Adjustment Level 1). It also removes text backplates.
7. **Use current keywords:** `Canvas`/`CanvasText`, `ButtonFace`/`ButtonText`/`ButtonBorder`,
   `Field`/`FieldText`, `Highlight`/`HighlightText`, `SelectedItem`/`SelectedItemText`,
   `GrayText`, `LinkText`. Not the deprecated ones such as `Window` or `ThreeDFace`
   ([MDN system-color](https://developer.mozilla.org/en-US/docs/Web/CSS/system-color)).
   `SelectedItem` / `SelectedItemText` support: **verify**.
8. **SVG icons:** use `fill: currentColor` so icons follow the forced text color.

Test with forced colors emulated in Chromium DevTools and with a Windows Contrast theme. Record
results in the spec.

## 7. RTL

- **Logical properties only** (CLAUDE.md section 4): `margin-inline-start`, `padding-block`,
  `inset-inline-end`, `border-start-start-radius`, `inline-size`, `text-align: start`.
  These flip automatically with `dir`.
- **Direction is inherited** from the page (`dir="rtl"` on `<html>` or an ancestor). Shadow
  content inherits it; components do not take a `dir` prop.
- **Things logical properties cannot flip:** transforms, directional icons (chevrons, arrows),
  and gradients. Use `:host(:dir(rtl))`:

```css
:host(:dir(rtl)) [part='chevron'] {
  transform: scaleX(-1);
}
```

`:dir()` support in all target engines: **verify**. Fallback: `:host-context([dir='rtl'])`
is not supported in every engine (**verify**), so do not rely on it.

- **Switch thumb movement:** animate `inset-inline-start` (or translate by a value whose sign
  is set from a direction-aware token) rather than `translateX` with a fixed sign.
- **Keyboard:** in horizontal composite widgets (Tabs, Menu Button with horizontal layout),
  whether Left/Right arrow meaning should flip in RTL is defined per pattern in the
  component spec. Read direction with `getComputedStyle(this).direction` at key time.
- Test every component with `dir="rtl"` in all three engines and include an RTL example in the
  docs page.

## 8. Type roles and variants

### Type roles

A role bundles size, line height, weight, and letter spacing (`--sta-type-body-md-font-size`,
`-line-height`, `-font-weight`, `-letter-spacing`). Page text uses them through the
`sta-type--<role>` utilities. Components keep inheriting the page's font for control text and use
roles only for secondary text (hints, errors, counts, tooltips), through component tokens
(CLAUDE.md section 4). Full scale and rules: `docs/text-field-type-variant.plan.md`, section 2.

Roles point at the semantic steps (`--sta-font-size-lg`, `--sta-font-weight-strong`), and
`var()` resolves where a property is declared. So a theme that sets a step **on `:root`** changes
every role that uses it, but setting a step on a nested element doesn't reach the roles. To
restyle a role in one area, set the role token there:

```css
:root {
  --sta-font-weight-strong: 700; /* every strong role */
}
.marketing {
  --sta-type-display-lg-font-size: 4rem; /* one role, one area */
}
```

The same holds for every semantic token that points at a global one: override the semantic token
where you want the change, not the global step under it.

### Variants

A `variant` attribute changes appearance only (CLAUDE.md section 6). Each non-default value is a
`:host([variant='…'])` block that sets tokens, so state rules are written once. Themers restyle a
variant with its component tokens (`--sta-input-filled-bg`, `--sta-input-underline-width`),
never by restating states under `::part()`.

## 9. Styling checklist (Stage 6)

- [ ] Only tokens in styles; system colors appear only as token values inside
      `@media (forced-colors: active)`
- [ ] Every structural element has a documented `part`; root is `base`
- [ ] `:host` sets `display` and honors `[hidden]`; font inherited
- [ ] Hover, focus-visible, active, disabled, and pattern states all styled
- [ ] Focus ring uses `outline`, 3:1 contrast
- [ ] Targets at least 24×24 CSS px, via a `--sta-<name>-min-size` token falling back to
      `--sta-target-size-min`
- [ ] Forced colors, reduced motion, RTL, and 200% zoom checked
- [ ] Every component token documented with `@cssprop`
