import { css } from 'lit';

/**
 * Styles for sta-link (link.spec.md decision E). The host is an inline wrapper, so the link sits
 * in running text as a native one does. The author's `<a>` is styled through `::slotted(a)`, which
 * loses to any rule in the page's own CSS, so an author's styles always win.
 *
 * Every value is a component token with a semantic fallback; system colors appear only as token
 * values in the forced-colors block. The link is always underlined (color is never the only cue,
 * WCAG 1.4.1); hover thickens the underline. Visited links change color only (browsers allow
 * nothing else). The current page's link takes the current color and strong weight, still
 * underlined. Keyboard focus draws the focus ring. The hint's icon follows the text color; its
 * size and gap come from tokens it reads inline (link.ts).
 */
export const styles = css`
  :host {
    display: inline;
    --_color: var(--sta-link-color, var(--sta-color-link));
    --_color-visited: var(--sta-link-color-visited, var(--sta-color-link-visited));
    --_color-hover: var(--sta-link-color-hover, var(--sta-color-link));
    --_color-current: var(--sta-link-color-current, var(--sta-color-text));
    --_thickness: var(--sta-link-underline-thickness, var(--sta-border-width));
    --_thickness-hover: var(--sta-link-underline-thickness-hover, var(--sta-focus-ring-width));
    --_offset: var(--sta-link-underline-offset, var(--sta-space-1));
    --_ring-color: var(--sta-link-focus-ring-color, var(--sta-focus-ring-color));
    --_ring-width: var(--sta-link-focus-ring-width, var(--sta-focus-ring-width));
    --_ring-offset: var(--sta-link-focus-ring-offset, var(--sta-focus-ring-offset));
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: inline;
  }

  ::slotted(a) {
    color: var(--_color);
    text-decoration-line: underline;
    text-decoration-thickness: var(--_thickness);
    text-underline-offset: var(--_offset);
    border-radius: var(--sta-radius-sm);
  }

  ::slotted(a:visited) {
    color: var(--_color-visited);
  }

  @media (hover: hover) {
    ::slotted(a:hover) {
      color: var(--_color-hover);
      text-decoration-thickness: var(--_thickness-hover);
    }
  }

  ::slotted(a[aria-current]) {
    color: var(--_color-current);
    font-weight: var(--sta-font-weight-strong);
  }

  ::slotted(a:focus-visible) {
    outline-style: solid;
    outline-width: var(--_ring-width);
    outline-color: var(--_ring-color);
    outline-offset: var(--_ring-offset);
  }

  /* System colors are set only as token values (CLAUDE.md section 4). The current link keeps the
     link color here: weight and aria-current mark it, so it still reads as a link. */
  @media (forced-colors: active) {
    :host {
      --sta-link-color: LinkText;
      --sta-link-color-visited: VisitedText;
      --sta-link-color-hover: LinkText;
      --sta-link-color-current: LinkText;
      --sta-link-focus-ring-color: CanvasText;
    }
  }
`;
