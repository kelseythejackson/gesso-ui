import { css } from 'lit';

/**
 * Styles for `<sta-badge>` (badge.spec.md, Tokens, with amendments V1–V3; badge.visual.md). Every
 * value is a component token with a semantic fallback from src/tokens/tokens.css (CLAUDE.md
 * section 4); system colors appear only as token values inside the forced-colors block. Logical
 * properties only, except `translate`, which has no logical form and is mirrored with `:dir(rtl)`.
 *
 * Tones: each `variant` block sets the private `--_sta-badge-tone-*` properties, soft and solid,
 * so the component tokens (`--sta-badge-bg`, ...) still win. Unset is neutral. Info has no solid
 * tone: it uses `info-border` with `text-inverse` (badge.visual.md, assumption 5).
 *
 * Shape: one line of label-sm text (its own line height, not the page's: CLAUDE.md section 5,
 * Button sizes) inside a 1px transparent edge that forced colors draw. The radius is half the
 * one-line height, so one line is a pill and wrapped text has rounded corners (amendment V1); the
 * minimum width is the same height, so one character is a circle.
 *
 * Motion (decisions G, H; docs/guides/theming.md section 5, second exception): three runs of
 * `--sta-motion-duration-loop`, then still. Reduced motion swaps both for a ring that fades in
 * place, 2px outside the badge (amendment V3), so nothing moves or scales.
 */
