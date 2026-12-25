import { css } from 'lit';

/**
 * Styles for `<sta-timeline>` and `<sta-timeline-item>` (timeline.spec.md, Tokens, with amendments
 * V1–V2; timeline.visual.md). Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values in the
 * forced-colors blocks. Logical properties only, so right-to-left mirrors with no rules of its own.
 *
 * Grid: the list is a grid of three named tracks, `before`, `axis`, and `after` (columns when
 * vertical, rows when horizontal). Each list item, and the item's `base` inside it, is a subgrid
 * along that axis, so markers, dates, and events line up down the whole list (visual spec,
 * assumption 5; the item host is `display: contents`, as Treegrid's rows). The timeline tells each
 * item which side its event is drawn on (`content-before` / `content-after`), so `start`, `end`,
 * `alternate`, horizontal, and stacked are one mechanism, and DOM order (reading and Tab order)
 * never changes.
 *
 * Space between items is padding at the end of each item's columns, not a grid gap, so the axis
 * column stretches through it and the connector reaches the next item.
 */
export const styles = css`
  :host {
    display: block;
    /* The narrowest it gets when nothing gives it a width, never wider than its container. */
    min-inline-size: min(var(--sta-timeline-min-inline-size, var(--sta-size-timeline)), 100%);
    /* Private: shared by the list's tracks and each item's marker column. */
    --_sta-timeline-axis-size: var(
      --sta-timeline-marker-icon-size,
      calc(var(--sta-size-icon) + 2 * var(--sta-space-1))
    );
  }

  :host([hidden]) {
    display: none;
  }

  /* The scroller's ring is drawn inside it, so an ancestor's overflow can't clip it (visual spec,
     assumption 9). Only a Tab stop while horizontal, overflowing, and holding nothing focusable. */
  [part='base']:focus-visible {
    outline: var(--sta-focus-ring-width) solid var(--sta-focus-ring-color);
    outline-offset: calc(-1 * var(--sta-focus-ring-width));
  }

  /* Measures the timeline's inline size for the narrow fallback (timeline.ts, measure()). */
  .sizer {
    block-size: 0;
  }

  [part='list'] {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  [part='item'] {
    display: grid;
  }

  /* Vertical: columns. The opposite column is as wide as its widest content in start and end. */
  .vertical {
    grid-template-columns:
      [before-start] var(--sta-timeline-opposite-inline-size, auto)
      [before-end axis-start] var(--_sta-timeline-axis-size)
      [axis-end after-start] minmax(0, 1fr)
      [after-end];
  }

  .vertical.end {
    grid-template-columns:
      [before-start] minmax(0, 1fr)
      [before-end axis-start] var(--_sta-timeline-axis-size)
      [axis-end after-start] var(--sta-timeline-opposite-inline-size, auto)
      [after-end];
  }

  .vertical.alternate {
    grid-template-columns:
      [before-start] minmax(0, 1fr)
      [before-end axis-start] var(--_sta-timeline-axis-size)
      [axis-end after-start] minmax(0, 1fr)
      [after-end];
  }

  /* Stacked: the opposite moves into the event's column (decision E), so the before track is empty. */
  .vertical.stacked {
    grid-template-columns:
      [before-start] 0
      [before-end axis-start] var(--_sta-timeline-axis-size)
      [axis-end after-start] minmax(0, 1fr)
      [after-end];
  }

  .vertical [part='item'] {
    grid-column: before-start / after-end;
    grid-template-columns: subgrid;
  }

  /* Horizontal: rows, opposite above the axis and the event below (visual spec, assumption 7);
     items in a row, each at least --sta-timeline-item-min-inline-size wide (amendment V1), so a long
     timeline scrolls inside base instead of squeezing. */
  :host([orientation='horizontal']) [part='base'] {
    overflow-x: auto;
  }

  .horizontal {
    grid-auto-flow: column;
    grid-auto-columns: minmax(
      var(--sta-timeline-item-min-inline-size, var(--sta-size-timeline)),
      1fr
    );
    grid-template-rows:
      [before-start] auto
      [before-end axis-start] var(--_sta-timeline-axis-size)
      [axis-end after-start] auto
      [after-end];
  }

  .horizontal [part='item'] {
    grid-row: before-start / after-end;
    grid-template-rows: subgrid;
  }

  @media (forced-colors: active) {
    [part='base']:focus-visible {
      outline-color: Highlight;
    }
  }
`;

