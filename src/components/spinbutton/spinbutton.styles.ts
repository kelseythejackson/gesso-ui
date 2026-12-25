import { css } from 'lit';
import { textFieldStyles } from '../../internal/text-field.styles.js';

/**
 * Styles for sta-spinbutton. The field's layout, states, focus, forced colors, and motion are
 * the shared text field's (`src/internal/text-field.styles.ts`, shared with Input). Its tokens
 * fall back to Input's, then Input's semantic fallbacks (spec, decision L), so a theme for Input
 * covers this field too. Spinbutton adds: the field's width (`--sta-size-spinbutton`), the
 * engines' spin arrows hidden, the number centered in tabular figures, and the − / + buttons in
 * the text color (unavailable ones in the disabled color). In right-to-left the − button is on
 * the right, at the inline start.
 */
const tokens = css`
  :host {
    --_gap: var(--sta-spinbutton-gap, var(--sta-input-gap, var(--sta-space-2)));
    --_fg: var(--sta-spinbutton-fg, var(--sta-input-fg, var(--sta-color-text)));
    --_bg: var(--sta-spinbutton-bg, var(--sta-input-bg, var(--sta-color-surface)));
    --_bg-readonly: var(
      --sta-spinbutton-bg-readonly,
      var(--sta-input-bg-readonly, var(--sta-color-surface-raised))
    );
    --_bg-disabled: var(
      --sta-spinbutton-bg-disabled,
      var(--sta-input-bg-disabled, var(--sta-color-disabled-bg))
    );
    --_fg-disabled: var(
      --sta-spinbutton-fg-disabled,
      var(--sta-input-fg-disabled, var(--sta-color-disabled-fg))
    );
    --_placeholder-fg: var(
      --sta-spinbutton-placeholder-fg,
      var(--sta-input-placeholder-fg, var(--sta-color-text-subtle))
    );
    --_hint-fg: var(
      --sta-spinbutton-hint-fg,
      var(--sta-input-hint-fg, var(--sta-color-text-subtle))
    );
    --_error-fg: var(
      --sta-spinbutton-error-fg,
      var(--sta-input-error-fg, var(--sta-color-danger-icon))
    );
    --_border-width: var(
      --sta-spinbutton-border-width,
      var(--sta-input-border-width, var(--sta-border-width))
    );
    --_border-color: var(
      --sta-spinbutton-border-color,
      var(--sta-input-border-color, var(--sta-color-border))
    );
    --_border-color-hover: var(
      --sta-spinbutton-border-color-hover,
      var(--sta-input-border-color-hover, var(--sta-color-action-bg))
    );
    --_border-color-invalid: var(
      --sta-spinbutton-border-color-invalid,
      var(--sta-input-border-color-invalid, var(--sta-color-danger-border))
    );
    --_radius: var(--sta-spinbutton-radius, var(--sta-input-radius, var(--sta-radius-control)));
    /* The buttons inside the field (clear, show password, step) are 6px buttons until a theme
       sets the field's own radius; then they follow it. */
    --_button-radius: var(
      --sta-spinbutton-radius,
      var(--sta-input-radius, var(--sta-radius-button))
    );
    --_padding-inline: var(
      --sta-spinbutton-padding-inline,
      var(--sta-input-padding-inline, var(--sta-space-3))
    );
    --_padding-block: var(
      --sta-spinbutton-padding-block,
      var(--sta-input-padding-block, var(--sta-space-1))
    );
    --_min-size: var(
      --sta-spinbutton-min-size,
      var(--sta-input-min-size, var(--sta-target-size-min))
    );
    --_control-min-size: var(
      --sta-spinbutton-min-size,
      var(--sta-input-min-size, var(--sta-size-control-min))
    );
    --_font-size: var(
      --sta-spinbutton-font-size,
      var(--sta-input-font-size, var(--sta-font-size-md))
    );
    --_icon-size: var(
      --sta-spinbutton-icon-size,
      var(--sta-input-icon-size, var(--sta-control-size))
    );
    --_button-bg-hover: var(
      --sta-spinbutton-button-bg-hover,
      var(--sta-input-button-bg-hover, var(--sta-color-surface-hover))
    );
    --_ring-color: var(
      --sta-spinbutton-focus-ring-color,
      var(--sta-input-focus-ring-color, var(--sta-focus-ring-color))
    );
    --_ring-width: var(
      --sta-spinbutton-focus-ring-width,
      var(--sta-input-focus-ring-width, var(--sta-focus-ring-width))
    );
    --_ring-offset: var(
      --sta-spinbutton-focus-ring-offset,
      var(--sta-input-focus-ring-offset, var(--sta-focus-ring-offset))
    );
    --_button-fg: var(--sta-spinbutton-button-fg, var(--sta-input-fg, var(--sta-color-text)));
  }
`;

const own = css`
  /* The engines' own spin arrows are hidden: Staple draws named buttons (decision E). */
  [part='input']::-webkit-inner-spin-button,
  [part='input']::-webkit-outer-spin-button {
    appearance: none;
    margin: var(--sta-space-0);
  }

  [part='input'] {
    -moz-appearance: textfield;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  /* The field keeps a number's width (a few digits and both buttons), never wider than its
     container; the label and hint above and below it keep the full width. */
  [part='field'] {
    inline-size: var(--sta-spinbutton-inline-size, var(--sta-size-spinbutton));
    max-inline-size: 100%;
  }

  /* The buttons are the main controls here, so they use the text color, not the hint's. */
  .field-button {
    color: var(--_button-fg);
  }

  /* At a limit, or read-only: shown unavailable, still discoverable (aria-disabled). */
  .field-button[aria-disabled='true'] {
    color: var(--_fg-disabled);
    cursor: default;
  }

  /* Drawn first, at the inline start; after the input in the DOM, so delegated focus lands on
     the input (spinbutton.ts, render). */
  [part='decrement-button'] {
    order: -2;
    margin-inline-start: calc(-1 * var(--sta-space-1));
  }

  [part='start'] {
    order: -1;
  }

  [part='increment-button'] {
    margin-inline-end: calc(-1 * var(--sta-space-1));
  }

  @media (forced-colors: active) {
    :host {
      --_button-fg: ButtonText;
    }
  }

  /* The status region announces button presses; it is read, not seen. 1px is part of the
     visually-hidden technique, not a theme value (as Copy Button's status). */
  .status {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

export const styles = [tokens, textFieldStyles, own];