export const styles = css`
  :host {
    display: inline-flex;
    max-inline-size: 100%;
    vertical-align: middle;
    --_sta-badge-tone-bg: var(--sta-color-surface-hover);
    --_sta-badge-tone-fg: var(--sta-color-text);
    --_sta-badge-tone-solid-bg: var(--sta-color-neutral-solid-bg);
    --_sta-badge-tone-solid-fg: var(--sta-color-neutral-solid-fg);
    --_sta-badge-tone-ring: var(--sta-color-border);
  }

  :host([hidden]),
  :host(:state(empty)) {
    display: none;
  }

  :host([variant='info']) {
    --_sta-badge-tone-bg: var(--sta-color-info-bg);
    --_sta-badge-tone-fg: var(--sta-color-info-fg);
    --_sta-badge-tone-solid-bg: var(--sta-color-info-border);
    --_sta-badge-tone-solid-fg: var(--sta-color-text-inverse);
    --_sta-badge-tone-ring: var(--sta-color-info-border);
  }

  :host([variant='success']) {
    --_sta-badge-tone-bg: var(--sta-color-success-bg);
    --_sta-badge-tone-fg: var(--sta-color-success-fg);
    --_sta-badge-tone-solid-bg: var(--sta-color-success-solid-bg);
    --_sta-badge-tone-solid-fg: var(--sta-color-success-solid-fg);
    --_sta-badge-tone-ring: var(--sta-color-success-border);
  }

  :host([variant='warning']) {
    --_sta-badge-tone-bg: var(--sta-color-warning-bg);
    --_sta-badge-tone-fg: var(--sta-color-warning-fg);
    --_sta-badge-tone-solid-bg: var(--sta-color-warning-solid-bg);
    --_sta-badge-tone-solid-fg: var(--sta-color-warning-solid-fg);
    --_sta-badge-tone-ring: var(--sta-color-warning-border);
  }

  :host([variant='danger']) {
    --_sta-badge-tone-bg: var(--sta-color-danger-bg);
    --_sta-badge-tone-fg: var(--sta-color-danger-fg);
    --_sta-badge-tone-solid-bg: var(--sta-color-danger-solid-bg);
    --_sta-badge-tone-solid-fg: var(--sta-color-danger-solid-fg);
    --_sta-badge-tone-ring: var(--sta-color-danger-border);
  }

  :host([solid]),
  :host([dot]) {
    --_sta-badge-tone-bg: var(--_sta-badge-tone-solid-bg);
    --_sta-badge-tone-fg: var(--_sta-badge-tone-solid-fg);
  }

  [part='base'] {
    --_sta-badge-border-width: var(--sta-badge-border-width, var(--sta-border-width));
    --_sta-badge-ring-offset: var(--sta-badge-ring-offset, var(--sta-focus-ring-offset));
    --_sta-badge-ring-width: calc(2 * var(--sta-border-width));
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--sta-badge-gap, var(--sta-space-1));
    box-sizing: border-box;
    min-inline-size: calc(1lh + 2 * var(--_sta-badge-border-width));
    max-inline-size: 100%;
    padding-block: 0;
    padding-inline: var(--sta-badge-padding-inline, var(--sta-space-1));
    border: var(--_sta-badge-border-width) solid var(--sta-badge-border-color, transparent);
    border-radius: var(--sta-badge-radius, calc((1lh + 2 * var(--_sta-badge-border-width)) / 2));
    background-color: var(--sta-badge-bg, var(--_sta-badge-tone-bg));
    color: var(--sta-badge-fg, var(--_sta-badge-tone-fg));
    font-size: var(--sta-badge-font-size, var(--sta-type-label-sm-font-size));
    line-height: var(--sta-badge-line-height, var(--sta-type-label-sm-line-height));
    font-weight: var(--sta-badge-font-weight, var(--sta-type-label-sm-font-weight));
    letter-spacing: var(--sta-badge-letter-spacing, var(--sta-type-label-sm-letter-spacing));
    font-variant-numeric: tabular-nums;
  }

  /* A long status wraps inside the badge (reflow, WCAG 1.4.10; amendment V1). */
  .text {
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }

  /* Counts never wrap. */
  .count {
    white-space: nowrap;
  }

  ::slotted([slot='start']),
  ::slotted([slot='end']) {
    flex: none;
  }

  .read {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    border: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* Dot: a small solid circle; its text is read, not shown (decision C). */
  :host([dot]) [part='base'] {
    inline-size: var(--sta-badge-dot-size, var(--sta-space-2));
    block-size: var(--sta-badge-dot-size, var(--sta-space-2));
    min-inline-size: 0;
    padding: 0;
    border-radius: var(--sta-radius-full);
  }

  :host([dot]) ::slotted([slot='start']),
  :host([dot]) ::slotted([slot='end']) {
    display: none;
  }

  /* Corner (decision L): centered on the containing block's block-start, inline-end corner, outlined
     in the page color so it separates from what it overlaps (amendment V2). */
  :host([corner]) {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
    z-index: 1;
    translate: 50% -50%;
    pointer-events: none;
  }

  :host([corner]:dir(rtl)) {
    translate: -50% -50%;
  }

  :host([corner]) [part='base'] {
    outline: var(--sta-badge-corner-outline-width, calc(2 * var(--sta-border-width))) solid
      var(--sta-badge-corner-outline-color, var(--sta-color-surface));
    outline-offset: 0;
  }

  /* The attention ring sits outside the badge by the ring offset (amendment V3). */
  [part='ring'] {
    --_sta-badge-ring-outset: calc(
      var(--_sta-badge-border-width) + var(--_sta-badge-ring-offset) + var(--_sta-badge-ring-width)
    );
    position: absolute;
    inset: calc(-1 * var(--_sta-badge-ring-outset));
    box-sizing: border-box;
    border: var(--_sta-badge-ring-width) solid
      var(--sta-badge-pulse-color, var(--_sta-badge-tone-ring));
    border-radius: var(--sta-radius-full);
    opacity: 0;
    pointer-events: none;
  }

  :host([attention='pulse']) [part='ring'] {
    animation: sta-badge-pulse var(--sta-motion-duration-loop) var(--sta-motion-easing) 3;
  }

  :host([attention='bounce']) [part='base'] {
    animation: sta-badge-bounce var(--sta-motion-duration-loop) 3;
  }

  @keyframes sta-badge-pulse {
    from {
      scale: 1;
      opacity: 0.6;
    }
    to {
      scale: 1.6;
      opacity: 0;
    }
  }

  /* Up with the motion easing, down with ease-in, still for the last third of each run. */
  @keyframes sta-badge-bounce {
    0% {
      transform: translateY(0);
      animation-timing-function: var(--sta-motion-easing);
    }
    33% {
      transform: translateY(calc(-1 * var(--sta-badge-bounce-distance, var(--sta-space-1))));
      animation-timing-function: ease-in;
    }
    66%,
    100% {
      transform: translateY(0);
    }
  }

  @keyframes sta-badge-fade {
    0%,
    100% {
      opacity: 0;
    }
    50% {
      opacity: 0.8;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :host([attention]) [part='base'] {
      animation: none;
    }

    :host([attention]) [part='ring'] {
      animation: sta-badge-fade var(--sta-motion-duration-loop) ease-in-out 3;
    }
  }

  @media (forced-colors: active) {
    [part='base'] {
      --sta-badge-bg: Canvas;
      --sta-badge-fg: CanvasText;
      --sta-badge-border-color: CanvasText;
      --sta-badge-pulse-color: CanvasText;
      --sta-badge-corner-outline-color: Canvas;
      box-shadow: none;
    }

    :host([dot]) [part='base'] {
      --sta-badge-bg: CanvasText;
      forced-color-adjust: none;
    }
  }
`;
