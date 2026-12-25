import { css } from 'lit';

/**
 * Styles for sta-button. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values
 * inside the forced-colors block. Logical properties only.
 *
 * Variants (decision 11): each sets private `--_sta-button-tone-*` properties to its solid
 * tone tokens (default: neutral, the dark button; primary: the action color; success, warning,
 * danger: the status hues), so the component tokens (`--sta-button-bg`, ...) still win.
 *
 * Sizes (decision 12): each sets private `--_sta-button-size-*` properties (block size, inline
 * and block padding, gap, font size). `m` (the default) is 40px and inherits the page's font size;
 * `small`, `medium`, and `large` are the same as `s`, `m`, and `l`. `xs` is the 24px target floor.
 * The text's line height is the label role's (`--sta-type-label-md-line-height`, 1.25), not
 * the page's, as a native button resets it: an inherited body line height (1.65 on the docs site)
 * made `xs` 30px and `s` 33px. `xs` has no block padding, so its 12px text fits in 24px.
 *
 * Shape: flat, with no shadow by default (`--sta-button-shadow` and
 * `--sta-button-shadow-active` are hooks for themes that want one). Hover, pressed, and
 * disabled each change the background, and a pressed toggle also turns its border into an inner
 * ring, so state is not color alone. The minimum block size comes from the size
 * (`--sta-size-control-min`, 40px, at `m`), so a default button lines up with text fields.
 *
 * Motion: background, border, text colors, and the shadow ease over
 * `--sta-motion-duration-short`. The motion tokens are 0s under prefers-reduced-motion
 * (src/tokens/tokens.css).
 */
