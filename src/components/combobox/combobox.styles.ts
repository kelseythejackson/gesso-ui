import { css } from 'lit';
import { textFieldStyles } from '../../internal/text-field.styles.js';

/**
 * Styles for sta-combobox. Every value is a component token with a semantic fallback
 * (CLAUDE.md section 4); system colors appear only as token values inside the forced-colors
 * block. Logical properties only.
 *
 * The field (label, bordered box, focus ring, hint, error, hover, disabled, read-only,
 * user-invalid, forced colors, motion) is the shared text field's
 * (`src/internal/text-field.styles.ts`). Its tokens fall back to Input's, then the semantic
 * tokens, as Spinbutton's do, so a theme for Input covers this field too. The Open button is a
 * `.field-button` with the chevron in the text color; the field's edge takes the hover color
 * while the list is open.
 *
 * The list is Select's: a raised popup under the field (anchored popup, start-aligned, as wide
 * as the field, scrolling), with options at least 24px tall, the active option a solid
 * highlight in the action colors (3:1 or more, not color alone), disabled options in the
 * disabled color, and group headings small and subtle. Hover outlines an option without moving
 * the active one. The results status is visually hidden.
 *
 * Forced colors: the list's edge CanvasText and no shadow; the active option Highlight /
 * HighlightText; disabled options GrayText.
 */
const tokens = css`
  :host {
    --_gap: var(--sta-combobox-gap, var(--sta-input-gap, var(--sta-space-2)));
    --_fg: var(--sta-combobox-fg, var(--sta-input-fg, var(--sta-color-text)));
    --_bg: var(--sta-combobox-bg, var(--sta-input-bg, var(--sta-color-surface)));
    --_bg-readonly: var(
      --sta-combobox-bg-readonly,
      var(--sta-input-bg-readonly, var(--sta-color-surface-raised))
    );
    --_bg-disabled: var(
      --sta-combobox-bg-disabled,
      var(--sta-input-bg-disabled, var(--sta-color-disabled-bg))
    );
    --_fg-disabled: var(
      --sta-combobox-fg-disabled,
      var(--sta-input-fg-disabled, var(--sta-color-disabled-fg))
    );
    --_placeholder-fg: var(
      --sta-combobox-placeholder-fg,
      var(--sta-input-placeholder-fg, var(--sta-color-text-subtle))
    );
    --_hint-fg: var(--sta-combobox-hint-fg, var(--sta-input-hint-fg, var(--sta-color-text-subtle)));
    --_error-fg: var(
      --sta-combobox-error-fg,
      var(--sta-input-error-fg, var(--sta-color-danger-icon))
    );
    --_border-width: var(
      --sta-combobox-border-width,
      var(--sta-input-border-width, var(--sta-border-width))
    );
    --_border-color: var(
      --sta-combobox-border-color,
      var(--sta-input-border-color, var(--sta-color-border))
    );
    --_border-color-hover: var(
      --sta-combobox-border-color-hover,
      var(--sta-input-border-color-hover, var(--sta-color-action-bg))
    );
    --_border-color-invalid: var(
      --sta-combobox-border-color-invalid,
      var(--sta-input-border-color-invalid, var(--sta-color-danger-border))
    );
    --_radius: var(--sta-combobox-radius, var(--sta-input-radius, var(--sta-radius-control)));
    /* The buttons inside the field (clear, show password, step) are 6px buttons until a theme
       sets the field's own radius; then they follow it. */
    --_button-radius: var(--sta-combobox-radius, var(--sta-input-radius, var(--sta-radius-button)));
    --_padding-inline: var(
      --sta-combobox-padding-inline,
      var(--sta-input-padding-inline, var(--sta-space-3))
    );
    --_padding-block: var(
      --sta-combobox-padding-block,
      var(--sta-input-padding-block, var(--sta-space-1))
    );
    /* Options and group labels keep the roomier padding; the field's height comes from
       --_control-min-size. */
    --_option-padding-block: var(
      --sta-combobox-padding-block,
      var(--sta-input-padding-block, var(--sta-space-2))
    );
    --_min-size: var(
      --sta-combobox-min-size,
      var(--sta-input-min-size, var(--sta-target-size-min))
    );
    --_control-min-size: var(
      --sta-combobox-min-size,
      var(--sta-input-min-size, var(--sta-size-control-min))
    );
    --_font-size: var(
      --sta-combobox-font-size,
      var(--sta-input-font-size, var(--sta-font-size-md))
    );
    --_icon-size: var(
      --sta-combobox-icon-size,
      var(--sta-input-icon-size, var(--sta-control-size))
    );
    --_button-bg-hover: var(
      --sta-combobox-button-bg-hover,
      var(--sta-input-button-bg-hover, var(--sta-color-surface-hover))
    );
    --_ring-color: var(
      --sta-combobox-focus-ring-color,
      var(--sta-input-focus-ring-color, var(--sta-focus-ring-color))
    );
    --_ring-width: var(
      --sta-combobox-focus-ring-width,
      var(--sta-input-focus-ring-width, var(--sta-focus-ring-width))
    );
    --_ring-offset: var(
      --sta-combobox-focus-ring-offset,
      var(--sta-input-focus-ring-offset, var(--sta-focus-ring-offset))
    );
    --_button-fg: var(--sta-combobox-button-fg, var(--sta-input-fg, var(--sta-color-text)));
  }
`;

