import { css } from 'lit';

/**
 * Styles for gs-toast (toast.visual.md). Every value is a component token with a semantic
 * fallback from src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token
 * values inside the forced-colors block, and `box-shadow: none` is set directly there. Logical
 * properties only.
 *
 * Layout: a grid of icon, message, and close button on the first row, the actions under the
 * message. The icon's box and the close button are centered on the first line of text: both take
 * the first line's line height (the heading's when there is one, else the message's, which
 * inherits the page's), so `1lh` is that line (visual spec, assumption 5).
 *
 * Tones: each variant sets private `--_gs-toast-tone-*` properties to its semantic tone tokens
 * (Alert's rule); the component tokens win over them. Neutral (no variant) uses the raised surface.
 *
 * Close button: transparent with the × in the text color; hover and pressed fill it with the text
 * color and draw the × in the background (amendment V1, Tag's remove button).
 *
 * Motion: a shown toast slides in from the region's edge (`--_gs-toast-enter-offset`, set by
 * the region per placement) and fades in; a closing one fades out, then takes no space. Both run
 * over the motion tokens, which reduced motion sets to 0 (amendment V2). Nothing waits for
 * `transitionend`.
 */
export const styles = css`
  :host {
    --_gs-toast-tone-bg: var(--gs-color-surface-raised);
    --_gs-toast-tone-fg: var(--gs-color-text);
    --_gs-toast-tone-border: var(--gs-color-border);
    --_gs-toast-tone-icon: var(--gs-color-text);
    display: block;
    transition-property: opacity, translate, display;
    transition-duration: var(--gs-toast-motion-duration, var(--gs-motion-duration-medium));
    transition-timing-function: var(--gs-motion-easing);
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
      translate: 0 var(--_gs-toast-enter-offset, var(--gs-space-4));
    }
  }

  :host([variant='info']) {
    --_gs-toast-tone-bg: var(--gs-color-info-bg);
    --_gs-toast-tone-fg: var(--gs-color-info-fg);
    --_gs-toast-tone-border: var(--gs-color-info-border);
    --_gs-toast-tone-icon: var(--gs-color-info-icon);
  }

  :host([variant='success']) {
    --_gs-toast-tone-bg: var(--gs-color-success-bg);
    --_gs-toast-tone-fg: var(--gs-color-success-fg);
    --_gs-toast-tone-border: var(--gs-color-success-border);
    --_gs-toast-tone-icon: var(--gs-color-success-icon);
  }

  :host([variant='warning']) {
    --_gs-toast-tone-bg: var(--gs-color-warning-bg);
    --_gs-toast-tone-fg: var(--gs-color-warning-fg);
    --_gs-toast-tone-border: var(--gs-color-warning-border);
    --_gs-toast-tone-icon: var(--gs-color-warning-icon);
  }

  :host([variant='danger']) {
    --_gs-toast-tone-bg: var(--gs-color-danger-bg);
    --_gs-toast-tone-fg: var(--gs-color-danger-fg);
    --_gs-toast-tone-border: var(--gs-color-danger-border);
    --_gs-toast-tone-icon: var(--gs-color-danger-icon);
  }

  [part='base'] {
    --_gs-toast-bg: var(--gs-toast-bg, var(--_gs-toast-tone-bg));
    --_gs-toast-fg: var(--gs-toast-fg, var(--_gs-toast-tone-fg));
    --_gs-toast-gap: var(--gs-toast-gap, var(--gs-space-3));
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'message close'
      'actions .';
    align-items: start;
    column-gap: var(--_gs-toast-gap);
    box-sizing: border-box;
    padding: var(--gs-toast-padding, var(--gs-space-4));
    border: var(--gs-border-width) solid var(--gs-toast-border-color, var(--_gs-toast-tone-border));
    border-radius: var(--gs-toast-radius, var(--gs-radius-panel));
    background-color: var(--_gs-toast-bg);
    color: var(--_gs-toast-fg);
    box-shadow: var(--gs-toast-shadow, var(--gs-shadow-raised));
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
    line-height: var(--gs-toast-heading-line-height, var(--gs-type-label-md-line-height));
  }

  [part='icon'] {
    grid-area: icon;
    display: inline-grid;
    place-items: center;
    block-size: 1lh;
    color: var(--gs-toast-icon-color, var(--_gs-toast-tone-icon));
  }

  [part='icon'] svg,
  [part='icon'] ::slotted(svg) {
    display: block;
    inline-size: var(--gs-control-size);
    block-size: var(--gs-control-size);
  }

  [part='message'] {
    grid-area: message;
    display: flex;
    flex-direction: column;
    gap: var(--gs-space-1);
    min-inline-size: var(--gs-space-0);
    /* A long word wraps instead of widening the toast (reflow, WCAG 1.4.10). */
    overflow-wrap: anywhere;
  }

  [part='heading'] {
    font-size: var(--gs-toast-heading-font-size, var(--gs-type-label-md-font-size));
    line-height: var(--gs-toast-heading-line-height, var(--gs-type-label-md-line-height));
    font-weight: var(--gs-toast-heading-font-weight, var(--gs-type-label-md-font-weight));
    letter-spacing: var(--gs-toast-heading-letter-spacing, var(--gs-type-label-md-letter-spacing));
  }

  [part='actions'] {
    grid-area: actions;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--gs-space-2);
    margin-block-start: var(--_gs-toast-gap);
  }

  [part='close'] {
    --_gs-toast-close-size: max(
      var(--gs-toast-close-size, var(--gs-target-size-min)),
      var(--gs-target-size-min)
    );
    grid-area: close;
    display: inline-grid;
    place-items: center;
    box-sizing: border-box;
    inline-size: var(--_gs-toast-close-size);
    block-size: var(--_gs-toast-close-size);
    /* Centered on the first line; pulled into the inline-end padding (visual spec, assumption 6). */
    margin-block-start: calc((1lh - var(--_gs-toast-close-size)) / 2);
    margin-inline-end: calc(-1 * var(--gs-space-1));
    padding: 0;
    border: 0;
    border-radius: var(--gs-radius-button);
    background-color: transparent;
    color: var(--gs-toast-close-color, var(--_gs-toast-fg));
    font: inherit;
    line-height: inherit;
    cursor: pointer;
    appearance: none;
    transition-property: background-color, color;
    transition-duration: var(--gs-motion-duration-short);
    transition-timing-function: var(--gs-motion-easing);
  }

  [part='close'] svg {
    display: block;
    inline-size: var(--gs-control-size);
    block-size: var(--gs-control-size);
  }

  /* Hover only on devices that hover, so touch doesn't leave a sticky fill. */
  @media (hover: hover) {
    [part='close']:hover {
      background-color: var(--gs-toast-close-bg-hover, var(--_gs-toast-fg));
      color: var(--gs-toast-close-color-hover, var(--_gs-toast-bg));
    }
  }

  [part='close']:active {
    background-color: var(--gs-toast-close-bg-hover, var(--_gs-toast-fg));
    color: var(--gs-toast-close-color-hover, var(--_gs-toast-bg));
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  [part='close']:focus-visible {
    outline-style: solid;
    outline-width: var(--gs-focus-ring-width);
    outline-color: var(--gs-toast-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: var(--gs-focus-ring-offset);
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
      --gs-toast-bg: Canvas;
      --gs-toast-fg: CanvasText;
      --gs-toast-border-color: CanvasText;
      --gs-toast-icon-color: CanvasText;
      --gs-toast-close-color: ButtonText;
      --gs-toast-close-bg-hover: Highlight;
      --gs-toast-close-color-hover: HighlightText;
    }

    [part='base'] {
      box-shadow: none;
    }
  }
`;

