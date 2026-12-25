import { LitElement, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import type { PropertyValues } from 'lit';
import { StaTab, applyTabState, linkPanel } from './tab.js';
import { StaTabPanel, linkTab, showPanel } from './tab-panel.js';
import { tabsStyles } from './tabs.styles.js';
import { actAfterClick } from '../../internal/activation.js';
import { variantConverter } from '../../internal/variant.js';
import {
  deepActiveElement,
  nextRovingIndex,
  setRovingStop,
} from '../../internal/roving-tabindex.js';

/** Values accepted by `StaTabs.activation`; the first is the default. */
export const TABS_ACTIVATIONS = ['automatic', 'manual'] as const;

/** `automatic` (default) or `manual`. */
export type StaTabsActivation = (typeof TABS_ACTIVATIONS)[number];

/** Values accepted by `StaTabs.orientation`; the first is the default. */
export const TABS_ORIENTATIONS = ['horizontal', 'vertical'] as const;

/** `horizontal` (default) or `vertical`. */
export type StaTabsOrientation = (typeof TABS_ORIENTATIONS)[number];

/** Detail of `sta-before-select` and `sta-select`. */
export interface StaSelectEventDetail {
  /** The tab being (or just) selected. */
  tab: StaTab;
  /** Its index among the tabs. */
  index: number;
}

/** Warnings are logged once per page, not once per tablist. */
const warned = { name: false, pairing: false };

/**
 * Dispatches a selection event. A module function, so the manifest analyzer doesn't record an
 * unnamed event (CLAUDE.md section 5, docs tooling); the events are documented with `@fires`.
 */
function dispatchSelect(
  host: HTMLElement,
  type: 'sta-before-select' | 'sta-select',
  detail: StaSelectEventDetail,
): boolean {
  return host.dispatchEvent(
    new CustomEvent<StaSelectEventDetail>(type, {
      detail,
      bubbles: true,
      composed: true,
      cancelable: type === 'sta-before-select',
    }),
  );
}

/**
 * A set of tabs, each showing its panel. Implements the WAI-ARIA APG Tabs pattern: a tablist of
 * `<sta-tab>` elements (in the `tab` slot) and their `<sta-tab-panel>` elements (in the
 * default slot), paired by order. Arrow keys move between tabs, and also select in `automatic`
 * activation; the tablist is one Tab stop.
 *
 * @summary Tabs. Spec: src/components/tabs/tabs.spec.md
 *
 * @slot tab - The tabs: `<sta-tab>` elements, in order.
 * @slot - The panels: `<sta-tab-panel>` elements, in the same order as their tabs.
 *
 * @fires {CustomEvent<StaSelectEventDetail>} sta-before-select - The user is about to select a tab. Cancelable: the current tab stays selected. `detail: { tab, index }`.
 * @fires {CustomEvent<StaSelectEventDetail>} sta-select - The user selected a tab; its panel is shown. `detail: { tab, index }`.
 *
 * @csspart base - Wraps the tablist and the panels.
 * @csspart tablist - The tablist that holds the tabs.
 * @csspart panels - Wraps the panels.
 *
 * @cssprop --sta-tabs-gap - Space between tabs. Falls back to `--sta-space-1`.
 * @cssprop --sta-tabs-bg - The track behind the tabs. Falls back to `--sta-color-surface-raised`.
 * @cssprop --sta-tabs-padding - Space between the track's edge and the tabs. Falls back to `--sta-space-1`.
 * @cssprop --sta-tabs-radius - The track's corner radius. Falls back to `--sta-tab-radius` plus `--sta-tabs-padding`, so the corners are concentric.
 * @cssprop --sta-tabs-border-width - The track's edge. Falls back to `--sta-border-width`.
 * @cssprop --sta-tabs-border-color - The track edge's color. Falls back to `--sta-color-border-subtle`; `CanvasText` in forced colors.
 */
@customElement('sta-tabs')
export class StaTabs extends LitElement {
  static override styles = tabsStyles;

  /**
   * Whether arrow keys also select the tab they move to (`automatic`), or only move focus.
   * Reflects. An unknown value reads as `automatic` and warns once per page.
   */
  @property({
    reflect: true,
    useDefault: true,
    converter: variantConverter('sta-tabs', TABS_ACTIVATIONS, 'automatic', 'activation'),
  })
  activation: StaTabsActivation = 'automatic';

  /**
   * Horizontal or vertical: sets the arrow keys, the layout, and `aria-orientation`. Reflects.
   * An unknown value reads as `horizontal` and warns once per page.
   */
  @property({
    reflect: true,
    useDefault: true,
    converter: variantConverter('sta-tabs', TABS_ORIENTATIONS, 'horizontal', 'orientation'),
  })
  orientation: StaTabsOrientation = 'horizontal';

  /** The tablist's accessible name, when no visible label names it. */
  @property() label?: string;

  /** ID of a visible element in the same tree that names the tablist, such as a heading. */
  @property() labelledby?: string;

  /** Index of the selected tab, or -1. Read-only: select by setting a tab's `selected`. */
  get selectedIndex(): number {
    return this.tabs.findIndex((tab) => tab.selected);
  }

  /** The tabs as of the last sync, to find the neighbor of a removed selected tab. */
  private lastTabs: StaTab[] = [];

  /** The tab that last had focus, so focus can follow when it is removed. */
  private focusedTab?: StaTab;

  /** Watches children being added or removed, and tabs' `selected` and `disabled`. */
  private readonly observer = new MutationObserver((records) => this.handleMutations(records));

  override connectedCallback(): void {
    super.connectedCallback();
    // Markup inserted in one go connects this element before its children are upgraded, so
    // `sync()` would find no tabs until `slotchange`, and `selectedIndex` read right after the
    // insertion was -1 (found in the slotchange audit, 2026-11-29). Upgrade them now.
    customElements.upgrade(this);
    this.addEventListener('keydown', this.handleKeydown);
    this.addEventListener('click', this.handleClick);
    this.addEventListener('focusin', this.handleFocusIn);
    this.addEventListener('focusout', this.handleFocusOut);
    this.observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeOldValue: true,
      attributeFilter: ['selected', 'disabled'],
    });
    this.sync();
    this.scheduleNameCheck();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this.handleKeydown);
    this.removeEventListener('click', this.handleClick);
    this.removeEventListener('focusin', this.handleFocusIn);
    this.removeEventListener('focusout', this.handleFocusOut);
    this.observer.disconnect();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    // The tablist can be named by an element in the host's tree: element reflection from the
    // shadow tablist outward is allowed (CLAUDE.md section 5, All row).
    const tablist = this.renderRoot.querySelector<HTMLElement>('[part="tablist"]');
    if (tablist) {
      const root = this.getRootNode() as Document | ShadowRoot;
      const labeler = this.labelledby ? root.getElementById?.(this.labelledby) : null;
      tablist.ariaLabelledByElements = labeler ? [labeler] : null;
    }
  }

  override render() {
    return html`
      <div part="base">
        <div
          part="tablist"
          role="tablist"
          aria-label=${this.label || nothing}
          aria-orientation=${this.orientation === 'vertical' ? 'vertical' : nothing}
        >
          <slot name="tab" @slotchange=${() => this.sync()}></slot>
        </div>
        <div part="panels"><slot @slotchange=${() => this.sync()}></slot></div>
      </div>
    `;
  }

  /** Direct `<sta-tab>` children, in order. */
  private get tabs(): StaTab[] {
    return [...this.children].filter((child) => child instanceof StaTab);
  }

  /** Direct `<sta-tab-panel>` children, in order. */
  private get panels(): StaTabPanel[] {
    return [...this.children].filter((child) => child instanceof StaTabPanel);
  }

  /**
   * Pairs tabs and panels by order, keeps exactly one tab selected, shows its panel, and sets
   * the Tab stop. `chosen` is a tab that code or markup just selected, which wins over the
   * others. Silent: code changes fire no events (CLAUDE.md section 6).
   */
  private sync(chosen?: StaTab): void {
    const tabs = this.tabs;
    const panels = this.panels;

    // Tabs go in the tablist: put any tab an author left in the default slot there.
    for (const tab of tabs) if (tab.slot !== 'tab') tab.slot = 'tab';

    // Decision C: the nth tab controls the nth panel, and the panel is named by it.
    tabs.forEach((tab, i) => tab[linkPanel](panels[i] ?? null));
    panels.forEach((panel, i) => panel[linkTab](tabs[i] ?? null));
    if (tabs.length !== panels.length && tabs.length && panels.length) this.warnPairing();

    // Exactly one selected tab: the one just chosen, else the first marked selected, else the
    // tab that replaces a removed selected tab, else the first enabled tab.
    let selected =
      chosen?.selected && tabs.includes(chosen) ? chosen : tabs.find((t) => t.selected);
    if (!selected) {
      const removedIndex = this.lastTabs.findIndex((t) => t.selected && !tabs.includes(t));
      const candidates =
        removedIndex >= 0
          ? [...tabs.slice(removedIndex), ...tabs.slice(0, removedIndex).reverse()]
          : tabs;
      selected = candidates.find((t) => !t.disabled) ?? tabs[0];
    }
    for (const tab of tabs) {
      const on = tab === selected;
      if (tab.selected !== on) tab.selected = on;
      // Apply states now, so they hold in the same turn (sta-select listeners see them).
      tab[applyTabState]();
    }
    panels.forEach((panel, i) => panel[showPanel](tabs[i] === selected));

    // One Tab stop: the focused tab while focus is in the tablist, else the selected tab.
    const active = deepActiveElement();
    const focused = tabs.find((t) => t === active);
    setRovingStop(tabs, focused ?? selected);

    // Focus followed a removed tab to the body: move it to the newly selected tab (APG Delete).
    if (
      this.focusedTab &&
      !tabs.includes(this.focusedTab) &&
      (!active || active === document.body)
    ) {
      this.focusedTab = undefined;
      selected?.focus();
    }
    this.lastTabs = tabs;
  }

  private handleMutations(records: MutationRecord[]): void {
    let chosen: StaTab | undefined;
    for (const record of records) {
      const target = record.target;
      if (
        record.type === 'attributes' &&
        record.attributeName === 'selected' &&
        target instanceof StaTab &&
        target.parentElement === this &&
        target.selected &&
        record.oldValue === null
      ) {
        chosen = target;
      }
    }
    this.sync(chosen);
  }

  /**
   * Selects `tab` because of a user action: cancelable `sta-before-select`, then the change,
   * then `sta-select` once it has rendered (decision B).
   */
  private userSelect(tab: StaTab): void {
    if (tab.disabled || tab.selected) return;
    const index = this.tabs.indexOf(tab);
    if (!dispatchSelect(this, 'sta-before-select', { tab, index })) return;
    tab.selected = true;
    this.sync(tab);
    dispatchSelect(this, 'sta-select', { tab, index });
  }

  /** The tab an event came from, if it is one of this element's own tabs. */
  private tabFrom(event: Event): StaTab | undefined {
    const tabs = this.tabs;
    return event.composedPath().find((node): node is StaTab => tabs.includes(node as StaTab));
  }

  /**
   * Selects once the click has reached the page's listeners, and only if none canceled it, as
   * Button acts (CLAUDE.md section 5, Button click row). A click whose propagation a page stopped
   * on the tab never reaches this listener, so it selects nothing.
   */
  private readonly handleClick = (event: MouseEvent): void => {
    const tab = this.tabFrom(event);
    if (tab) actAfterClick(event, () => this.userSelect(tab));
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const tab = this.tabFrom(event);
    // A key the page or a nested component already handled stays theirs, and keys with a
    // modifier are left alone (CLAUDE.md section 5, Toolbar row).
    if (!tab || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const tabs = this.tabs;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault(); // Space would scroll the page
      this.userSelect(tab);
      return;
    }

    const next = nextRovingIndex(event.key, tabs.indexOf(tab), tabs.length, {
      // A value set in code bypasses the converter: anything but `vertical` is horizontal, as
      // the styles and `aria-orientation` read it, so keys and layout always agree.
      orientation: this.orientation === 'vertical' ? 'vertical' : 'horizontal',
      rtl: this.matches(':dir(rtl)'),
    });
    if (next < 0) return;
    event.preventDefault();
    const target = tabs[next];
    setRovingStop(tabs, target);
    target.focus();
    if (this.activation !== 'manual') this.userSelect(target);
  };

  private readonly handleFocusIn = (event: FocusEvent): void => {
    const tab = this.tabFrom(event);
    if (!tab) return;
    this.focusedTab = tab;
    setRovingStop(this.tabs, tab);
  };

  /** Leaving the tablist returns the Tab stop to the selected tab (APG), e.g. in manual mode. */
  private readonly handleFocusOut = (event: FocusEvent): void => {
    const tabs = this.tabs;
    if (tabs.includes(event.relatedTarget as StaTab)) return;
    const selected = tabs.find((t) => t.selected);
    if (selected) setRovingStop(tabs, selected);
  };

  /** Checks the tablist's name after parsing, or a task after connecting. */
  private scheduleNameCheck(): void {
    if (warned.name) return;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.warnIfNoName(), { once: true });
    } else {
      setTimeout(() => this.warnIfNoName());
    }
  }

  private warnIfNoName(): void {
    if (warned.name || !this.isConnected || this.label || this.labelledby) return;
    warned.name = true;
    console.warn(
      'sta-tabs: this tablist has no name. Set label, or labelledby to the ID of a visible ' +
        'heading, so screen readers say what the tabs are for.',
      this,
    );
  }

  private warnPairing(): void {
    if (warned.pairing) return;
    warned.pairing = true;
    console.warn(
      'sta-tabs: the number of tabs and panels differs. Tabs and panels are paired by ' +
        'order; extra ones are left unlinked.',
      this,
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-tabs': StaTabs;
  }
  interface HTMLElementEventMap {
    'sta-before-select': CustomEvent<StaSelectEventDetail>;
    'sta-select': CustomEvent<StaSelectEventDetail>;
  }
}
