import { css } from 'lit';

/**
 * Styles for sta-copy-button. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values inside
 * the forced-colors block. Logical properties only, so the icon and label mirror in RTL.
 *
 * Look (spec decision 1): quiet, because copying is almost always a secondary action: a flat
 * key on `--sta-color-surface-key` with a subtle edge and no shadow by default. It keeps its compact size (it often sits in a code block), not Button's 40px.
 * Icon-only buttons are square.
 *
 * State (decision 2): the icon's shape shows the result (copy, check, alert), never a color, so
 * it survives grayscale themes and forced colors. The status text is visually hidden; authors
 * can show it with `::part(status)`.
 *
 * In a toolbar (toolbar.spec.md decision M, extended to Copy Button 2026-12-08): the toolbar's
 * hook sets :state(in-toolbar), and the button is quiet like Button there: no fill or edge at
 * rest, the hover background on hover, 40px tall to line up with its neighbors, and the icon after
 * the label in the subtle text color. Private `--_sta-copy-button-*` properties carry the
 * defaults, so the component tokens still win.
 *
 * Motion: colors ease, and the success or error icon fades in, over
 * `--sta-motion-duration-short`, which is 0s under prefers-reduced-motion.
 */
export const styles = css`
  :host {
    display: inline-block;
    --_sta-copy-button-bg: var(--sta-color-surface-key);
    --_sta-copy-button-border-color: var(--sta-color-border-subtle);
    --_sta-copy-button-min-size: var(--sta-target-size-min);
  }

  :host(:state(in-toolbar)) {
    --_sta-copy-button-bg: transparent;
    --_sta-copy-button-border-color: transparent;
    --_sta-copy-button-min-size: var(--sta-size-control-min);
  }

  /* Quiet: the icon follows the label, as the toolbar's Buttons (drawn order only; it is
     aria-hidden), in the subtle text color unless disabled. */
  :host(:state(in-toolbar)) [part='icon'] {
    order: 1;
  }

  :host(:state(in-toolbar)) [part='base']:not(:disabled) [part='icon'] {
    color: var(--sta-color-text-subtle);
  }

  [part='base'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--sta-copy-button-gap, var(--sta-space-2));
    box-sizing: border-box;
    min-inline-size: var(--sta-copy-button-min-size, var(--_sta-copy-button-min-size));
    min-block-size: var(--sta-copy-button-min-size, var(--_sta-copy-button-min-size));
    margin: var(--sta-space-0);
    padding-block: var(--sta-copy-button-padding-block, var(--sta-space-1));
    padding-inline: var(--sta-copy-button-padding-inline, var(--sta-space-3));
    border-width: var(--sta-copy-button-border-width, var(--sta-border-width));
    border-style: solid;
    border-color: var(--sta-copy-button-border-color, var(--_sta-copy-button-border-color));
    border-radius: var(--sta-copy-button-radius, var(--sta-radius-button));
    background-color: var(--sta-copy-button-bg, var(--_sta-copy-button-bg));
    box-shadow: var(--sta-copy-button-shadow, none);
    color: var(--sta-copy-button-fg, var(--sta-color-text));
    font: inherit;
    letter-spacing: inherit;
    line-height: inherit;
    text-align: center;
    cursor: pointer;
    transition-property: background-color, border-color, color, box-shadow;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  /* Icon only: block padding on every side, so the button is square. */
  [part='base']:has([part='label'][hidden]) {
    padding-inline: var(--sta-copy-button-padding-block, var(--sta-space-1));
  }

  [part='icon'],
  [part='label'] {
    display: inline-flex;
    align-items: center;
  }

  [data-icon] {
    display: inline-flex;
  }

  [part='icon'] svg,
  [part='icon'] ::slotted(*) {
    display: block;
    inline-size: var(--sta-copy-button-icon-size, 1em);
    block-size: var(--sta-copy-button-icon-size, 1em);
  }

  /* The result icon fades in; the copy icon returns without one. */
  :host(:state(copied)) [data-icon='success'],
  :host(:state(error)) [data-icon='error'] {
    animation: sta-copy-button-arrive var(--sta-motion-duration-short) var(--sta-motion-easing);
  }

  @keyframes sta-copy-button-arrive {
    from {
      opacity: 0;
    }
  }

  /* Hover only on devices that hover, so touch does not leave a sticky hover color. */
  @media (hover: hover) {
    [part='base']:hover:not(:disabled) {
      background-color: var(--sta-copy-button-bg-hover, var(--sta-color-surface-hover));
    }
  }

  [part='base']:active:not(:disabled) {
    box-shadow: var(--sta-copy-button-shadow-active, none);
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  [part='base']:focus-visible {
    outline-style: solid;
    outline-width: var(--sta-focus-ring-width);
    outline-color: var(--sta-copy-button-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-focus-ring-offset);
  }

  [part='base']:focus:not(:focus-visible) {
    outline-style: none;
  }

  /* Disabled: own attribute or a disabled ancestor fieldset (the inner button carries both). */
  [part='base']:disabled {
    color: var(--sta-copy-button-fg-disabled, var(--sta-color-disabled-fg));
    box-shadow: none;
    cursor: not-allowed;
  }

  /*
   * The live region: out of sight, still in the accessibility tree (decision 2). The 1px box is
   * the visually-hidden technique (some screen readers skip a zero-size element), not a theme
   * value, so it has no token.
   */
  [part='status'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /*
   * Forced colors: the native button already gets ButtonText / ButtonFace, and the icons follow
   * through currentColor. Give it a ButtonBorder edge and GrayText when disabled. System colors
   * are set only as token values (CLAUDE.md section 4); the key shadow is removed directly
   * (CLAUDE.md section 5, Forced colors row).
   */
  @media (forced-colors: active) {
    :host {
      --sta-copy-button-border-color: ButtonBorder;
      --sta-copy-button-fg-disabled: GrayText;
    }

    [part='base'] {
      box-shadow: none;
    }

    :host(:state(in-toolbar)) [part='base'] [part='icon'] {
      color: inherit;
    }
  }

  /* Last, so it wins over the display rules above. */
  :host([hidden]),
  [hidden] {
    display: none;
  }
`;
