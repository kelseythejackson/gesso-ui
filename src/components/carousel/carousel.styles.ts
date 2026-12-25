import { css } from 'lit';

/**
 * Styles for sta-carousel and sta-carousel-slide. Every value is a component token with a
 * semantic fallback (CLAUDE.md section 4); system colors appear only as token values inside the
 * forced-colors blocks. Logical properties only.
 *
 * Layout: the controls row (rotation, previous, next, then the picker), then the shown slide, in
 * the same order as the reading and Tab order (APG: the controls come first).
 *
 * Buttons (decision F): icon buttons drawn with Button's `--sta-button-*` tokens, so they match
 * `<sta-button>`; at least 24 × 24 CSS px (`--sta-button-min-size`), with Button's focus
 * ring. The previous and next chevrons are mirrored in right-to-left.
 *
 * Picker: each tab is a 24px target with a dot (`--sta-carousel-tab-size`) drawn inside it, in
 * `--sta-carousel-tab-color`, and the selected one in `--sta-carousel-tab-color-selected`
 * and larger (so the state isn't color alone).
 *
 * Motion (decision H): a newly shown slide fades in over `--sta-carousel-transition` (0s under
 * reduced motion, as every motion token).
 *
 * Forced colors: buttons get Button's treatment (a visible edge); dots are ButtonText, the
 * selected one Highlight.
 */
export const styles = css`
  :host {
    display: block;
    --_gap: var(--sta-carousel-gap, var(--sta-space-2));
    --_tab-size: var(--sta-carousel-tab-size, var(--sta-space-3));
    --_tab-color: var(--sta-carousel-tab-color, var(--sta-color-border));
    --_tab-selected: var(--sta-carousel-tab-color-selected, var(--sta-color-action-bg));
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
  }

  [part='controls'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--_gap);
  }

  [part='rotation'],
  [part='previous'],
  [part='next'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-inline-size: var(--sta-button-min-size, var(--sta-target-size-min));
    min-block-size: var(--sta-button-min-size, var(--sta-target-size-min));
    margin: var(--sta-space-0);
    padding: var(--sta-space-2);
    border-width: var(--sta-button-border-width, var(--sta-border-width));
    border-style: solid;
    border-color: var(--sta-button-border-color, transparent);
    border-radius: var(--sta-button-radius, var(--sta-radius-button));
    background-color: var(--sta-button-bg, var(--sta-color-neutral-solid-bg));
    color: var(--sta-button-fg, var(--sta-color-neutral-solid-fg));
    font: inherit;
    cursor: pointer;
    transition-property: background-color, border-color, color;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  [part='rotation'] svg,
  [part='previous'] svg,
  [part='next'] svg {
    display: block;
    inline-size: var(--sta-control-size);
    block-size: var(--sta-control-size);
  }

  :host(:dir(rtl)) [part='previous'] svg,
  :host(:dir(rtl)) [part='next'] svg {
    transform: scaleX(-1);
  }

  @media (hover: hover) {
    [part='rotation']:hover,
    [part='previous']:hover,
    [part='next']:hover {
      background-color: var(--sta-button-bg-hover, var(--sta-color-neutral-solid-bg-hover));
    }
  }

  [part='rotation']:active,
  [part='previous']:active,
  [part='next']:active {
    background-color: var(--sta-button-bg-active, var(--sta-color-neutral-solid-bg-pressed));
  }

  [part='rotation']:focus-visible,
  [part='previous']:focus-visible,
  [part='next']:focus-visible,
  [part='tab']:focus-visible {
    outline-style: solid;
    outline-width: var(--sta-button-focus-ring-width, var(--sta-focus-ring-width));
    outline-color: var(--sta-button-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-button-focus-ring-offset, var(--sta-focus-ring-offset));
  }

  :is([part='rotation'], [part='previous'], [part='next'], [part='tab']):focus:not(:focus-visible) {
    outline-style: none;
  }

  [part='picker'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
  }

  /* A 24px target with the dot drawn inside it (WCAG 2.5.8). */
  [part='tab'] {
    display: inline-grid;
    place-items: center;
    box-sizing: border-box;
    min-inline-size: var(--sta-target-size-min);
    min-block-size: var(--sta-target-size-min);
    margin: var(--sta-space-0);
    padding: var(--sta-space-0);
    border: none;
    border-radius: var(--sta-radius-full);
    background: none;
    cursor: pointer;
  }

  [part='tab']::before {
    content: '';
    inline-size: var(--_tab-size);
    block-size: var(--_tab-size);
    box-sizing: border-box;
    border-radius: var(--sta-radius-full);
    border: var(--sta-border-width) solid var(--_tab-color);
    background-color: transparent;
  }

  [part='tab'][aria-selected='true']::before {
    inline-size: calc(var(--_tab-size) * 1.5);
    block-size: calc(var(--_tab-size) * 1.5);
    border-color: var(--_tab-selected);
    background-color: var(--_tab-selected);
  }

  @media (forced-colors: active) {
    :host {
      --sta-button-border-color: ButtonBorder;
      --_tab-color: ButtonText;
      --_tab-selected: Highlight;
    }

    [part='tab']::before {
      forced-color-adjust: none;
    }
  }
`;

export const slideStyles = css`
  :host {
    display: block;
    transition-property: opacity;
    transition-duration: var(--sta-carousel-transition, var(--sta-motion-duration-medium));
    transition-timing-function: var(--sta-motion-easing);
  }

  :host([hidden]) {
    display: none;
  }

  /* Only the shown slide renders (decision E). */
  :host(:not(:state(shown))) {
    display: none;
  }

  /* A newly shown slide fades in (decision H); the token is 0s under reduced motion. */
  @starting-style {
    :host(:state(shown)) {
      opacity: 0;
    }
  }
`;
