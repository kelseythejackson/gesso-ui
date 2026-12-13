import { css } from 'lit';

/**
 * Styles for `<gs-avatar>` (avatar.spec.md, Tokens, with amendments V1–V3; avatar.visual.md).
 * Every value is a component token with a semantic fallback from src/tokens/tokens.css (CLAUDE.md
 * section 4); system colors appear only as token values inside the forced-colors block. Logical
 * properties only, except `translate`, which has no logical form and is mirrored with `:dir(rtl)`.
 *
 * Structure: the fallback (initials or icon) and the image share one grid cell in `base`; the
 * image waits at opacity 0, not `display: none`, so a lazy image still loads (measured in all
 * three engines), and fades in once it has loaded. A failed image is removed by the component.
 *
 * Edge: a 1px transparent outline drawn inside the shape, so it adds no size and never shows a
 * ring of fill around a photo; forced colors draw it in CanvasText so the fallback shape is
 * visible on Canvas. No shadows anywhere (CLAUDE.md section 5, forced colors).
 *
 * Geometry (amendment V3): initials 0.4 × the size, never below the caption size (amendment V2);
 * the icon 0.6 × the size; the badge centered on the shape's edge at 45°.
 */
export const styles = css`
  :host {
    --_gs-avatar-size: var(--gs-avatar-size, var(--gs-size-avatar));
    --_gs-avatar-radius: var(--gs-avatar-radius, var(--gs-radius-full));
    display: inline-block;
    position: relative;
    flex-shrink: 0;
    inline-size: var(--_gs-avatar-size);
    block-size: var(--_gs-avatar-size);
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  :host([shape='square']) {
    --_gs-avatar-radius: var(--gs-avatar-radius, var(--gs-radius-box));
  }

  [part='base'] {
    display: grid;
    place-items: center;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 100%;
    overflow: hidden;
    border-radius: var(--_gs-avatar-radius);
    background: var(--gs-avatar-bg, var(--gs-color-surface-hover));
    color: var(--gs-avatar-fg, var(--gs-color-text));
    outline: var(--gs-avatar-border-width, var(--gs-border-width)) solid
      var(--gs-avatar-border-color, transparent);
    outline-offset: calc(-1 * var(--gs-avatar-border-width, var(--gs-border-width)));
  }

  /* Fallback and image share one grid cell; the image covers the fallback once it loads. */
  [part='base'] > * {
    grid-area: 1 / 1;
  }

  [part='initials'] {
    font-family: inherit;
    font-size: var(
      --gs-avatar-font-size,
      max(calc(var(--_gs-avatar-size) * 0.4), var(--gs-type-caption-font-size))
    );
    font-weight: var(--gs-avatar-font-weight, var(--gs-type-label-md-font-weight));
    font-style: normal;
    line-height: 1;
    letter-spacing: normal;
    white-space: nowrap;
    user-select: none;
  }

  [part='icon'] {
    display: grid;
    inline-size: var(--gs-avatar-icon-size, calc(var(--_gs-avatar-size) * 0.6));
    block-size: var(--gs-avatar-icon-size, calc(var(--_gs-avatar-size) * 0.6));
  }

  [part='icon'] svg,
  [part='icon'] ::slotted(*) {
    inline-size: 100%;
    block-size: 100%;
  }

  [part='image'] {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity var(--gs-avatar-motion-duration, var(--gs-motion-duration-short))
      var(--gs-motion-easing);
  }

  :host(:state(loaded)) [part='image'] {
    opacity: 1;
  }

  /* The badge's center sits on the shape's edge at 45° (amendment V3): 14.64% in from the end
     edges of a circle's box; on a square, the corner arc's 45° point (0.2929 × the radius in).
     An outline in the page color separates it from the photo (amendment V1). */
  [part='badge'] {
    position: absolute;
    inset-block-end: calc(var(--_gs-avatar-size) * 0.1464);
    inset-inline-end: calc(var(--_gs-avatar-size) * 0.1464);
    display: flex;
    translate: 50% 50%;
    line-height: 0;
    border-radius: var(--gs-radius-full);
    outline: var(--gs-avatar-badge-outline-width, calc(2 * var(--gs-border-width))) solid
      var(--gs-avatar-badge-outline-color, var(--gs-color-surface));
  }

  :host(:dir(rtl)) [part='badge'] {
    translate: -50% 50%;
  }

  :host([shape='square']) [part='badge'] {
    inset-block-end: calc(var(--_gs-avatar-radius) * 0.2929);
    inset-inline-end: calc(var(--_gs-avatar-radius) * 0.2929);
  }

  [part='badge'][hidden] {
    display: none;
  }

  @media (forced-colors: active) {
    :host {
      --gs-avatar-bg: Canvas;
      --gs-avatar-fg: CanvasText;
      --gs-avatar-border-color: CanvasText;
      --gs-avatar-badge-outline-color: Canvas;
    }

    [part='base'],
    [part='badge'] {
      box-shadow: none;
    }
  }
`;
