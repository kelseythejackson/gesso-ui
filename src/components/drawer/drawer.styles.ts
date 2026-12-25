import { css } from 'lit';

/**
 * Styles for sta-drawer, layered after Dialog's (`dialog.styles.ts`), which lay out the
 * header, body, and footer. Values are `--sta-drawer-*` tokens with semantic fallbacks
 * (drawer.spec.md, Tokens; drawer.visual.md); system colors only in the forced-colors block.
 *
 * Tokens: Drawer reads its own tokens, never Dialog's, so a page can style the two apart. The
 * panel's own box is styled directly; for the parts inside, whose rules are Dialog's, the panel
 * sets Dialog's padding, gap, and focus-ring properties from Drawer's tokens, which also stops
 * a page's `--sta-dialog-*` values from reaching a drawer.
 *
 * Geometry (decisions B and E, amendment V2): the panel is flush with its edge and runs the full
 * length of it. `end` is the default and the fallback, so an unknown `placement` attribute (which
 * matches none of the other blocks) draws at the end, as the property reads. Its size on the
 * drawer's axis is the token, never more than the viewport minus `--sta-space-8`: a width for
 * `start` / `end`, and for `top` / `bottom` the most height, sized to the content below it. The
 * logical insets follow the host's direction in the top layer (measured 2026-12-07).
 *
 * Edge (amendment V1): a border only on the side facing the page, and the corners away from the
 * edge rounded; the corners on the edge are square.
 *
 * Safe areas (decision H): `env(safe-area-inset-*)` on each edge the panel touches. Those names
 * are physical, so the inline sides swap in right-to-left.
 *
 * Motion (decision D): the panel slides in from beyond its edge and the backdrop fades in over
 * `--sta-drawer-motion-duration`, from `@starting-style`. Closing transitions `display` and
 * `overlay` too, so it slides out where `overlay` can be transitioned (Chromium) and disappears
 * at once elsewhere; nothing waits for it. `translate` has no logical form, so its inline sign
 * flips in right-to-left. Reduced motion zeroes the duration token (tokens.css).
 *
 * Forced colors: the inner edge is `CanvasText` and the shadow is removed, set directly (CLAUDE.md
 * section 5, Forced colors row); this sheet comes after Dialog's, so it repeats both.
 */
