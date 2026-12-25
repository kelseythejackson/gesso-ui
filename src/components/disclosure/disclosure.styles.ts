import { css } from 'lit';

/**
 * Styles for sta-disclosure. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4). Logical properties only.
 *
 * State styling uses `:host([open])` (open contract rule 1: `open` reflects). The state is
 * shown by the icon's direction, not by color: closed points to inline-end (right in LTR, left
 * in RTL), open points down. The three shapes are separate paths, so no transform is needed.
 *
 * Closed content: `hidden="until-found"` (set in the template) gives `content-visibility:
 * hidden`, so it is not rendered, not focusable, and not in the accessibility tree. Its padding
 * applies only while open, so a closed disclosure takes no space below the button.
 *
 * Motion: the button's hover background eases over `--sta-motion-duration-short`. Opening
 * and closing animate (spec, "Amendment: opening and closing animation", M1–M7): the content
 * fades, its padding eases, and where `interpolate-size` exists (Chromium) its height slides
 * between 0 and `auto`, clipped, with room for a focus ring (`overflow-clip-margin`). The
 * `content-visibility: hidden` that `hidden="until-found"` gives is transitioned as a discrete
 * step, so closing content stays drawn until the animation ends; it is already out of the
 * accessibility tree and not focusable. Nothing waits for `transitionend`. With `region`, open
 * content is a new `<section>`, so `@starting-style` gives it a start (only after the first render,
 * through `data-enter`, so content open at load doesn't fade in); closing it is instant (M6).
 * Under prefers-reduced-motion every duration is 0s; forced colors has no transition (APG card
 * example).
 *
 * Forced colors: the native button gets ButtonText / ButtonFace from the browser, and the icon
 * uses currentColor with forced-color-adjust: auto, so no color overrides are needed.
 */
export const styles = css`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  /* The heading only carries semantics: the button inside it keeps its own look. */
  [part='heading'] {
    margin: var(--sta-space-0);
    font: inherit;
    letter-spacing: inherit;
  }

  [part='button'] {
    display: flex;
    align-items: center;
    gap: var(--sta-disclosure-gap, var(--sta-space-2));
    box-sizing: border-box;
    /* A button sizes to its content even as a flex container; an accordion sets 100%. */
    inline-size: var(--sta-disclosure-button-inline-size, auto);
    min-block-size: var(--sta-disclosure-min-size, var(--sta-target-size-min));
    min-inline-size: var(--sta-disclosure-min-size, var(--sta-target-size-min));
    margin: var(--sta-space-0);
    padding-block: var(--sta-disclosure-padding-block, var(--sta-space-2));
    padding-inline: var(--sta-disclosure-padding-inline, var(--sta-space-2));
    border-style: none;
    border-radius: var(--sta-disclosure-radius, var(--sta-radius-button));
    background-color: var(--sta-disclosure-bg, transparent);
    color: var(--sta-disclosure-fg, var(--sta-color-text));
    font: inherit;
    font-weight: var(--sta-disclosure-font-weight, var(--sta-font-weight-strong));
    letter-spacing: inherit;
    text-align: start;
    cursor: pointer;
    transition-property: background-color;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  [part='icon'] {
    display: inline-flex;
    flex: none;
    inline-size: var(--sta-disclosure-icon-size, var(--sta-control-size));
    block-size: var(--sta-disclosure-icon-size, var(--sta-control-size));
  }

  [part='icon'] svg {
    display: block;
    inline-size: inherit;
    block-size: inherit;
    forced-color-adjust: auto;
  }

  /* icon-placement="end" (accordion.spec.md, amendment P5): the icon moves after the summary in
     the button's flex row, and the summary takes the free space, so the icon sits at the
     button's end. The DOM order is unchanged; the icon is aria-hidden. Logical, so it mirrors. */
  :host([icon-placement='end']) [part='icon'] {
    order: 1;
  }
  :host([icon-placement='end']) [part='summary'] {
    flex: 1 1 auto;
  }
  .closed-rtl,
  .open {
    display: none;
  }

  :host(:dir(rtl)) .closed-ltr {
    display: none;
  }

  :host(:dir(rtl)) .closed-rtl {
    display: inline;
  }

  :host([open]) .closed-ltr,
  :host([open]) .closed-rtl {
    display: none;
  }

  :host([open]) .open {
    display: inline;
  }

  /* Hover only on devices that hover, so touch does not leave a sticky hover color. */
  @media (hover: hover) {
    [part='button']:hover {
      background-color: var(--sta-disclosure-bg-hover, var(--sta-color-surface-hover));
    }
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  [part='button']:focus-visible {
    outline-style: solid;
    outline-width: var(--sta-disclosure-focus-ring-width, var(--sta-focus-ring-width));
    outline-color: var(--sta-disclosure-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-disclosure-focus-ring-offset, var(--sta-focus-ring-offset));
  }

  [part='button']:focus:not(:focus-visible) {
    outline-style: none;
  }

  /* Opening and closing (M1–M7). */
  [part='content'] {
    --_motion: var(--sta-disclosure-motion-duration, var(--sta-motion-duration-medium));
    opacity: 1;
    transition-property: opacity, padding, block-size, content-visibility;
    transition-duration: var(--_motion);
    transition-timing-function: var(--sta-disclosure-motion-easing, var(--sta-motion-easing));
    transition-behavior: allow-discrete;
  }

  :host([open]) [part='content'] {
    padding: var(--sta-disclosure-content-padding, var(--sta-space-2));
  }

  :host(:not([open])) [part='content'] {
    opacity: 0;
  }

  /* Height to and from auto: Chromium only (M4); other engines fade. */
  @supports (interpolate-size: allow-keywords) {
    [part='content'] {
      interpolate-size: allow-keywords;
      block-size: auto;
      overflow: clip;
      overflow-clip-margin: calc(var(--sta-focus-ring-width) + var(--sta-focus-ring-offset));
    }

    :host(:not([open])) [part='content'] {
      block-size: 0;
    }
  }

  /* A region's <section> is a new element on opening: give it a start (M6). */
  @starting-style {
    :host([open]) section[part='content'][data-enter] {
      opacity: 0;
      padding-block: 0;
    }
  }

  @supports (interpolate-size: allow-keywords) {
    @starting-style {
      :host([open]) section[part='content'][data-enter] {
        block-size: 0;
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [part='content'] {
      --_motion: 0s;
    }
  }

  @media (forced-colors: active) {
    [part='content'] {
      transition: none;
    }
  }
`;
