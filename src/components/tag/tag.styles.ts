import { css } from 'lit';

/**
 * Styles for `<sta-tag>` (tag.spec.md, Tokens, with amendments V1–V3; tag.visual.md). Every value
 * is a component token with a semantic fallback from src/tokens/tokens.css (CLAUDE.md section 4);
 * system colors appear only as token values inside the forced-colors block. Logical properties only.
 *
 * Tones (decision H): each `variant` block sets the private `--_sta-tag-tone-*` properties to
 * its status tokens, so the component tokens (`--sta-tag-bg`, ...) still win. Unset is neutral.
 *
 * Shape: a pill at least 24px tall (its radius half the minimum height, so wrapped text sits in a
 * rounded box) (`min-block-size`, so extra text spacing grows it, WCAG 1.4.12)
 * with a 1px edge and no shadow. The text's line height is the label role's, not the page's
 * (CLAUDE.md section 5, Button sizes). A removable tag has no inline-end padding: the 24×24 remove
 * circle is its end cap, pulled over the edge by the edge's width so the tag stays 24px tall.
 *
 * Remove button: transparent with the × in the text color; hover and pressed fill it with the
 * text color and draw the × in the tag's background (amendment V1). The fill eases over
 * `--sta-motion-duration-short`, which is 0s under prefers-reduced-motion.
 */
