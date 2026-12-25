import { css } from 'lit';

/**
 * Styles for sta-select. Every value is a component token with a semantic fallback from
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
 * Motion: only the combobox border eases, over `--sta-motion-duration-short` (0s under
 * prefers-reduced-motion). Moving the active option is never animated, so keyboard movement
 * is instant.
 *
 * Forced colors: trigger border ButtonText; active option Highlight / HighlightText; disabled text GrayText; listbox border CanvasText and no shadow
 * (the border carries the edge).
 */
export const styles = css`
  :host {
    display: inline-block;
    --_sta-field-hint-fg: var(--sta-select-hint-fg, var(--sta-color-text-subtle));
    --_sta-field-error-fg: var(--sta-select-error-fg, var(--sta-color-danger-icon));
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: inline-flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--sta-select-gap, var(--sta-space-2));
    color: var(--sta-select-fg, var(--sta-color-text));
  }

  [part='label'] {
    font-weight: var(--sta-font-weight-medium);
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
    gap: var(--sta-select-gap, var(--sta-space-2));
    box-sizing: border-box;
    min-block-size: var(--sta-select-min-size, var(--sta-size-control-min));
    min-inline-size: var(--sta-select-min-size, var(--sta-target-size-min));
    padding-block: var(--sta-select-padding-block, var(--sta-space-1));
    padding-inline: var(--sta-select-padding-inline, var(--sta-space-3));
    border-style: solid;
    border-width: var(--sta-select-border-width, var(--sta-border-width));
    border-color: var(--sta-select-border-color, var(--sta-color-border));
    border-radius: var(--sta-select-radius, var(--sta-radius-control));
    background-color: var(--sta-select-bg, var(--sta-color-surface));
    color: var(--sta-select-fg, var(--sta-color-text));
    cursor: pointer;
    user-select: none;
    transition-property: border-color;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  [part='value'] {
    flex: 1;
    min-inline-size: var(--sta-space-0);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [part='icon'] {
    display: inline-flex;
    flex: none;
    inline-size: var(--sta-select-icon-size, var(--sta-control-size));
    block-size: var(--sta-select-icon-size, var(--sta-control-size));
  }

  [part='icon'] svg {
    display: block;
    inline-size: inherit;
    block-size: inherit;
  }

  /* Hover only on devices that hover, so touch does not leave a sticky hover color. */
  @media (hover: hover) {
    :host(:not(:state(disabled)):not([readonly])) [part='trigger']:hover {
      border-color: var(--sta-select-border-color-hover, var(--sta-color-action-bg));
    }

    [part~='option']:not([part~='option-disabled']):hover {
      outline-style: solid;
      outline-width: var(--sta-select-border-width, var(--sta-border-width));
      outline-color: var(--sta-select-border-color-hover, var(--sta-color-action-bg));
      outline-offset: calc(-1 * var(--sta-select-border-width, var(--sta-border-width)));
    }
  }

  :host([open]) [part='trigger'] {
    border-color: var(--sta-select-border-color-hover, var(--sta-color-action-bg));
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  [part='trigger']:focus-visible {
    outline-style: solid;
    outline-width: var(--sta-select-focus-ring-width, var(--sta-focus-ring-width));
    outline-color: var(--sta-select-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-select-focus-ring-offset, var(--sta-focus-ring-offset));
  }

  [part='trigger']:focus:not(:focus-visible) {
    outline-style: none;
  }

  /*
   * Read-only (field-parity.spec.md, decision H; visual spec, open item 2): a raised fill and no
   * chevron, since the list never opens. Disabled wins.
   */
  :host([readonly]:not(:state(disabled))) [part='trigger'] {
    background-color: var(--sta-select-bg-readonly, var(--sta-color-surface-raised));
    cursor: default;
  }

  :host([readonly]:not(:state(disabled))) [part='icon'] {
    display: none;
  }

  /* User-invalid: a danger edge on the trigger. */
  :host(:state(user-invalid)) [part='trigger'] {
    border-color: var(--sta-select-border-color-invalid, var(--sta-color-danger-border));
  }

  :host(:state(disabled)) [part='trigger'] {
    border-color: var(--sta-select-fg-disabled, var(--sta-color-disabled-fg));
    background-color: var(--sta-select-bg-disabled, var(--sta-color-disabled-bg));
    color: var(--sta-select-fg-disabled, var(--sta-color-disabled-fg));
    cursor: default;
  }

  :host(:state(disabled)) [part='label'],
  :host(:state(disabled)) [part='hint'] {
    color: var(--sta-select-fg-disabled, var(--sta-color-disabled-fg));
  }

  [part='listbox'] {
    --_sta-popup-motion-duration: var(
      --sta-select-motion-duration,
      var(--sta-motion-duration-short)
    );
    --_sta-popup-max-block-size: var(
      --sta-select-listbox-max-block-size,
      var(--sta-popup-max-block-size)
    );
    box-sizing: border-box;
    margin-block-start: var(--sta-select-listbox-offset, var(--sta-space-1));
    padding: var(--sta-select-listbox-padding, var(--sta-space-1));
    border-style: solid;
    border-width: var(--sta-select-border-width, var(--sta-border-width));
    border-color: var(--sta-select-listbox-border-color, var(--sta-color-border-subtle));
    border-radius: var(--sta-select-listbox-radius, var(--sta-radius-popup));
    background-color: var(--sta-select-listbox-bg, var(--sta-color-surface));
    color: var(--sta-select-fg, var(--sta-color-text));
    box-shadow: var(--sta-select-listbox-shadow, var(--sta-shadow-raised));
    font: inherit;
    letter-spacing: inherit;
  }

  [part~='option'] {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sta-select-gap, var(--sta-space-2));
    box-sizing: border-box;
    min-block-size: var(--sta-select-min-size, var(--sta-target-size-min));
    padding-block: var(--sta-select-padding-block, var(--sta-space-2));
    padding-inline: var(--sta-select-padding-inline, var(--sta-space-3));
    border-radius: var(--sta-select-option-radius, var(--sta-radius-control));
    cursor: pointer;
  }

  [part~='option-selected']::after {
    content: '✓' / '';
    flex: none;
    color: currentColor;
  }

  /* The active option: a solid highlight in the action colors, 3:1 or more against the list. */
  [part~='option-active'] {
    background-color: var(--sta-select-option-bg-active, var(--sta-color-action-bg));
    color: var(--sta-select-option-fg-active, var(--sta-color-action-fg));
  }

  [part~='option-disabled'] {
    color: var(--sta-select-fg-disabled, var(--sta-color-disabled-fg));
    cursor: default;
  }

  /* System colors are set only as token values (CLAUDE.md section 4). */
  @media (forced-colors: active) {
    :host {
      --sta-select-border-color: ButtonText;
      --sta-select-border-color-hover: ButtonText;
      --sta-select-option-bg-active: Highlight;
      --sta-select-option-fg-active: HighlightText;
      --sta-select-listbox-border-color: CanvasText;
      --sta-select-fg-disabled: GrayText;
      --sta-select-listbox-shadow: none;
      --sta-select-bg-readonly: Canvas;
      --sta-select-border-color-invalid: CanvasText;
      --sta-select-hint-fg: CanvasText;
      --sta-select-error-fg: CanvasText;
    }
  }
`;
