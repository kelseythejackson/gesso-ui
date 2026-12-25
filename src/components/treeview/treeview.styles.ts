import { css } from 'lit';

/**
 * Styles for sta-tree and sta-tree-item (decision L). Every value is a component token with
 * a semantic fallback (CLAUDE.md section 4); system colors appear only as token values inside the
 * forced-colors blocks. Logical properties only, so indentation and the chevron follow the
 * direction.
 *
 * Each item's row is indented by `--sta-tree-indent` × (level − 1); the item sets its depth on
 * the row. Parents show a chevron (pointing to the inline end when closed, down when open; mirrored
 * in right-to-left), end nodes a spacer of the same width, so labels line up. The chevron turns
 * over the short motion token (0s under reduced motion); nothing else moves.
 *
 * States: hover tints the row (devices that hover); a selected item (while the tree has selection)
 * has a solid highlight in the action colors, 3:1 or more, so it isn't color alone;
 * keyboard focus draws an outline on the row (in the row's text color when selected), not around
 * the item's open subtree; disabled items
 * use the disabled color; a busy item shows a static three-dot indicator (no animation).
 *
 * Forced colors: the selected row Highlight / HighlightText (the row
 * opts out of forced-color adjustment, or Chromium's text backplate hides its label), the focus
 * outline CanvasText, disabled GrayText; the chevron is `currentColor`.
 */
export const treeStyles = css`
  :host {
    display: block;
    color: var(--sta-tree-fg, var(--sta-color-text));
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: block;
  }
`;

export const itemStyles = css`
  :host {
    display: block;
    --_indent: var(--sta-tree-indent, var(--sta-space-6));
    --_fg: var(--sta-tree-fg, var(--sta-color-text));
    --_bg-hover: var(--sta-tree-bg-hover, var(--sta-color-surface-hover));
    --_bg-selected: var(--sta-tree-bg-selected, var(--sta-color-action-bg));
    --_fg-selected: var(--sta-tree-fg-selected, var(--sta-color-action-fg));
    --_fg-disabled: var(--sta-tree-fg-disabled, var(--sta-color-disabled-fg));
    --_chevron-size: var(--sta-tree-chevron-size, var(--sta-control-size));
    --_radius: var(--sta-tree-radius, var(--sta-radius-control));
    --_ring-color: var(--sta-tree-focus-ring-color, var(--sta-focus-ring-color));
    --_ring-width: var(--sta-tree-focus-ring-width, var(--sta-focus-ring-width));
    --_ring-offset: var(--sta-tree-focus-ring-offset, var(--sta-focus-ring-offset));
    outline: none;
  }

  :host([hidden]) {
    display: none;
  }

  [part='group'][hidden] {
    display: none;
  }

  [part='row'] {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--sta-space-1);
    box-sizing: border-box;
    min-block-size: var(--sta-tree-item-min-size, var(--sta-target-size-min));
    padding-block: var(--sta-tree-item-padding-block, var(--sta-space-1));
    padding-inline-end: var(--sta-tree-item-padding-inline, var(--sta-space-2));
    padding-inline-start: calc(
      var(--sta-tree-item-padding-inline, var(--sta-space-2)) + var(--_indent) * var(--_depth, 0)
    );
    border-radius: var(--_radius);
    color: var(--_fg);
    cursor: pointer;
    user-select: none;
  }

  [part='chevron'],
  [part='spacer'] {
    display: inline-flex;
    flex: none;
    inline-size: var(--_chevron-size);
    block-size: var(--_chevron-size);
  }

  [part='chevron'] svg,
  [part='busy'] svg {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }

  [part='chevron'] {
    transition-property: transform;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  :host(:dir(rtl)) [part='chevron'] {
    transform: scaleX(-1);
  }

  :host([open]) [part='chevron'] {
    transform: rotate(90deg);
  }

  [part='label'] {
    min-inline-size: var(--sta-space-0);
    overflow-wrap: anywhere;
  }

  [part='busy'] {
    display: inline-flex;
    flex: none;
    inline-size: var(--_chevron-size);
    block-size: var(--_chevron-size);
    color: var(--sta-color-text-subtle);
  }

  @media (hover: hover) {
    [part='row']:hover {
      background-color: var(--_bg-hover);
    }
  }

  /* Selected, only while the tree has selection (the item's selectable state): a solid
     highlight in the action colors, 3:1 or more against the tree. */
  :host(:state(selectable)[selected]) [part='row'] {
    background-color: var(--_bg-selected);
    color: var(--_fg-selected);
  }

  /* Keyboard focus: an outline on the row only, not around the item's open subtree. */
  :host(:focus-visible) [part='row'] {
    outline-style: solid;
    outline-width: var(--_ring-width);
    outline-color: var(--_ring-color);
    outline-offset: calc(-1 * var(--_ring-width));
  }

  /* On a selected row the ring is the row's text color: the focus color would match the fill. */
  :host(:state(selectable)[selected]:focus-visible) [part='row'] {
    outline-color: var(--_fg-selected);
  }

  :host([disabled]) [part='row'] {
    color: var(--_fg-disabled);
    cursor: default;
  }

  /* System colors are set only as token values (CLAUDE.md section 4). */
  @media (forced-colors: active) {
    :host {
      --sta-tree-bg-selected: Highlight;
      --sta-tree-fg-selected: HighlightText;
      --sta-tree-focus-ring-color: CanvasText;
      --sta-tree-fg-disabled: GrayText;
    }

    /* Chromium paints its text backplate (Canvas) behind the selected row's HighlightText,
       hiding the label; the row's colors are already system colors, so opt the row out. */
    :host(:state(selectable)[selected]) [part='row'] {
      forced-color-adjust: none;
    }
  }
`;
