import { css } from 'lit';

/**
 * Styles for sta-file-upload. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values inside
 * the forced-colors block. Logical properties only.
 *
 * Layout follows direction B, "panel" (file-upload.visual.md; spec decision K): the label, the
 * panel (`drop-zone`), then the error. The panel is one grid: the header (icon tile, status line
 * over the hint, "Choose files") sits between padding tracks, and the file rows and rejections
 * span the whole width, so their dividers reach the panel's edges with no margins. Padding and
 * gaps are tracks. The strong edge (drag-over, invalid) is the border plus an outline just inside
 * it, so the layout doesn't move when it thickens.
 *
 * Narrow (the component under 30rem: a container query on the host, visual spec assumption 6):
 * the button moves under the status line and fills the width. Touch (`pointer: coarse`): the empty
 * status line says "No files chosen", as files can't be dragged in (assumption 5).
 *
 * "Choose files" is Button's `primary` variant and reads Button's tokens (`--sta-button-*`),
 * with the action color as the fallback (decision K). The label, status line, and file names
 * inherit the page's font; the hint, error, rejections, sizes, and extension tiles read type-role
 * tokens through component tokens (CLAUDE.md section 4): body-sm for the hint, error, and
 * rejections, caption for the sizes and tiles.
 *
 * States: hover (the panel's edge turns the action color, as Input's field), `:state(dragover)`
 * (selected fill, strong edge, status text), `:state(user-invalid)` (strong danger edge), and
 * `:state(disabled)`. Drag-over and invalid change the border's width, not only its color.
 *
 * Focus: on "Choose files" and each remove button, a gap in the surface color, then the ring
 * (visual spec 6.2), so the ring shows against the action-colored button and the dragged-over fill.
 *
 * Motion: the panel's border and fill, the icon tile, and the buttons' colors ease over
 * `--sta-motion-duration-short` (0s under reduced motion). Nothing moves or scales.
 *
 * Forced colors: Canvas / CanvasText with a ButtonText edge, Highlight on hover and drag-over,
 * tiles drawn as outlines instead of fills, GrayText while disabled; `box-shadow: none` is set
 * directly (CLAUDE.md section 5, Forced colors row).
 */
