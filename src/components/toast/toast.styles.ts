import { css } from 'lit';

/**
 * Styles for sta-toast (toast.visual.md). Every value is a component token with a semantic
 * fallback from src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token
 * values inside the forced-colors block, and `box-shadow: none` is set directly there. Logical
 * properties only.
 *
 * Layout: a grid of icon, message, and close button on the first row, the actions under the
 * message. The icon's box and the close button are centered on the first line of text: both take
 * the first line's line height (the heading's when there is one, else the message's, which
 * inherits the page's), so `1lh` is that line (visual spec, assumption 5).
 *
 * Tones: each variant sets private `--_sta-toast-tone-*` properties to its semantic tone tokens
 * (Alert's rule); the component tokens win over them. Neutral (no variant) uses the raised surface.
 *
 * Close button: transparent with the × in the text color; hover and pressed fill it with the text
 * color and draw the × in the background (amendment V1, Tag's remove button).
 *
 * Motion: a shown toast slides in from the region's edge (`--_sta-toast-enter-offset`, set by
 * the region per placement) and fades in; a closing one fades out, then takes no space. Both run
 * over the motion tokens, which reduced motion sets to 0 (amendment V2). Nothing waits for
 * `transitionend`.
 */
export const styles = css`
  :host {
    --_sta-toast-tone-bg: var(--sta-color-surface-raised);
    --_sta-toast-tone-fg: var(--sta-color-text);
    --_sta-toast-tone-border: var(--sta-color-border);
    --_sta-toast-tone-icon: var(--sta-color-text);
    display: block;
    transition-property: opacity, translate, display;
    transition-duration: var(--sta-toast-motion-duration, var(--sta-motion-duration-medium));
    transition-timing-function: var(--sta-motion-easing);
    transition-behavior: allow-discrete;
  }

  :host(:not([open])),
  :host(:state(queued)),
  :host([hidden]) {
    display: none;
    opacity: 0;
  }

  @starting-style {
    :host([open]) {
      opacity: 0;
      translate: 0 var(--_sta-toast-enter-offset, var(--sta-space-4));
    }
  }

  :host([variant='info']) {
    --_sta-toast-tone-bg: var(--sta-color-info-bg);
    --_sta-toast-tone-fg: var(--sta-color-info-fg);
    --_sta-toast-tone-border: var(--sta-color-info-border);
    --_sta-toast-tone-icon: var(--sta-color-info-icon);
  }

  :host([variant='success']) {
    --_sta-toast-tone-bg: var(--sta-color-success-bg);
    --_sta-toast-tone-fg: var(--sta-color-success-fg);
    --_sta-toast-tone-border: var(--sta-color-success-border);
    --_sta-toast-tone-icon: var(--sta-color-success-icon);
  }

  :host([variant='warning']) {
    --_sta-toast-tone-bg: var(--sta-color-warning-bg);
    --_sta-toast-tone-fg: var(--sta-color-warning-fg);
    --_sta-toast-tone-border: var(--sta-color-warning-border);
    --_sta-toast-tone-icon: var(--sta-color-warning-icon);
  }

  :host([variant='danger']) {
    --_sta-toast-tone-bg: var(--sta-color-danger-bg);
    --_sta-toast-tone-fg: var(--sta-color-danger-fg);
    --_sta-toast-tone-border: var(--sta-color-danger-border);
    --_sta-toast-tone-icon: var(--sta-color-danger-icon);
  }

  [part='base'] {
    --_sta-toast-bg: var(--sta-toast-bg, var(--_sta-toast-tone-bg));
    --_sta-toast-fg: var(--sta-toast-fg, var(--_sta-toast-tone-fg));
    --_sta-toast-gap: var(--sta-toast-gap, var(--sta-space-3));
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'message close'
      'actions .';
    align-items: start;
    column-gap: var(--_sta-toast-gap);
    box-sizing: border-box;
    padding: var(--sta-toast-padding, var(--sta-space-4));
    border: var(--sta-border-width) solid
      var(--sta-toast-border-color, var(--_sta-toast-tone-border));
    border-radius: var(--sta-toast-radius, var(--sta-radius-panel));
    background-color: var(--_sta-toast-bg);
    color: var(--_sta-toast-fg);
    box-shadow: var(--sta-toast-shadow, var(--sta-shadow-raised));
  }

  [part='base'][data-icon] {
    grid-template-columns: auto minmax(0, 1fr) auto;
    grid-template-areas:
      'icon message close'
      '. actions .';
  }

  /* The first line is the heading's when there is one. */
  [part='base'][data-heading] [part='icon'],
  [part='base'][data-heading] [part='close'] {
    line-height: var(--sta-toast-heading-line-height, var(--sta-type-label-md-line-height));
  }

  [part='icon'] {
    grid-area: icon;
    display: inline-grid;
    place-items: center;
    block-size: 1lh;
    color: var(--sta-toast-icon-color, var(--_sta-toast-tone-icon));
  }

  [part='icon'] svg,
  [part='icon'] ::slotted(svg) {
    display: block;
    inline-size: var(--sta-control-size);
    block-size: var(--sta-control-size);
  }

  [part='message'] {
    grid-area: message;
    display: flex;
    flex-direction: column;
    gap: var(--sta-space-1);
    min-inline-size: var(--sta-space-0);
    /* A long word wraps instead of widening the toast (reflow, WCAG 1.4.10). */
    overflow-wrap: anywhere;
  }

  [part='heading'] {
    font-size: var(--sta-toast-heading-font-size, var(--sta-type-label-md-font-size));
    line-height: var(--sta-toast-heading-line-height, var(--sta-type-label-md-line-height));
    font-weight: var(--sta-toast-heading-font-weight, var(--sta-type-label-md-font-weight));
    letter-spacing: var(
      --sta-toast-heading-letter-spacing,
      var(--sta-type-label-md-letter-spacing)
    );
  }

  [part='actions'] {
    grid-area: actions;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sta-space-2);
    margin-block-start: var(--_sta-toast-gap);
  }

  [part='close'] {
    --_sta-toast-close-size: max(
      var(--sta-toast-close-size, var(--sta-target-size-min)),
      var(--sta-target-size-min)
    );
    grid-area: close;
    display: inline-grid;
    place-items: center;
    box-sizing: border-box;
    inline-size: var(--_sta-toast-close-size);
    block-size: var(--_sta-toast-close-size);
    /* Centered on the first line; pulled into the inline-end padding (visual spec, assumption 6). */
    margin-block-start: calc((1lh - var(--_sta-toast-close-size)) / 2);
    margin-inline-end: calc(-1 * var(--sta-space-1));
    padding: 0;
    border: 0;
    border-radius: var(--sta-radius-button);
    background-color: transparent;
    color: var(--sta-toast-close-color, var(--_sta-toast-fg));
    font: inherit;
    line-height: inherit;
    cursor: pointer;
    appearance: none;
    transition-property: background-color, color;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  [part='close'] svg {
    display: block;
    inline-size: var(--sta-control-size);
    block-size: var(--sta-control-size);
  }

  /* Hover only on devices that hover, so touch doesn't leave a sticky fill. */
  @media (hover: hover) {
    [part='close']:hover {
      background-color: var(--sta-toast-close-bg-hover, var(--_sta-toast-fg));
      color: var(--sta-toast-close-color-hover, var(--_sta-toast-bg));
    }
  }

  [part='close']:active {
    background-color: var(--sta-toast-close-bg-hover, var(--_sta-toast-fg));
    color: var(--sta-toast-close-color-hover, var(--_sta-toast-bg));
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  [part='close']:focus-visible {
    outline-style: solid;
    outline-width: var(--sta-focus-ring-width);
    outline-color: var(--sta-toast-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-focus-ring-offset);
  }

  [part='close']:focus:not(:focus-visible) {
    outline-style: none;
  }

  [hidden] {
    display: none;
  }

  /*
   * Forced colors, after the tone blocks: tones collapse to Canvas / CanvasText; the icon shape
   * carries the tone. The × is ButtonText, its hover Highlight / HighlightText. The shadow is
   * removed directly, not through a token (CLAUDE.md section 5, Forced colors).
   */
  @media (forced-colors: active) {
    :host {
      --sta-toast-bg: Canvas;
      --sta-toast-fg: CanvasText;
      --sta-toast-border-color: CanvasText;
      --sta-toast-icon-color: CanvasText;
      --sta-toast-close-color: ButtonText;
      --sta-toast-close-bg-hover: Highlight;
      --sta-toast-close-color-hover: HighlightText;
    }

    [part='base'] {
      box-shadow: none;
    }
  }
`;

