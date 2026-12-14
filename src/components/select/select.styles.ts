import { css } from 'lit';

/**
 * Styles for gs-select. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values
 * inside the forced-colors block. Logical properties only. Positioning of the listbox comes
 * from `anchoredPopupStyles` (src/internal/anchored-popup.ts), applied before these styles,
 * with the list opt-ins (decision P): start alignment, anchor width, and scrolling.
 *
 * State styling: `:host([open])`, `:host(:state(disabled))` (set by the shared mixin), and the
 * option part names (`option-active`, `option-selected`, `option-disabled`). Pointer hover on
 * an option does not move the active option; it draws an inset outline in the trigger's hover
 * border color.
 *
 * The committed option's check mark is generated content with empty alternative text
 * (`content: '✓' / ''`), so it is not part of the option's accessible name, and it uses
 * currentColor, so it stays visible in forced colors.
 *
 * The active option is a solid highlight in the action colors, 3:1 or more against the list, so
 * it is not shown by color alone (amended 2026-12-08: it was a tint plus a bar at the start).
 *
 * Motion: only the combobox border eases, over `--gs-motion-duration-short` (0s under
 * prefers-reduced-motion). Moving the active option is never animated, so keyboard movement
 * is instant.
 *
 * Forced colors: trigger border ButtonText; active option Highlight / HighlightText; disabled text GrayText; listbox border CanvasText and no shadow
 * (the border carries the edge).
 */
