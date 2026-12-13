import { css } from 'lit';

/**
 * Styles for `<gs-badge>` (badge.spec.md, Tokens, with amendments V1–V3; badge.visual.md). Every
 * value is a component token with a semantic fallback from src/tokens/tokens.css (CLAUDE.md
 * section 4); system colors appear only as token values inside the forced-colors block. Logical
 * properties only, except `translate`, which has no logical form and is mirrored with `:dir(rtl)`.
 *
 * Tones: each `variant` block sets the private `--_gs-badge-tone-*` properties, soft and solid,
 * so the component tokens (`--gs-badge-bg`, ...) still win. Unset is neutral. Info has no solid
 * tone: it uses `info-border` with `text-inverse` (badge.visual.md, assumption 5).
 *
 * Shape: one line of label-sm text (its own line height, not the page's: CLAUDE.md section 5,
 * Button sizes) inside a 1px transparent edge that forced colors draw. The radius is half the
 * one-line height, so one line is a pill and wrapped text has rounded corners (amendment V1); the
 * minimum width is the same height, so one character is a circle.
 *
 * Motion (decisions G, H; docs/guides/theming.md section 5, second exception): three runs of
 * `--gs-motion-duration-loop`, then still. Reduced motion swaps both for a ring that fades in
 * place, 2px outside the badge (amendment V3), so nothing moves or scales.
 */
