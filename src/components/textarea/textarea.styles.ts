import { css } from 'lit';
import { textFieldStyles, textFieldVariantStyles } from '../../internal/text-field.styles.js';

/**
 * Styles for sta-textarea. The field's layout, states, focus, forced colors, and motion are the
 * shared text field's (`src/internal/text-field.styles.ts`, shared with Input and Spinbutton);
 * this file maps Textarea's tokens onto it, each with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4), and adds what only Textarea has: rows, growing and
 * the resize modes (decision C), adornments beside the first line, and the count (decision B),
 * in the danger color at the limit (the numbers carry it; forced colors keep CanvasText).
 */
const tokens = css`
  :host {
    --_gap: var(--sta-textarea-gap, var(--sta-space-2));
    --_fg: var(--sta-textarea-fg, var(--sta-color-text));
    --_bg: var(--sta-textarea-bg, var(--sta-color-surface));
    --_bg-readonly: var(--sta-textarea-bg-readonly, var(--sta-color-surface-raised));
    --_bg-disabled: var(--sta-textarea-bg-disabled, var(--sta-color-disabled-bg));
    --_fg-disabled: var(--sta-textarea-fg-disabled, var(--sta-color-disabled-fg));
    --_placeholder-fg: var(--sta-textarea-placeholder-fg, var(--sta-color-text-subtle));
    --_hint-fg: var(--sta-textarea-hint-fg, var(--sta-color-text-subtle));
    --_error-fg: var(--sta-textarea-error-fg, var(--sta-color-danger-icon));
    --_border-width: var(--sta-textarea-border-width, var(--sta-border-width));
    --_border-color: var(--sta-textarea-border-color, var(--sta-color-border));
    --_border-color-hover: var(--sta-textarea-border-color-hover, var(--sta-color-action-bg));
    --_border-color-invalid: var(
      --sta-textarea-border-color-invalid,
      var(--sta-color-danger-border)
    );
    --_radius: var(--sta-textarea-radius, var(--sta-radius-control));
    /* The buttons inside the field (clear, show password, step) are 6px buttons until a theme
       sets the field's own radius; then they follow it. */
    --_button-radius: var(--sta-textarea-radius, var(--sta-radius-button));
    --_padding-inline: var(--sta-textarea-padding-inline, var(--sta-space-3));
    --_padding-block: var(--sta-textarea-padding-block, var(--sta-space-2));
    --_min-size: var(--sta-textarea-min-size, var(--sta-target-size-min));
    --_control-min-size: var(--sta-textarea-min-size, var(--sta-size-control-min));
    --_font-size: var(--sta-textarea-font-size, var(--sta-font-size-md));
    --_icon-size: var(--sta-textarea-icon-size, var(--sta-control-size));
    --_ring-color: var(--sta-textarea-focus-ring-color, var(--sta-focus-ring-color));
    --_ring-width: var(--sta-textarea-focus-ring-width, var(--sta-focus-ring-width));
    --_ring-offset: var(--sta-textarea-focus-ring-offset, var(--sta-focus-ring-offset));
    --_filled-bg: var(--sta-textarea-filled-bg, var(--sta-color-surface-raised));
    --_underline-width: var(--sta-textarea-underline-width, var(--sta-border-width-strong));
    --_count-fg: var(--sta-textarea-count-fg, var(--sta-color-text-subtle));
    --_count-fg-limit: var(--sta-textarea-count-fg-limit, var(--sta-color-danger-icon));
    --_max-block-size: var(--sta-textarea-max-block-size, none);
  }
`;

const own = css`
  :host {
    /* The count is secondary text: the body-sm type role (CLAUDE.md section 4). */
    --_count-font-size: var(--sta-textarea-count-font-size, var(--sta-type-body-sm-font-size));
    --_count-line-height: var(
      --sta-textarea-count-line-height,
      var(--sta-type-body-sm-line-height)
    );
    --_count-font-weight: var(
      --sta-textarea-count-font-weight,
      var(--sta-type-body-sm-font-weight)
    );
    --_count-letter-spacing: var(
      --sta-textarea-count-letter-spacing,
      var(--sta-type-body-sm-letter-spacing)
    );
  }

  /* Adornments sit beside the first line, not the middle of a tall field (spec, Slots). */
  [part='field'] {
    align-items: start;
  }

  [part='start'],
  [part='end'] {
    min-block-size: 1lh;
  }

  /*
   * The textarea: rows lines tall at least (decision C). The field draws the padding, so the
   * textarea's own box is its lines (content-box); --_rows and --_max-rows come from the element.
   */
  [part='input'] {
    display: block;
    box-sizing: content-box;
    min-block-size: calc(var(--_rows) * 1lh);
    resize: none;
    overflow-wrap: break-word;
  }

  /* auto: grows with its content up to max-rows lines (or the token cap), then scrolls. */
  :host(:not([resize='vertical']):not([resize='none'])) [part='input'] {
    field-sizing: content;
    max-block-size: var(--_max-rows-size, var(--_max-block-size));
  }

  /* vertical: rows lines, with a resize handle; none: rows lines, fixed. Both scroll. */
  :host([resize='vertical']) [part='input'],
  :host([resize='none']) [part='input'] {
    block-size: calc(var(--_rows) * 1lh);
  }

  :host([resize='vertical']) [part='input'] {
    resize: vertical;
  }

  /* Read-only and disabled fields can't be resized (native: still resizable, but nothing to edit). */
  :host([readonly]) [part='input'],
  :host(:state(disabled)) [part='input'] {
    resize: none;
  }

  /* One row below the field: the hint, then the count at the inline end, with or without a hint
     (decision B). Hidden while it has neither, so the base's gap isn't doubled. */
  .below {
    display: flex;
    align-items: baseline;
    gap: var(--_gap);
  }

  .below[hidden] {
    display: none;
  }

  [part='count'] {
    margin-inline-start: auto;
    color: var(--_count-fg);
    font-size: var(--_count-font-size);
    line-height: var(--_count-line-height);
    font-weight: var(--_count-font-weight);
    letter-spacing: var(--_count-letter-spacing);
    font-variant-numeric: tabular-nums;
    cursor: text;
  }

  :host(:state(at-limit)) [part='count'] {
    color: var(--_count-fg-limit);
  }

  :host(:state(disabled)) [part='count'] {
    color: var(--_fg-disabled);
    cursor: default;
  }

  /* The count's described form and the announcement: read, not shown (decision B). 1px is part
     of the visually-hidden technique, not a theme value (as Copy Button's status). */
  .visually-hidden,
  [part='status'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    :host {
      --_count-fg: CanvasText;
      --_count-fg-limit: CanvasText;
    }
  }
`;

export const styles = [tokens, textFieldStyles, textFieldVariantStyles, own];
