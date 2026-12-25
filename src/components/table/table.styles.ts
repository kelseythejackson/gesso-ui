import { css } from 'lit';

/**
 * Styles for sta-table (decisions B, H, I, J). Two sheets:
 *
 * - `styles`, in the shadow root: the host maps every component token (with its semantic
 *   fallback) to a private `--_mt-*` custom property, which the author's light-DOM cells inherit
 *   from the host; the scroll container (its focus ring while it is a Tab stop, and its height cap
 *   with `sticky-header`); and the visually hidden status.
 * - `cellStyles`, adopted once into the root that holds the table (the document, or the shadow
 *   root it sits in), because shadow styles can't reach a slotted table's cells. Every selector
 *   sits inside `:where()`, so it has zero specificity and any author rule wins. It styles the
 *   caption, header and data cells, borders, zebra rows, density, the sticky header row, and the
 *   sort button and its icon.
 *
 * Values come only from tokens; system colors appear only as token values in the forced-colors
 * block. Logical properties only, so the table follows the direction.
 *
 * Forced colors: borders CanvasText, the header and stripes Canvas (stripes don't show: the row
 * borders carry the rows), the sort button ButtonText, focus rings Highlight. The sort icons are
 * `currentColor` SVGs with different shapes per state, so the state survives.
 */
export const styles = css`
  :host {
    display: block;
    --_mt-fg: var(--sta-table-fg, var(--sta-color-text));
    --_mt-bg: var(--sta-table-bg, var(--sta-color-surface));
    --_mt-header-fg: var(--sta-table-header-fg, var(--sta-color-text));
    --_mt-header-bg: var(--sta-table-header-bg, var(--sta-color-surface-raised));
    --_mt-stripe-bg: var(--sta-table-stripe-bg, var(--sta-color-surface-raised));
    --_mt-caption-fg: var(--sta-table-caption-fg, var(--sta-color-text));
    --_mt-border-color: var(--sta-table-border-color, var(--sta-color-border-subtle));
    --_mt-border-width: var(--sta-table-border-width, var(--sta-border-width));
    --_mt-pad-block: var(--sta-table-cell-padding-block, var(--sta-space-2));
    --_mt-pad-inline: var(--sta-table-cell-padding-inline, var(--sta-space-3));
    --_mt-icon-size: var(--sta-table-sort-icon-size, var(--sta-control-size));
    --_mt-ring-color: var(--sta-table-focus-ring-color, var(--sta-focus-ring-color));
    --_mt-ring-width: var(--sta-table-focus-ring-width, var(--sta-focus-ring-width));
    --_mt-ring-offset: var(--sta-table-focus-ring-offset, var(--sta-focus-ring-offset));
    --_mt-target: var(--sta-target-size-min);
  }

  :host([compact]) {
    --_mt-pad-block: var(--sta-table-cell-padding-block, var(--sta-space-1));
    --_mt-pad-inline: var(--sta-table-cell-padding-inline, var(--sta-space-2));
  }

  :host([hidden]) {
    display: none;
  }

  /* The scroll container (decision H). A ring while it is a Tab stop and has keyboard focus. */
  [part='scroller'] {
    overflow: auto;
    border-radius: var(--sta-table-radius, var(--sta-radius-control));
  }

  [part='scroller']:focus-visible {
    outline-style: solid;
    outline-width: var(--_mt-ring-width);
    outline-color: var(--_mt-ring-color);
    outline-offset: var(--_mt-ring-offset);
  }

  [part='scroller']:focus:not(:focus-visible) {
    outline-style: none;
  }

  /* sticky-header: the container scrolls in both directions under a height cap (decision I). */
  :host([sticky-header]) [part='scroller'] {
    max-block-size: var(--sta-table-max-block-size, var(--sta-size-table));
  }

  /* The status: out of sight, still in the accessibility tree. The 1px box is the
     visually-hidden technique, not a theme value (as Copy Button's status). */
  [part='status'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* System colors are set only as token values (CLAUDE.md section 4). */
  @media (forced-colors: active) {
    :host {
      --sta-table-border-color: CanvasText;
      --sta-table-header-bg: Canvas;
      --sta-table-header-fg: CanvasText;
      --sta-table-stripe-bg: Canvas;
      --sta-table-focus-ring-color: Highlight;
    }
  }
`;

/**
 * The author's cells (decision B), adopted into the table's root. Zero specificity throughout
 * (`:where()`), so author CSS wins; it reads the `--_mt-*` properties the host sets.
 */
export const cellStyles = css`
  :where(sta-table > table) {
    inline-size: 100%;
    border-collapse: collapse;
    color: var(--_mt-fg);
    background-color: var(--_mt-bg);
    font: inherit;
  }

  :where(sta-table > table > caption) {
    padding-block: var(--_mt-pad-block);
    color: var(--_mt-caption-fg);
    font-weight: var(--sta-font-weight-strong);
    text-align: start;
  }

  :where(sta-table > table) :where(th, td) {
    padding-block: var(--_mt-pad-block);
    padding-inline: var(--_mt-pad-inline);
    border-block-end: var(--_mt-border-width) solid var(--_mt-border-color);
    text-align: start;
    vertical-align: top;
  }

  :where(sta-table > table > thead) :where(th) {
    color: var(--_mt-header-fg);
    background-color: var(--_mt-header-bg);
    font-weight: var(--sta-font-weight-strong);
    vertical-align: bottom;
  }

  :where(sta-table[striped] > table > tbody > tr:nth-child(even)) {
    background-color: var(--_mt-stripe-bg);
  }

  /* sticky-header: the header cells stick to the top of the scroll container (decision I). */
  :where(sta-table[sticky-header] > table > thead) :where(th) {
    position: sticky;
    inset-block-start: var(--sta-space-0);
    z-index: 1;
  }

  /* A sortable header: the button fills the cell, so the whole header is the target (APG). */
  :where(sta-table > table) :where(th[data-sort]) {
    padding: var(--sta-space-0);
  }

  :where(sta-table .sta-table-sort) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sta-space-2);
    box-sizing: border-box;
    inline-size: 100%;
    min-block-size: var(--_mt-target);
    margin: var(--sta-space-0);
    padding-block: var(--_mt-pad-block);
    padding-inline: var(--_mt-pad-inline);
    border: none;
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }

  :where(sta-table .sta-table-sort:focus-visible) {
    outline-style: solid;
    outline-width: var(--_mt-ring-width);
    outline-color: var(--_mt-ring-color);
    outline-offset: calc(-1 * var(--_mt-ring-width));
  }

  :where(sta-table .sta-table-sort:focus:not(:focus-visible)) {
    outline-style: none;
  }

  @media (hover: hover) {
    :where(sta-table .sta-table-sort:hover) {
      text-decoration: underline;
      text-underline-offset: var(--sta-space-1);
    }
  }

  :where(sta-table .sta-table-sort-icon) {
    display: inline-flex;
    flex: none;
  }

  :where(sta-table .sta-table-sort-icon svg) {
    display: block;
    inline-size: var(--_mt-icon-size);
    block-size: var(--_mt-icon-size);
  }

  /* Unsorted columns: the two-chevron shape (decision C); a subtler color is extra, not the cue. */
  :where(sta-table .sta-table-sort-icon[data-state='none']) {
    color: var(--sta-color-text-subtle);
  }

  @media (forced-colors: active) {
    :where(sta-table .sta-table-sort-icon[data-state='none']) {
      color: inherit;
    }
  }
`;
