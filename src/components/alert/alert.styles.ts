import { css } from 'lit';

/**
 * Styles for sta-alert. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values inside
 * the forced-colors block. Logical properties only, so the icon sits at the inline start.
 *
 * Variants: each sets private `--_sta-alert-tone-*` properties to its semantic tone tokens
 * (`--sta-color-<tone>-bg / -fg / -border / -icon`, decision J); the component tokens
 * (`--sta-alert-bg`, ...) win over them. An unknown variant uses the info tone, as its icon
 * does. The tone isn't shown by color alone: each variant's icon has a different shape.
 *
 * Motion: none. The reveal (decision D) is one frame of `hidden`, not an animation.
 *
 * Forced colors: background tones disappear, so the border (always drawn) and the icon use
 * `CanvasText`.
 */
export const styles = css`
  :host {
    --_sta-alert-tone-bg: var(--sta-color-info-bg);
    --_sta-alert-tone-fg: var(--sta-color-info-fg);
    --_sta-alert-tone-border: var(--sta-color-info-border);
    --_sta-alert-tone-icon: var(--sta-color-info-icon);
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  :host([variant='success']) {
    --_sta-alert-tone-bg: var(--sta-color-success-bg);
    --_sta-alert-tone-fg: var(--sta-color-success-fg);
    --_sta-alert-tone-border: var(--sta-color-success-border);
    --_sta-alert-tone-icon: var(--sta-color-success-icon);
  }

  :host([variant='warning']) {
    --_sta-alert-tone-bg: var(--sta-color-warning-bg);
    --_sta-alert-tone-fg: var(--sta-color-warning-fg);
    --_sta-alert-tone-border: var(--sta-color-warning-border);
    --_sta-alert-tone-icon: var(--sta-color-warning-icon);
  }

  :host([variant='danger']) {
    --_sta-alert-tone-bg: var(--sta-color-danger-bg);
    --_sta-alert-tone-fg: var(--sta-color-danger-fg);
    --_sta-alert-tone-border: var(--sta-color-danger-border);
    --_sta-alert-tone-icon: var(--sta-color-danger-icon);
  }

  [part='base'] {
    display: flex;
    align-items: flex-start;
    gap: var(--sta-alert-gap, var(--sta-space-3));
    box-sizing: border-box;
    padding: var(--sta-alert-padding, var(--sta-space-4));
    border: var(--sta-border-width) solid
      var(--sta-alert-border-color, var(--_sta-alert-tone-border));
    border-radius: var(--sta-alert-radius, var(--sta-radius-panel));
    background-color: var(--sta-alert-bg, var(--_sta-alert-tone-bg));
    color: var(--sta-alert-fg, var(--_sta-alert-tone-fg));
  }

  /* The icon sits on the first line of text: its box is one line tall. */
  [part='icon'] {
    display: inline-grid;
    place-items: center;
    flex: none;
    block-size: 1lh;
    color: var(--sta-alert-icon-color, var(--_sta-alert-tone-icon));
  }

  [part='icon'] svg,
  [part='icon'] ::slotted(svg) {
    display: block;
    inline-size: var(--sta-control-size);
    block-size: var(--sta-control-size);
  }

  [part='content'] {
    flex: 1 1 auto;
    min-inline-size: var(--sta-space-0);
  }

  [part='content'][hidden],
  [part='heading'][hidden] {
    display: none;
  }

  [part='heading'] {
    font-weight: var(--sta-font-weight-strong);
  }

  @media (forced-colors: active) {
    :host {
      --sta-alert-border-color: CanvasText;
      --sta-alert-icon-color: CanvasText;
    }
  }
`;
