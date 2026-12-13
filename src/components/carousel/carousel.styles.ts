import { css } from 'lit';

/**
 * Styles for gs-carousel and gs-carousel-slide. Every value is a component token with a
 * semantic fallback (CLAUDE.md section 4); system colors appear only as token values inside the
 * forced-colors blocks. Logical properties only.
 *
 * Layout: the controls row (rotation, previous, next, then the picker), then the shown slide, in
 * the same order as the reading and Tab order (APG: the controls come first).
 *
 * Buttons (decision F): icon buttons drawn with Button's `--gs-button-*` tokens, so they match
 * `<gs-button>`; at least 24 × 24 CSS px (`--gs-button-min-size`), with Button's focus
 * ring. The previous and next chevrons are mirrored in right-to-left.
 *
 * Picker: each tab is a 24px target with a dot (`--gs-carousel-tab-size`) drawn inside it, in
 * `--gs-carousel-tab-color`, and the selected one in `--gs-carousel-tab-color-selected`
 * and larger (so the state isn't color alone).
 *
 * Motion (decision H): a newly shown slide fades in over `--gs-carousel-transition` (0s under
 * reduced motion, as every motion token).
 *
 * Forced colors: buttons get Button's treatment (a visible edge); dots are ButtonText, the
 * selected one Highlight.
 */
export const styles = css`
  :host {
    display: block;
    --_gap: var(--gs-carousel-gap, var(--gs-space-2));
    --_tab-size: var(--gs-carousel-tab-size, var(--gs-space-3));
    --_tab-color: var(--gs-carousel-tab-color, var(--gs-color-border));
    --_tab-selected: var(--gs-carousel-tab-color-selected, var(--gs-color-action-bg));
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
    min-inline-size: var(--gs-button-min-size, var(--gs-target-size-min));
    min-block-size: var(--gs-button-min-size, var(--gs-target-size-min));
    margin: var(--gs-space-0);
    padding: var(--gs-space-2);
    border-width: var(--gs-button-border-width, var(--gs-border-width));
    border-style: solid;
    border-color: var(--gs-button-border-color, transparent);
    border-radius: var(--gs-button-radius, var(--gs-radius-button));
    background-color: var(--gs-button-bg, var(--gs-color-neutral-solid-bg));
    color: var(--gs-button-fg, var(--gs-color-neutral-solid-fg));
    font: inherit;
    cursor: pointer;
    transition-property: background-color, border-color, color;
    transition-duration: var(--gs-motion-duration-short);
    transition-timing-function: var(--gs-motion-easing);
  }

  [part='rotation'] svg,
  [part='previous'] svg,
  [part='next'] svg {
    display: block;
    inline-size: var(--gs-control-size);
    block-size: var(--gs-control-size);
  }

  :host(:dir(rtl)) [part='previous'] svg,
  :host(:dir(rtl)) [part='next'] svg {
    transform: scaleX(-1);
  }

  @media (hover: hover) {
    [part='rotation']:hover,
    [part='previous']:hover,
    [part='next']:hover {
      background-color: var(--gs-button-bg-hover, var(--gs-color-neutral-solid-bg-hover));
    }
  }

  [part='rotation']:active,
  [part='previous']:active,
  [part='next']:active {
    background-color: var(--gs-button-bg-active, var(--gs-color-neutral-solid-bg-pressed));
  }

  [part='rotation']:focus-visible,
  [part='previous']:focus-visible,
  [part='next']:focus-visible,
  [part='tab']:focus-visible {
    outline-style: solid;
    outline-width: var(--gs-button-focus-ring-width, var(--gs-focus-ring-width));
    outline-color: var(--gs-button-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: var(--gs-button-focus-ring-offset, var(--gs-focus-ring-offset));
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
    min-inline-size: var(--gs-target-size-min);
    min-block-size: var(--gs-target-size-min);
    margin: var(--gs-space-0);
    padding: var(--gs-space-0);
    border: none;
    border-radius: var(--gs-radius-full);
    background: none;
    cursor: pointer;
  }

  [part='tab']::before {
    content: '';
    inline-size: var(--_tab-size);
    block-size: var(--_tab-size);
    box-sizing: border-box;
    border-radius: var(--gs-radius-full);
    border: var(--gs-border-width) solid var(--_tab-color);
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
      --gs-button-border-color: ButtonBorder;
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
    transition-duration: var(--gs-carousel-transition, var(--gs-motion-duration-medium));
    transition-timing-function: var(--gs-motion-easing);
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
