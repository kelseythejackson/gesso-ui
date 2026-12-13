import { css } from 'lit';
import { textFieldStyles } from '../../internal/text-field.styles.js';

/**
 * Styles for gs-spinbutton. The field's layout, states, focus, forced colors, and motion are
 * the shared text field's (`src/internal/text-field.styles.ts`, shared with Input). Its tokens
 * fall back to Input's, then Input's semantic fallbacks (spec, decision L), so a theme for Input
 * covers this field too. Spinbutton adds: the field's width (`--gs-size-spinbutton`), the
 * engines' spin arrows hidden, the number centered in tabular figures, and the − / + buttons in
 * the text color (unavailable ones in the disabled color). In right-to-left the − button is on
 * the right, at the inline start.
 */
const tokens = css`
  :host {
    --_gap: var(--gs-spinbutton-gap, var(--gs-input-gap, var(--gs-space-2)));
    --_fg: var(--gs-spinbutton-fg, var(--gs-input-fg, var(--gs-color-text)));
    --_bg: var(--gs-spinbutton-bg, var(--gs-input-bg, var(--gs-color-surface)));
    --_bg-readonly: var(
      --gs-spinbutton-bg-readonly,
      var(--gs-input-bg-readonly, var(--gs-color-surface-raised))
    );
    --_bg-disabled: var(
      --gs-spinbutton-bg-disabled,
      var(--gs-input-bg-disabled, var(--gs-color-disabled-bg))
    );
    --_fg-disabled: var(
      --gs-spinbutton-fg-disabled,
      var(--gs-input-fg-disabled, var(--gs-color-disabled-fg))
    );
    --_placeholder-fg: var(
      --gs-spinbutton-placeholder-fg,
      var(--gs-input-placeholder-fg, var(--gs-color-text-subtle))
    );
    --_hint-fg: var(--gs-spinbutton-hint-fg, var(--gs-input-hint-fg, var(--gs-color-text-subtle)));
    --_error-fg: var(
      --gs-spinbutton-error-fg,
      var(--gs-input-error-fg, var(--gs-color-danger-icon))
    );
    --_border-width: var(
      --gs-spinbutton-border-width,
      var(--gs-input-border-width, var(--gs-border-width))
    );
    --_border-color: var(
      --gs-spinbutton-border-color,
      var(--gs-input-border-color, var(--gs-color-border))
    );
    --_border-color-hover: var(
      --gs-spinbutton-border-color-hover,
      var(--gs-input-border-color-hover, var(--gs-color-action-bg))
    );
    --_border-color-invalid: var(
      --gs-spinbutton-border-color-invalid,
      var(--gs-input-border-color-invalid, var(--gs-color-danger-border))
    );
    --_radius: var(--gs-spinbutton-radius, var(--gs-input-radius, var(--gs-radius-control)));
    /* The buttons inside the field (clear, show password, step) are 6px buttons until a theme
       sets the field's own radius; then they follow it. */
    --_button-radius: var(--gs-spinbutton-radius, var(--gs-input-radius, var(--gs-radius-button)));
    --_padding-inline: var(
      --gs-spinbutton-padding-inline,
      var(--gs-input-padding-inline, var(--gs-space-3))
    );
    --_padding-block: var(
      --gs-spinbutton-padding-block,
      var(--gs-input-padding-block, var(--gs-space-1))
    );
    --_min-size: var(--gs-spinbutton-min-size, var(--gs-input-min-size, var(--gs-target-size-min)));
    --_control-min-size: var(
      --gs-spinbutton-min-size,
      var(--gs-input-min-size, var(--gs-size-control-min))
    );
    --_font-size: var(--gs-spinbutton-font-size, var(--gs-input-font-size, var(--gs-font-size-md)));
    --_icon-size: var(--gs-spinbutton-icon-size, var(--gs-input-icon-size, var(--gs-control-size)));
    --_button-bg-hover: var(
      --gs-spinbutton-button-bg-hover,
      var(--gs-input-button-bg-hover, var(--gs-color-surface-hover))
    );
    --_ring-color: var(
      --gs-spinbutton-focus-ring-color,
      var(--gs-input-focus-ring-color, var(--gs-focus-ring-color))
    );
    --_ring-width: var(
      --gs-spinbutton-focus-ring-width,
      var(--gs-input-focus-ring-width, var(--gs-focus-ring-width))
    );
    --_ring-offset: var(
      --gs-spinbutton-focus-ring-offset,
      var(--gs-input-focus-ring-offset, var(--gs-focus-ring-offset))
    );
    --_button-fg: var(--gs-spinbutton-button-fg, var(--gs-input-fg, var(--gs-color-text)));
  }
`;

const own = css`
  /* The engines' own spin arrows are hidden: Gesso draws named buttons (decision E). */
  [part='input']::-webkit-inner-spin-button,
  [part='input']::-webkit-outer-spin-button {
    appearance: none;
    margin: var(--gs-space-0);
  }

  [part='input'] {
    -moz-appearance: textfield;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  /* The field keeps a number's width (a few digits and both buttons), never wider than its
     container; the label and hint above and below it keep the full width. */
  [part='field'] {
    inline-size: var(--gs-spinbutton-inline-size, var(--gs-size-spinbutton));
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
    margin-inline-start: calc(-1 * var(--gs-space-1));
  }

  [part='start'] {
    order: -1;
  }

  [part='increment-button'] {
    margin-inline-end: calc(-1 * var(--gs-space-1));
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