export const styles = css`
  :host {
    display: inline-block;
    --_gs-field-hint-fg: var(--gs-select-hint-fg, var(--gs-color-text-subtle));
    --_gs-field-error-fg: var(--gs-select-error-fg, var(--gs-color-danger-icon));
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: inline-flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--gs-select-gap, var(--gs-space-2));
    color: var(--gs-select-fg, var(--gs-color-text));
  }

  [part='label'] {
    font-weight: var(--gs-font-weight-medium);
  }

  [part='label'][hidden] {
    display: none;
  }

  /* hide-label: the label stays the accessible name but isn't shown (CLAUDE.md section 6, Labels).
     1px is part of the visually-hidden technique, not a theme value (as Copy Button's status). */
  :host([hide-label]) [part='label'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  [part='trigger'] {
    display: flex;
    align-items: center;
    gap: var(--gs-select-gap, var(--gs-space-2));
    box-sizing: border-box;
    min-block-size: var(--gs-select-min-size, var(--gs-size-control-min));
    min-inline-size: var(--gs-select-min-size, var(--gs-target-size-min));
    padding-block: var(--gs-select-padding-block, var(--gs-space-1));
    padding-inline: var(--gs-select-padding-inline, var(--gs-space-3));
    border-style: solid;
    border-width: var(--gs-select-border-width, var(--gs-border-width));
    border-color: var(--gs-select-border-color, var(--gs-color-border));
    border-radius: var(--gs-select-radius, var(--gs-radius-control));
    background-color: var(--gs-select-bg, var(--gs-color-surface));
    color: var(--gs-select-fg, var(--gs-color-text));
    cursor: pointer;
    user-select: none;
    transition-property: border-color;
    transition-duration: var(--gs-motion-duration-short);
    transition-timing-function: var(--gs-motion-easing);
  }

  [part='value'] {
    flex: 1;
    min-inline-size: var(--gs-space-0);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [part='icon'] {
    display: inline-flex;
    flex: none;
    inline-size: var(--gs-select-icon-size, var(--gs-control-size));
    block-size: var(--gs-select-icon-size, var(--gs-control-size));
  }

  [part='icon'] svg {
    display: block;
    inline-size: inherit;
    block-size: inherit;
  }

  /* Hover only on devices that hover, so touch does not leave a sticky hover color. */
  @media (hover: hover) {
    :host(:not(:state(disabled)):not([readonly])) [part='trigger']:hover {
      border-color: var(--gs-select-border-color-hover, var(--gs-color-action-bg));
    }

    [part~='option']:not([part~='option-disabled']):hover {
      outline-style: solid;
      outline-width: var(--gs-select-border-width, var(--gs-border-width));
      outline-color: var(--gs-select-border-color-hover, var(--gs-color-action-bg));
      outline-offset: calc(-1 * var(--gs-select-border-width, var(--gs-border-width)));
    }
  }

  :host([open]) [part='trigger'] {
    border-color: var(--gs-select-border-color-hover, var(--gs-color-action-bg));
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  [part='trigger']:focus-visible {
    outline-style: solid;
    outline-width: var(--gs-select-focus-ring-width, var(--gs-focus-ring-width));
    outline-color: var(--gs-select-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: var(--gs-select-focus-ring-offset, var(--gs-focus-ring-offset));
  }

  [part='trigger']:focus:not(:focus-visible) {
    outline-style: none;
  }

  /*
   * Read-only (field-parity.spec.md, decision H; visual spec, open item 2): a raised fill and no
   * chevron, since the list never opens. Disabled wins.
   */
  :host([readonly]:not(:state(disabled))) [part='trigger'] {
    background-color: var(--gs-select-bg-readonly, var(--gs-color-surface-raised));
    cursor: default;
  }

  :host([readonly]:not(:state(disabled))) [part='icon'] {
    display: none;
  }

  /* User-invalid: a danger edge on the trigger. */
  :host(:state(user-invalid)) [part='trigger'] {
    border-color: var(--gs-select-border-color-invalid, var(--gs-color-danger-border));
  }

  :host(:state(disabled)) [part='trigger'] {
    border-color: var(--gs-select-fg-disabled, var(--gs-color-disabled-fg));
    background-color: var(--gs-select-bg-disabled, var(--gs-color-disabled-bg));
    color: var(--gs-select-fg-disabled, var(--gs-color-disabled-fg));
    cursor: default;
  }

  :host(:state(disabled)) [part='label'],
  :host(:state(disabled)) [part='hint'] {
    color: var(--gs-select-fg-disabled, var(--gs-color-disabled-fg));
  }

  [part='listbox'] {
    --_gs-popup-motion-duration: var(--gs-select-motion-duration, var(--gs-motion-duration-short));
    --_gs-popup-max-block-size: var(
      --gs-select-listbox-max-block-size,
      var(--gs-popup-max-block-size)
    );
    box-sizing: border-box;
    margin-block-start: var(--gs-select-listbox-offset, var(--gs-space-1));
    padding: var(--gs-select-listbox-padding, var(--gs-space-1));
    border-style: solid;
    border-width: var(--gs-select-border-width, var(--gs-border-width));
    border-color: var(--gs-select-listbox-border-color, var(--gs-color-border-subtle));
    border-radius: var(--gs-select-listbox-radius, var(--gs-radius-popup));
    background-color: var(--gs-select-listbox-bg, var(--gs-color-surface));
    color: var(--gs-select-fg, var(--gs-color-text));
    box-shadow: var(--gs-select-listbox-shadow, var(--gs-shadow-raised));
    font: inherit;
    letter-spacing: inherit;
  }

  [part~='option'] {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gs-select-gap, var(--gs-space-2));
    box-sizing: border-box;
    min-block-size: var(--gs-select-min-size, var(--gs-target-size-min));
    padding-block: var(--gs-select-padding-block, var(--gs-space-2));
    padding-inline: var(--gs-select-padding-inline, var(--gs-space-3));
    border-radius: var(--gs-select-option-radius, var(--gs-radius-control));
    cursor: pointer;
  }

  [part~='option-selected']::after {
    content: '✓' / '';
    flex: none;
    color: currentColor;
  }

  /* The active option: a solid highlight in the action colors, 3:1 or more against the list. */
  [part~='option-active'] {
    background-color: var(--gs-select-option-bg-active, var(--gs-color-action-bg));
    color: var(--gs-select-option-fg-active, var(--gs-color-action-fg));
  }

  [part~='option-disabled'] {
    color: var(--gs-select-fg-disabled, var(--gs-color-disabled-fg));
    cursor: default;
  }

  /* System colors are set only as token values (CLAUDE.md section 4). */
  @media (forced-colors: active) {
    :host {
      --gs-select-border-color: ButtonText;
      --gs-select-border-color-hover: ButtonText;
      --gs-select-option-bg-active: Highlight;
      --gs-select-option-fg-active: HighlightText;
      --gs-select-listbox-border-color: CanvasText;
      --gs-select-fg-disabled: GrayText;
      --gs-select-listbox-shadow: none;
      --gs-select-bg-readonly: Canvas;
      --gs-select-border-color-invalid: CanvasText;
      --gs-select-hint-fg: CanvasText;
      --gs-select-error-fg: CanvasText;
    }
  }
`;
