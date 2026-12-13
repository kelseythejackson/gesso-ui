import { css } from 'lit';

/**
 * Styles for gs-button. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values
 * inside the forced-colors block. Logical properties only.
 *
 * Variants (decision 11): each sets private `--_gs-button-tone-*` properties to its solid
 * tone tokens (default: neutral, the dark button; primary: the action color; success, warning,
 * danger: the status hues), so the component tokens (`--gs-button-bg`, ...) still win.
 *
 * Sizes (decision 12): each sets private `--_gs-button-size-*` properties (block size, inline
 * and block padding, gap, font size). `m` (the default) is 40px and inherits the page's font size;
 * `small`, `medium`, and `large` are the same as `s`, `m`, and `l`. `xs` is the 24px target floor.
 * The text's line height is the label role's (`--gs-type-label-md-line-height`, 1.25), not
 * the page's, as a native button resets it: an inherited body line height (1.65 on the docs site)
 * made `xs` 30px and `s` 33px. `xs` has no block padding, so its 12px text fits in 24px.
 *
 * Shape: flat, with no shadow by default (`--gs-button-shadow` and
 * `--gs-button-shadow-active` are hooks for themes that want one). Hover, pressed, and
 * disabled each change the background, and a pressed toggle also turns its border into an inner
 * ring, so state is not color alone. The minimum block size comes from the size
 * (`--gs-size-control-min`, 40px, at `m`), so a default button lines up with text fields.
 *
 * Motion: background, border, text colors, and the shadow ease over
 * `--gs-motion-duration-short`. The motion tokens are 0s under prefers-reduced-motion
 * (src/tokens/tokens.css).
 */
