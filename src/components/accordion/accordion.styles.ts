import { css } from 'lit';

/**
 * Styles for gs-accordion. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values inside
 * the forced-colors block. Logical properties only, so the accordion mirrors in RTL.
 *
 * Look: a box with an edge, a divider between items, and full-width headers. A button sizes to
 * its content, so the accordion sets Disclosure's `--gs-disclosure-button-inline-size`.
 *
 * Item defaults: the headers and panels are Disclosure's, themed with `--gs-disclosure-*`
 * tokens. The accordion sets defaults for them on its slotted items (spec, Tokens). Styles
 * from outside the shadow root win over `::slotted()`, so an author's value on an item or a
 * page-wide value still applies.
 *
 * - Headers: roomier padding, and square corners so the hover color meets the dividers.
 * - Focus: the ring is drawn inside the button (a negative offset), so the box's edge and the
 *   neighboring items never cover it.
 *
 * Motion: none of its own; Disclosure's hover color, opening, and closing ease over motion
 * tokens, 0s under prefers-reduced-motion (disclosure.spec.md, amendment M1–M7).
 *
 * Forced colors: the edge and dividers become `CanvasText`, set as token values.
 */
export const styles = css`
  :host {
    display: block;
    /* Internal: the box's radius minus its edge, for the outer headers' corners. */
    --_gs-accordion-inner-radius: calc(
      var(--gs-accordion-radius, var(--gs-radius-panel)) - var(
          --gs-accordion-border-width,
          var(--gs-border-width)
        )
    );
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    border-width: var(--gs-accordion-border-width, var(--gs-border-width));
    border-style: solid;
    border-color: var(--gs-accordion-border-color, var(--gs-color-border-subtle));
    border-radius: var(--gs-accordion-radius, var(--gs-radius-panel));
    background-color: var(--gs-accordion-bg, var(--gs-color-surface));
  }

  ::slotted(gs-accordion-item) {
    --gs-disclosure-button-inline-size: 100%;
    --gs-disclosure-padding-block: var(--gs-space-3);
    --gs-disclosure-padding-inline: var(--gs-space-4);
    --gs-disclosure-content-padding: var(--gs-space-4);
    --gs-disclosure-radius: var(--gs-radius-none);
    --gs-disclosure-focus-ring-offset: calc(
      -1 * (var(--gs-focus-ring-width) + var(--gs-focus-ring-offset))
    );
  }

  /*
   * The outer headers follow the box's rounded corners (its radius minus its edge), so the hover
   * color stays inside them without clipping the panels. Both sides round equally, so the
   * physical corner order of the shorthand mirrors correctly in RTL.
   */
  ::slotted(gs-accordion-item:first-child) {
    --gs-disclosure-radius: var(--_gs-accordion-inner-radius) var(--_gs-accordion-inner-radius)
      var(--gs-radius-none) var(--gs-radius-none);
  }

  ::slotted(gs-accordion-item:last-child:not([open])) {
    --gs-disclosure-radius: var(--gs-radius-none) var(--gs-radius-none)
      var(--_gs-accordion-inner-radius) var(--_gs-accordion-inner-radius);
  }

  ::slotted(gs-accordion-item:only-child:not([open])) {
    --gs-disclosure-radius: var(--_gs-accordion-inner-radius);
  }

  /* A divider above every item but the first. */
  ::slotted(gs-accordion-item:not(:first-child)) {
    border-block-start-width: var(--gs-accordion-border-width, var(--gs-border-width));
    border-block-start-style: solid;
    border-block-start-color: var(--gs-accordion-border-color, var(--gs-color-border-subtle));
  }

  @media (forced-colors: active) {
    :host {
      --gs-accordion-border-color: CanvasText;
    }
  }
`;