/** Styles for `<sta-timeline-item>`. */
export const itemStyles = css`
  :host {
    /* The item's base is the grid item of the timeline's list item (see styles, above). */
    display: contents;
    --_sta-timeline-tone-marker: var(--sta-color-text-subtle);
    --_sta-timeline-tone-status: var(--sta-color-text);
  }

  :host([hidden]),
  [hidden] {
    display: none;
  }

  :host([variant='info']) {
    --_sta-timeline-tone-marker: var(--sta-color-info-icon);
    --_sta-timeline-tone-status: var(--sta-color-info-fg);
  }

  :host([variant='success']) {
    --_sta-timeline-tone-marker: var(--sta-color-success-icon);
    --_sta-timeline-tone-status: var(--sta-color-success-fg);
  }

  :host([variant='warning']) {
    --_sta-timeline-tone-marker: var(--sta-color-warning-icon);
    --_sta-timeline-tone-status: var(--sta-color-warning-fg);
  }

  :host([variant='danger']) {
    --_sta-timeline-tone-marker: var(--sta-color-danger-icon);
    --_sta-timeline-tone-status: var(--sta-color-danger-fg);
  }

  [part='base'] {
    --_gap: var(--sta-timeline-gap, var(--sta-space-6));
    --_axis-gap: var(--sta-timeline-axis-gap, var(--sta-space-3));
    --_axis-size: var(
      --sta-timeline-marker-icon-size,
      calc(var(--sta-size-icon) + 2 * var(--sta-space-1))
    );
    --_dot-size: var(--sta-timeline-marker-size, var(--sta-space-3));
    --_line: var(--sta-timeline-connector-width, var(--sta-border-width-strong));
    --_line-color: var(--sta-timeline-connector-color, var(--sta-color-border));
    --_line-gap: var(--sta-timeline-connector-gap, var(--sta-space-1));
    display: grid;
  }

  /* Vertical: a subgrid of the list's columns (alone, outside a timeline: its own three). */
  .vertical {
    grid-template-columns: subgrid;
    grid-template-rows: auto;
    grid-column: before-start / after-end;
  }

  .vertical.stacked {
    grid-template-rows: auto 1fr;
  }

  .vertical [part='axis'] {
    grid-column: axis;
    grid-row: 1 / -1;
  }

  .vertical.content-after [part='content'],
  .vertical.content-before [part='opposite'] {
    grid-column: after;
    grid-row: 1;
    padding-inline-start: var(--_axis-gap);
    text-align: start;
  }

  .vertical.content-before [part='content'],
  .vertical.content-after [part='opposite'] {
    grid-column: before;
    grid-row: 1;
    padding-inline-end: var(--_axis-gap);
    text-align: end;
  }

  /* Stacked: the opposite sits above the status and event in the after column, as it is read. */
  .vertical.stacked [part='opposite'] {
    grid-column: after;
    grid-row: 1;
    padding-inline: var(--_axis-gap) 0;
    text-align: start;
  }

  .vertical.stacked [part='content'] {
    grid-row: 2;
  }

  /* Space to the next item: inside the event's column, so the axis stretches through it. */
  .vertical [part='content'] {
    padding-block-end: var(--_gap);
  }

  /* Horizontal: a subgrid of the list's rows. */
  .horizontal {
    grid-template-rows: subgrid;
    grid-row: before-start / after-end;
  }

  .horizontal [part='opposite'] {
    grid-row: before;
    padding-block-end: var(--_axis-gap);
  }

  .horizontal [part='axis'] {
    grid-row: axis;
  }

  .horizontal [part='content'] {
    grid-row: after;
    padding-block-start: var(--_axis-gap);
  }

  .horizontal [part='opposite'],
  .horizontal [part='content'] {
    padding-inline-end: var(--_gap);
  }

  :host(:state(last)) [part='content'],
  :host(:state(last)) [part='opposite'] {
    padding-block-end: 0;
  }

  .horizontal [part='content'],
  .horizontal [part='opposite'] {
    padding-block-end: 0;
  }

  :host(:state(last)) .horizontal [part='content'],
  :host(:state(last)) .horizontal [part='opposite'] {
    padding-inline-end: 0;
  }

  [part='content'],
  [part='opposite'] {
    min-inline-size: 0;
    overflow-wrap: break-word;
  }

  [part='opposite'] {
    color: var(--sta-timeline-opposite-fg, var(--sta-color-text-subtle));
  }

  [part='status'] {
    color: var(--sta-timeline-status-fg, var(--_sta-timeline-tone-status));
    font-size: var(--sta-timeline-status-font-size, var(--sta-type-label-sm-font-size));
    line-height: var(--sta-timeline-status-line-height, var(--sta-type-label-sm-line-height));
    font-weight: var(--sta-timeline-status-font-weight, var(--sta-type-label-sm-font-weight));
    letter-spacing: var(
      --sta-timeline-status-letter-spacing,
      var(--sta-type-label-sm-letter-spacing)
    );
  }

  /* hide-status: the status is still read but isn't shown (decision C). 1px is part of the
     visually-hidden technique, not a theme value (as Input's hide-label). */
  :host([hide-status]) [part='status'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* The axis: the marker on the first line, then the connector to the next item. */
  [part='axis'] {
    display: flex;
    align-items: center;
  }

  .vertical [part='axis'] {
    flex-direction: column;
  }

  [part='marker'] {
    flex: none;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    border-radius: var(--sta-radius-full);
    background: var(--sta-timeline-marker-bg, var(--_sta-timeline-tone-marker));
    color: var(--sta-timeline-marker-fg, var(--sta-color-text-inverse));
  }

  [part='marker'].dot {
    inline-size: var(--_dot-size);
    block-size: var(--_dot-size);
    --_marker-size: var(--_dot-size);
  }

  [part='marker'].icon {
    inline-size: var(--_axis-size);
    block-size: var(--_axis-size);
    --_marker-size: var(--_axis-size);
  }

  [part='marker'] ::slotted(*) {
    inline-size: var(--sta-size-icon);
    block-size: var(--sta-size-icon);
  }

  /* On the item's first line (amendment V2): half of one line minus the marker, never negative. */
  .vertical [part='marker'] {
    margin-block-start: var(
      --sta-timeline-marker-offset,
      max(0px, calc((1lh - var(--_marker-size)) / 2))
    );
  }

  .horizontal [part='marker'] {
    margin-inline-start: calc((var(--_axis-size) - var(--_marker-size)) / 2);
  }

  [part='connector'] {
    flex: 1 1 auto;
    background: var(--_line-color);
  }

  .vertical [part='connector'] {
    inline-size: var(--_line);
    margin-block-start: var(--_line-gap);
  }

  .horizontal [part='connector'] {
    block-size: var(--_line);
    margin-inline-start: var(--_line-gap);
  }

  :host(:state(last)) [part='connector'] {
    visibility: hidden;
  }

  /* marker-alignment="center": a line before the marker as well, so it sits mid-item. */
  .center [part='axis']::before {
    content: '';
    flex: 1 1 auto;
    background: var(--_line-color);
  }

  .center.vertical [part='axis']::before {
    inline-size: var(--_line);
    margin-block-end: var(--_line-gap);
  }

  .center.horizontal [part='axis']::before {
    block-size: var(--_line);
    margin-inline-end: var(--_line-gap);
  }

  .center [part='marker'] {
    margin: 0;
  }

  :host(:state(first)) .center [part='axis']::before {
    visibility: hidden;
  }

  @media (forced-colors: active) {
    :host {
      --sta-timeline-marker-bg: CanvasText;
      --sta-timeline-marker-fg: Canvas;
      --sta-timeline-connector-color: CanvasText;
      --sta-timeline-status-fg: CanvasText;
      --sta-timeline-opposite-fg: CanvasText;
    }

    /* Backgrounds would be forced to Canvas: the marker and lines draw in system colors already. */
    [part='marker'],
    [part='connector'],
    [part='axis']::before {
      forced-color-adjust: none;
    }
  }
`;
