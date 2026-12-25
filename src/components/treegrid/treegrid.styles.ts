import { css } from 'lit';

/**
 * Styles for sta-treegrid, sta-treegrid-row, and sta-treegrid-cell (treegrid.spec.md
 * decisions K, L).
 *
 * Layout: the treegrid's base is a grid; each row's host, wrapper, and child container are
 * `display: contents`, so every shadow row is a direct grid item spanning all columns with
 * `subgrid`, and columns line up at every level (measured in Chromium, Firefox, and WebKit,
 * 2026-12-01). The base scrolls once `--sta-treegrid-max-block-size` caps it.
 *
 * Tokens: the treegrid host maps every component token (with its semantic fallback) to a private
 * `--_tg-*` property, which rows and cells inherit (custom properties inherit through the flat
 * tree, so a slotted cell inherits from its row's shadow `row` element, and a row from its parent).
 * Every value is a token; system colors appear only as token values in the forced-colors blocks,
 * plus `forced-color-adjust` on selected rows (Treeview's finding). Logical properties only.
 *
 * States: hover tints a body row (devices that hover); the header row has the header background
 * and strong text; a selected row (while the treegrid has selection) has a solid highlight in
 * the action colors, 3:1 or more, so it isn't color alone; keyboard focus draws an outline around
 * the whole row on a row, and a ring inside the cell on a cell (in the row's text color when the
 * row is selected); disabled rows use the
 * disabled color; a busy row shows a static three-dot indicator. The chevron points to the inline
 * end when closed and down when open, turning over the short motion token (0s under reduced
 * motion), and its click target is at least 24px square.
 */
export const gridStyles = css`
  :host {
    display: block;
    --_tg-fg: var(--sta-treegrid-fg, var(--sta-color-text));
    --_tg-bg: var(--sta-treegrid-bg, var(--sta-color-surface));
    --_tg-header-fg: var(--sta-treegrid-header-fg, var(--sta-color-text));
    --_tg-header-bg: var(--sta-treegrid-header-bg, var(--sta-color-surface-raised));
    --_tg-border-color: var(--sta-treegrid-border-color, var(--sta-color-border-subtle));
    --_tg-border-width: var(--sta-treegrid-border-width, var(--sta-border-width));
    --_tg-bg-hover: var(--sta-treegrid-bg-hover, var(--sta-color-surface-hover));
    --_tg-bg-selected: var(--sta-treegrid-bg-selected, var(--sta-color-action-bg));
    --_tg-fg-selected: var(--sta-treegrid-fg-selected, var(--sta-color-action-fg));
    --_tg-fg-disabled: var(--sta-treegrid-fg-disabled, var(--sta-color-disabled-fg));
    --_tg-indent: var(--sta-treegrid-indent, var(--sta-space-6));
    --_tg-pad-block: var(--sta-treegrid-cell-padding-block, var(--sta-space-2));
    --_tg-pad-inline: var(--sta-treegrid-cell-padding-inline, var(--sta-space-3));
    --_tg-row-min: var(--sta-treegrid-row-min-size, var(--sta-target-size-min));
    --_tg-chevron-size: var(--sta-treegrid-chevron-size, var(--sta-control-size));
    --_tg-ring-color: var(--sta-treegrid-focus-ring-color, var(--sta-focus-ring-color));
    --_tg-ring-width: var(--sta-treegrid-focus-ring-width, var(--sta-focus-ring-width));
    --_tg-ring-offset: var(--sta-treegrid-focus-ring-offset, var(--sta-focus-ring-offset));
    color: var(--_tg-fg);
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: grid;
    grid-template-columns: var(--sta-treegrid-columns, var(--_columns));
    max-block-size: var(--sta-treegrid-max-block-size, none);
    overflow: auto;
    background-color: var(--_tg-bg);
    border-radius: var(--sta-treegrid-radius, var(--sta-radius-control));
  }

  /* System colors are set only as token values (CLAUDE.md section 4). */
  @media (forced-colors: active) {
    :host {
      --sta-treegrid-bg: Canvas;
      --sta-treegrid-fg: CanvasText;
      --sta-treegrid-header-bg: Canvas;
      --sta-treegrid-header-fg: CanvasText;
      --sta-treegrid-border-color: CanvasText;
      --sta-treegrid-bg-selected: Highlight;
      --sta-treegrid-fg-selected: HighlightText;
      --sta-treegrid-focus-ring-color: CanvasText;
      --sta-treegrid-fg-disabled: GrayText;
    }
  }
`;

