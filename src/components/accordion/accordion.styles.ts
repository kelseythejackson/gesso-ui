import { css } from 'lit';

/**
 * Styles for sta-accordion. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values inside
 * the forced-colors block. Logical properties only, so the accordion mirrors in RTL.
 *
 * Look: a box with an edge, a divider between items, and full-width headers. A button sizes to
 * its content, so the accordion sets Disclosure's `--sta-disclosure-button-inline-size`.
 *
 * Item defaults: the headers and panels are Disclosure's, themed with `--sta-disclosure-*`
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
    --_sta-accordion-inner-radius: calc(
      var(--sta-accordion-radius, var(--sta-radius-panel)) - var(
          --sta-accordion-border-width,
          var(--sta-border-width)
        )
    );
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    border-width: var(--sta-accordion-border-width, var(--sta-border-width));
    border-style: solid;
    border-color: var(--sta-accordion-border-color, var(--sta-color-border-subtle));
    border-radius: var(--sta-accordion-radius, var(--sta-radius-panel));
    background-color: var(--sta-accordion-bg, var(--sta-color-surface));
  }

  ::slotted(sta-accordion-item) {
    --sta-disclosure-button-inline-size: 100%;
    --sta-disclosure-padding-block: var(--sta-space-3);
    --sta-disclosure-padding-inline: var(--sta-space-4);
    --sta-disclosure-content-padding: var(--sta-space-4);
    --sta-disclosure-radius: var(--sta-radius-none);
    --sta-disclosure-focus-ring-offset: calc(
      -1 * (var(--sta-focus-ring-width) + var(--sta-focus-ring-offset))
    );
  }

  /*
   * The outer headers follow the box's rounded corners (its radius minus its edge), so the hover
   * color stays inside them without clipping the panels. Both sides round equally, so the
   * physical corner order of the shorthand mirrors correctly in RTL.
   */
  ::slotted(sta-accordion-item:first-child) {
    --sta-disclosure-radius: var(--_sta-accordion-inner-radius) var(--_sta-accordion-inner-radius)
      var(--sta-radius-none) var(--sta-radius-none);
  }

  ::slotted(sta-accordion-item:last-child:not([open])) {
    --sta-disclosure-radius: var(--sta-radius-none) var(--sta-radius-none)
      var(--_sta-accordion-inner-radius) var(--_sta-accordion-inner-radius);
  }

  ::slotted(sta-accordion-item:only-child:not([open])) {
    --sta-disclosure-radius: var(--_sta-accordion-inner-radius);
  }

  /* A divider above every item but the first. */
  ::slotted(sta-accordion-item:not(:first-child)) {
    border-block-start-width: var(--sta-accordion-border-width, var(--sta-border-width));
    border-block-start-style: solid;
    border-block-start-color: var(--sta-accordion-border-color, var(--sta-color-border-subtle));
  }

  @media (forced-colors: active) {
    :host {
      --sta-accordion-border-color: CanvasText;
    }
  }
`;
