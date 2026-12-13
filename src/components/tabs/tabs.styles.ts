import { css } from 'lit';

/**
 * Styles for gs-tabs, gs-tab, and gs-tab-panel. Every value is a component token
 * with a semantic fallback from src/tokens/tokens.css (CLAUDE.md section 4); system colors
 * appear only as token values inside the forced-colors blocks. Logical properties only, so the
 * tabs mirror in RTL.
 *
 * Look: a segmented control. The tablist is a track (`--gs-color-surface-raised` with a
 * subtle edge) as wide as its tabs; the selected tab is a raised key on it
 * (`--gs-color-surface-key`, the key shadow) with an edge in `--gs-color-border`, which
 * meets 3:1 against the track, so selection is never color alone. Every tab has the same edge
 * width (transparent unless selected), so nothing shifts when the selection moves, and weight
 * doesn't change, so tabs don't change width.
 *
 * Orientation: horizontal, the track is a row that wraps; vertical, a column beside the panels.
 *
 * Forced colors: shadows are removed (directly, CLAUDE.md section 5); the selected tab's edge is
 * Highlight and 2px wide on every tab, the track's edge CanvasText, disabled text GrayText.
 *
 * Motion: colors and the shadow ease over `--gs-motion-duration-short`, 0s under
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
    gap: var(--gs-tabs-gap, var(--gs-space-1));
    padding: var(--gs-tabs-padding, var(--gs-space-1));
    border: var(--gs-tabs-border-width, var(--gs-border-width)) solid
      var(--gs-tabs-border-color, var(--gs-color-border-subtle));
    /* Concentric with the tabs: their radius plus the track's padding. */
    border-radius: var(
      --gs-tabs-radius,
      calc(var(--gs-tab-radius, var(--gs-radius-tab)) + var(--gs-tabs-padding, var(--gs-space-1)))
    );
    background-color: var(--gs-tabs-bg, var(--gs-color-surface-raised));
    /* As tall as a button or text field; the tabs stretch to fill it. */
    min-block-size: var(--gs-size-control-min);
  }

  /* Vertical: the track is a column beside the panels. */
  :host([orientation='vertical']) [part='base'] {
    display: flex;
    align-items: flex-start;
    gap: var(--gs-tabs-gap, var(--gs-space-1));
  }

  :host([orientation='vertical']) [part='tablist'] {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: stretch;
  }

  :host([orientation='vertical']) [part='panels'] {
    flex: 1 1 auto;
    min-inline-size: var(--gs-space-0);
  }

  @media (forced-colors: active) {
    :host {
      --gs-tabs-border-color: CanvasText;
    }
  }
`;

export const tabStyles = css`
  :host {
    display: inline-flex;
    box-sizing: border-box;
    min-inline-size: var(--gs-tab-min-size, var(--gs-target-size-min));
    min-block-size: var(--gs-tab-min-size, var(--gs-target-size-min));
    align-items: center;
    padding-block: var(--gs-tab-padding-block, var(--gs-space-0));
    padding-inline: var(--gs-tab-padding-inline, var(--gs-space-3));
    border-style: solid;
    border-color: transparent;
    border-width: var(--_gs-tab-edge, var(--gs-tab-indicator-width, var(--gs-border-width)));
    border-radius: var(--gs-tab-radius, var(--gs-radius-tab));
    color: var(--gs-tab-fg, var(--gs-color-text-subtle));
    font-weight: var(--gs-tab-font-weight, var(--gs-font-weight-medium));
    cursor: pointer;
    user-select: none;
    transition-property: background-color, border-color, color, box-shadow;
    transition-duration: var(--gs-motion-duration-short);
    transition-timing-function: var(--gs-motion-easing);
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: inline-flex;
    align-items: center;
    gap: var(--gs-space-2);
  }

  :host(:state(selected)) {
    border-color: var(--gs-tab-indicator-color, var(--gs-color-border));
    background-color: var(--gs-tab-bg-selected, var(--gs-color-surface-key));
    box-shadow: var(--gs-tab-shadow-selected, var(--gs-shadow-control));
    color: var(--gs-tab-fg-selected, var(--gs-color-text));
  }

  /* Hover only on devices that hover, so touch doesn't leave a sticky hover color. The selected
     key keeps its own background. */
  @media (hover: hover) {
    :host(:hover:not(:state(disabled)):not(:state(selected))) {
      background-color: var(--gs-tab-bg-hover, var(--gs-color-surface-hover));
    }
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  :host(:focus-visible) {
    outline-style: solid;
    outline-width: var(--gs-focus-ring-width);
    outline-color: var(--gs-tab-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: var(--gs-focus-ring-offset);
  }

  :host(:focus:not(:focus-visible)) {
    outline-style: none;
  }

  :host(:state(disabled)) {
    color: var(--gs-tab-fg-disabled, var(--gs-color-disabled-fg));
    cursor: not-allowed;
  }

  /* Forced colors: a 2px Highlight edge on the selected tab (every tab gets the 2px width, so
     nothing shifts), no shadow, GrayText when disabled (token values only, except the shadow). */
  @media (forced-colors: active) {
    :host {
      --_gs-tab-edge: var(--gs-border-width-strong);
      --gs-tab-indicator-color: Highlight;
      --gs-tab-fg-disabled: GrayText;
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
    padding: var(--gs-tab-panel-padding, var(--gs-space-4));
  }

  :host([hidden]) {
    display: none;
  }

  /* A panel is shown only while its tab is selected (set by gs-tabs). */
  :host(:not(:state(selected))) {
    display: none;
  }

  /* The panel is in the Tab order (APG), so it gets the same visible focus as the tabs. */
  :host(:focus-visible) {
    outline-style: solid;
    outline-width: var(--gs-focus-ring-width);
    outline-color: var(--gs-tab-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: calc(-1 * var(--gs-focus-ring-width));
  }

  :host(:focus:not(:focus-visible)) {
    outline-style: none;
  }
`;