export const styles = css`
  :host {
    display: block;
    container: sta-file-upload / inline-size;
    /* Inline-size containment gives the host no width of its own, so a shrink-to-fit parent
       (a centered flex column) made it 0px wide: keep a minimum, capped by the container. */
    min-inline-size: min(var(--sta-file-upload-min-inline-size, var(--sta-size-file-upload)), 100%);
    --_gap: var(--sta-file-upload-gap, var(--sta-space-2));
    --_fg: var(--sta-color-text);
    --_hint-fg: var(--sta-color-text-subtle);
    --_error-fg: var(--sta-color-danger-fg);
    --_error-icon: var(--sta-color-danger-border);
    --_fg-disabled: var(--sta-color-disabled-fg);
    --_zone-bg: var(--sta-file-upload-zone-bg, var(--sta-color-surface));
    --_zone-bg-dragover: var(--sta-file-upload-zone-bg-dragover, var(--sta-color-selected-bg));
    --_zone-bg-disabled: var(--sta-color-disabled-bg);
    --_zone-border-color: var(--sta-file-upload-zone-border-color, var(--sta-color-border));
    --_zone-border-color-hover: var(
      --sta-file-upload-zone-border-color-hover,
      var(--sta-color-action-bg)
    );
    --_zone-border-color-dragover: var(
      --sta-file-upload-zone-border-color-dragover,
      var(--sta-color-action-bg)
    );
    --_zone-border-color-invalid: var(--sta-color-danger-border);
    --_zone-border-color-disabled: var(--sta-color-border-subtle);
    --_zone-border-width: var(--sta-file-upload-zone-border-width, var(--sta-border-width));
    --_zone-border-width-strong: var(--sta-border-width-strong);
    --_zone-border-style: var(--sta-file-upload-zone-border-style, solid);
    --_zone-radius: var(--sta-file-upload-zone-radius, var(--sta-radius-box));
    --_zone-padding-block: var(--sta-file-upload-zone-padding-block, var(--sta-space-4));
    --_zone-padding-inline: var(--sta-file-upload-zone-padding-inline, var(--sta-space-4));
    --_inner-gap: var(--sta-space-3);
    --_icon-bg: var(--sta-file-upload-icon-bg, var(--sta-color-selected-bg));
    --_icon-color: var(--sta-file-upload-icon-color, var(--sta-color-selected-fg));
    --_icon-tile-size: var(--sta-file-upload-icon-tile-size, var(--sta-size-control-min));
    --_icon-size: var(--sta-file-upload-icon-size, var(--sta-scale-size-24));
    --_drop-text-color: var(--sta-file-upload-drop-text-color, var(--sta-color-text));
    --_drop-text-color-dragover: var(
      --sta-file-upload-drop-text-color-dragover,
      var(--sta-color-selected-fg)
    );
    --_divider: var(--sta-file-upload-item-divider-color, var(--sta-color-border-subtle));
    --_item-padding-block: var(--sta-file-upload-item-padding-block, var(--sta-space-2));
    --_item-padding-inline: var(--sta-file-upload-item-padding-inline, var(--sta-space-4));
    --_type-bg: var(--sta-file-upload-type-bg, var(--sta-color-surface-raised));
    --_type-color: var(--sta-file-upload-type-color, var(--sta-color-text-subtle));
    --_type-tile-size: var(--sta-size-control-sm);
    --_size-color: var(--sta-file-upload-file-size-color, var(--sta-color-text-subtle));
    --_rejection-bg: var(--sta-file-upload-rejection-bg, var(--sta-color-danger-bg));
    --_remove-size: var(--sta-size-control-xs);
    --_remove-bg-hover: var(--sta-color-surface-hover);
    --_small-icon-size: var(--sta-scale-size-16);
    --_tile-edge: transparent;
    --_ring-color: var(--sta-focus-ring-color);
    --_ring-width: var(--sta-focus-ring-width);
    --_ring-offset: var(--sta-focus-ring-offset);
    --_ring-gap: var(--sta-color-surface);
    --_duration: var(--sta-motion-duration-short);
    --_easing: var(--sta-motion-easing);
    color: var(--_fg);
  }

  :host([hidden]) {
    display: none;
  }

  [hidden] {
    display: none !important;
  }

  [part='base'] {
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
  }

  [part='label'] {
    align-self: start;
    font-weight: var(--sta-font-weight-medium);
  }

  /* hide-label keeps the label as the trigger's name, and the status region is read, not seen.
     1px is part of the visually-hidden technique, not a theme value (as Copy Button's status). */
  :host([hide-label]) [part='label'],
  [part='status'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* Padding and gaps are grid tracks: [pad] icon [gap] text/hint [gap] button [pad]. */
  [part='drop-zone'] {
    --_strong-extra: calc(var(--_zone-border-width-strong) - var(--_zone-border-width));
    display: grid;
    grid-template-columns:
      var(--_zone-padding-inline) auto var(--_inner-gap) minmax(0, 1fr) var(--_inner-gap)
      auto var(--_zone-padding-inline);
    grid-template-rows: var(--_zone-padding-block) auto auto var(--_zone-padding-block) auto auto;
    grid-template-areas:
      '. . . . . . .'
      '. icon . text . button .'
      '. icon . hint . button .'
      '. . . . . . .'
      'list list list list list list list'
      'rejections rejections rejections rejections rejections rejections rejections';
    overflow: hidden;
    border-width: var(--_zone-border-width);
    border-style: var(--_zone-border-style);
    border-color: var(--_zone-border-color);
    border-radius: var(--_zone-radius);
    /* The strong states thicken the edge with an outline just inside the border, so nothing
       moves (and no layout change is animated). */
    outline: var(--_strong-extra) solid transparent;
    outline-offset: calc(-1 * var(--_zone-border-width-strong));
    background-color: var(--_zone-bg);
    cursor: pointer;
    transition-property: background-color, border-color, outline-color;
    transition-duration: var(--_duration);
    transition-timing-function: var(--_easing);
  }

  @container sta-file-upload (inline-size < 30rem) {
    [part='drop-zone'] {
      grid-template-columns:
        var(--_zone-padding-inline) auto var(--_inner-gap) minmax(0, 1fr)
        var(--_zone-padding-inline);
      grid-template-rows:
        var(--_zone-padding-block) auto auto var(--_inner-gap) auto var(--_zone-padding-block)
        auto auto;
      grid-template-areas:
        '. . . . .'
        '. icon . text .'
        '. icon . hint .'
        '. . . . .'
        '. button button button .'
        '. . . . .'
        'list list list list list'
        'rejections rejections rejections rejections rejections';
    }

    [part='button'] {
      justify-self: stretch;
      white-space: normal;
    }
  }

  @media (hover: hover) {
    :host(:not(:state(disabled)):not(:state(dragover))) [part='drop-zone']:hover {
      border-color: var(--_zone-border-color-hover);
    }
  }

  :host(:state(user-invalid)) [part='drop-zone'] {
    border-color: var(--_zone-border-color-invalid);
    outline-color: var(--_zone-border-color-invalid);
  }

  :host(:state(dragover)) [part='drop-zone'] {
    border-color: var(--_zone-border-color-dragover);
    outline-color: var(--_zone-border-color-dragover);
    background-color: var(--_zone-bg-dragover);
  }

  :host(:state(disabled)) [part='drop-zone'] {
    border-color: var(--_zone-border-color-disabled);
    outline-color: transparent;
    background-color: var(--_zone-bg-disabled);
    cursor: default;
  }

  [part='icon'] {
    grid-area: icon;
    align-self: center;
    display: grid;
    place-items: center;
    inline-size: var(--_icon-tile-size);
    block-size: var(--_icon-tile-size);
    border-radius: var(--_zone-radius);
    outline: var(--sta-border-width) solid var(--_tile-edge);
    outline-offset: calc(-1 * var(--sta-border-width));
    background-color: var(--_icon-bg);
    color: var(--_icon-color);
    transition-property: background-color;
    transition-duration: var(--_duration);
    transition-timing-function: var(--_easing);
  }

  [part='icon'] svg {
    display: block;
    inline-size: var(--_icon-size);
    block-size: var(--_icon-size);
  }

  :host(:state(dragover)) [part='icon'] {
    background-color: var(--_zone-bg);
  }

  [part='drop-text'] {
    grid-area: text;
    align-self: end;
    color: var(--_drop-text-color);
    font-weight: var(--sta-type-label-md-font-weight);
    line-height: var(--sta-type-label-md-line-height);
    overflow-wrap: anywhere;
  }

  /* With no hint, the status line takes both rows and centers on the icon. */
  [part='drop-zone']:has([part='hint'][hidden]) [part='drop-text'] {
    grid-row: 2 / 4;
    align-self: center;
  }

  :host(:state(dragover)) [part='drop-text'] {
    color: var(--_drop-text-color-dragover);
  }

  /* On touch the empty status line says "No files chosen" instead of the drop text. */
  .coarse {
    display: none;
  }

  @media (pointer: coarse) {
    .fine {
      display: none;
    }

    .coarse {
      display: inline;
    }
  }

  [part='hint'] {
    grid-area: hint;
    align-self: start;
    color: var(--_hint-fg);
    font-size: var(--sta-file-upload-hint-font-size, var(--sta-type-body-sm-font-size));
    line-height: var(--sta-file-upload-hint-line-height, var(--sta-type-body-sm-line-height));
    font-weight: var(--sta-file-upload-hint-font-weight, var(--sta-type-body-sm-font-weight));
    letter-spacing: var(
      --sta-file-upload-hint-letter-spacing,
      var(--sta-type-body-sm-letter-spacing)
    );
  }

  /* "Choose files": Button's primary variant, through Button's tokens. */
  [part='button'] {
    grid-area: button;
    align-self: center;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--sta-button-gap, var(--sta-space-2));
    box-sizing: border-box;
    min-inline-size: var(--sta-button-min-size, var(--sta-size-control-min));
    min-block-size: var(--sta-button-min-size, var(--sta-size-control-min));
    margin: var(--sta-space-0);
    padding-block: var(--sta-button-padding-block, var(--sta-space-1));
    padding-inline: var(--sta-button-padding-inline, var(--sta-space-4));
    border-width: var(--sta-button-border-width, var(--sta-border-width));
    border-style: solid;
    border-color: var(--sta-button-border-color, transparent);
    border-radius: var(--sta-button-radius, var(--sta-radius-button));
    background-color: var(--sta-button-bg, var(--sta-color-action-bg));
    box-shadow: var(--sta-button-shadow, none);
    color: var(--sta-button-fg, var(--sta-color-action-fg));
    font: inherit;
    font-size: var(--sta-button-font-size, inherit);
    line-height: var(--sta-button-line-height, var(--sta-type-label-md-line-height));
    font-weight: var(--sta-button-font-weight, var(--sta-font-weight-medium));
    letter-spacing: inherit;
    text-align: center;
    white-space: nowrap;
    cursor: pointer;
    transition-property: background-color, border-color, color, box-shadow;
    transition-duration: var(--_duration);
    transition-timing-function: var(--_easing);
  }

  @media (hover: hover) {
    [part='button']:not(:disabled):hover {
      background-color: var(--sta-button-bg-hover, var(--sta-color-action-bg-hover));
    }
  }

  [part='button']:not(:disabled):active {
    background-color: var(--sta-button-bg-active, var(--sta-color-action-bg-pressed));
    box-shadow: var(--sta-button-shadow-active, none);
  }

  [part='button']:disabled {
    background-color: var(--sta-button-bg-disabled, var(--sta-color-disabled-bg));
    color: var(--sta-button-fg-disabled, var(--sta-color-disabled-fg));
    box-shadow: none;
    cursor: not-allowed;
  }

  /* Replaced only where a ring is drawn (CLAUDE.md 3.5). */
  [part='button']:focus-visible,
  [part='remove']:focus-visible {
    outline-style: solid;
    outline-width: var(--sta-button-focus-ring-width, var(--_ring-width));
    outline-color: var(--sta-button-focus-ring-color, var(--_ring-color));
    outline-offset: var(--sta-button-focus-ring-offset, var(--_ring-offset));
    box-shadow: 0 0 0 var(--_ring-offset) var(--_ring-gap);
  }

  [part='button']:focus:not(:focus-visible),
  [part='remove']:focus:not(:focus-visible) {
    outline-style: none;
  }

  /* role="list" in the markup keeps these lists in Safari, which drops list semantics from a
     list without markers (utilities.spec.md, reset lists). */
  [part='list'],
  [part='rejections'] {
    margin: var(--sta-space-0);
    padding: var(--sta-space-0);
    list-style: none;
    cursor: auto;
  }

  [part='list'] {
    grid-area: list;
  }

  [part='rejections'] {
    grid-area: rejections;
  }

  [part='item'],
  [part='rejections'] > li {
    display: grid;
    align-items: center;
    column-gap: var(--_inner-gap);
    box-sizing: border-box;
    min-block-size: var(--sta-size-control-min);
    padding-block: var(--_item-padding-block);
    padding-inline: var(--_item-padding-inline);
    border-block-start: var(--sta-border-width) solid var(--_divider);
  }

  [part='item'] {
    grid-template-columns: auto minmax(0, 1fr) auto;
    grid-template-areas:
      'type name remove'
      'type size remove';
  }

  [part='file-type'] {
    grid-area: type;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    min-inline-size: var(--_type-tile-size);
    min-block-size: var(--_type-tile-size);
    padding-inline: var(--sta-space-1);
    border-radius: var(--sta-radius-md);
    outline: var(--sta-border-width) solid var(--_tile-edge);
    outline-offset: calc(-1 * var(--sta-border-width));
    background-color: var(--_type-bg);
    color: var(--_type-color);
    font-size: var(--sta-type-caption-font-size);
    line-height: var(--sta-type-caption-line-height);
    font-weight: var(--sta-font-weight-strong);
    letter-spacing: var(--sta-type-caption-letter-spacing);
  }

  [part='file-name'] {
    grid-area: name;
    overflow-wrap: anywhere;
  }

  [part='file-size'] {
    grid-area: size;
    color: var(--_size-color);
    font-size: var(--sta-file-upload-file-size-font-size, var(--sta-type-caption-font-size));
    line-height: var(--sta-file-upload-file-size-line-height, var(--sta-type-caption-line-height));
    font-weight: var(--sta-file-upload-file-size-font-weight, var(--sta-type-caption-font-weight));
    letter-spacing: var(
      --sta-file-upload-file-size-letter-spacing,
      var(--sta-type-caption-letter-spacing)
    );
  }

  [part='remove'] {
    grid-area: remove;
    display: grid;
    place-items: center;
    inline-size: var(--_remove-size);
    block-size: var(--_remove-size);
    margin: var(--sta-space-0);
    padding: var(--sta-space-0);
    border: none;
    border-radius: var(--sta-radius-md);
    background: none;
    color: var(--_hint-fg);
    cursor: pointer;
    transition-property: background-color, color;
    transition-duration: var(--_duration);
    transition-timing-function: var(--_easing);
  }

  [part='remove'] svg,
  [part='error-icon'] svg,
  .rejection-icon svg {
    display: block;
    inline-size: var(--_small-icon-size);
    block-size: var(--_small-icon-size);
  }

  @media (hover: hover) {
    [part='remove']:not(:disabled):hover {
      background-color: var(--_remove-bg-hover);
      color: var(--_fg);
    }
  }

  [part='remove']:disabled {
    cursor: default;
  }

  /* Rejections and the error: body-sm through the error tokens, an icon on the first line. */
  [part='rejections'] > li,
  [part='error'] {
    color: var(--_error-fg);
    font-size: var(--sta-file-upload-error-font-size, var(--sta-type-body-sm-font-size));
    line-height: var(--sta-file-upload-error-line-height, var(--sta-type-body-sm-line-height));
    font-weight: var(--sta-file-upload-error-font-weight, var(--sta-type-body-sm-font-weight));
    letter-spacing: var(
      --sta-file-upload-error-letter-spacing,
      var(--sta-type-body-sm-letter-spacing)
    );
    overflow-wrap: anywhere;
  }

  [part='rejections'] > li {
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
    column-gap: var(--sta-space-1);
    background-color: var(--_rejection-bg);
  }

  [part='error'] {
    display: flex;
    align-items: start;
    gap: var(--sta-space-1);
  }

  [part='error-icon'],
  .rejection-icon {
    display: inline-flex;
    flex: none;
    margin-block-start: calc((1lh - var(--_small-icon-size)) / 2);
    color: var(--_error-icon);
  }

  :host(:state(disabled)) [part='label'],
  :host(:state(disabled)) [part='drop-text'],
  :host(:state(disabled)) [part='hint'],
  :host(:state(disabled)) [part='icon'],
  :host(:state(disabled)) [part='file-name'],
  :host(:state(disabled)) [part='file-size'],
  :host(:state(disabled)) [part='file-type'],
  :host(:state(disabled)) [part='remove'] {
    color: var(--_fg-disabled);
  }

  @media (forced-colors: active) {
    :host {
      --_fg: CanvasText;
      --_hint-fg: CanvasText;
      --_error-fg: CanvasText;
      --_error-icon: CanvasText;
      --_fg-disabled: GrayText;
      --_zone-bg: Canvas;
      --_zone-bg-dragover: Canvas;
      --_zone-bg-disabled: Canvas;
      --_zone-border-color: ButtonText;
      --_zone-border-color-hover: Highlight;
      --_zone-border-color-dragover: Highlight;
      --_zone-border-color-invalid: CanvasText;
      --_zone-border-color-disabled: GrayText;
      --_icon-bg: Canvas;
      --_icon-color: CanvasText;
      --_drop-text-color: CanvasText;
      --_drop-text-color-dragover: CanvasText;
      --_divider: CanvasText;
      --_type-bg: Canvas;
      --_type-color: CanvasText;
      --_size-color: CanvasText;
      --_rejection-bg: Canvas;
      --_remove-bg-hover: Canvas;
      --_tile-edge: CanvasText;
      --_ring-color: Highlight;
      --_ring-gap: Canvas;
      --sta-button-border-color: ButtonBorder;
      --sta-button-fg-disabled: GrayText;
    }

    [part='button'],
    [part='remove'],
    [part='button']:focus-visible,
    [part='remove']:focus-visible {
      box-shadow: none;
    }
  }
`;
