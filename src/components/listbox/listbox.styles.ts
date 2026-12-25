import { css } from 'lit';

/**
 * Styles for sta-listbox. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values inside
 * the forced-colors block. Logical properties only.
 *
 * Layout: the label above the listbox; the listbox scrolls past `--sta-listbox-max-block-size`
 * (decision L). Each option is a two-column grid: the check mark's column at inline-start (kept
 * empty on unselected options, so the text lines up), then the text.
 *
 * States (part names set by the listbox, and `:state(disabled)` from the shared mixin):
 * - selected (`option-selected`): a tinted background and the check mark, so it isn't color alone;
 * - active (`option-active`): an inset outline in the focus-ring color, only while the listbox has
 *   focus (from a click too, since the arrows then move from it); the listbox itself gets the
 *   focus ring only for keyboard focus (`:focus-visible`);
 * - hover (devices that hover): an inset outline in the hover color, as Select; it never moves the
 *   active option;
 * - disabled options and a disabled listbox: the disabled colors, default cursor.
 *
 * Motion: none. Selecting and moving are instant.
 *
 * Forced colors: listbox border CanvasText; selected options Highlight / HighlightText (the check
 * mark is currentColor); the active outline and hover outline CanvasText, the active one inset a
 * further ring's width so it sits inside a selected option's Highlight; disabled text GrayText.
 */
