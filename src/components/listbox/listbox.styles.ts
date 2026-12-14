import { css } from 'lit';

/**
 * Styles for gs-listbox. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values inside
 * the forced-colors block. Logical properties only.
 *
 * Layout: the label above the listbox; the listbox scrolls past `--gs-listbox-max-block-size`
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
    --_gs-field-hint-fg: var(--gs-listbox-hint-fg, var(--gs-color-text-subtle));
    --_gs-field-error-fg: var(--gs-listbox-error-fg, var(--gs-color-danger-icon));
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--gs-listbox-gap, var(--gs-space-2));
    color: var(--gs-listbox-fg, var(--gs-color-text));
  }

  [part='label'] {
    font-weight: var(--gs-font-weight-medium);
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
    max-block-size: var(--gs-listbox-max-block-size, var(--gs-size-listbox));
    overflow-y: auto;
    padding: var(--gs-listbox-padding, var(--gs-space-1));
    border-style: solid;
    border-width: var(--gs-listbox-border-width, var(--gs-border-width));
    border-color: var(--gs-listbox-border-color, var(--gs-color-border));
    border-radius: var(--gs-listbox-radius, var(--gs-radius-control));
    background-color: var(--gs-listbox-bg, var(--gs-color-surface));
    color: var(--gs-listbox-fg, var(--gs-color-text));
    user-select: none;
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  [part='listbox']:focus-visible {
    outline-style: solid;
    outline-width: var(--gs-listbox-focus-ring-width, var(--gs-focus-ring-width));
    outline-color: var(--gs-listbox-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: var(--gs-listbox-focus-ring-offset, var(--gs-focus-ring-offset));
  }

  [part='listbox']:focus:not(:focus-visible) {
    outline-style: none;
  }

  [part='group-label'] {
    padding-block: var(--gs-listbox-option-padding-block, var(--gs-space-2));
    padding-inline: var(--gs-listbox-option-padding-inline, var(--gs-space-3));
    color: var(--gs-listbox-group-label-fg, var(--gs-color-text-subtle));
    font-size: var(--gs-font-size-sm);
    font-weight: var(--gs-font-weight-strong);
  }

  [part~='option'] {
    display: grid;
    grid-template-columns: var(--gs-control-size) 1fr;
    align-items: center;
    column-gap: var(--gs-space-2);
    box-sizing: border-box;
    min-block-size: var(--gs-listbox-option-min-size, var(--gs-target-size-min));
    padding-block: var(--gs-listbox-option-padding-block, var(--gs-space-2));
    padding-inline: var(--gs-listbox-option-padding-inline, var(--gs-space-3));
    border-radius: var(--gs-listbox-radius, var(--gs-radius-control));
    cursor: pointer;
  }

  /* Text sits in the second column whether or not the check mark is there. */
  [part~='option'] > span:not([part]) {
    grid-column: 2;
    min-inline-size: var(--gs-space-0);
    overflow-wrap: anywhere;
  }

  [part='check'] {
    grid-column: 1;
    display: inline-flex;
  }

  [part='check'] svg {
    display: block;
    inline-size: var(--gs-control-size);
    block-size: var(--gs-control-size);
  }

  [part~='option-selected'] {
    background-color: var(--gs-listbox-option-bg-selected, var(--gs-color-selected-bg));
    color: var(--gs-listbox-option-fg-selected, var(--gs-color-selected-fg));
  }

  /* Hover only on devices that hover, so touch does not leave a sticky outline. */
  @media (hover: hover) {
    :host(:not(:state(disabled)):not([readonly]))
      [part~='option']:not([part~='option-disabled']):hover {
      outline-style: solid;
      outline-width: var(--gs-listbox-border-width, var(--gs-border-width));
      outline-color: var(--gs-listbox-border-color-hover, var(--gs-color-action-bg));
      outline-offset: calc(-1 * var(--gs-listbox-border-width, var(--gs-border-width)));
    }
  }

  /* The active option, while the listbox has focus: drawn after hover so it wins. */
  [part='listbox']:focus [part~='option-active'] {
    outline-style: solid;
    outline-width: var(--gs-listbox-focus-ring-width, var(--gs-focus-ring-width));
    outline-color: var(--gs-listbox-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: calc(-1 * var(--gs-listbox-focus-ring-width, var(--gs-focus-ring-width)));
  }

  [part~='option-disabled'] {
    color: var(--gs-listbox-fg-disabled, var(--gs-color-disabled-fg));
    cursor: default;
  }

  /*
   * Read-only (field-parity.spec.md, decision J): a raised fill; selected options keep their
   * selected look; no hover outline. Disabled wins.
   */
  :host([readonly]:not(:state(disabled))) [part='listbox'] {
    background-color: var(--gs-listbox-bg-readonly, var(--gs-color-surface-raised));
  }

  :host([readonly]:not(:state(disabled))) [part~='option'] {
    cursor: default;
  }

  /* User-invalid: a danger edge on the list. */
  :host(:state(user-invalid)) [part='listbox'] {
    border-color: var(--gs-listbox-border-color-invalid, var(--gs-color-danger-border));
  }

  :host(:state(disabled)) [part='listbox'] {
    border-color: var(--gs-listbox-fg-disabled, var(--gs-color-disabled-fg));
    background-color: var(--gs-listbox-bg-disabled, var(--gs-color-disabled-bg));
    color: var(--gs-listbox-fg-disabled, var(--gs-color-disabled-fg));
  }

  :host(:state(disabled)) [part~='option'],
  :host(:state(disabled)) [part='label'],
  :host(:state(disabled)) [part='hint'],
  :host(:state(disabled)) [part='group-label'] {
    color: var(--gs-listbox-fg-disabled, var(--gs-color-disabled-fg));
    cursor: default;
  }

  /* System colors are set only as token values (CLAUDE.md section 4). */
  @media (forced-colors: active) {
    :host {
      --gs-listbox-border-color: CanvasText;
      --gs-listbox-border-color-hover: CanvasText;
      --gs-listbox-option-bg-selected: Highlight;
      --gs-listbox-option-fg-selected: HighlightText;
      --gs-listbox-focus-ring-color: CanvasText;
      --gs-listbox-fg-disabled: GrayText;
      --gs-listbox-bg-readonly: Canvas;
      --gs-listbox-border-color-invalid: CanvasText;
      --gs-listbox-hint-fg: CanvasText;
      --gs-listbox-error-fg: CanvasText;
    }

    /* The active outline sits on a Highlight background when the option is also selected. */
    /* Drawn a ring's width further in, so it sits inside a selected option's Highlight
       background (contrast with Highlight) rather than at its edge against Canvas. */
    [part='listbox']:focus [part~='option-active'] {
      outline-offset: calc(-2 * var(--gs-listbox-focus-ring-width, var(--gs-focus-ring-width)));
    }
  }
`;
