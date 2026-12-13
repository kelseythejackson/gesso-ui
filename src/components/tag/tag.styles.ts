import { css } from 'lit';

/**
 * Styles for `<gs-tag>` (tag.spec.md, Tokens, with amendments V1–V3; tag.visual.md). Every value
 * is a component token with a semantic fallback from src/tokens/tokens.css (CLAUDE.md section 4);
 * system colors appear only as token values inside the forced-colors block. Logical properties only.
 *
 * Tones (decision H): each `variant` block sets the private `--_gs-tag-tone-*` properties to
 * its status tokens, so the component tokens (`--gs-tag-bg`, ...) still win. Unset is neutral.
 *
 * Shape: a pill at least 24px tall (its radius half the minimum height, so wrapped text sits in a
 * rounded box) (`min-block-size`, so extra text spacing grows it, WCAG 1.4.12)
 * with a 1px edge and no shadow. The text's line height is the label role's, not the page's
 * (CLAUDE.md section 5, Button sizes). A removable tag has no inline-end padding: the 24×24 remove
 * circle is its end cap, pulled over the edge by the edge's width so the tag stays 24px tall.
 *
 * Remove button: transparent with the × in the text color; hover and pressed fill it with the
 * text color and draw the × in the tag's background (amendment V1). The fill eases over
 * `--gs-motion-duration-short`, which is 0s under prefers-reduced-motion.
 */
