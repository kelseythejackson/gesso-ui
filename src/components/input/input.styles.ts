import { css } from 'lit';
import { textFieldStyles, textFieldVariantStyles } from '../../internal/text-field.styles.js';

/**
 * Styles for sta-input. The field's layout, states, focus, forced colors, and motion are the
 * shared text field's (`src/internal/text-field.styles.ts`, shared with Spinbutton); this file
 * maps Input's tokens onto it, each with a semantic fallback from src/tokens/tokens.css
 * (CLAUDE.md section 4), and adds what only Input has: hiding the engines' own search and
 * password buttons, and the clear and show-password buttons.
 */
const tokens = css`
  :host {
    --_gap: var(--sta-input-gap, var(--sta-space-2));
    --_fg: var(--sta-input-fg, var(--sta-color-text));
    --_bg: var(--sta-input-bg, var(--sta-color-surface));
    --_bg-readonly: var(--sta-input-bg-readonly, var(--sta-color-surface-raised));
    --_bg-disabled: var(--sta-input-bg-disabled, var(--sta-color-disabled-bg));
    --_fg-disabled: var(--sta-input-fg-disabled, var(--sta-color-disabled-fg));
    --_placeholder-fg: var(--sta-input-placeholder-fg, var(--sta-color-text-subtle));
    --_hint-fg: var(--sta-input-hint-fg, var(--sta-color-text-subtle));
    --_error-fg: var(--sta-input-error-fg, var(--sta-color-danger-icon));
    --_border-width: var(--sta-input-border-width, var(--sta-border-width));
    --_border-color: var(--sta-input-border-color, var(--sta-color-border));
    --_border-color-hover: var(--sta-input-border-color-hover, var(--sta-color-action-bg));
    --_border-color-invalid: var(--sta-input-border-color-invalid, var(--sta-color-danger-border));
    --_radius: var(--sta-input-radius, var(--sta-radius-control));
    /* The buttons inside the field (clear, show password, step) are 6px buttons until a theme
       sets the field's own radius; then they follow it. */
    --_button-radius: var(--sta-input-radius, var(--sta-radius-button));
    --_padding-inline: var(--sta-input-padding-inline, var(--sta-space-3));
    --_padding-block: var(--sta-input-padding-block, var(--sta-space-1));
    --_min-size: var(--sta-input-min-size, var(--sta-target-size-min));
    --_control-min-size: var(--sta-input-min-size, var(--sta-size-control-min));
    --_font-size: var(--sta-input-font-size, var(--sta-font-size-md));
    --_icon-size: var(--sta-input-icon-size, var(--sta-control-size));
    --_button-bg-hover: var(--sta-input-button-bg-hover, var(--sta-color-surface-hover));
    --_ring-color: var(--sta-input-focus-ring-color, var(--sta-focus-ring-color));
    --_ring-width: var(--sta-input-focus-ring-width, var(--sta-focus-ring-width));
    --_ring-offset: var(--sta-input-focus-ring-offset, var(--sta-focus-ring-offset));
    --_filled-bg: var(--sta-input-filled-bg, var(--sta-color-surface-raised));
    --_underline-width: var(--sta-input-underline-width, var(--sta-border-width-strong));
  }
`;

const own = css`
  /* One clear and one reveal button: the engines' own are hidden (decisions E and F). */
  [part='input']::-webkit-search-cancel-button,
  [part='input']::-webkit-search-decoration {
    appearance: none;
    display: none;
  }

  [part='input']::-ms-reveal,
  [part='input']::-ms-clear {
    display: none;
  }

  [part='clear-button'],
  [part='reveal-button'] {
    margin-inline-end: calc(-1 * var(--sta-space-1));
  }

  [part='reveal-button'][aria-pressed='true'] {
    color: var(--_fg);
  }
`;

export const styles = [tokens, textFieldStyles, textFieldVariantStyles, own];