const own = css`
  /* The Open button is a main control here: the text color, as Spinbutton's buttons. */
  .field-button {
    color: var(--_button-fg);
  }

  [part='icon'] {
    display: inline-flex;
  }

  [part='icon'] svg {
    display: block;
    inline-size: var(--_icon-size);
    block-size: var(--_icon-size);
  }

  :host([open]) [part='field'] {
    border-color: var(--_border-color-hover);
  }

  [part='listbox'] {
    --_sta-popup-motion-duration: var(
      --sta-combobox-motion-duration,
      var(--sta-motion-duration-short)
    );
    --_sta-popup-max-block-size: var(
      --sta-combobox-listbox-max-block-size,
      var(--sta-popup-max-block-size)
    );
    box-sizing: border-box;
    margin-block-start: var(--sta-combobox-listbox-offset, var(--sta-space-1));
    padding: var(--sta-combobox-listbox-padding, var(--sta-space-1));
    border-style: solid;
    border-width: var(--_border-width);
    border-color: var(--sta-combobox-listbox-border-color, var(--sta-color-border-subtle));
    border-radius: var(--sta-combobox-listbox-radius, var(--sta-radius-popup));
    background-color: var(--sta-combobox-listbox-bg, var(--sta-color-surface));
    color: var(--_fg);
    box-shadow: var(--sta-combobox-listbox-shadow, var(--sta-shadow-raised));
    font: inherit;
    letter-spacing: inherit;
  }

  [part='group-label'] {
    padding-block: var(--_option-padding-block);
    padding-inline: var(--_padding-inline);
    color: var(--sta-combobox-group-label-fg, var(--sta-color-text-subtle));
    font-size: var(--sta-font-size-sm);
    font-weight: var(--sta-font-weight-strong);
  }

  [part~='option'] {
    position: relative;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    min-block-size: var(--_min-size);
    padding-block: var(--_option-padding-block);
    padding-inline: var(--_padding-inline);
    border-radius: var(--_radius);
    overflow-wrap: anywhere;
    cursor: pointer;
  }

  @media (hover: hover) {
    [part~='option']:not([part~='option-disabled']):hover {
      outline-style: solid;
      outline-width: var(--_border-width);
      outline-color: var(--_border-color-hover);
      outline-offset: calc(-1 * var(--_border-width));
    }
  }

  /* The active option: a solid highlight in the action colors, 3:1 or more against the list. */
  [part~='option-active'] {
    background-color: var(--sta-combobox-option-bg-active, var(--sta-color-action-bg));
    color: var(--sta-combobox-option-fg-active, var(--sta-color-action-fg));
  }

  [part~='option-disabled'] {
    color: var(--_fg-disabled);
    cursor: default;
  }

  /* The live region: out of sight, still in the accessibility tree. The 1px box is the
     visually-hidden technique, not a theme value (as Copy Button's status). */
  [part='status'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* System colors are set only as token values (CLAUDE.md section 4). */
  @media (forced-colors: active) {
    :host {
      --sta-combobox-option-bg-active: Highlight;
      --sta-combobox-option-fg-active: HighlightText;
      --sta-combobox-listbox-border-color: CanvasText;
      --sta-combobox-listbox-shadow: none;
    }

    /* Set directly, not through a token (CLAUDE.md 5, forced colors row). */
    [part='listbox'] {
      box-shadow: none;
    }
  }
`;

export const styles = [tokens, textFieldStyles, own];
