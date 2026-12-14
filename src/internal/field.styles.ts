import { css } from 'lit';

/**
 * The hint and error parts `FieldMixin` renders (`[part="hint"]`, `renderError()`), for the
 * controls that aren't text fields (Select, Listbox, Checkbox, Switch, Slider, Multi-Thumb
 * Slider; field-parity.spec.md, decision K). They match the text fields' rules
 * (`text-field.styles.ts`): the page's type size, the hint in subtle text, the error in the
 * danger color with its icon on the first line.
 *
 * Each component sets the private properties from its own tokens, after this sheet:
 * `--_gs-field-hint-fg` (`--gs-<name>-hint-fg` → `--gs-color-text-subtle`) and
 * `--_gs-field-error-fg` (`--gs-<name>-error-fg` → `--gs-color-danger-icon`); in forced colors
 * it sets those public tokens to `CanvasText`.
 */
export const fieldMessageStyles = css`
  :host {
    --_gs-field-icon-size: var(--gs-control-size);
  }

  [part='hint'][hidden],
  [part='error'][hidden] {
    display: none;
  }

  [part='hint'] {
    color: var(--_gs-field-hint-fg);
  }

  [part='error'] {
    display: flex;
    align-items: start;
    gap: var(--gs-space-1);
    color: var(--_gs-field-error-fg);
  }

  /* The icon sits on the first line of the message. */
  [part='error-icon'] {
    display: inline-flex;
    flex: none;
    margin-block-start: calc((1lh - var(--_gs-field-icon-size)) / 2);
  }

  [part='error-icon'] svg {
    display: block;
    inline-size: var(--_gs-field-icon-size);
    block-size: var(--_gs-field-icon-size);
  }
`;
