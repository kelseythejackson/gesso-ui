import { css } from 'lit';
import { textFieldStyles, textFieldVariantStyles } from '../../internal/text-field.styles.js';

/**
 * Styles for gs-textarea. The field's layout, states, focus, forced colors, and motion are the
 * shared text field's (`src/internal/text-field.styles.ts`, shared with Input and Spinbutton);
 * this file maps Textarea's tokens onto it, each with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4), and adds what only Textarea has: rows, growing and
 * the resize modes (decision C), adornments beside the first line, and the count (decision B),
 * in the danger color at the limit (the numbers carry it; forced colors keep CanvasText).
 */
const tokens = css`
  :host {
    --_gap: var(--gs-textarea-gap, var(--gs-space-2));
    --_fg: var(--gs-textarea-fg, var(--gs-color-text));
    --_bg: var(--gs-textarea-bg, var(--gs-color-surface));
    --_bg-readonly: var(--gs-textarea-bg-readonly, var(--gs-color-surface-raised));
    --_bg-disabled: var(--gs-textarea-bg-disabled, var(--gs-color-disabled-bg));
    --_fg-disabled: var(--gs-textarea-fg-disabled, var(--gs-color-disabled-fg));
    --_placeholder-fg: var(--gs-textarea-placeholder-fg, var(--gs-color-text-subtle));
    --_hint-fg: var(--gs-textarea-hint-fg, var(--gs-color-text-subtle));
    --_error-fg: var(--gs-textarea-error-fg, var(--gs-color-danger-icon));
    --_border-width: var(--gs-textarea-border-width, var(--gs-border-width));
    --_border-color: var(--gs-textarea-border-color, var(--gs-color-border));
    --_border-color-hover: var(--gs-textarea-border-color-hover, var(--gs-color-action-bg));
    --_border-color-invalid: var(--gs-textarea-border-color-invalid, var(--gs-color-danger-border));
    --_radius: var(--gs-textarea-radius, var(--gs-radius-control));
    /* The buttons inside the field (clear, show password, step) are 6px buttons until a theme
       sets the field's own radius; then they follow it. */
    --_button-radius: var(--gs-textarea-radius, var(--gs-radius-button));
    --_padding-inline: var(--gs-textarea-padding-inline, var(--gs-space-3));
    --_padding-block: var(--gs-textarea-padding-block, var(--gs-space-2));
    --_min-size: var(--gs-textarea-min-size, var(--gs-target-size-min));
    --_control-min-size: var(--gs-textarea-min-size, var(--gs-size-control-min));
    --_font-size: var(--gs-textarea-font-size, var(--gs-font-size-md));
    --_icon-size: var(--gs-textarea-icon-size, var(--gs-control-size));
    --_ring-color: var(--gs-textarea-focus-ring-color, var(--gs-focus-ring-color));
    --_ring-width: var(--gs-textarea-focus-ring-width, var(--gs-focus-ring-width));
    --_ring-offset: var(--gs-textarea-focus-ring-offset, var(--gs-focus-ring-offset));
    --_filled-bg: var(--gs-textarea-filled-bg, var(--gs-color-surface-raised));
    --_underline-width: var(--gs-textarea-underline-width, var(--gs-border-width-strong));
    --_count-fg: var(--gs-textarea-count-fg, var(--gs-color-text-subtle));
    --_count-fg-limit: var(--gs-textarea-count-fg-limit, var(--gs-color-danger-icon));
    --_max-block-size: var(--gs-textarea-max-block-size, none);
  }
`;

const own = css`
  :host {
    /* The count is secondary text: the body-sm type role (CLAUDE.md section 4). */
    --_count-font-size: var(--gs-textarea-count-font-size, var(--gs-type-body-sm-font-size));
    --_count-line-height: var(--gs-textarea-count-line-height, var(--gs-type-body-sm-line-height));
    --_count-font-weight: var(--gs-textarea-count-font-weight, var(--gs-type-body-sm-font-weight));
    --_count-letter-spacing: var(
      --gs-textarea-count-letter-spacing,
      var(--gs-type-body-sm-letter-spacing)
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
