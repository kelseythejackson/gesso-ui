import { css } from 'lit';

/**
 * Styles for gs-alert. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values inside
 * the forced-colors block. Logical properties only, so the icon sits at the inline start.
 *
 * Variants: each sets private `--_gs-alert-tone-*` properties to its semantic tone tokens
 * (`--gs-color-<tone>-bg / -fg / -border / -icon`, decision J); the component tokens
 * (`--gs-alert-bg`, ...) win over them. An unknown variant uses the info tone, as its icon
 * does. The tone isn't shown by color alone: each variant's icon has a different shape.
 *
 * Motion: none. The reveal (decision D) is one frame of `hidden`, not an animation.
 *
 * Forced colors: background tones disappear, so the border (always drawn) and the icon use
 * `CanvasText`.
 */
export const styles = css`
  :host {
    --_gs-alert-tone-bg: var(--gs-color-info-bg);
    --_gs-alert-tone-fg: var(--gs-color-info-fg);
    --_gs-alert-tone-border: var(--gs-color-info-border);
    --_gs-alert-tone-icon: var(--gs-color-info-icon);
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  :host([variant='success']) {
    --_gs-alert-tone-bg: var(--gs-color-success-bg);
    --_gs-alert-tone-fg: var(--gs-color-success-fg);
    --_gs-alert-tone-border: var(--gs-color-success-border);
    --_gs-alert-tone-icon: var(--gs-color-success-icon);
  }

  :host([variant='warning']) {
    --_gs-alert-tone-bg: var(--gs-color-warning-bg);
    --_gs-alert-tone-fg: var(--gs-color-warning-fg);
    --_gs-alert-tone-border: var(--gs-color-warning-border);
    --_gs-alert-tone-icon: var(--gs-color-warning-icon);
  }

  :host([variant='danger']) {
    --_gs-alert-tone-bg: var(--gs-color-danger-bg);
    --_gs-alert-tone-fg: var(--gs-color-danger-fg);
    --_gs-alert-tone-border: var(--gs-color-danger-border);
    --_gs-alert-tone-icon: var(--gs-color-danger-icon);
  }

  [part='base'] {
    display: flex;
    align-items: flex-start;
    gap: var(--gs-alert-gap, var(--gs-space-3));
    box-sizing: border-box;
    padding: var(--gs-alert-padding, var(--gs-space-4));
    border: var(--gs-border-width) solid var(--gs-alert-border-color, var(--_gs-alert-tone-border));
    border-radius: var(--gs-alert-radius, var(--gs-radius-panel));
    background-color: var(--gs-alert-bg, var(--_gs-alert-tone-bg));
    color: var(--gs-alert-fg, var(--_gs-alert-tone-fg));
  }

  /* The icon sits on the first line of text: its box is one line tall. */
  [part='icon'] {
    display: inline-grid;
    place-items: center;
    flex: none;
    block-size: 1lh;
    color: var(--gs-alert-icon-color, var(--_gs-alert-tone-icon));
  }

  [part='icon'] svg,
  [part='icon'] ::slotted(svg) {
    display: block;
    inline-size: var(--gs-control-size);
    block-size: var(--gs-control-size);
  }

  [part='content'] {
    flex: 1 1 auto;
    min-inline-size: var(--gs-space-0);
  }

  [part='content'][hidden],
  [part='heading'][hidden] {
    display: none;
  }

  [part='heading'] {
    font-weight: var(--gs-font-weight-strong);
  }

  @media (forced-colors: active) {
    :host {
      --gs-alert-border-color: CanvasText;
      --gs-alert-icon-color: CanvasText;
    }
  }
`;