/**
 * `gs-toast-region`: the host takes no space; its shadow `<section popover>` is the region,
 * fixed to a corner or edge of the viewport, `--gs-toast-region-inset` from it, and as wide as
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
    --_gs-toast-region-inset: var(--gs-toast-region-inset, var(--gs-space-4));
    /* Toasts slide in from the region's edge: up from below at bottom placements. */
    --_gs-toast-enter-offset: var(--gs-space-4);
    position: fixed;
    inset: auto;
    box-sizing: border-box;
    inline-size: min(
      var(--gs-toast-inline-size, var(--gs-size-toast)),
      100% - 2 * var(--_gs-toast-region-inset)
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
    transition-duration: var(--gs-toast-motion-duration, var(--gs-motion-duration-medium));
    transition-behavior: allow-discrete;
  }

  [part='base']:popover-open {
    display: flex;
    flex-direction: column;
    gap: var(--gs-toast-region-gap, var(--gs-space-2));
  }

  [part='base'][data-block='bottom'] {
    inset-block-end: var(--_gs-toast-region-inset);
  }

  [part='base'][data-block='top'] {
    --_gs-toast-enter-offset: calc(-1 * var(--gs-space-4));
    inset-block-start: var(--_gs-toast-region-inset);
  }

  [part='base'][data-inline='start'] {
    inset-inline-start: var(--_gs-toast-region-inset);
  }

  [part='base'][data-inline='end'] {
    inset-inline-end: var(--_gs-toast-region-inset);
  }

  [part='base'][data-inline='center'] {
    inset-inline: 0;
    margin-inline: auto;
  }

  /* Narrow layout: every placement spans the width at its edge. */
  @media (width < 40em) {
    [part='base'][data-inline] {
      inset-inline: var(--_gs-toast-region-inset);
      inline-size: auto;
      margin-inline: 0;
    }
  }
`;