export const styles = css`
  :host {
    display: inline-flex;
    max-inline-size: 100%;
    vertical-align: middle;
    --_sta-tag-tone-bg: var(--sta-color-surface-raised);
    --_sta-tag-tone-fg: var(--sta-color-text);
    --_sta-tag-tone-border: var(--sta-color-border);
  }

  :host([hidden]) {
    display: none;
  }

  :host([variant='info']) {
    --_sta-tag-tone-bg: var(--sta-color-info-bg);
    --_sta-tag-tone-fg: var(--sta-color-info-fg);
    --_sta-tag-tone-border: var(--sta-color-info-border);
  }

  :host([variant='success']) {
    --_sta-tag-tone-bg: var(--sta-color-success-bg);
    --_sta-tag-tone-fg: var(--sta-color-success-fg);
    --_sta-tag-tone-border: var(--sta-color-success-border);
  }

  :host([variant='warning']) {
    --_sta-tag-tone-bg: var(--sta-color-warning-bg);
    --_sta-tag-tone-fg: var(--sta-color-warning-fg);
    --_sta-tag-tone-border: var(--sta-color-warning-border);
  }

  :host([variant='danger']) {
    --_sta-tag-tone-bg: var(--sta-color-danger-bg);
    --_sta-tag-tone-fg: var(--sta-color-danger-fg);
    --_sta-tag-tone-border: var(--sta-color-danger-border);
  }

  [part='base'] {
    --_sta-tag-bg: var(--sta-tag-bg, var(--_sta-tag-tone-bg));
    --_sta-tag-fg: var(--sta-tag-fg, var(--_sta-tag-tone-fg));
    --_sta-tag-border-width: var(--sta-tag-border-width, var(--sta-border-width));
    display: inline-flex;
    align-items: center;
    gap: var(--sta-tag-gap, var(--sta-space-1));
    box-sizing: border-box;
    min-inline-size: 0;
    max-inline-size: 100%;
    min-block-size: var(--sta-tag-min-block-size, var(--sta-size-control-xs));
    padding-inline: var(--sta-tag-padding-inline, var(--sta-space-2));
    border: var(--_sta-tag-border-width) solid
      var(--sta-tag-border-color, var(--_sta-tag-tone-border));
    /* Half the minimum height: a pill on one line, a rounded box when the text wraps, so wrapped
       lines don't run into round ends (Stage 6; radius-full clipped them). */
    border-radius: var(
      --sta-tag-radius,
      calc(var(--sta-tag-min-block-size, var(--sta-size-control-xs)) / 2)
    );
    background-color: var(--_sta-tag-bg);
    color: var(--_sta-tag-fg);
    font-size: var(--sta-tag-font-size, var(--sta-type-label-sm-font-size));
    line-height: var(--sta-tag-line-height, var(--sta-type-label-sm-line-height));
    font-weight: var(--sta-tag-font-weight, var(--sta-type-label-sm-font-weight));
    letter-spacing: var(--sta-tag-letter-spacing, var(--sta-type-label-sm-letter-spacing));
  }

  :host([removable]) [part='base'] {
    padding-inline-end: 0;
  }

  [part='start'] {
    display: inline-flex;
    align-items: center;
    flex: none;
  }

  [part='start'][hidden] {
    display: none;
  }

  /* A label longer than the row wraps inside the tag (reflow, WCAG 1.4.10). */
  [part='label'] {
    min-inline-size: 0;
    padding-block: calc(var(--sta-space-1) / 2);
    overflow-wrap: anywhere;
  }

  [part='remove'] {
    --_sta-tag-remove-size: max(
      var(--sta-tag-remove-size, var(--sta-size-control-xs)),
      var(--sta-size-control-xs)
    );
    display: inline-grid;
    place-items: center;
    flex: none;
    box-sizing: border-box;
    inline-size: var(--_sta-tag-remove-size);
    block-size: var(--_sta-tag-remove-size);
    margin-block: calc(-1 * var(--_sta-tag-border-width));
    margin-inline: 0 calc(-1 * var(--_sta-tag-border-width));
    padding: 0;
    border: 0;
    border-radius: var(--sta-tag-remove-radius, var(--sta-radius-full));
    background-color: transparent;
    color: var(--sta-tag-remove-color, var(--_sta-tag-fg));
    font: inherit;
    cursor: pointer;
    appearance: none;
    transition-property: background-color, color;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  [part='remove-icon'] {
    inline-size: var(--sta-size-icon-inline);
    block-size: var(--sta-size-icon-inline);
  }

  /* Hover only on devices that hover, so touch doesn't leave a sticky fill. */
  @media (hover: hover) {
    [part='remove']:hover:not(:disabled) {
      background-color: var(--sta-tag-remove-bg-hover, var(--_sta-tag-fg));
      color: var(--sta-tag-remove-color-hover, var(--_sta-tag-bg));
    }
  }

  [part='remove']:active:not(:disabled) {
    background-color: var(--sta-tag-remove-bg-hover, var(--_sta-tag-fg));
    color: var(--sta-tag-remove-color-hover, var(--_sta-tag-bg));
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  [part='remove']:focus-visible {
    outline-style: solid;
    outline-width: var(--sta-tag-focus-ring-width, var(--sta-focus-ring-width));
    outline-color: var(--sta-tag-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-tag-focus-ring-offset, var(--sta-focus-ring-offset));
  }

  [part='remove']:focus:not(:focus-visible) {
    outline-style: none;
  }

  /* Disabled: the tone is dropped, and the edge takes the disabled text color. */
  :host([disabled]) [part='base'] {
    --_sta-tag-bg: var(--sta-tag-disabled-bg, var(--sta-color-disabled-bg));
    --_sta-tag-fg: var(--sta-tag-disabled-fg, var(--sta-color-disabled-fg));
    border-color: var(--_sta-tag-fg);
  }

  :host([disabled]) [part='remove'] {
    color: var(--_sta-tag-fg);
    cursor: not-allowed;
  }

  /*
   * Forced colors, after the tone blocks: tones collapse to Canvas / CanvasText with a CanvasText
   * edge at least the border token's width; the × is ButtonText, its hover Highlight /
   * HighlightText, and disabled GrayText. System colors are set only as token values (CLAUDE.md
   * section 4). No shadow is drawn, so there is none to remove.
   */
  @media (forced-colors: active) {
    :host {
      --sta-tag-bg: Canvas;
      --sta-tag-fg: CanvasText;
      --sta-tag-border-color: CanvasText;
      --sta-tag-remove-color: ButtonText;
      --sta-tag-remove-bg-hover: Highlight;
      --sta-tag-remove-color-hover: HighlightText;
      --sta-tag-disabled-bg: Canvas;
      --sta-tag-disabled-fg: GrayText;
    }

    [part='base'] {
      --_sta-tag-border-width: max(
        var(--sta-tag-border-width, var(--sta-border-width)),
        var(--sta-border-width)
      );
    }
  }
`;

/**
 * Styles for `<sta-tag-group>`: a wrapping row of tags with the group gap on both axes, and the
 * visually hidden status region. When the group takes focus after its last removable tag goes
 * (decision E), the shared focus ring is drawn around its `base` with `--sta-tag-group-radius`;
 * an empty `base` keeps the tag's minimum height so the ring has a shape (amendment V3).
 */
export const groupStyles = css`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sta-tag-group-gap, var(--sta-space-2));
    min-block-size: var(--sta-tag-min-block-size, var(--sta-size-control-xs));
    border-radius: var(--sta-tag-group-radius, var(--sta-radius-box));
  }

  /* The host takes focus only through its temporary tabindex; the ring is drawn on base. */
  :host(:focus) {
    outline: none;
  }

  :host(:focus-visible) [part='base'] {
    outline-style: solid;
    outline-width: var(--sta-tag-focus-ring-width, var(--sta-focus-ring-width));
    outline-color: var(--sta-tag-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-tag-focus-ring-offset, var(--sta-focus-ring-offset));
  }

  /* The removal status is read, not shown (decision F). 1px is part of the visually-hidden
     technique, not a theme value (as Copy Button's and File Upload's status). */
  .status {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
