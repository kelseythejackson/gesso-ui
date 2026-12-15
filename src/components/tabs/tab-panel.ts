import { LitElement, html } from 'lit';
import { customElement } from '../../internal/define.js';
import { tabPanelStyles } from './tabs.styles.js';

/** Sets the host's role (a module function, CLAUDE.md section 5, docs tooling). */
function setTabPanelRole(internals: ElementInternals): void {
  internals.role = 'tabpanel';
}

/** @internal Package-internal: `GsTabs` links a panel to its tab through this symbol. */
export const linkTab = Symbol('gesso.tabs.linkTab');

/** @internal Package-internal: `GsTabs` shows or hides a panel through this symbol. */
export const showPanel = Symbol('gesso.tabs.showPanel');

/**
 * One panel of a `<gs-tabs>`, shown while the tab in the same position is selected. Its
 * role (`tabpanel`) and its name (its tab) are set through `ElementInternals`. While shown it is
 * in the Tab order (`tabindex="0"`), as the APG asks when a panel's first content may not be
 * focusable; hidden, it is not rendered.
 *
 * @summary Tab panel. Spec: src/components/tabs/tabs.spec.md
 *
 * @slot - The panel content.
 *
 * @csspart base - Wraps the panel content.
 *
 * @cssprop --gs-tab-panel-padding - Panel padding. Falls back to `--gs-space-4`.
 */
@customElement('gs-tab-panel')
export class GsTabPanel extends LitElement {
  static override styles = tabPanelStyles;

  private readonly internals: ElementInternals = this.attachInternals();

  constructor() {
    super();
    setTabPanelRole(this.internals);
  }

  /** @internal Names this panel by its tab (`aria-labelledby`), or unlinks it. */
  [linkTab](tab: Element | null): void {
    this.internals.ariaLabelledByElements = tab ? [tab] : null;
  }

  /** @internal Shows the panel (rendered, in the Tab order) or hides it (not rendered). */
  [showPanel](shown: boolean): void {
    if (shown) this.internals.states.add('selected');
    else this.internals.states.delete('selected');
    if (shown) this.setAttribute('tabindex', '0');
    else this.removeAttribute('tabindex');
  }

  override render() {
    return html`<div part="base"><slot></slot></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'gs-tab-panel': GsTabPanel;
  }
}