export const styles = css`
  :host {
    display: inline-flex;
    max-inline-size: 100%;
    vertical-align: middle;
    --_gs-tag-tone-bg: var(--gs-color-surface-raised);
    --_gs-tag-tone-fg: var(--gs-color-text);
    --_gs-tag-tone-border: var(--gs-color-border);
  }

  :host([hidden]) {
    display: none;
  }

  :host([variant='info']) {
    --_gs-tag-tone-bg: var(--gs-color-info-bg);
    --_gs-tag-tone-fg: var(--gs-color-info-fg);
    --_gs-tag-tone-border: var(--gs-color-info-border);
  }

  :host([variant='success']) {
    --_gs-tag-tone-bg: var(--gs-color-success-bg);
    --_gs-tag-tone-fg: var(--gs-color-success-fg);
    --_gs-tag-tone-border: var(--gs-color-success-border);
  }

  :host([variant='warning']) {
    --_gs-tag-tone-bg: var(--gs-color-warning-bg);
    --_gs-tag-tone-fg: var(--gs-color-warning-fg);
    --_gs-tag-tone-border: var(--gs-color-warning-border);
  }

  :host([variant='danger']) {
    --_gs-tag-tone-bg: var(--gs-color-danger-bg);
    --_gs-tag-tone-fg: var(--gs-color-danger-fg);
    --_gs-tag-tone-border: var(--gs-color-danger-border);
  }

  [part='base'] {
    --_gs-tag-bg: var(--gs-tag-bg, var(--_gs-tag-tone-bg));
    --_gs-tag-fg: var(--gs-tag-fg, var(--_gs-tag-tone-fg));
    --_gs-tag-border-width: var(--gs-tag-border-width, var(--gs-border-width));
    display: inline-flex;
    align-items: center;
    gap: var(--gs-tag-gap, var(--gs-space-1));
    box-sizing: border-box;
    min-inline-size: 0;
    max-inline-size: 100%;
    min-block-size: var(--gs-tag-min-block-size, var(--gs-size-control-xs));
    padding-inline: var(--gs-tag-padding-inline, var(--gs-space-2));
    border: var(--_gs-tag-border-width) solid var(--gs-tag-border-color, var(--_gs-tag-tone-border));
    /* Half the minimum height: a pill on one line, a rounded box when the text wraps, so wrapped
       lines don't run into round ends (Stage 6; radius-full clipped them). */
    border-radius: var(
      --gs-tag-radius,
      calc(var(--gs-tag-min-block-size, var(--gs-size-control-xs)) / 2)
    );
    background-color: var(--_gs-tag-bg);
    color: var(--_gs-tag-fg);
    font-size: var(--gs-tag-font-size, var(--gs-type-label-sm-font-size));
    line-height: var(--gs-tag-line-height, var(--gs-type-label-sm-line-height));
    font-weight: var(--gs-tag-font-weight, var(--gs-type-label-sm-font-weight));
    letter-spacing: var(--gs-tag-letter-spacing, var(--gs-type-label-sm-letter-spacing));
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
    padding-block: calc(var(--gs-space-1) / 2);
    overflow-wrap: anywhere;
  }

  [part='remove'] {
    --_gs-tag-remove-size: max(
      var(--gs-tag-remove-size, var(--gs-size-control-xs)),
      var(--gs-size-control-xs)
    );
    display: inline-grid;
    place-items: center;
    flex: none;
    box-sizing: border-box;
    inline-size: var(--_gs-tag-remove-size);
    block-size: var(--_gs-tag-remove-size);
    margin-block: calc(-1 * var(--_gs-tag-border-width));
    margin-inline: 0 calc(-1 * var(--_gs-tag-border-width));
    padding: 0;
    border: 0;
    border-radius: var(--gs-tag-remove-radius, var(--gs-radius-full));
    background-color: transparent;
    color: var(--gs-tag-remove-color, var(--_gs-tag-fg));
    font: inherit;
    cursor: pointer;
    appearance: none;
    transition-property: background-color, color;
    transition-duration: var(--gs-motion-duration-short);
    transition-timing-function: var(--gs-motion-easing);
  }

  [part='remove-icon'] {
    inline-size: var(--gs-size-icon-inline);
    block-size: var(--gs-size-icon-inline);
  }

  /* Hover only on devices that hover, so touch doesn't leave a sticky fill. */
  @media (hover: hover) {
    [part='remove']:hover:not(:disabled) {
      background-color: var(--gs-tag-remove-bg-hover, var(--_gs-tag-fg));
      color: var(--gs-tag-remove-color-hover, var(--_gs-tag-bg));
    }
  }

  [part='remove']:active:not(:disabled) {
    background-color: var(--gs-tag-remove-bg-hover, var(--_gs-tag-fg));
    color: var(--gs-tag-remove-color-hover, var(--_gs-tag-bg));
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  [part='remove']:focus-visible {
    outline-style: solid;
    outline-width: var(--gs-tag-focus-ring-width, var(--gs-focus-ring-width));
    outline-color: var(--gs-tag-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: var(--gs-tag-focus-ring-offset, var(--gs-focus-ring-offset));
  }

  [part='remove']:focus:not(:focus-visible) {
    outline-style: none;
  }

  /* Disabled: the tone is dropped, and the edge takes the disabled text color. */
  :host([disabled]) [part='base'] {
    --_gs-tag-bg: var(--gs-tag-disabled-bg, var(--gs-color-disabled-bg));
    --_gs-tag-fg: var(--gs-tag-disabled-fg, var(--gs-color-disabled-fg));
    border-color: var(--_gs-tag-fg);
  }

  :host([disabled]) [part='remove'] {
    color: var(--_gs-tag-fg);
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
      --gs-tag-bg: Canvas;
      --gs-tag-fg: CanvasText;
      --gs-tag-border-color: CanvasText;
      --gs-tag-remove-color: ButtonText;
      --gs-tag-remove-bg-hover: Highlight;
      --gs-tag-remove-color-hover: HighlightText;
      --gs-tag-disabled-bg: Canvas;
      --gs-tag-disabled-fg: GrayText;
    }

    [part='base'] {
      --_gs-tag-border-width: max(
        var(--gs-tag-border-width, var(--gs-border-width)),
        var(--gs-border-width)
      );
    }
  }
`;

/**
 * Styles for `<gs-tag-group>`: a wrapping row of tags with the group gap on both axes, and the
 * visually hidden status region. When the group takes focus after its last removable tag goes
 * (decision E), the shared focus ring is drawn around its `base` with `--gs-tag-group-radius`;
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
    gap: var(--gs-tag-group-gap, var(--gs-space-2));
    min-block-size: var(--gs-tag-min-block-size, var(--gs-size-control-xs));
    border-radius: var(--gs-tag-group-radius, var(--gs-radius-box));
  }

  /* The host takes focus only through its temporary tabindex; the ring is drawn on base. */
  :host(:focus) {
    outline: none;
  }

  :host(:focus-visible) [part='base'] {
    outline-style: solid;
    outline-width: var(--gs-tag-focus-ring-width, var(--gs-focus-ring-width));
    outline-color: var(--gs-tag-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: var(--gs-tag-focus-ring-offset, var(--gs-focus-ring-offset));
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
