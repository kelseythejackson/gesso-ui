import { css } from 'lit';
import { textFieldStyles, textFieldVariantStyles } from '../../internal/text-field.styles.js';

/**
 * Styles for gs-input. The field's layout, states, focus, forced colors, and motion are the
 * shared text field's (`src/internal/text-field.styles.ts`, shared with Spinbutton); this file
 * maps Input's tokens onto it, each with a semantic fallback from src/tokens/tokens.css
 * (CLAUDE.md section 4), and adds what only Input has: hiding the engines' own search and
 * password buttons, and the clear and show-password buttons.
 */
const tokens = css`
  :host {
    --_gap: var(--gs-input-gap, var(--gs-space-2));
    --_fg: var(--gs-input-fg, var(--gs-color-text));
    --_bg: var(--gs-input-bg, var(--gs-color-surface));
    --_bg-readonly: var(--gs-input-bg-readonly, var(--gs-color-surface-raised));
    --_bg-disabled: var(--gs-input-bg-disabled, var(--gs-color-disabled-bg));
    --_fg-disabled: var(--gs-input-fg-disabled, var(--gs-color-disabled-fg));
    --_placeholder-fg: var(--gs-input-placeholder-fg, var(--gs-color-text-subtle));
    --_hint-fg: var(--gs-input-hint-fg, var(--gs-color-text-subtle));
    --_error-fg: var(--gs-input-error-fg, var(--gs-color-danger-icon));
    --_border-width: var(--gs-input-border-width, var(--gs-border-width));
    --_border-color: var(--gs-input-border-color, var(--gs-color-border));
    --_border-color-hover: var(--gs-input-border-color-hover, var(--gs-color-action-bg));
    --_border-color-invalid: var(--gs-input-border-color-invalid, var(--gs-color-danger-border));
    --_radius: var(--gs-input-radius, var(--gs-radius-control));
    /* The buttons inside the field (clear, show password, step) are 6px buttons until a theme
       sets the field's own radius; then they follow it. */
    --_button-radius: var(--gs-input-radius, var(--gs-radius-button));
    --_padding-inline: var(--gs-input-padding-inline, var(--gs-space-3));
    --_padding-block: var(--gs-input-padding-block, var(--gs-space-1));
    --_min-size: var(--gs-input-min-size, var(--gs-target-size-min));
    --_control-min-size: var(--gs-input-min-size, var(--gs-size-control-min));
    --_font-size: var(--gs-input-font-size, var(--gs-font-size-md));
    --_icon-size: var(--gs-input-icon-size, var(--gs-control-size));
    --_button-bg-hover: var(--gs-input-button-bg-hover, var(--gs-color-surface-hover));
    --_ring-color: var(--gs-input-focus-ring-color, var(--gs-focus-ring-color));
    --_ring-width: var(--gs-input-focus-ring-width, var(--gs-focus-ring-width));
    --_ring-offset: var(--gs-input-focus-ring-offset, var(--gs-focus-ring-offset));
    --_filled-bg: var(--gs-input-filled-bg, var(--gs-color-surface-raised));
    --_underline-width: var(--gs-input-underline-width, var(--gs-border-width-strong));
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
    margin-inline-end: calc(-1 * var(--gs-space-1));
  }

  [part='reveal-button'][aria-pressed='true'] {
    color: var(--_fg);
  }
`;

export const styles = [tokens, textFieldStyles, textFieldVariantStyles, own];
