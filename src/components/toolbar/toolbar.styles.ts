import { css } from 'lit';

/**
 * Styles for sta-toolbar. Every value is a `--sta-toolbar-*` token with a semantic fallback
 * (CLAUDE.md section 4, decision K), read once into a private `--_*` property on `:host`.
 * Logical properties only.
 *
 * Look (amendment of 2026-12-08, decision L; toolbar.visual.md): a flat band in the raised
 * surface color with no border, 4px block and 8px inline padding, and a 4px gap. Controls keep
 * their own sizes and focus rings; Buttons and Menu Buttons take their quiet look from their own
 * styles (decision M). The band has no focus style of its own.
 *
 * Layout: with `overflow="wrap"` (the default), `base` is a wrapping row of the controls (a column
 * when `orientation="vertical"`) and `row` is `display: contents`. With `overflow="expand"` on a
 * horizontal toolbar, `base` is a column: `row`, one line that doesn't wrap, ending in the "More
 * controls" button; then `overflow`, a wrapping row, hidden while closed.
 *
 * Separators: a `role="separator"` child of the toolbar is drawn as a line across the row (a
 * vertical line in a horizontal toolbar, a horizontal one in a vertical toolbar), by its border so
 * forced colors keep it, stopping 8px short of the row's edges (decision O). `::slotted()` reaches
 * only the toolbar's children, so a separator inside a wrapper is the author's to style.
 *
 * Forced colors: the band gets a CanvasText border so its edge returns; separators CanvasText;
 * the background Canvas. The open button's fill is forced away: its chevron and `aria-expanded`
 * carry the state. No `box-shadow` is used.
 *
 * Motion: none. Rows appear and disappear at once.
 */
export const styles = css`
  :host {
    display: block;
    --_gap: var(--sta-toolbar-gap, var(--sta-space-1));
    --_padding: var(--sta-toolbar-padding, var(--sta-space-1) var(--sta-space-2));
    --_bg: var(--sta-toolbar-bg, var(--sta-color-surface-raised));
    --_border-color: var(--sta-toolbar-border-color, var(--sta-color-border));
    --_border-width: var(--sta-toolbar-border-width, var(--sta-space-0));
    --_radius: var(--sta-toolbar-radius, var(--sta-radius-box));
    --_separator: var(--sta-toolbar-separator-color, var(--sta-color-border-subtle));
    --_toggle-bg-open: var(--sta-toolbar-toggle-bg-open, var(--sta-color-border-subtle));
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--_gap);
    box-sizing: border-box;
    padding: var(--_padding);
    border: var(--_border-width) solid var(--_border-color);
    border-radius: var(--_radius);
    background-color: var(--_bg);
  }

  [part='row'] {
    display: contents;
  }

  [part='overflow'][hidden],
  [part='toggle'][hidden] {
    display: none;
  }

  :host([orientation='vertical']) [part='base'] {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: stretch;
  }

  /* overflow="expand" (decisions P and S): one row, then the overflow rows. */
  :host([overflow='expand']:not([orientation='vertical'])) [part='base'] {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: stretch;
  }

  :host([overflow='expand']:not([orientation='vertical'])) [part='row'] {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: var(--_gap);
    min-inline-size: var(--sta-space-0);
  }

  /* Children keep their own width on the row, so the measured widths are their real ones. */
  :host([overflow='expand']:not([orientation='vertical'])) [part='row'] ::slotted(*) {
    flex: none;
  }

  [part='overflow'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--_gap);
  }

  /* The "More controls" button: quiet, as the toolbar's Buttons, at the row's inline end. */
  [part='toggle'] {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    inline-size: var(--sta-size-control-min);
    block-size: var(--sta-size-control-min);
    margin: var(--sta-space-0);
    margin-inline-start: auto;
    padding: var(--sta-space-0);
    border: var(--sta-border-width) solid transparent;
    border-radius: var(--sta-radius-control);
    background-color: transparent;
    color: var(--sta-color-text-subtle);
    font: inherit;
    cursor: pointer;
  }

  [part='toggle'] svg {
    inline-size: var(--sta-control-size);
    block-size: var(--sta-control-size);
  }

  @media (hover: hover) {
    [part='toggle']:hover {
      background-color: var(--sta-color-surface-hover);
    }
  }

  [part='toggle'][aria-expanded='true'] {
    background-color: var(--_toggle-bg-open);
  }

  [part='toggle']:focus-visible {
    outline: var(--sta-focus-ring-width) solid var(--sta-focus-ring-color);
    outline-offset: var(--sta-focus-ring-offset);
  }

  [part='toggle']:focus:not(:focus-visible) {
    outline-style: none;
  }

  /* A separator between groups: a line across the row, drawn by a border, 8px short of the row's
     edges (decision O). */
  ::slotted([role='separator']) {
    align-self: stretch;
    box-sizing: border-box;
    inline-size: 0;
    margin: var(--sta-space-2) var(--sta-space-0);
    border: none;
    border-inline-start: var(--sta-border-width) solid var(--_separator);
  }

  :host([orientation='vertical']) ::slotted([role='separator']) {
    inline-size: auto;
    block-size: 0;
    margin: var(--sta-space-0) var(--sta-space-2);
    border-inline-start: none;
    border-block-start: var(--sta-border-width) solid var(--_separator);
  }

  @media (forced-colors: active) {
    :host {
      --_border-color: CanvasText;
      --_border-width: var(--sta-border-width);
      --_separator: CanvasText;
      --_bg: Canvas;
    }

    [part='toggle'] {
      color: ButtonText;
    }
  }
`;
