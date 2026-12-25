import { css } from 'lit';

/**
 * Styles for sta-menu-button, sta-menu-item, and sta-menu-group. Every value is a
 * component token with a semantic fallback from src/tokens/tokens.css (CLAUDE.md section 4);
 * system colors appear only as token values inside the forced-colors blocks, except the menu's
 * `box-shadow: none`, set directly (CLAUDE.md section 5, Forced colors row). Logical properties
 * only, so the menu and its items mirror in RTL.
 *
 * The button: Button's own styles (`src/components/button/button.styles.ts`) are applied first
 * (decision H), so `--sta-button-*` tokens style it and it matches `<sta-button>`. These
 * styles add only the chevron.
 *
 * The menu: `anchoredPopupStyles` places it below the button, start-aligned, at least as wide as
 * the button, and scrolling within `--sta-menu-max-block-size`.
 *
 * Items: tokens set on `<sta-menu-button>` reach slotted items by inheritance (slotted
 * elements inherit from their slot). The focused item gets a solid highlight in the action colors,
 * Select's active-option style, 3:1 or more against the menu; a focused disabled item gets a ring
 * instead. Items are focused by script for both mouse and keyboard, so `:focus` (not
 * `:focus-visible`) draws it; the UA outline is replaced by that style.
 *
 * Motion: item backgrounds ease over `--sta-motion-duration-short` (0s under reduced motion);
 * the menu itself opens instantly.
 */
export const menuButtonStyles = css`
  [part='indicator'] {
    /* Follows the size's text (decision O); at m that property is the guaranteed-invalid
       initial value, so the chevron keeps the control size. */
    --_sta-menu-button-indicator-size: var(--_sta-button-size-font-size, var(--sta-control-size));
    flex: none;
    inline-size: var(--_sta-menu-button-indicator-size);
    block-size: var(--_sta-menu-button-indicator-size);
    margin-inline-end: calc(-1 * var(--sta-space-1));
  }

  :host([open]) [part='indicator'] {
    transform: scaleY(-1);
  }

  [part='menu'] {
    /* Default: the space available (the anchored popup caps it there), not the 20rem popup
       token, which suits a listbox but cuts most menus short (spec, Stage 6). */
    --_sta-popup-max-block-size: var(--sta-menu-max-block-size, 100dvh);
    --_sta-popup-motion-duration: var(--sta-menu-motion-duration, var(--sta-motion-duration-short));
    box-sizing: border-box;
    margin-block-start: var(--sta-menu-offset, var(--sta-space-1));
    padding: var(--sta-menu-padding, var(--sta-space-1));
    border-style: solid;
    border-width: var(--sta-border-width);
    border-color: var(--sta-menu-border-color, var(--sta-color-border-subtle));
    border-radius: var(--sta-menu-radius, var(--sta-radius-popup));
    background-color: var(--sta-menu-bg, var(--sta-color-surface));
    color: var(--sta-menu-fg, var(--sta-color-text));
    box-shadow: var(--sta-menu-shadow, none);
    font: inherit;
    font-weight: var(--sta-font-weight-normal);
    letter-spacing: inherit;
    text-align: start;
  }

  /* A slotted <hr> is the separator (native role). */
  [part='menu'] ::slotted(hr) {
    margin-block: var(--sta-space-1);
    margin-inline: var(--sta-space-0);
    border: none;
    border-block-start: var(--sta-border-width) solid
      var(--sta-menu-separator-color, var(--sta-color-border-subtle));
  }

  @media (forced-colors: active) {
    :host {
      --sta-menu-border-color: CanvasText;
      --sta-menu-separator-color: CanvasText;
    }

    [part='menu'] {
      box-shadow: none;
    }
  }
`;

