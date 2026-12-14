import { css } from 'lit';

/**
 * Styles for gs-menu-button, gs-menu-item, and gs-menu-group. Every value is a
 * component token with a semantic fallback from src/tokens/tokens.css (CLAUDE.md section 4);
 * system colors appear only as token values inside the forced-colors blocks, except the menu's
 * `box-shadow: none`, set directly (CLAUDE.md section 5, Forced colors row). Logical properties
 * only, so the menu and its items mirror in RTL.
 *
 * The button: Button's own styles (`src/components/button/button.styles.ts`) are applied first
 * (decision H), so `--gs-button-*` tokens style it and it matches `<gs-button>`. These
 * styles add only the chevron.
 *
 * The menu: `anchoredPopupStyles` places it below the button, start-aligned, at least as wide as
 * the button, and scrolling within `--gs-menu-max-block-size`.
 *
 * Items: tokens set on `<gs-menu-button>` reach slotted items by inheritance (slotted
 * elements inherit from their slot). The focused item gets a solid highlight in the action colors,
 * Select's active-option style, 3:1 or more against the menu; a focused disabled item gets a ring
 * instead. Items are focused by script for both mouse and keyboard, so `:focus` (not
 * `:focus-visible`) draws it; the UA outline is replaced by that style.
 *
 * Motion: item backgrounds ease over `--gs-motion-duration-short` (0s under reduced motion);
 * the menu itself opens instantly.
 */
export const menuButtonStyles = css`
  [part='indicator'] {
    /* Follows the size's text (decision O); at m that property is the guaranteed-invalid
       initial value, so the chevron keeps the control size. */
    --_gs-menu-button-indicator-size: var(--_gs-button-size-font-size, var(--gs-control-size));
    flex: none;
    inline-size: var(--_gs-menu-button-indicator-size);
    block-size: var(--_gs-menu-button-indicator-size);
    margin-inline-end: calc(-1 * var(--gs-space-1));
  }

  :host([open]) [part='indicator'] {
    transform: scaleY(-1);
  }

  [part='menu'] {
    /* Default: the space available (the anchored popup caps it there), not the 20rem popup
       token, which suits a listbox but cuts most menus short (spec, Stage 6). */
    --_gs-popup-max-block-size: var(--gs-menu-max-block-size, 100dvh);
    --_gs-popup-motion-duration: var(--gs-menu-motion-duration, var(--gs-motion-duration-short));
    box-sizing: border-box;
    margin-block-start: var(--gs-menu-offset, var(--gs-space-1));
    padding: var(--gs-menu-padding, var(--gs-space-1));
    border-style: solid;
    border-width: var(--gs-border-width);
    border-color: var(--gs-menu-border-color, var(--gs-color-border-subtle));
    border-radius: var(--gs-menu-radius, var(--gs-radius-popup));
    background-color: var(--gs-menu-bg, var(--gs-color-surface));
    color: var(--gs-menu-fg, var(--gs-color-text));
    box-shadow: var(--gs-menu-shadow, none);
    font: inherit;
    font-weight: var(--gs-font-weight-normal);
    letter-spacing: inherit;
    text-align: start;
  }

  /* A slotted <hr> is the separator (native role). */
  [part='menu'] ::slotted(hr) {
    margin-block: var(--gs-space-1);
    margin-inline: var(--gs-space-0);
    border: none;
    border-block-start: var(--gs-border-width) solid
      var(--gs-menu-separator-color, var(--gs-color-border-subtle));
  }

  @media (forced-colors: active) {
    :host {
      --gs-menu-border-color: CanvasText;
      --gs-menu-separator-color: CanvasText;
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
    min-block-size: var(--gs-target-size-min);
    padding-block: var(--gs-menu-item-padding-block, var(--gs-space-2));
    padding-inline: var(--gs-menu-item-padding-inline, var(--gs-space-3));
    border-radius: var(--gs-menu-item-radius, var(--gs-radius-control));
    color: var(--gs-menu-fg, var(--gs-color-text));
    cursor: pointer;
    user-select: none;
    outline: none;
    transition-property: background-color, color;
    transition-duration: var(--gs-motion-duration-short);
    transition-timing-function: var(--gs-motion-easing);
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: flex;
    align-items: center;
    gap: var(--gs-space-2);
  }

  /* The check mark's box is always there on checkbox and radio items, so their labels align. */
  [part='check'] {
    display: inline-grid;
    place-items: center;
    flex: none;
    inline-size: var(--gs-control-size);
    block-size: var(--gs-control-size);
  }

  [part='check'] svg {
    inline-size: 100%;
    block-size: 100%;
  }

  [part='end'] {
    margin-inline-start: auto;
    padding-inline-start: var(--gs-space-4);
    color: var(--gs-menu-item-hint-fg, var(--gs-color-text-subtle));
  }

  @media (hover: hover) {
    :host(:hover:not([disabled])) {
      background-color: var(--gs-menu-item-bg-hover, var(--gs-color-surface-hover));
    }
  }

  /* Focus: a solid highlight in the action colors, 3:1 or more against the menu. */
  :host(:focus) {
    background-color: var(--gs-menu-item-bg-focus, var(--gs-color-action-bg));
    color: var(--gs-menu-item-fg-focus, var(--gs-color-action-fg));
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
    background-color: var(--gs-menubar-item-bg-open, var(--gs-color-surface-hover));
  }

  [part='submenu-indicator'] {
    display: inline-flex;
    flex: none;
    margin-inline-start: auto;
    inline-size: var(--gs-control-size);
    block-size: var(--gs-control-size);
  }

  :host(:state(in-bar)) [part='submenu-indicator'] {
    margin-inline-start: var(--gs-space-0);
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
    color: var(--gs-menu-item-fg-disabled, var(--gs-color-disabled-fg));
    cursor: default;
  }

  /* A focused disabled item keeps the disabled text color, so it still reads as unavailable, and
     shows focus with a ring inside its edge instead of the highlight. */
  :host([disabled]:focus) {
    background-color: transparent;
    color: var(--gs-menu-item-fg-disabled, var(--gs-color-disabled-fg));
    outline: var(--gs-focus-ring-width) solid var(--gs-focus-ring-color);
    outline-offset: calc(-1 * var(--gs-focus-ring-width));
  }

  @media (forced-colors: active) {
    :host {
      --gs-menu-item-bg-focus: Highlight;
      --gs-menu-item-fg-focus: HighlightText;
      --gs-menu-item-fg-disabled: GrayText;
      --gs-menu-item-hint-fg: CanvasText;
    }

    /* An open parent item is outlined, since backgrounds are forced. */
    :host(:state(expanded):not(:focus)) {
      outline: var(--gs-border-width) solid CanvasText;
      outline-offset: calc(-1 * var(--gs-border-width));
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
    padding-block: var(--gs-space-2) var(--gs-space-1);
    padding-inline: var(--gs-menu-item-padding-inline, var(--gs-space-3));
    color: var(--gs-menu-group-label-fg, var(--gs-color-text-subtle));
    font-weight: var(--gs-font-weight-strong);
  }

  @media (forced-colors: active) {
    :host {
      --gs-menu-group-label-fg: CanvasText;
    }
  }
`;
