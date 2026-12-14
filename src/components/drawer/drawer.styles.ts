import { css } from 'lit';

/**
 * Styles for gs-drawer, layered after Dialog's (`dialog.styles.ts`), which lay out the
 * header, body, and footer. Values are `--gs-drawer-*` tokens with semantic fallbacks
 * (drawer.spec.md, Tokens; drawer.visual.md); system colors only in the forced-colors block.
 *
 * Tokens: Drawer reads its own tokens, never Dialog's, so a page can style the two apart. The
 * panel's own box is styled directly; for the parts inside, whose rules are Dialog's, the panel
 * sets Dialog's padding, gap, and focus-ring properties from Drawer's tokens, which also stops
 * a page's `--gs-dialog-*` values from reaching a drawer.
 *
 * Geometry (decisions B and E, amendment V2): the panel is flush with its edge and runs the full
 * length of it. `end` is the default and the fallback, so an unknown `placement` attribute (which
 * matches none of the other blocks) draws at the end, as the property reads. Its size on the
 * drawer's axis is the token, never more than the viewport minus `--gs-space-8`: a width for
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
 * `--gs-drawer-motion-duration`, from `@starting-style`. Closing transitions `display` and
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
    --_gs-drawer-size: min(100% - var(--gs-space-8), var(--gs-drawer-size, var(--gs-size-drawer)));
    /* Beyond the edge, with room for the shadow, so nothing shows before the slide starts. */
    --_gs-drawer-away: calc(100% + var(--gs-space-8));
    --_gs-drawer-offset: var(--_gs-drawer-away) 0;
    --_gs-drawer-duration: var(--gs-drawer-motion-duration, var(--gs-motion-duration-medium));

    /* Dialog's rules for the parts inside read these. */
    --gs-dialog-padding: var(--gs-drawer-padding, var(--gs-space-6));
    --gs-dialog-gap: var(--gs-drawer-gap, var(--gs-space-4));
    --gs-dialog-focus-ring-color: var(--gs-drawer-focus-ring-color, var(--gs-focus-ring-color));

    position: fixed;
    inset: auto;
    inset-block: var(--gs-space-0);
    inset-inline-end: var(--gs-space-0);
    inline-size: var(--_gs-drawer-size);
    block-size: auto;
    max-inline-size: none;
    max-block-size: none;
    margin: var(--gs-space-0);
    padding: var(--gs-space-0);
    padding-block: env(safe-area-inset-top, var(--gs-space-0))
      env(safe-area-inset-bottom, var(--gs-space-0));
    padding-inline-end: env(safe-area-inset-right, var(--gs-space-0));
    border-style: solid;
    border-width: var(--gs-space-0);
    border-inline-start-width: var(--gs-border-width);
    border-color: var(--gs-drawer-border-color, var(--gs-color-border));
    border-radius: var(--gs-space-0);
    border-start-start-radius: var(--gs-drawer-radius, var(--gs-radius-popup));
    border-end-start-radius: var(--gs-drawer-radius, var(--gs-radius-popup));
    background-color: var(--gs-drawer-bg, var(--gs-color-surface));
    color: var(--gs-drawer-fg, var(--gs-color-text));
    box-shadow: var(--gs-drawer-shadow, var(--gs-shadow-raised));
    translate: var(--_gs-drawer-offset);
    transition-property: translate, display, overlay;
    transition-duration: var(--_gs-drawer-duration);
    transition-timing-function: var(--gs-motion-easing);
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
      translate: var(--_gs-drawer-offset);
      opacity: 1;
      scale: none;
    }
  }

  [part='dialog']::backdrop {
    background-color: var(--gs-drawer-backdrop, var(--gs-color-backdrop));
    opacity: 0;
    transition-property: opacity, display, overlay;
    transition-duration: var(--_gs-drawer-duration);
    transition-timing-function: var(--gs-motion-easing);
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
    --_gs-drawer-offset: calc(-1 * var(--_gs-drawer-away)) 0;
    inset-inline-end: auto;
    inset-inline-start: var(--gs-space-0);
    padding-inline-end: var(--gs-space-0);
    padding-inline-start: env(safe-area-inset-left, var(--gs-space-0));
    border-inline-start-width: var(--gs-space-0);
    border-inline-end-width: var(--gs-border-width);
    border-start-start-radius: var(--gs-space-0);
    border-end-start-radius: var(--gs-space-0);
    border-start-end-radius: var(--gs-drawer-radius, var(--gs-radius-popup));
    border-end-end-radius: var(--gs-drawer-radius, var(--gs-radius-popup));
  }

  /* top and bottom: the full width, as tall as the content up to the size. */
  :host([placement='top']) [part='dialog'],
  :host([placement='bottom']) [part='dialog'] {
    inset-block: auto;
    inset-inline: var(--gs-space-0);
    inline-size: auto;
    max-block-size: var(--_gs-drawer-size);
    padding-inline: env(safe-area-inset-left, var(--gs-space-0))
      env(safe-area-inset-right, var(--gs-space-0));
    border-inline-start-width: var(--gs-space-0);
    border-start-start-radius: var(--gs-space-0);
    border-end-start-radius: var(--gs-space-0);
  }

  :host([placement='top']) [part='dialog'] {
    --_gs-drawer-offset: 0 calc(-1 * var(--_gs-drawer-away));
    inset-block-start: var(--gs-space-0);
    padding-block-end: var(--gs-space-0);
    border-block-end-width: var(--gs-border-width);
    border-end-start-radius: var(--gs-drawer-radius, var(--gs-radius-popup));
    border-end-end-radius: var(--gs-drawer-radius, var(--gs-radius-popup));
  }

  :host([placement='bottom']) [part='dialog'] {
    --_gs-drawer-offset: 0 var(--_gs-drawer-away);
    inset-block-end: var(--gs-space-0);
    padding-block-start: var(--gs-space-0);
    border-block-start-width: var(--gs-border-width);
    border-start-start-radius: var(--gs-drawer-radius, var(--gs-radius-popup));
    border-start-end-radius: var(--gs-drawer-radius, var(--gs-radius-popup));
  }

  /* Right-to-left: the physical slide and safe-area sides swap. */
  :host(:dir(rtl)) [part='dialog'] {
    --_gs-drawer-offset: calc(-1 * var(--_gs-drawer-away)) 0;
    padding-inline-end: env(safe-area-inset-left, var(--gs-space-0));
  }

  :host([placement='start']:dir(rtl)) [part='dialog'] {
    --_gs-drawer-offset: var(--_gs-drawer-away) 0;
    padding-inline-end: var(--gs-space-0);
    padding-inline-start: env(safe-area-inset-right, var(--gs-space-0));
  }

  :host([placement='top']:dir(rtl)) [part='dialog'],
  :host([placement='bottom']:dir(rtl)) [part='dialog'] {
    padding-inline: env(safe-area-inset-right, var(--gs-space-0))
      env(safe-area-inset-left, var(--gs-space-0));
  }

  :host([placement='top']:dir(rtl)) [part='dialog'] {
    --_gs-drawer-offset: 0 calc(-1 * var(--_gs-drawer-away));
  }

  :host([placement='bottom']:dir(rtl)) [part='dialog'] {
    --_gs-drawer-offset: 0 var(--_gs-drawer-away);
  }

  @media (forced-colors: active) {
    [part='dialog'] {
      border-color: CanvasText;
      box-shadow: none;
    }
  }
`;