export const menuItemStyles = css`
  :host {
    position: relative;
    display: block;
    box-sizing: border-box;
    min-block-size: var(--sta-target-size-min);
    padding-block: var(--sta-menu-item-padding-block, var(--sta-space-2));
    padding-inline: var(--sta-menu-item-padding-inline, var(--sta-space-3));
    border-radius: var(--sta-menu-item-radius, var(--sta-radius-control));
    color: var(--sta-menu-fg, var(--sta-color-text));
    cursor: pointer;
    user-select: none;
    outline: none;
    transition-property: background-color, color;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: flex;
    align-items: center;
    gap: var(--sta-space-2);
  }

  /* The check mark's box is always there on checkbox and radio items, so their labels align. */
  [part='check'] {
    display: inline-grid;
    place-items: center;
    flex: none;
    inline-size: var(--sta-control-size);
    block-size: var(--sta-control-size);
  }

  [part='check'] svg {
    inline-size: 100%;
    block-size: 100%;
  }

  [part='end'] {
    margin-inline-start: auto;
    padding-inline-start: var(--sta-space-4);
    color: var(--sta-menu-item-hint-fg, var(--sta-color-text-subtle));
  }

  @media (hover: hover) {
    :host(:hover:not([disabled])) {
      background-color: var(--sta-menu-item-bg-hover, var(--sta-color-surface-hover));
    }
  }

  /* Focus: a solid highlight in the action colors, 3:1 or more against the menu. */
  :host(:focus) {
    background-color: var(--sta-menu-item-bg-focus, var(--sta-color-action-bg));
    color: var(--sta-menu-item-fg-focus, var(--sta-color-action-fg));
  }

  :host(:focus) [part='end'] {
    color: inherit;
  }

  /*
   * In a menubar (menubar.spec.md, Stage 6): an item whose menu is open keeps a background while
   * focus is in its menu. The submenu chevron points to the inline end (mirrored in right-to-left), and
   * down on a menubar item in a row, where its menu opens below.
   */
  :host(:state(expanded):not(:focus)) {
    background-color: var(--sta-menubar-item-bg-open, var(--sta-color-surface-hover));
  }

  [part='submenu-indicator'] {
    display: inline-flex;
    flex: none;
    margin-inline-start: auto;
    inline-size: var(--sta-control-size);
    block-size: var(--sta-control-size);
  }

  :host(:state(in-bar)) [part='submenu-indicator'] {
    margin-inline-start: var(--sta-space-0);
  }

  [part='submenu-indicator'] svg {
    inline-size: 100%;
    block-size: 100%;
  }

  :host(:dir(rtl)) [part='submenu-indicator'] svg {
    transform: scaleX(-1);
  }

  :host(:state(in-row)) [part='submenu-indicator'] svg {
    transform: rotate(90deg);
  }

  :host([disabled]) {
    color: var(--sta-menu-item-fg-disabled, var(--sta-color-disabled-fg));
    cursor: default;
  }

  /* A focused disabled item keeps the disabled text color, so it still reads as unavailable, and
     shows focus with a ring inside its edge instead of the highlight. */
  :host([disabled]:focus) {
    background-color: transparent;
    color: var(--sta-menu-item-fg-disabled, var(--sta-color-disabled-fg));
    outline: var(--sta-focus-ring-width) solid var(--sta-focus-ring-color);
    outline-offset: calc(-1 * var(--sta-focus-ring-width));
  }

  @media (forced-colors: active) {
    :host {
      --sta-menu-item-bg-focus: Highlight;
      --sta-menu-item-fg-focus: HighlightText;
      --sta-menu-item-fg-disabled: GrayText;
      --sta-menu-item-hint-fg: CanvasText;
    }

    /* An open parent item is outlined, since backgrounds are forced. */
    :host(:state(expanded):not(:focus)) {
      outline: var(--sta-border-width) solid CanvasText;
      outline-offset: calc(-1 * var(--sta-border-width));
    }
  }
`;

export const menuGroupStyles = css`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  [part='label'] {
    padding-block: var(--sta-space-2) var(--sta-space-1);
    padding-inline: var(--sta-menu-item-padding-inline, var(--sta-space-3));
    color: var(--sta-menu-group-label-fg, var(--sta-color-text-subtle));
    font-weight: var(--sta-font-weight-strong);
  }

  @media (forced-colors: active) {
    :host {
      --sta-menu-group-label-fg: CanvasText;
    }
  }
`;
