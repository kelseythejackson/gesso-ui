import { LitElement, html } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import type { PropertyValues } from 'lit';
import { tabStyles } from './tabs.styles.js';

/**
 * Sets the host's role. A module function rather than an assignment in the class, which the
 * manifest analyzer would list as a public `role` field (CLAUDE.md section 5).
 */
function setTabRole(internals: ElementInternals): void {
  internals.role = 'tab';
}

/**
 * @internal Package-internal: `StaTabs` links a tab to its panel through this symbol, so the
 * tab's `ElementInternals` stay private (tabs.spec.md, Semantics placement).
 */
export const linkPanel = Symbol('staple.tabs.linkPanel');

/**
 * @internal Package-internal: applies the tab's ARIA states and custom states now, without
 * waiting for Lit's render, so `sta-select` listeners see them (tabs.spec.md, decision B).
 */
export const applyTabState = Symbol('staple.tabs.applyTabState');

/**
 * One tab of a `<sta-tabs>`: the control that selects its panel. Place it in the tabs'
 * `tab` slot. Its role (`tab`) and states are set through `ElementInternals`; `<sta-tabs>`
 * links it to its panel and manages its `tabindex` (one Tab stop for the whole tablist).
 *
 * @summary Tab. Spec: src/components/tabs/tabs.spec.md
 *
 * @slot - The tab's label. Names the tab.
 * @slot start - Leading adornment, e.g. an icon. Give decorative icons `aria-hidden="true"`.
 * @slot end - Trailing adornment, e.g. a count.
 *
 * @csspart base - The tab's content: the label and the start and end adornments.
 *
 * @cssprop --sta-tab-fg - Unselected tab text. Falls back to `--sta-color-text-subtle`.
 * @cssprop --sta-tab-fg-selected - Selected tab text. Falls back to `--sta-color-text`.
 * @cssprop --sta-tab-font-weight - Label weight, the same for every tab so selecting one moves nothing. Falls back to `--sta-font-weight-medium`.
 * @cssprop --sta-tab-bg-hover - Background of an unselected tab on hover. Falls back to `--sta-color-surface-hover`.
 * @cssprop --sta-tab-bg-selected - The selected tab's background (the raised key). Falls back to `--sta-color-surface-key`.
 * @cssprop --sta-tab-shadow-selected - The selected tab's key shadow. Falls back to `--sta-shadow-control`; none in forced colors.
 * @cssprop --sta-tab-indicator-color - The selected tab's edge (3:1 against the track). Falls back to `--sta-color-border`; `Highlight` in forced colors.
 * @cssprop --sta-tab-indicator-width - Width of every tab's edge (transparent unless selected). Falls back to `--sta-border-width`; `--sta-border-width-strong` in forced colors.
 * @cssprop --sta-tab-padding-block - Block padding. Falls back to `--sta-space-0`: the track's 40px minimum (`--sta-size-control-min`) sets the height, and the tabs stretch to fill it.
 * @cssprop --sta-tab-padding-inline - Inline padding. Falls back to `--sta-space-3`.
 * @cssprop --sta-tab-radius - Corner radius. Falls back to `--sta-radius-tab`.
 * @cssprop --sta-tab-fg-disabled - Disabled tab text. Falls back to `--sta-color-disabled-fg`; `GrayText` in forced colors.
 * @cssprop --sta-tab-min-size - Minimum block and inline size (24×24 CSS px target). Falls back to `--sta-target-size-min`.
 * @cssprop --sta-tab-focus-ring-color - Focus outline color. Falls back to `--sta-focus-ring-color`.
 */
@customElement('sta-tab')
export class StaTab extends LitElement {
  static override styles = tabStyles;

  private readonly internals: ElementInternals = this.attachInternals();

  /** Whether this tab is selected. Setting it in code selects without events. Reflects. */
  @property({ type: Boolean, reflect: true }) selected = false;

  /** The tab can be focused but not selected. Reflects. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /** Accessible name for an icon-only tab. */
  @property() label?: string;

  constructor() {
    super();
    setTabRole(this.internals);
  }

  /** @internal Links this tab to its panel (`aria-controls`), or unlinks it. */
  [linkPanel](panel: Element | null): void {
    this.internals.ariaControlsElements = panel ? [panel] : null;
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this[applyTabState]();
  }

  /** @internal Sets `aria-selected`, `aria-disabled`, the name, and the custom states. */
  [applyTabState](): void {
    this.internals.ariaSelected = String(this.selected);
    this.internals.ariaDisabled = this.disabled ? 'true' : null;
    this.internals.ariaLabel = this.label || null;
    this.setState('selected', this.selected);
    this.setState('disabled', this.disabled);
  }

  private setState(name: string, on: boolean): void {
    if (on) this.internals.states.add(name);
    else this.internals.states.delete(name);
  }

  override render() {
    return html`<span part="base"
      ><slot name="start"></slot><slot></slot><slot name="end"></slot
    ></span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-tab': StaTab;
  }
}