export const styles = css`
  :host {
    display: inline-block;
    --_gs-button-tone-bg: var(--gs-color-neutral-solid-bg);
    --_gs-button-tone-bg-hover: var(--gs-color-neutral-solid-bg-hover);
    --_gs-button-tone-bg-pressed: var(--gs-color-neutral-solid-bg-pressed);
    --_gs-button-tone-fg: var(--gs-color-neutral-solid-fg);
    /* Pressed toggle text and the :active fill: the variant's, unless the quiet look sets them. */
    --_gs-button-tone-fg-pressed: var(--gs-button-fg, var(--_gs-button-tone-fg));
    --_gs-button-tone-bg-active: var(--_gs-button-tone-bg-pressed);
    --_gs-button-size-block: var(--gs-size-control-min);
    --_gs-button-size-padding-inline: var(--gs-space-4);
    --_gs-button-size-padding-block: var(--gs-space-1);
    --_gs-button-size-gap: var(--gs-space-2);
    /* initial at m: the var() below is then invalid, so font-size inherits the page's. */
    --_gs-button-size-font-size: initial;
  }

  :host([variant='primary']) {
    --_gs-button-tone-bg: var(--gs-color-action-bg);
    --_gs-button-tone-bg-hover: var(--gs-color-action-bg-hover);
    --_gs-button-tone-bg-pressed: var(--gs-color-action-bg-pressed);
    --_gs-button-tone-fg: var(--gs-color-action-fg);
  }

  :host([variant='success']) {
    --_gs-button-tone-bg: var(--gs-color-success-solid-bg);
    --_gs-button-tone-bg-hover: var(--gs-color-success-solid-bg-hover);
    --_gs-button-tone-bg-pressed: var(--gs-color-success-solid-bg-pressed);
    --_gs-button-tone-fg: var(--gs-color-success-solid-fg);
  }

  :host([variant='warning']) {
    --_gs-button-tone-bg: var(--gs-color-warning-solid-bg);
    --_gs-button-tone-bg-hover: var(--gs-color-warning-solid-bg-hover);
    --_gs-button-tone-bg-pressed: var(--gs-color-warning-solid-bg-pressed);
    --_gs-button-tone-fg: var(--gs-color-warning-solid-fg);
  }

  :host([variant='danger']) {
    --_gs-button-tone-bg: var(--gs-color-danger-solid-bg);
    --_gs-button-tone-bg-hover: var(--gs-color-danger-solid-bg-hover);
    --_gs-button-tone-bg-pressed: var(--gs-color-danger-solid-bg-pressed);
    --_gs-button-tone-fg: var(--gs-color-danger-solid-fg);
  }

  /*
   * Quiet (toolbar.spec.md decision M): a button with no variant inside a <gs-toolbar> (the
   * toolbar hook sets :state(in-toolbar)). No fill at rest, the hover background on hover, a
   * pressed toggle in the solid action colors (decision N), icons in the subtle text color. An
   * explicit variant keeps its own look. Declared before the sizes so a size attribute wins.
   */
  :host(:state(in-toolbar):not([variant])) {
    --_gs-button-tone-bg: transparent;
    --_gs-button-tone-bg-hover: var(--gs-color-surface-hover);
    --_gs-button-tone-bg-active: var(--gs-color-border-subtle);
    --_gs-button-tone-bg-pressed: var(--gs-color-action-bg);
    --_gs-button-tone-fg: var(--gs-color-text);
    --_gs-button-tone-fg-pressed: var(--gs-color-action-fg);
    --_gs-button-size-padding-inline: var(--gs-space-3);
  }

  :host([size='xs']) {
    --_gs-button-size-block: var(--gs-size-control-xs);
    --_gs-button-size-padding-inline: var(--gs-space-2);
    /* 12px text at a 1.25 line height and a 1px border leave no room for padding in 24px. */
    --_gs-button-size-padding-block: var(--gs-space-0);
    --_gs-button-size-gap: var(--gs-space-1);
    --_gs-button-size-font-size: var(--gs-font-size-xs);
  }

  :host([size='s']),
  :host([size='small']) {
    --_gs-button-size-block: var(--gs-size-control-sm);
    --_gs-button-size-padding-inline: var(--gs-space-3);
    --_gs-button-size-gap: var(--gs-space-1);
    --_gs-button-size-font-size: var(--gs-font-size-sm);
  }

  :host([size='l']),
  :host([size='large']) {
    --_gs-button-size-block: var(--gs-size-control-lg);
    --_gs-button-size-padding-inline: var(--gs-space-5);
    --_gs-button-size-font-size: var(--gs-font-size-lg);
  }

  :host([size='xl']) {
    --_gs-button-size-block: var(--gs-size-control-xl);
    --_gs-button-size-padding-inline: var(--gs-space-6);
    --_gs-button-size-gap: var(--gs-space-3);
    --_gs-button-size-font-size: var(--gs-font-size-xl);
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--gs-button-gap, var(--_gs-button-size-gap));
    box-sizing: border-box;
    min-inline-size: var(--gs-button-min-size, var(--_gs-button-size-block));
    min-block-size: var(--gs-button-min-size, var(--_gs-button-size-block));
    margin: var(--gs-space-0);
    padding-block: var(--gs-button-padding-block, var(--_gs-button-size-padding-block));
    padding-inline: var(--gs-button-padding-inline, var(--_gs-button-size-padding-inline));
    border-width: var(--gs-button-border-width, var(--gs-border-width));
    border-style: solid;
    border-color: var(--gs-button-border-color, transparent);
    border-radius: var(--gs-button-radius, var(--gs-radius-button));
    background-color: var(--gs-button-bg, var(--_gs-button-tone-bg));
    box-shadow: var(--gs-button-shadow, none);
    color: var(--gs-button-fg, var(--_gs-button-tone-fg));
    font: inherit;
    font-size: var(--gs-button-font-size, var(--_gs-button-size-font-size));
    line-height: var(--gs-button-line-height, var(--gs-type-label-md-line-height));
    font-weight: var(--gs-button-font-weight, var(--gs-font-weight-medium));
    letter-spacing: inherit;
    text-align: center;
    cursor: pointer;
    transition-property: background-color, border-color, color, box-shadow;
    transition-duration: var(--gs-motion-duration-short);
    transition-timing-function: var(--gs-motion-easing);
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
    border-radius: var(--gs-radius-full);
  }

  /* Hover only on devices that hover, so touch does not leave a sticky hover color. */
  @media (hover: hover) {
    [part='base']:hover {
      background-color: var(--gs-button-bg-hover, var(--_gs-button-tone-bg-hover));
    }
  }

  [part='base']:active {
    background-color: var(--gs-button-bg-active, var(--_gs-button-tone-bg-active));
    box-shadow: var(--gs-button-shadow-active, none);
  }

  /* Pressed toggle: the pressed background and an inner ring (the border, which every button has
     at the same width, so nothing moves), so state is not color alone. */
  :host([toggle][pressed]) [part='base'] {
    border-color: var(--gs-button-border-color-pressed, var(--_gs-button-tone-fg));
    background-color: var(--gs-button-bg-pressed, var(--_gs-button-tone-bg-pressed));
    box-shadow: var(--gs-button-shadow-active, none);
    color: var(--gs-button-fg-pressed, var(--_gs-button-tone-fg-pressed));
  }

  /* A quiet pressed toggle is a solid fill: its ring is the fill's own color (no inner ring). */
  :host(:state(in-toolbar):not([variant])[toggle][pressed]) [part='base'] {
    border-color: var(--gs-button-border-color-pressed, var(--_gs-button-tone-bg-pressed));
  }

  /* Quiet icons (the start and end slots) are the subtle text color, except on a pressed fill and
     when disabled, where they follow the text. */
  :host(:state(in-toolbar):not([variant]):not([toggle][pressed]))
    [part='base']:not(:disabled)
    :is([part='start'], [part='end']) {
    color: var(--gs-color-text-subtle);
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  [part='base']:focus-visible {
    outline-style: solid;
    outline-width: var(--gs-button-focus-ring-width, var(--gs-focus-ring-width));
    outline-color: var(--gs-button-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: var(--gs-button-focus-ring-offset, var(--gs-focus-ring-offset));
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
    background-color: var(--gs-button-bg-disabled, var(--gs-color-disabled-bg));
    color: var(--gs-button-fg-disabled, var(--gs-color-disabled-fg));
    box-shadow: none;
    cursor: not-allowed;
  }

  :host([toggle][pressed]) [part='base']:disabled {
    border-color: var(--gs-button-fg-disabled, var(--gs-color-disabled-fg));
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
      --gs-button-border-color: ButtonBorder;
      --gs-button-bg-disabled: ButtonFace;
      --gs-button-fg-disabled: GrayText;
    }

    [part='base'],
    :host([toggle][pressed]) [part='base'] {
      box-shadow: none;
    }

    :host([toggle][pressed]) {
      --gs-button-bg-pressed: Highlight;
      --gs-button-fg: HighlightText;
      --gs-button-fg-pressed: HighlightText;
    }

    /* Quiet icons follow the forced text color. */
    :host(:state(in-toolbar)) [part='base'] :is([part='start'], [part='end']) {
      color: inherit;
    }
  }
`;