export const styles = css`
  :host {
    display: block;
    --_sta-field-hint-fg: var(--sta-listbox-hint-fg, var(--sta-color-text-subtle));
    --_sta-field-error-fg: var(--sta-listbox-error-fg, var(--sta-color-danger-icon));
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--sta-listbox-gap, var(--sta-space-2));
    color: var(--sta-listbox-fg, var(--sta-color-text));
  }

  [part='label'] {
    font-weight: var(--sta-font-weight-medium);
  }

  [part='label'][hidden] {
    display: none;
  }

  /* hide-label: the label stays the accessible name but isn't shown (CLAUDE.md section 6, Labels).
     1px is part of the visually-hidden technique, not a theme value (as Select). */
  :host([hide-label]) [part='label'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  [part='listbox'] {
    box-sizing: border-box;
    max-block-size: var(--sta-listbox-max-block-size, var(--sta-size-listbox));
    overflow-y: auto;
    padding: var(--sta-listbox-padding, var(--sta-space-1));
    border-style: solid;
    border-width: var(--sta-listbox-border-width, var(--sta-border-width));
    border-color: var(--sta-listbox-border-color, var(--sta-color-border));
    border-radius: var(--sta-listbox-radius, var(--sta-radius-control));
    background-color: var(--sta-listbox-bg, var(--sta-color-surface));
    color: var(--sta-listbox-fg, var(--sta-color-text));
    user-select: none;
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  [part='listbox']:focus-visible {
    outline-style: solid;
    outline-width: var(--sta-listbox-focus-ring-width, var(--sta-focus-ring-width));
    outline-color: var(--sta-listbox-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-listbox-focus-ring-offset, var(--sta-focus-ring-offset));
  }

  [part='listbox']:focus:not(:focus-visible) {
    outline-style: none;
  }

  [part='group-label'] {
    padding-block: var(--sta-listbox-option-padding-block, var(--sta-space-2));
    padding-inline: var(--sta-listbox-option-padding-inline, var(--sta-space-3));
    color: var(--sta-listbox-group-label-fg, var(--sta-color-text-subtle));
    font-size: var(--sta-font-size-sm);
    font-weight: var(--sta-font-weight-strong);
  }

  [part~='option'] {
    display: grid;
    grid-template-columns: var(--sta-control-size) 1fr;
    align-items: center;
    column-gap: var(--sta-space-2);
    box-sizing: border-box;
    min-block-size: var(--sta-listbox-option-min-size, var(--sta-target-size-min));
    padding-block: var(--sta-listbox-option-padding-block, var(--sta-space-2));
    padding-inline: var(--sta-listbox-option-padding-inline, var(--sta-space-3));
    border-radius: var(--sta-listbox-radius, var(--sta-radius-control));
    cursor: pointer;
  }

  /* Text sits in the second column whether or not the check mark is there. */
  [part~='option'] > span:not([part]) {
    grid-column: 2;
    min-inline-size: var(--sta-space-0);
    overflow-wrap: anywhere;
  }

  [part='check'] {
    grid-column: 1;
    display: inline-flex;
  }

  [part='check'] svg {
    display: block;
    inline-size: var(--sta-control-size);
    block-size: var(--sta-control-size);
  }

  [part~='option-selected'] {
    background-color: var(--sta-listbox-option-bg-selected, var(--sta-color-selected-bg));
    color: var(--sta-listbox-option-fg-selected, var(--sta-color-selected-fg));
  }

  /* Hover only on devices that hover, so touch does not leave a sticky outline. */
  @media (hover: hover) {
    :host(:not(:state(disabled)):not([readonly]))
      [part~='option']:not([part~='option-disabled']):hover {
      outline-style: solid;
      outline-width: var(--sta-listbox-border-width, var(--sta-border-width));
      outline-color: var(--sta-listbox-border-color-hover, var(--sta-color-action-bg));
      outline-offset: calc(-1 * var(--sta-listbox-border-width, var(--sta-border-width)));
    }
  }

  /* The active option, while the listbox has focus: drawn after hover so it wins. */
  [part='listbox']:focus [part~='option-active'] {
    outline-style: solid;
    outline-width: var(--sta-listbox-focus-ring-width, var(--sta-focus-ring-width));
    outline-color: var(--sta-listbox-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: calc(-1 * var(--sta-listbox-focus-ring-width, var(--sta-focus-ring-width)));
  }

  [part~='option-disabled'] {
    color: var(--sta-listbox-fg-disabled, var(--sta-color-disabled-fg));
    cursor: default;
  }

  /*
   * Read-only (field-parity.spec.md, decision J): a raised fill; selected options keep their
   * selected look; no hover outline. Disabled wins.
   */
  :host([readonly]:not(:state(disabled))) [part='listbox'] {
    background-color: var(--sta-listbox-bg-readonly, var(--sta-color-surface-raised));
  }

  :host([readonly]:not(:state(disabled))) [part~='option'] {
    cursor: default;
  }

  /* User-invalid: a danger edge on the list. */
  :host(:state(user-invalid)) [part='listbox'] {
    border-color: var(--sta-listbox-border-color-invalid, var(--sta-color-danger-border));
  }

  :host(:state(disabled)) [part='listbox'] {
    border-color: var(--sta-listbox-fg-disabled, var(--sta-color-disabled-fg));
    background-color: var(--sta-listbox-bg-disabled, var(--sta-color-disabled-bg));
    color: var(--sta-listbox-fg-disabled, var(--sta-color-disabled-fg));
  }

  :host(:state(disabled)) [part~='option'],
  :host(:state(disabled)) [part='label'],
  :host(:state(disabled)) [part='hint'],
  :host(:state(disabled)) [part='group-label'] {
    color: var(--sta-listbox-fg-disabled, var(--sta-color-disabled-fg));
    cursor: default;
  }

  /* System colors are set only as token values (CLAUDE.md section 4). */
  @media (forced-colors: active) {
    :host {
      --sta-listbox-border-color: CanvasText;
      --sta-listbox-border-color-hover: CanvasText;
      --sta-listbox-option-bg-selected: Highlight;
      --sta-listbox-option-fg-selected: HighlightText;
      --sta-listbox-focus-ring-color: CanvasText;
      --sta-listbox-fg-disabled: GrayText;
      --sta-listbox-bg-readonly: Canvas;
      --sta-listbox-border-color-invalid: CanvasText;
      --sta-listbox-hint-fg: CanvasText;
      --sta-listbox-error-fg: CanvasText;
    }

    /* The active outline sits on a Highlight background when the option is also selected. */
    /* Drawn a ring's width further in, so it sits inside a selected option's Highlight
       background (contrast with Highlight) rather than at its edge against Canvas. */
    [part='listbox']:focus [part~='option-active'] {
      outline-offset: calc(-2 * var(--sta-listbox-focus-ring-width, var(--sta-focus-ring-width)));
    }
  }
`;