export const styles = css`
  :host {
    display: inline-block;
    --_sta-button-tone-bg: var(--sta-color-neutral-solid-bg);
    --_sta-button-tone-bg-hover: var(--sta-color-neutral-solid-bg-hover);
    --_sta-button-tone-bg-pressed: var(--sta-color-neutral-solid-bg-pressed);
    --_sta-button-tone-fg: var(--sta-color-neutral-solid-fg);
    /* Pressed toggle text and the :active fill: the variant's, unless the quiet look sets them. */
    --_sta-button-tone-fg-pressed: var(--sta-button-fg, var(--_sta-button-tone-fg));
    --_sta-button-tone-bg-active: var(--_sta-button-tone-bg-pressed);
    --_sta-button-size-block: var(--sta-size-control-min);
    --_sta-button-size-padding-inline: var(--sta-space-4);
    --_sta-button-size-padding-block: var(--sta-space-1);
    --_sta-button-size-gap: var(--sta-space-2);
    /* initial at m: the var() below is then invalid, so font-size inherits the page's. */
    --_sta-button-size-font-size: initial;
  }

  :host([variant='primary']) {
    --_sta-button-tone-bg: var(--sta-color-action-bg);
    --_sta-button-tone-bg-hover: var(--sta-color-action-bg-hover);
    --_sta-button-tone-bg-pressed: var(--sta-color-action-bg-pressed);
    --_sta-button-tone-fg: var(--sta-color-action-fg);
  }

  :host([variant='success']) {
    --_sta-button-tone-bg: var(--sta-color-success-solid-bg);
    --_sta-button-tone-bg-hover: var(--sta-color-success-solid-bg-hover);
    --_sta-button-tone-bg-pressed: var(--sta-color-success-solid-bg-pressed);
    --_sta-button-tone-fg: var(--sta-color-success-solid-fg);
  }

  :host([variant='warning']) {
    --_sta-button-tone-bg: var(--sta-color-warning-solid-bg);
    --_sta-button-tone-bg-hover: var(--sta-color-warning-solid-bg-hover);
    --_sta-button-tone-bg-pressed: var(--sta-color-warning-solid-bg-pressed);
    --_sta-button-tone-fg: var(--sta-color-warning-solid-fg);
  }

  :host([variant='danger']) {
    --_sta-button-tone-bg: var(--sta-color-danger-solid-bg);
    --_sta-button-tone-bg-hover: var(--sta-color-danger-solid-bg-hover);
    --_sta-button-tone-bg-pressed: var(--sta-color-danger-solid-bg-pressed);
    --_sta-button-tone-fg: var(--sta-color-danger-solid-fg);
  }

  /*
   * Quiet (toolbar.spec.md decision M): a button with no variant inside a <sta-toolbar> (the
   * toolbar hook sets :state(in-toolbar)). No fill at rest, the hover background on hover, a
   * pressed toggle in the solid action colors (decision N), icons in the subtle text color. An
   * explicit variant keeps its own look. Declared before the sizes so a size attribute wins.
   */
  :host(:state(in-toolbar):not([variant])) {
    --_sta-button-tone-bg: transparent;
    --_sta-button-tone-bg-hover: var(--sta-color-surface-hover);
    --_sta-button-tone-bg-active: var(--sta-color-border-subtle);
    --_sta-button-tone-bg-pressed: var(--sta-color-action-bg);
    --_sta-button-tone-fg: var(--sta-color-text);
    --_sta-button-tone-fg-pressed: var(--sta-color-action-fg);
    --_sta-button-size-padding-inline: var(--sta-space-3);
  }

  :host([size='xs']) {
    --_sta-button-size-block: var(--sta-size-control-xs);
    --_sta-button-size-padding-inline: var(--sta-space-2);
    /* 12px text at a 1.25 line height and a 1px border leave no room for padding in 24px. */
    --_sta-button-size-padding-block: var(--sta-space-0);
    --_sta-button-size-gap: var(--sta-space-1);
    --_sta-button-size-font-size: var(--sta-font-size-xs);
  }

  :host([size='s']),
  :host([size='small']) {
    --_sta-button-size-block: var(--sta-size-control-sm);
    --_sta-button-size-padding-inline: var(--sta-space-3);
    --_sta-button-size-gap: var(--sta-space-1);
    --_sta-button-size-font-size: var(--sta-font-size-sm);
  }

  :host([size='l']),
  :host([size='large']) {
    --_sta-button-size-block: var(--sta-size-control-lg);
    --_sta-button-size-padding-inline: var(--sta-space-5);
    --_sta-button-size-font-size: var(--sta-font-size-lg);
  }

  :host([size='xl']) {
    --_sta-button-size-block: var(--sta-size-control-xl);
    --_sta-button-size-padding-inline: var(--sta-space-6);
    --_sta-button-size-gap: var(--sta-space-3);
    --_sta-button-size-font-size: var(--sta-font-size-xl);
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--sta-button-gap, var(--_sta-button-size-gap));
    box-sizing: border-box;
    min-inline-size: var(--sta-button-min-size, var(--_sta-button-size-block));
    min-block-size: var(--sta-button-min-size, var(--_sta-button-size-block));
    margin: var(--sta-space-0);
    padding-block: var(--sta-button-padding-block, var(--_sta-button-size-padding-block));
    padding-inline: var(--sta-button-padding-inline, var(--_sta-button-size-padding-inline));
    border-width: var(--sta-button-border-width, var(--sta-border-width));
    border-style: solid;
    border-color: var(--sta-button-border-color, transparent);
    border-radius: var(--sta-button-radius, var(--sta-radius-button));
    background-color: var(--sta-button-bg, var(--_sta-button-tone-bg));
    box-shadow: var(--sta-button-shadow, none);
    color: var(--sta-button-fg, var(--_sta-button-tone-fg));
    font: inherit;
    font-size: var(--sta-button-font-size, var(--_sta-button-size-font-size));
    line-height: var(--sta-button-line-height, var(--sta-type-label-md-line-height));
    font-weight: var(--sta-button-font-weight, var(--sta-font-weight-medium));
    letter-spacing: inherit;
    text-align: center;
    cursor: pointer;
    transition-property: background-color, border-color, color, box-shadow;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  [part='start'],
  [part='label'],
  [part='end'] {
    display: inline-flex;
    align-items: center;
  }

  [part='start'][hidden],
  [part='end'][hidden] {
    display: none;
  }

  /* Pill: fully rounded ends, whatever the radius token says (the attribute is the explicit
     request). */
  :host([pill]) [part='base'] {
    border-radius: var(--sta-radius-full);
  }

  /* Hover only on devices that hover, so touch does not leave a sticky hover color. */
  @media (hover: hover) {
    [part='base']:hover {
      background-color: var(--sta-button-bg-hover, var(--_sta-button-tone-bg-hover));
    }
  }

  [part='base']:active {
    background-color: var(--sta-button-bg-active, var(--_sta-button-tone-bg-active));
    box-shadow: var(--sta-button-shadow-active, none);
  }

  /* Pressed toggle: the pressed background and an inner ring (the border, which every button has
     at the same width, so nothing moves), so state is not color alone. */
  :host([toggle][pressed]) [part='base'] {
    border-color: var(--sta-button-border-color-pressed, var(--_sta-button-tone-fg));
    background-color: var(--sta-button-bg-pressed, var(--_sta-button-tone-bg-pressed));
    box-shadow: var(--sta-button-shadow-active, none);
    color: var(--sta-button-fg-pressed, var(--_sta-button-tone-fg-pressed));
  }

  /* A quiet pressed toggle is a solid fill: its ring is the fill's own color (no inner ring). */
  :host(:state(in-toolbar):not([variant])[toggle][pressed]) [part='base'] {
    border-color: var(--sta-button-border-color-pressed, var(--_sta-button-tone-bg-pressed));
  }

  /* Quiet icons (the start and end slots) are the subtle text color, except on a pressed fill and
     when disabled, where they follow the text. */
  :host(:state(in-toolbar):not([variant]):not([toggle][pressed]))
    [part='base']:not(:disabled)
    :is([part='start'], [part='end']) {
    color: var(--sta-color-text-subtle);
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  [part='base']:focus-visible {
    outline-style: solid;
    outline-width: var(--sta-button-focus-ring-width, var(--sta-focus-ring-width));
    outline-color: var(--sta-button-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-button-focus-ring-offset, var(--sta-focus-ring-offset));
  }

  [part='base']:focus:not(:focus-visible) {
    outline-style: none;
  }

  /* Disabled: own attribute or a disabled ancestor (the inner button carries both). The second
     selector outranks the pressed rule above (0,4,0), so a disabled pressed toggle looks disabled
     instead of showing the pressed fill under disabled text (1.19:1, found in the 2026-12-05
     audit). It keeps its inner ring, in the disabled text color, so pressed still shows. */
  [part='base']:disabled,
  :host([toggle][pressed]) [part='base']:disabled {
    background-color: var(--sta-button-bg-disabled, var(--sta-color-disabled-bg));
    color: var(--sta-button-fg-disabled, var(--sta-color-disabled-fg));
    box-shadow: none;
    cursor: not-allowed;
  }

  :host([toggle][pressed]) [part='base']:disabled {
    border-color: var(--sta-button-fg-disabled, var(--sta-color-disabled-fg));
  }

  /*
   * Forced colors: the native button already gets ButtonText / ButtonFace. Give it a visible
   * edge, show pressed with Highlight, and use GrayText on ButtonFace for disabled (a disabled
 * pressed toggle too, with a GrayText ring, not Highlight). System colors are set only
   * as token values (CLAUDE.md section 4). The key shadow is removed directly, not through a
   * token an author can override (CLAUDE.md section 5, Forced colors row).
   */
  @media (forced-colors: active) {
    :host {
      --sta-button-border-color: ButtonBorder;
      --sta-button-bg-disabled: ButtonFace;
      --sta-button-fg-disabled: GrayText;
    }

    [part='base'],
    :host([toggle][pressed]) [part='base'] {
      box-shadow: none;
    }

    :host([toggle][pressed]) {
      --sta-button-bg-pressed: Highlight;
      --sta-button-fg: HighlightText;
      --sta-button-fg-pressed: HighlightText;
    }

    /* Quiet icons follow the forced text color. */
    :host(:state(in-toolbar)) [part='base'] :is([part='start'], [part='end']) {
      color: inherit;
    }
  }
`;
