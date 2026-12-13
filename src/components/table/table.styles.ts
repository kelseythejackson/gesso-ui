import { css } from 'lit';

/**
 * Styles for gs-table (decisions B, H, I, J). Two sheets:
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
    --_mt-fg: var(--gs-table-fg, var(--gs-color-text));
    --_mt-bg: var(--gs-table-bg, var(--gs-color-surface));
    --_mt-header-fg: var(--gs-table-header-fg, var(--gs-color-text));
    --_mt-header-bg: var(--gs-table-header-bg, var(--gs-color-surface-raised));
    --_mt-stripe-bg: var(--gs-table-stripe-bg, var(--gs-color-surface-raised));
    --_mt-caption-fg: var(--gs-table-caption-fg, var(--gs-color-text));
    --_mt-border-color: var(--gs-table-border-color, var(--gs-color-border-subtle));
    --_mt-border-width: var(--gs-table-border-width, var(--gs-border-width));
    --_mt-pad-block: var(--gs-table-cell-padding-block, var(--gs-space-2));
    --_mt-pad-inline: var(--gs-table-cell-padding-inline, var(--gs-space-3));
    --_mt-icon-size: var(--gs-table-sort-icon-size, var(--gs-control-size));
    --_mt-ring-color: var(--gs-table-focus-ring-color, var(--gs-focus-ring-color));
    --_mt-ring-width: var(--gs-table-focus-ring-width, var(--gs-focus-ring-width));
    --_mt-ring-offset: var(--gs-table-focus-ring-offset, var(--gs-focus-ring-offset));
    --_mt-target: var(--gs-target-size-min);
  }

  :host([compact]) {
    --_mt-pad-block: var(--gs-table-cell-padding-block, var(--gs-space-1));
    --_mt-pad-inline: var(--gs-table-cell-padding-inline, var(--gs-space-2));
  }

  :host([hidden]) {
    display: none;
  }

  /* The scroll container (decision H). A ring while it is a Tab stop and has keyboard focus. */
  [part='scroller'] {
    overflow: auto;
    border-radius: var(--gs-table-radius, var(--gs-radius-control));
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
    max-block-size: var(--gs-table-max-block-size, var(--gs-size-table));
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
      --gs-table-border-color: CanvasText;
      --gs-table-header-bg: Canvas;
      --gs-table-header-fg: CanvasText;
      --gs-table-stripe-bg: Canvas;
      --gs-table-focus-ring-color: Highlight;
    }
  }
`;

/**
 * The author's cells (decision B), adopted into the table's root. Zero specificity throughout
 * (`:where()`), so author CSS wins; it reads the `--_mt-*` properties the host sets.
 */
export const cellStyles = css`
  :where(gs-table > table) {
    inline-size: 100%;
    border-collapse: collapse;
    color: var(--_mt-fg);
    background-color: var(--_mt-bg);
    font: inherit;
  }

  :where(gs-table > table > caption) {
    padding-block: var(--_mt-pad-block);
    color: var(--_mt-caption-fg);
    font-weight: var(--gs-font-weight-strong);
    text-align: start;
  }

  :where(gs-table > table) :where(th, td) {
    padding-block: var(--_mt-pad-block);
    padding-inline: var(--_mt-pad-inline);
    border-block-end: var(--_mt-border-width) solid var(--_mt-border-color);
    text-align: start;
    vertical-align: top;
  }

  :where(gs-table > table > thead) :where(th) {
    color: var(--_mt-header-fg);
    background-color: var(--_mt-header-bg);
    font-weight: var(--gs-font-weight-strong);
    vertical-align: bottom;
  }

  :where(gs-table[striped] > table > tbody > tr:nth-child(even)) {
    background-color: var(--_mt-stripe-bg);
  }

  /* sticky-header: the header cells stick to the top of the scroll container (decision I). */
  :where(gs-table[sticky-header] > table > thead) :where(th) {
    position: sticky;
    inset-block-start: var(--gs-space-0);
    z-index: 1;
  }

  /* A sortable header: the button fills the cell, so the whole header is the target (APG). */
  :where(gs-table > table) :where(th[data-sort]) {
    padding: var(--gs-space-0);
  }

  :where(gs-table .gs-table-sort) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gs-space-2);
    box-sizing: border-box;
    inline-size: 100%;
    min-block-size: var(--_mt-target);
    margin: var(--gs-space-0);
    padding-block: var(--_mt-pad-block);
    padding-inline: var(--_mt-pad-inline);
    border: none;
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }

  :where(gs-table .gs-table-sort:focus-visible) {
    outline-style: solid;
    outline-width: var(--_mt-ring-width);
    outline-color: var(--_mt-ring-color);
    outline-offset: calc(-1 * var(--_mt-ring-width));
  }

  :where(gs-table .gs-table-sort:focus:not(:focus-visible)) {
    outline-style: none;
  }

  @media (hover: hover) {
    :where(gs-table .gs-table-sort:hover) {
      text-decoration: underline;
      text-underline-offset: var(--gs-space-1);
    }
  }

  :where(gs-table .gs-table-sort-icon) {
    display: inline-flex;
    flex: none;
  }

  :where(gs-table .gs-table-sort-icon svg) {
    display: block;
    inline-size: var(--_mt-icon-size);
    block-size: var(--_mt-icon-size);
  }

  /* Unsorted columns: the two-chevron shape (decision C); a subtler color is extra, not the cue. */
  :where(gs-table .gs-table-sort-icon[data-state='none']) {
    color: var(--gs-color-text-subtle);
  }

  @media (forced-colors: active) {
    :where(gs-table .gs-table-sort-icon[data-state='none']) {
      color: inherit;
    }
  }
`;