export const rowStyles = css`
  :host,
  [part='base'],
  [part='group'] {
    display: contents;
  }

  :host([hidden]),
  [part='group'][hidden] {
    display: none;
  }

  [part='row'] {
    position: relative;
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
    min-block-size: var(--_tg-row-min);
    border-block-end: var(--_tg-border-width) solid var(--_tg-border-color);
    color: var(--_tg-fg);
    outline: none;
  }

  /* The header row (decision J): a custom state, since header counts on the first row only. */
  :host(:state(header)) [part='row'] {
    color: var(--_tg-header-fg);
    background-color: var(--_tg-header-bg);
    font-weight: var(--sta-font-weight-strong);
  }

  @media (hover: hover) {
    :host(:not(:state(header))) [part='row']:hover {
      background-color: var(--_tg-bg-hover);
    }
  }

  /* Selected, only while the treegrid has selection (the row's selectable state): a solid
     highlight in the action colors, 3:1 or more against the grid. On a selected row, focus rings
     (the row's and its cells', which inherit this) are the row's text color: the focus color
     would match the fill. */
  :host(:state(selectable)[selected]) {
    --_tg-ring-color: var(--_tg-fg-selected);
  }

  :host(:state(selectable)[selected]) [part='row'] {
    background-color: var(--_tg-bg-selected);
    color: var(--_tg-fg-selected);
  }

  /* Keyboard focus on the row: an outline around the whole row, inside its box. */
  [part='row']:focus-visible {
    outline-style: solid;
    outline-width: var(--_tg-ring-width);
    outline-color: var(--_tg-ring-color);
    outline-offset: calc(-1 * var(--_tg-ring-width));
  }

  :host([disabled]) [part='row'] {
    color: var(--_tg-fg-disabled);
  }

  @media (forced-colors: active) {
    /* Chromium paints its text backplate (Canvas) behind a selected row's HighlightText, hiding
       the text; the row's colors are already system colors, so opt the row out (Treeview). */
    :host(:state(selectable)[selected]) [part='row'] {
      forced-color-adjust: none;
    }
  }
`;

export const cellStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    padding-block: var(--_tg-pad-block);
    padding-inline: var(--_tg-pad-inline);
    outline: none;
  }

  :host([hidden]) {
    display: none;
  }

  /* The first cell draws the row's indent, then the chevron or spacer (decision L). */
  [part='base'] {
    display: flex;
    align-items: center;
    gap: var(--sta-space-1);
    min-block-size: 100%;
    padding-inline-start: calc(var(--_tg-indent) * var(--_depth, 0));
  }

  /* Words stay whole, so a narrow viewport scrolls the grid sideways (a data grid is exempt from
     reflow, WCAG 1.4.10) rather than breaking words letter by letter. */
  [part='content'] {
    min-inline-size: var(--sta-space-0);
    overflow-wrap: break-word;
  }

  /* The chevron's box is a 24px target (WCAG 2.5.8); the drawing is the chevron size. */
  [part='toggle'],
  [part='spacer'] {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: var(--sta-target-size-min);
    block-size: var(--sta-target-size-min);
    margin-block: calc(-1 * var(--_tg-pad-block));
    margin-inline-start: calc(-1 * var(--sta-space-1));
  }

  [part='toggle'] {
    cursor: pointer;
  }

  [part='toggle'] svg,
  [part='busy'] svg {
    display: block;
    inline-size: var(--_tg-chevron-size);
    block-size: var(--_tg-chevron-size);
  }

  [part='toggle'] svg {
    transition-property: transform;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  :host(:dir(rtl)) [part='toggle'] svg {
    transform: scaleX(-1);
  }

  :host(:state(open)) [part='toggle'] svg {
    transform: rotate(90deg);
  }

  [part='busy'] {
    display: inline-flex;
    flex: none;
    color: var(--sta-color-text-subtle);
  }

  /* Keyboard focus on a cell: a ring inside the cell, so it differs from the row's outline. */
  :host(:focus-visible) {
    outline-style: solid;
    outline-width: var(--_tg-ring-width);
    outline-color: var(--_tg-ring-color);
    outline-offset: calc(-1 * (var(--_tg-ring-width) + var(--_tg-ring-offset)));
  }
`;