export const drawerStyles = css`
  :host([hidden]) {
    display: none;
  }

  [part='dialog'] {
    --_sta-drawer-size: min(
      100% - var(--sta-space-8),
      var(--sta-drawer-size, var(--sta-size-drawer))
    );
    /* Beyond the edge, with room for the shadow, so nothing shows before the slide starts. */
    --_sta-drawer-away: calc(100% + var(--sta-space-8));
    --_sta-drawer-offset: var(--_sta-drawer-away) 0;
    --_sta-drawer-duration: var(--sta-drawer-motion-duration, var(--sta-motion-duration-medium));

    /* Dialog's rules for the parts inside read these. */
    --sta-dialog-padding: var(--sta-drawer-padding, var(--sta-space-6));
    --sta-dialog-gap: var(--sta-drawer-gap, var(--sta-space-4));
    --sta-dialog-focus-ring-color: var(--sta-drawer-focus-ring-color, var(--sta-focus-ring-color));

    position: fixed;
    inset: auto;
    inset-block: var(--sta-space-0);
    inset-inline-end: var(--sta-space-0);
    inline-size: var(--_sta-drawer-size);
    block-size: auto;
    max-inline-size: none;
    max-block-size: none;
    margin: var(--sta-space-0);
    padding: var(--sta-space-0);
    padding-block: env(safe-area-inset-top, var(--sta-space-0))
      env(safe-area-inset-bottom, var(--sta-space-0));
    padding-inline-end: env(safe-area-inset-right, var(--sta-space-0));
    border-style: solid;
    border-width: var(--sta-space-0);
    border-inline-start-width: var(--sta-border-width);
    border-color: var(--sta-drawer-border-color, var(--sta-color-border));
    border-radius: var(--sta-space-0);
    border-start-start-radius: var(--sta-drawer-radius, var(--sta-radius-popup));
    border-end-start-radius: var(--sta-drawer-radius, var(--sta-radius-popup));
    background-color: var(--sta-drawer-bg, var(--sta-color-surface));
    color: var(--sta-drawer-fg, var(--sta-color-text));
    box-shadow: var(--sta-drawer-shadow, var(--sta-shadow-raised));
    translate: var(--_sta-drawer-offset);
    transition-property: translate, display, overlay;
    transition-duration: var(--_sta-drawer-duration);
    transition-timing-function: var(--sta-motion-easing);
    transition-behavior: allow-discrete;
  }

  [part='dialog'][open] {
    translate: 0 0;
  }

  /* The drawer slides instead of Dialog's fade and scale, so the panel stays opaque and full
     size whether open, opening, or closing. */
  [part='dialog'],
  [part='dialog']:not([open]) {
    opacity: 1;
    scale: none;
  }

  @starting-style {
    [part='dialog'][open] {
      translate: var(--_sta-drawer-offset);
      opacity: 1;
      scale: none;
    }
  }

  [part='dialog']::backdrop {
    background-color: var(--sta-drawer-backdrop, var(--sta-color-backdrop));
    opacity: 0;
    transition-property: opacity, display, overlay;
    transition-duration: var(--_sta-drawer-duration);
    transition-timing-function: var(--sta-motion-easing);
    transition-behavior: allow-discrete;
  }

  [part='dialog'][open]::backdrop {
    opacity: 1;
  }

  @starting-style {
    [part='dialog'][open]::backdrop {
      opacity: 0;
    }
  }

  /* start: the other inline edge. */
  :host([placement='start']) [part='dialog'] {
    --_sta-drawer-offset: calc(-1 * var(--_sta-drawer-away)) 0;
    inset-inline-end: auto;
    inset-inline-start: var(--sta-space-0);
    padding-inline-end: var(--sta-space-0);
    padding-inline-start: env(safe-area-inset-left, var(--sta-space-0));
    border-inline-start-width: var(--sta-space-0);
    border-inline-end-width: var(--sta-border-width);
    border-start-start-radius: var(--sta-space-0);
    border-end-start-radius: var(--sta-space-0);
    border-start-end-radius: var(--sta-drawer-radius, var(--sta-radius-popup));
    border-end-end-radius: var(--sta-drawer-radius, var(--sta-radius-popup));
  }

  /* top and bottom: the full width, as tall as the content up to the size. */
  :host([placement='top']) [part='dialog'],
  :host([placement='bottom']) [part='dialog'] {
    inset-block: auto;
    inset-inline: var(--sta-space-0);
    inline-size: auto;
    max-block-size: var(--_sta-drawer-size);
    padding-inline: env(safe-area-inset-left, var(--sta-space-0))
      env(safe-area-inset-right, var(--sta-space-0));
    border-inline-start-width: var(--sta-space-0);
    border-start-start-radius: var(--sta-space-0);
    border-end-start-radius: var(--sta-space-0);
  }

  :host([placement='top']) [part='dialog'] {
    --_sta-drawer-offset: 0 calc(-1 * var(--_sta-drawer-away));
    inset-block-start: var(--sta-space-0);
    padding-block-end: var(--sta-space-0);
    border-block-end-width: var(--sta-border-width);
    border-end-start-radius: var(--sta-drawer-radius, var(--sta-radius-popup));
    border-end-end-radius: var(--sta-drawer-radius, var(--sta-radius-popup));
  }

  :host([placement='bottom']) [part='dialog'] {
    --_sta-drawer-offset: 0 var(--_sta-drawer-away);
    inset-block-end: var(--sta-space-0);
    padding-block-start: var(--sta-space-0);
    border-block-start-width: var(--sta-border-width);
    border-start-start-radius: var(--sta-drawer-radius, var(--sta-radius-popup));
    border-start-end-radius: var(--sta-drawer-radius, var(--sta-radius-popup));
  }

  /* Right-to-left: the physical slide and safe-area sides swap. */
  :host(:dir(rtl)) [part='dialog'] {
    --_sta-drawer-offset: calc(-1 * var(--_sta-drawer-away)) 0;
    padding-inline-end: env(safe-area-inset-left, var(--sta-space-0));
  }

  :host([placement='start']:dir(rtl)) [part='dialog'] {
    --_sta-drawer-offset: var(--_sta-drawer-away) 0;
    padding-inline-end: var(--sta-space-0);
    padding-inline-start: env(safe-area-inset-right, var(--sta-space-0));
  }

  :host([placement='top']:dir(rtl)) [part='dialog'],
  :host([placement='bottom']:dir(rtl)) [part='dialog'] {
    padding-inline: env(safe-area-inset-right, var(--sta-space-0))
      env(safe-area-inset-left, var(--sta-space-0));
  }

  :host([placement='top']:dir(rtl)) [part='dialog'] {
    --_sta-drawer-offset: 0 calc(-1 * var(--_sta-drawer-away));
  }

  :host([placement='bottom']:dir(rtl)) [part='dialog'] {
    --_sta-drawer-offset: 0 var(--_sta-drawer-away);
  }

  @media (forced-colors: active) {
    [part='dialog'] {
      border-color: CanvasText;
      box-shadow: none;
    }
  }
`;
