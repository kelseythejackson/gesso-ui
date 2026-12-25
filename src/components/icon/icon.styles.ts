import { css } from 'lit';

/**
 * Styles for `<sta-icon>` (icon.spec.md, Tokens and Theming, with amendment V4;
 * icon.visual.md sections 2–4 and 7). Every value is a component token with a semantic fallback
 * from src/tokens/tokens.css (CLAUDE.md section 4); `currentColor` is a keyword, not a raw value.
 *
 * Size: a square of `--sta-icon-size` (1em, so it follows the text), never squeezed in a row.
 * The drawing fills the box; a loading or failed icon keeps the empty box.
 *
 * Right-to-left (decision G): `scale: -1 1` on `base` for `mirror` and for the directional
 * built-ins (`base` carries the `directional` class for those). A transform is the one physical
 * rule here, as `docs/guides/theming.md` section 7 prescribes.
 *
 * Forced colors: no rules. The drawing is `currentColor`, which follows the forced text color
 * (CanvasText, or ButtonText in a button). Nothing moves, so reduced motion changes nothing.
 */
export const styles = css`
  :host {
    --_sta-icon-size: var(--sta-icon-size, var(--sta-size-icon));
    display: inline-block;
    flex-shrink: 0;
    inline-size: var(--_sta-icon-size);
    block-size: var(--_sta-icon-size);
    color: var(--sta-icon-color, currentColor);
    vertical-align: var(--sta-icon-vertical-align, var(--sta-space-icon-baseline));
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }

  [part='svg'],
  ::slotted(svg) {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }

  /* Built-in drawings only: files keep their own stroke (decision K). */
  .builtin [part='svg'] {
    stroke-width: var(--sta-icon-stroke-width, var(--sta-stroke-width-icon));
  }

  :host(:dir(rtl)[mirror]) [part='base'],
  :host(:dir(rtl)) .directional {
    scale: -1 1;
  }
`;