/**
 * `sta-toast-region`: the host takes no space; its shadow `<section popover>` is the region,
 * fixed to a corner or edge of the viewport, `--sta-toast-region-inset` from it, and as wide as
 * a toast. Below 40em (the utilities' `sm` breakpoint) it spans the viewport minus the insets at
 * the top or bottom (visual spec, section 4.1). The browser's popover look (border, padding,
 * background, centering) is reset. The newest toast is last in the DOM and drawn last, so at bottom
 * placements it is nearest the edge.
 */
export const regionStyles = css`
  :host {
    display: contents;
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    --_sta-toast-region-inset: var(--sta-toast-region-inset, var(--sta-space-4));
    /* Toasts slide in from the region's edge: up from below at bottom placements. */
    --_sta-toast-enter-offset: var(--sta-space-4);
    position: fixed;
    inset: auto;
    box-sizing: border-box;
    inline-size: min(
      var(--sta-toast-inline-size, var(--sta-size-toast)),
      100% - 2 * var(--_sta-toast-region-inset)
    );
    block-size: auto;
    max-block-size: none;
    margin: 0;
    padding: 0;
    border: 0;
    overflow: visible;
    background: transparent;
    color: inherit;
    /* Stays in the top layer while its last toast fades out, where the engine supports it. */
    transition-property: display, overlay;
    transition-duration: var(--sta-toast-motion-duration, var(--sta-motion-duration-medium));
    transition-behavior: allow-discrete;
  }

  [part='base']:popover-open {
    display: flex;
    flex-direction: column;
    gap: var(--sta-toast-region-gap, var(--sta-space-2));
  }

  [part='base'][data-block='bottom'] {
    inset-block-end: var(--_sta-toast-region-inset);
  }

  [part='base'][data-block='top'] {
    --_sta-toast-enter-offset: calc(-1 * var(--sta-space-4));
    inset-block-start: var(--_sta-toast-region-inset);
  }

  [part='base'][data-inline='start'] {
    inset-inline-start: var(--_sta-toast-region-inset);
  }

  [part='base'][data-inline='end'] {
    inset-inline-end: var(--_sta-toast-region-inset);
  }

  [part='base'][data-inline='center'] {
    inset-inline: 0;
    margin-inline: auto;
  }

  /* Narrow layout: every placement spans the width at its edge. */
  @media (width < 40em) {
    [part='base'][data-inline] {
      inset-inline: var(--_sta-toast-region-inset);
      inline-size: auto;
      margin-inline: 0;
    }
  }
`;
