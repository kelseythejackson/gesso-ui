import { css } from 'lit';

/**
 * Styles for sta-breadcrumb (`breadcrumbStyles`) and sta-breadcrumb-item
 * (`breadcrumbItemStyles`). Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values inside
 * the forced-colors block. Logical properties only.
 *
 * Separators (decision E): a chevron drawn from two borders of a small square, rotated, so there
 * is no text for a screen reader to read. It points toward the inline end: rotated one way in
 * left-to-right text and the other way in right-to-left text (`:dir(rtl)`), since a rotation has
 * no logical form.
 *
 * Links (decision F, revised): each item styles its own shadow link; tokens set on the breadcrumb
 * reach the items by inheritance.
 * Each link is at least the minimum target size (24×24 CSS px). The current page (the link with
 * `aria-current`, or a text crumb) is in the subtle color.
 *
 * Wrapping: the list wraps onto more lines; each separator stays with the crumb after it.
 *
 * Motion: link colors ease over the short duration, 0s under reduced motion.
 */
export const breadcrumbStyles = css`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  [part='list'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    margin: var(--sta-space-0);
    padding: var(--sta-space-0);
    list-style: none;
  }

  [part~='item'] {
    display: inline-flex;
    align-items: center;
  }

  [part='separator'] {
    flex: none;
    box-sizing: border-box;
    inline-size: var(--sta-breadcrumb-separator-size, var(--sta-space-2));
    block-size: var(--sta-breadcrumb-separator-size, var(--sta-space-2));
    margin-inline: var(--sta-breadcrumb-gap, var(--sta-space-2));
    border-block-start: var(--sta-border-width) solid
      var(--sta-breadcrumb-separator-color, var(--sta-color-text-subtle));
    border-inline-end: var(--sta-border-width) solid
      var(--sta-breadcrumb-separator-color, var(--sta-color-text-subtle));
    transform: rotate(45deg);
  }

  :host(:dir(rtl)) [part='separator'] {
    transform: rotate(-45deg);
  }

  @media (forced-colors: active) {
    :host {
      --sta-breadcrumb-separator-color: CanvasText;
      --sta-breadcrumb-link-color: LinkText;
      --sta-breadcrumb-current-color: CanvasText;
    }
  }
`;

export const breadcrumbItemStyles = css`
  :host {
    display: inline-flex;
    align-items: center;
  }

  :host([hidden]) {
    display: none;
  }

  [part='link']:focus:not(:focus-visible) {
    outline-style: none;
  }

  [part='link'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-inline-size: var(--sta-target-size-min);
    min-block-size: var(--sta-target-size-min);
    border-radius: var(--sta-radius-control);
    color: var(--sta-breadcrumb-link-color, var(--sta-color-text));
    text-decoration-line: none;
    transition-property: color;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  @media (hover: hover) {
    [part='link']:hover {
      text-decoration-line: underline;
    }
  }

  [part='link']:focus-visible {
    outline-style: solid;
    outline-width: var(--sta-focus-ring-width);
    outline-color: var(--sta-breadcrumb-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-focus-ring-offset);
  }

  /* The current page: a link marked current, or a text crumb. */
  [aria-current],
  [part='text'] {
    color: var(--sta-breadcrumb-current-color, var(--sta-color-text-subtle));
  }
`;
