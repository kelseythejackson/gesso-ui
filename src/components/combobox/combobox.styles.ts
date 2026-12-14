import { css } from 'lit';
import { textFieldStyles } from '../../internal/text-field.styles.js';

/**
 * Styles for gs-combobox. Every value is a component token with a semantic fallback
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
    --_gap: var(--gs-combobox-gap, var(--gs-input-gap, var(--gs-space-2)));
    --_fg: var(--gs-combobox-fg, var(--gs-input-fg, var(--gs-color-text)));
    --_bg: var(--gs-combobox-bg, var(--gs-input-bg, var(--gs-color-surface)));
    --_bg-readonly: var(
      --gs-combobox-bg-readonly,
      var(--gs-input-bg-readonly, var(--gs-color-surface-raised))
    );
    --_bg-disabled: var(
      --gs-combobox-bg-disabled,
      var(--gs-input-bg-disabled, var(--gs-color-disabled-bg))
    );
    --_fg-disabled: var(
      --gs-combobox-fg-disabled,
      var(--gs-input-fg-disabled, var(--gs-color-disabled-fg))
    );
    --_placeholder-fg: var(
      --gs-combobox-placeholder-fg,
      var(--gs-input-placeholder-fg, var(--gs-color-text-subtle))
    );
    --_hint-fg: var(--gs-combobox-hint-fg, var(--gs-input-hint-fg, var(--gs-color-text-subtle)));
    --_error-fg: var(--gs-combobox-error-fg, var(--gs-input-error-fg, var(--gs-color-danger-icon)));
    --_border-width: var(
      --gs-combobox-border-width,
      var(--gs-input-border-width, var(--gs-border-width))
    );
    --_border-color: var(
      --gs-combobox-border-color,
      var(--gs-input-border-color, var(--gs-color-border))
    );
    --_border-color-hover: var(
      --gs-combobox-border-color-hover,
      var(--gs-input-border-color-hover, var(--gs-color-action-bg))
    );
    --_border-color-invalid: var(
      --gs-combobox-border-color-invalid,
      var(--gs-input-border-color-invalid, var(--gs-color-danger-border))
    );
    --_radius: var(--gs-combobox-radius, var(--gs-input-radius, var(--gs-radius-control)));
    /* The buttons inside the field (clear, show password, step) are 6px buttons until a theme
       sets the field's own radius; then they follow it. */
    --_button-radius: var(--gs-combobox-radius, var(--gs-input-radius, var(--gs-radius-button)));
    --_padding-inline: var(
      --gs-combobox-padding-inline,
      var(--gs-input-padding-inline, var(--gs-space-3))
    );
    --_padding-block: var(
      --gs-combobox-padding-block,
      var(--gs-input-padding-block, var(--gs-space-1))
    );
    /* Options and group labels keep the roomier padding; the field's height comes from
       --_control-min-size. */
    --_option-padding-block: var(
      --gs-combobox-padding-block,
      var(--gs-input-padding-block, var(--gs-space-2))
    );
    --_min-size: var(--gs-combobox-min-size, var(--gs-input-min-size, var(--gs-target-size-min)));
    --_control-min-size: var(
      --gs-combobox-min-size,
      var(--gs-input-min-size, var(--gs-size-control-min))
    );
    --_font-size: var(--gs-combobox-font-size, var(--gs-input-font-size, var(--gs-font-size-md)));
    --_icon-size: var(--gs-combobox-icon-size, var(--gs-input-icon-size, var(--gs-control-size)));
    --_button-bg-hover: var(
      --gs-combobox-button-bg-hover,
      var(--gs-input-button-bg-hover, var(--gs-color-surface-hover))
    );
    --_ring-color: var(
      --gs-combobox-focus-ring-color,
      var(--gs-input-focus-ring-color, var(--gs-focus-ring-color))
    );
    --_ring-width: var(
      --gs-combobox-focus-ring-width,
      var(--gs-input-focus-ring-width, var(--gs-focus-ring-width))
    );
    --_ring-offset: var(
      --gs-combobox-focus-ring-offset,
      var(--gs-input-focus-ring-offset, var(--gs-focus-ring-offset))
    );
    --_button-fg: var(--gs-combobox-button-fg, var(--gs-input-fg, var(--gs-color-text)));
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
    --_gs-popup-motion-duration: var(
      --gs-combobox-motion-duration,
      var(--gs-motion-duration-short)
    );
    --_gs-popup-max-block-size: var(
      --gs-combobox-listbox-max-block-size,
      var(--gs-popup-max-block-size)
    );
    box-sizing: border-box;
    margin-block-start: var(--gs-combobox-listbox-offset, var(--gs-space-1));
    padding: var(--gs-combobox-listbox-padding, var(--gs-space-1));
    border-style: solid;
    border-width: var(--_border-width);
    border-color: var(--gs-combobox-listbox-border-color, var(--gs-color-border-subtle));
    border-radius: var(--gs-combobox-listbox-radius, var(--gs-radius-popup));
    background-color: var(--gs-combobox-listbox-bg, var(--gs-color-surface));
    color: var(--_fg);
    box-shadow: var(--gs-combobox-listbox-shadow, var(--gs-shadow-raised));
    font: inherit;
    letter-spacing: inherit;
  }

  [part='group-label'] {
    padding-block: var(--_option-padding-block);
    padding-inline: var(--_padding-inline);
    color: var(--gs-combobox-group-label-fg, var(--gs-color-text-subtle));
    font-size: var(--gs-font-size-sm);
    font-weight: var(--gs-font-weight-strong);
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
    background-color: var(--gs-combobox-option-bg-active, var(--gs-color-action-bg));
    color: var(--gs-combobox-option-fg-active, var(--gs-color-action-fg));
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
      --gs-combobox-option-bg-active: Highlight;
      --gs-combobox-option-fg-active: HighlightText;
      --gs-combobox-listbox-border-color: CanvasText;
      --gs-combobox-listbox-shadow: none;
    }

    /* Set directly, not through a token (CLAUDE.md 5, forced colors row). */
    [part='listbox'] {
      box-shadow: none;
    }
  }
`;

export const styles = [tokens, textFieldStyles, own];
