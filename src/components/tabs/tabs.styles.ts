import { css } from 'lit';

/**
 * Styles for sta-tabs, sta-tab, and sta-tab-panel. Every value is a component token
 * with a semantic fallback from src/tokens/tokens.css (CLAUDE.md section 4); system colors
 * appear only as token values inside the forced-colors blocks. Logical properties only, so the
 * tabs mirror in RTL.
 *
 * Look: a segmented control. The tablist is a track (`--sta-color-surface-raised` with a
 * subtle edge) as wide as its tabs; the selected tab is a raised key on it
 * (`--sta-color-surface-key`, the key shadow) with an edge in `--sta-color-border`, which
 * meets 3:1 against the track, so selection is never color alone. Every tab has the same edge
 * width (transparent unless selected), so nothing shifts when the selection moves, and weight
 * doesn't change, so tabs don't change width.
 *
 * Orientation: horizontal, the track is a row that wraps; vertical, a column beside the panels.
 *
 * Forced colors: shadows are removed (directly, CLAUDE.md section 5); the selected tab's edge is
 * Highlight and 2px wide on every tab, the track's edge CanvasText, disabled text GrayText.
 *
 * Motion: colors and the shadow ease over `--sta-motion-duration-short`, 0s under
 * prefers-reduced-motion. The key doesn't slide between tabs.
 */

export const tabsStyles = css`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  [part='tablist'] {
    display: flex;
    flex-wrap: wrap;
    box-sizing: border-box;
    inline-size: fit-content;
    max-inline-size: 100%;
    gap: var(--sta-tabs-gap, var(--sta-space-1));
    padding: var(--sta-tabs-padding, var(--sta-space-1));
    border: var(--sta-tabs-border-width, var(--sta-border-width)) solid
      var(--sta-tabs-border-color, var(--sta-color-border-subtle));
    /* Concentric with the tabs: their radius plus the track's padding. */
    border-radius: var(
      --sta-tabs-radius,
      calc(
        var(--sta-tab-radius, var(--sta-radius-tab)) + var(--sta-tabs-padding, var(--sta-space-1))
      )
    );
    background-color: var(--sta-tabs-bg, var(--sta-color-surface-raised));
    /* As tall as a button or text field; the tabs stretch to fill it. */
    min-block-size: var(--sta-size-control-min);
  }

  /* Vertical: the track is a column beside the panels. */
  :host([orientation='vertical']) [part='base'] {
    display: flex;
    align-items: flex-start;
    gap: var(--sta-tabs-gap, var(--sta-space-1));
  }

  :host([orientation='vertical']) [part='tablist'] {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: stretch;
  }

  :host([orientation='vertical']) [part='panels'] {
    flex: 1 1 auto;
    min-inline-size: var(--sta-space-0);
  }

  @media (forced-colors: active) {
    :host {
      --sta-tabs-border-color: CanvasText;
    }
  }
`;

export const tabStyles = css`
  :host {
    display: inline-flex;
    box-sizing: border-box;
    min-inline-size: var(--sta-tab-min-size, var(--sta-target-size-min));
    min-block-size: var(--sta-tab-min-size, var(--sta-target-size-min));
    align-items: center;
    padding-block: var(--sta-tab-padding-block, var(--sta-space-0));
    padding-inline: var(--sta-tab-padding-inline, var(--sta-space-3));
    border-style: solid;
    border-color: transparent;
    border-width: var(--_sta-tab-edge, var(--sta-tab-indicator-width, var(--sta-border-width)));
    border-radius: var(--sta-tab-radius, var(--sta-radius-tab));
    color: var(--sta-tab-fg, var(--sta-color-text-subtle));
    font-weight: var(--sta-tab-font-weight, var(--sta-font-weight-medium));
    cursor: pointer;
    user-select: none;
    transition-property: background-color, border-color, color, box-shadow;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: inline-flex;
    align-items: center;
    gap: var(--sta-space-2);
  }

  :host(:state(selected)) {
    border-color: var(--sta-tab-indicator-color, var(--sta-color-border));
    background-color: var(--sta-tab-bg-selected, var(--sta-color-surface-key));
    box-shadow: var(--sta-tab-shadow-selected, var(--sta-shadow-control));
    color: var(--sta-tab-fg-selected, var(--sta-color-text));
  }

  /* Hover only on devices that hover, so touch doesn't leave a sticky hover color. The selected
     key keeps its own background. */
  @media (hover: hover) {
    :host(:hover:not(:state(disabled)):not(:state(selected))) {
      background-color: var(--sta-tab-bg-hover, var(--sta-color-surface-hover));
    }
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  :host(:focus-visible) {
    outline-style: solid;
    outline-width: var(--sta-focus-ring-width);
    outline-color: var(--sta-tab-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-focus-ring-offset);
  }

  :host(:focus:not(:focus-visible)) {
    outline-style: none;
  }

  :host(:state(disabled)) {
    color: var(--sta-tab-fg-disabled, var(--sta-color-disabled-fg));
    cursor: not-allowed;
  }

  /* Forced colors: a 2px Highlight edge on the selected tab (every tab gets the 2px width, so
     nothing shifts), no shadow, GrayText when disabled (token values only, except the shadow). */
  @media (forced-colors: active) {
    :host {
      --_sta-tab-edge: var(--sta-border-width-strong);
      --sta-tab-indicator-color: Highlight;
      --sta-tab-fg-disabled: GrayText;
      box-shadow: none;
    }

    :host(:state(selected)) {
      box-shadow: none;
    }
  }
`;

export const tabPanelStyles = css`
  :host {
    display: block;
    padding: var(--sta-tab-panel-padding, var(--sta-space-4));
  }

  :host([hidden]) {
    display: none;
  }

  /* A panel is shown only while its tab is selected (set by sta-tabs). */
  :host(:not(:state(selected))) {
    display: none;
  }

  /* The panel is in the Tab order (APG), so it gets the same visible focus as the tabs. */
  :host(:focus-visible) {
    outline-style: solid;
    outline-width: var(--sta-focus-ring-width);
    outline-color: var(--sta-tab-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: calc(-1 * var(--sta-focus-ring-width));
  }

  :host(:focus:not(:focus-visible)) {
    outline-style: none;
  }
`;