export const styles = css`
  :host {
    display: inline-flex;
    max-inline-size: 100%;
    vertical-align: middle;
    --_gs-badge-tone-bg: var(--gs-color-surface-hover);
    --_gs-badge-tone-fg: var(--gs-color-text);
    --_gs-badge-tone-solid-bg: var(--gs-color-neutral-solid-bg);
    --_gs-badge-tone-solid-fg: var(--gs-color-neutral-solid-fg);
    --_gs-badge-tone-ring: var(--gs-color-border);
  }

  :host([hidden]),
  :host(:state(empty)) {
    display: none;
  }

  :host([variant='info']) {
    --_gs-badge-tone-bg: var(--gs-color-info-bg);
    --_gs-badge-tone-fg: var(--gs-color-info-fg);
    --_gs-badge-tone-solid-bg: var(--gs-color-info-border);
    --_gs-badge-tone-solid-fg: var(--gs-color-text-inverse);
    --_gs-badge-tone-ring: var(--gs-color-info-border);
  }

  :host([variant='success']) {
    --_gs-badge-tone-bg: var(--gs-color-success-bg);
    --_gs-badge-tone-fg: var(--gs-color-success-fg);
    --_gs-badge-tone-solid-bg: var(--gs-color-success-solid-bg);
    --_gs-badge-tone-solid-fg: var(--gs-color-success-solid-fg);
    --_gs-badge-tone-ring: var(--gs-color-success-border);
  }

  :host([variant='warning']) {
    --_gs-badge-tone-bg: var(--gs-color-warning-bg);
    --_gs-badge-tone-fg: var(--gs-color-warning-fg);
    --_gs-badge-tone-solid-bg: var(--gs-color-warning-solid-bg);
    --_gs-badge-tone-solid-fg: var(--gs-color-warning-solid-fg);
    --_gs-badge-tone-ring: var(--gs-color-warning-border);
  }

  :host([variant='danger']) {
    --_gs-badge-tone-bg: var(--gs-color-danger-bg);
    --_gs-badge-tone-fg: var(--gs-color-danger-fg);
    --_gs-badge-tone-solid-bg: var(--gs-color-danger-solid-bg);
    --_gs-badge-tone-solid-fg: var(--gs-color-danger-solid-fg);
    --_gs-badge-tone-ring: var(--gs-color-danger-border);
  }

  :host([solid]),
  :host([dot]) {
    --_gs-badge-tone-bg: var(--_gs-badge-tone-solid-bg);
    --_gs-badge-tone-fg: var(--_gs-badge-tone-solid-fg);
  }

  [part='base'] {
    --_gs-badge-border-width: var(--gs-badge-border-width, var(--gs-border-width));
    --_gs-badge-ring-offset: var(--gs-badge-ring-offset, var(--gs-focus-ring-offset));
    --_gs-badge-ring-width: calc(2 * var(--gs-border-width));
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--gs-badge-gap, var(--gs-space-1));
    box-sizing: border-box;
    min-inline-size: calc(1lh + 2 * var(--_gs-badge-border-width));
    max-inline-size: 100%;
    padding-block: 0;
    padding-inline: var(--gs-badge-padding-inline, var(--gs-space-1));
    border: var(--_gs-badge-border-width) solid var(--gs-badge-border-color, transparent);
    border-radius: var(--gs-badge-radius, calc((1lh + 2 * var(--_gs-badge-border-width)) / 2));
    background-color: var(--gs-badge-bg, var(--_gs-badge-tone-bg));
    color: var(--gs-badge-fg, var(--_gs-badge-tone-fg));
    font-size: var(--gs-badge-font-size, var(--gs-type-label-sm-font-size));
    line-height: var(--gs-badge-line-height, var(--gs-type-label-sm-line-height));
    font-weight: var(--gs-badge-font-weight, var(--gs-type-label-sm-font-weight));
    letter-spacing: var(--gs-badge-letter-spacing, var(--gs-type-label-sm-letter-spacing));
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
    inline-size: var(--gs-badge-dot-size, var(--gs-space-2));
    block-size: var(--gs-badge-dot-size, var(--gs-space-2));
    min-inline-size: 0;
    padding: 0;
    border-radius: var(--gs-radius-full);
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
    outline: var(--gs-badge-corner-outline-width, calc(2 * var(--gs-border-width))) solid
      var(--gs-badge-corner-outline-color, var(--gs-color-surface));
    outline-offset: 0;
  }

  /* The attention ring sits outside the badge by the ring offset (amendment V3). */
  [part='ring'] {
    --_gs-badge-ring-outset: calc(
      var(--_gs-badge-border-width) + var(--_gs-badge-ring-offset) + var(--_gs-badge-ring-width)
    );
    position: absolute;
    inset: calc(-1 * var(--_gs-badge-ring-outset));
    box-sizing: border-box;
    border: var(--_gs-badge-ring-width) solid
      var(--gs-badge-pulse-color, var(--_gs-badge-tone-ring));
    border-radius: var(--gs-radius-full);
    opacity: 0;
    pointer-events: none;
  }

  :host([attention='pulse']) [part='ring'] {
    animation: gs-badge-pulse var(--gs-motion-duration-loop) var(--gs-motion-easing) 3;
  }

  :host([attention='bounce']) [part='base'] {
    animation: gs-badge-bounce var(--gs-motion-duration-loop) 3;
  }

  @keyframes gs-badge-pulse {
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
  @keyframes gs-badge-bounce {
    0% {
      transform: translateY(0);
      animation-timing-function: var(--gs-motion-easing);
    }
    33% {
      transform: translateY(calc(-1 * var(--gs-badge-bounce-distance, var(--gs-space-1))));
      animation-timing-function: ease-in;
    }
    66%,
    100% {
      transform: translateY(0);
    }
  }

  @keyframes gs-badge-fade {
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
      animation: gs-badge-fade var(--gs-motion-duration-loop) ease-in-out 3;
    }
  }

  @media (forced-colors: active) {
    [part='base'] {
      --gs-badge-bg: Canvas;
      --gs-badge-fg: CanvasText;
      --gs-badge-border-color: CanvasText;
      --gs-badge-pulse-color: CanvasText;
      --gs-badge-corner-outline-color: Canvas;
      box-shadow: none;
    }

    :host([dot]) [part='base'] {
      --gs-badge-bg: CanvasText;
      forced-color-adjust: none;
    }
  }
`;
