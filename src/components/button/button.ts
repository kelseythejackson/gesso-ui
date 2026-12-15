import { LitElement, html, nothing, type ComplexAttributeConverter } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import { FormAssociatedMixin } from '../../internal/form-associated.js';
import { resetForm, submitForm } from '../../internal/form-actions.js';
import { ariaTarget } from '../../internal/describedby-controller.js';
import { variantConverter } from '../../internal/variant.js';
import { actAfterClick, forwardHostClick } from '../../internal/activation.js';
import { toolbarItem, type ToolbarItemHandle } from '../../internal/toolbar-item.js';
import { styles } from './button.styles.js';

/** Values accepted by `GsButton.type`. */
export type GsButtonType = 'submit' | 'reset' | 'button';

const BUTTON_TYPES: readonly string[] = ['submit', 'reset', 'button'];

/**
 * `type` as native HTML reads its enumerated attribute: case-insensitive, and an unknown or
 * missing value reads as the default (`'button'` here, decision 1).
 */
function normalizeType(value: string | null | undefined): GsButtonType {
  const lower = value?.toLowerCase();
  return lower !== undefined && BUTTON_TYPES.includes(lower) ? (lower as GsButtonType) : 'button';
}

const typeConverter: ComplexAttributeConverter<GsButtonType> = {
  fromAttribute: (value: string | null): GsButtonType => normalizeType(value),
  toAttribute: (value: GsButtonType): string => value,
};

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  type GsButtonSize,
  type GsButtonVariant,
} from './button-appearance.js';

export { BUTTON_SIZES, BUTTON_VARIANTS, type GsButtonSize, type GsButtonVariant };

/** Detail of the `gs-toggle` event. */
export interface GsToggleEventDetail {
  pressed: boolean;
}

/**
 * A button that performs an action, submits or resets a form, or toggles a pressed state.
 * Implements the WAI-ARIA APG Button pattern with a native `<button>` in its shadow root.
 *
 * @summary Button. Spec: src/components/button/button.spec.md
 *
 * @slot - Button label. Main source of the accessible name.
 * @slot start - Leading adornment, e.g. an icon. Give decorative icons `aria-hidden="true"`.
 * @slot end - Trailing adornment, e.g. an icon or count.
 *
 * @attr {boolean} disabled - Disables the button: removes it from the tab order and blocks activation.
 * @attr {string} name - Name sent with the form data when this button submits the form.
 * @prop {boolean} disabled - Disables the button: removes it from the tab order and blocks activation.
 * @prop {string} name - Name sent with the form data when this button submits the form.
 * @prop {HTMLFormElement | null} form - The form this button belongs to, or `null`.
 * @attr {boolean} pill - Fully rounds the ends (a pill).
 * @attr {'default' | 'primary' | 'success' | 'warning' | 'danger'} variant - Appearance. Default `default` (dark).
 * @attr {'xs' | 's' | 'm' | 'l' | 'xl' | 'small' | 'medium' | 'large'} size - Size. Default `m` (40px).
 *
 * @fires {CustomEvent<GsToggleEventDetail>} gs-toggle - The user toggled a `toggle` button. `detail: { pressed: boolean }`.
 *
 * @csspart base - The native `<button>`.
 * @csspart start - Container for the `start` slot.
 * @csspart label - Container for the default slot.
 * @csspart end - Container for the `end` slot.
 *
 * @cssprop --gs-button-bg - Background. Falls back to the variant's `-solid-bg` (`--gs-color-action-bg` for primary).
 * @cssprop --gs-button-bg-hover - Background on hover. Falls back to the variant's `-solid-bg-hover`.
 * @cssprop --gs-button-bg-active - Background while being pressed (`:active`). Falls back to the variant's `-solid-bg-pressed`.
 * @cssprop --gs-button-bg-pressed - Background of a pressed toggle. Falls back to the variant's `-solid-bg-pressed`.
 * @cssprop --gs-button-fg - Text and `currentColor` icon color. Falls back to the variant's `-solid-fg`.
 * @cssprop --gs-button-fg-pressed - Text of a pressed toggle. Falls back to `--gs-button-fg`, then the variant's text color (`--gs-color-action-fg` in a toolbar's quiet look).
 * @cssprop --gs-button-bg-disabled - Background when disabled. Falls back to `--gs-color-disabled-bg`.
 * @cssprop --gs-button-fg-disabled - Text color when disabled. Falls back to `--gs-color-disabled-fg`.
 * @cssprop --gs-button-padding-block - Block padding. Falls back to `--gs-space-1` (none at `xs`); the size sets the height.
 * @cssprop --gs-button-padding-inline - Inline padding. Falls back to the size's (`--gs-space-4` at `m`).
 * @cssprop --gs-button-gap - Space between `start`, label, and `end`. Falls back to the size's (`--gs-space-2` at `m`).
 * @cssprop --gs-button-font-size - Label size. Falls back to the size's (`--gs-font-size-xs` to `-xl`); inherits the page's at `m`.
 * @cssprop --gs-button-line-height - Label line height. Falls back to `--gs-type-label-md-line-height` (1.25), not the page's, so each size keeps its height.
 * @cssprop --gs-button-radius - Corner radius. Falls back to `--gs-radius-button`.
 * @cssprop --gs-button-font-weight - Label weight. Falls back to `--gs-font-weight-medium`.
 * @cssprop --gs-button-border-width - Border width; also the pressed ring width. Falls back to `--gs-border-width`.
 * @cssprop --gs-button-border-color - Border color. Transparent by default; `ButtonBorder` in forced colors.
 * @cssprop --gs-button-border-color-pressed - Inner ring color of a pressed toggle, drawn by the border. Falls back to the variant's text color.
 * @cssprop --gs-button-focus-ring-color - Focus outline color. Falls back to `--gs-focus-ring-color`.
 * @cssprop --gs-button-focus-ring-width - Focus outline width. Falls back to `--gs-focus-ring-width`.
 * @cssprop --gs-button-focus-ring-offset - Focus outline offset. Falls back to `--gs-focus-ring-offset`.
 * @cssprop --gs-button-min-size - Minimum block and inline size. Falls back to the size's (`--gs-size-control-xs` to `-xl`; 40px at `m`). Never set it below the 24px target, `--gs-target-size-min`.
 * @cssprop --gs-button-shadow - An optional shadow. None by default, and always none in forced colors.
 * @cssprop --gs-button-shadow-active - An optional shadow while pressed, and on a pressed toggle. None by default.
 */
@customElement('gs-button')
export class GsButton extends FormAssociatedMixin(LitElement) {
  static override styles = styles;

  /** Focus goes to the inner native `<button>`: one tab stop, no host `tabindex`. */
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  // Form association (`formAssociated`, `internals`, `disabled`, `name`, `form`, the
  // fieldset-disabled state, the form callbacks, and click suppression while disabled) comes
  // from FormAssociatedMixin (src/internal/form-associated.ts). The button submits a value
  // only while it submits its form (submitForm), so it does not use FormControlMixin.

  /** Whether the `start` / `end` slots have content; empty containers are hidden. */
  @state() private hasStart = false;
  @state() private hasEnd = false;

  // `useDefault`: the defaults of `type`, `value`, `variant`, and `size` are not reflected, so
  // the host gets no attributes nobody wrote and an author's value is never rewritten (CLAUDE.md
  // section 5, reflected properties; section 6, variants: the default is unattributed). Removing
  // the attribute restores the default.
  private typeValue: GsButtonType = 'button';

  /**
   * What a click does in a form. Defaults to `'button'`, unlike native `<button>`. As natively, the
   * value ignores case (`SUBMIT` is `submit`) and an unknown value reads as the default.
   */
  @property({ reflect: true, useDefault: true, converter: typeConverter })
  get type(): GsButtonType {
    return this.typeValue;
  }
  set type(value: GsButtonType) {
    this.typeValue = normalizeType(value);
  }

  /** Value sent with `name` when this button submits the form. */
  @property({ reflect: true, useDefault: true }) value = '';

  /** Accessible name when the visible content is not enough, e.g. icon-only buttons. */
  @property() label?: string;

  /** Makes this a toggle button that exposes and flips `pressed`. */
  @property({ type: Boolean, reflect: true }) toggle = false;

  /** Toggle state. Ignored unless `toggle` is set. Setting it in code fires no event. */
  @property({ type: Boolean, reflect: true }) pressed = false;

  /**
   * Appearance: `default` (dark), `primary` (the action color), `success`, `warning`, or
   * `danger`. Same behavior and semantics in each, and the color is never the only cue: give a
   * danger button a label that says what it does. An unknown value shows `default` and warns.
   */
  @property({
    reflect: true,
    useDefault: true,
    converter: variantConverter('gs-button', BUTTON_VARIANTS, 'default'),
  })
  variant: GsButtonVariant = 'default';

  /**
   * Size: `xs` (24px), `s` / `small` (32px), `m` / `medium` (40px, the default), `l` / `large`
   * (48px), or `xl` (56px), with padding and text size to match. An unknown value shows `m` and
   * warns.
   */
  @property({
    reflect: true,
    useDefault: true,
    converter: variantConverter('gs-button', BUTTON_SIZES, 'm', 'size'),
  })
  size: GsButtonSize = 'm';

  /** Fully rounds the ends (a pill). Appearance only. */
  @property({ type: Boolean, reflect: true }) pill = false;

  override connectedCallback(): void {
    super.connectedCallback();
    // Capture phase, after the mixin's disabled check (registered first in super).
    this.addEventListener('click', this.forwardHostClick, { capture: true });
  }

  /** `el.click()` and `<label for>` activate it (src/internal/activation.ts). */
  private readonly forwardHostClick = (event: MouseEvent): void => {
    forwardHostClick(this, event, () =>
      this.renderRoot?.querySelector<HTMLButtonElement>('[part="base"]'),
    );
  };

  /**
   * A click on the inner button (pointer, Enter, Space, or `click()`). The action waits until the
   * page's listeners have seen the click, so `preventDefault()` cancels it, as on a native button.
   */
  private readonly handleClick = (event: MouseEvent): void => {
    actAfterClick(event, () => this.activate());
  };

  /** Toggles first, then performs the form action for `type`. */
  private activate(): void {
    if (this.isDisabled) return;

    if (this.toggle) {
      this.pressed = !this.pressed;
      this.dispatchEvent(
        new CustomEvent<GsToggleEventDetail>('gs-toggle', {
          detail: { pressed: this.pressed },
          bubbles: true,
          composed: true,
        }),
      );
    }

    if (this.type === 'submit') submitForm(this.internals, this.name, this.value);
    else if (this.type === 'reset') resetForm(this.internals);
  }

  /**
   * @internal Package-internal hook for the description controller
   * (src/internal/describedby-controller.ts): descriptions such as a `gs-tooltip` attach to
   * the inner native button, which is the element with the button role.
   */
  [ariaTarget](): Element | null {
    return this.renderRoot?.querySelector('[part="base"]') ?? null;
  }

  private readonly handleSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const filled = slot.assignedNodes({ flatten: true }).length > 0;
    if (slot.name === 'start') this.hasStart = filled;
    else if (slot.name === 'end') this.hasEnd = filled;
  };

  /**
   * @internal Toolbar hook (toolbar.spec.md, decisions I and M): while in a toolbar the button
   * takes the quiet look (`:state(in-toolbar)`, read by its styles unless it has a `variant`).
   * The toolbar roves the host's `tabindex` as before.
   */
  [toolbarItem](): ToolbarItemHandle {
    this.internals.states.add('in-toolbar');
    return { leave: () => this.internals.states.delete('in-toolbar') };
  }

  override render() {
    // The inner button is always type="button": it has no form owner in the shadow root, and
    // the host performs submit/reset itself.
    return html`
      <button
        part="base"
        type="button"
        ?disabled=${this.isDisabled}
        aria-label=${this.label || nothing}
        aria-pressed=${this.toggle ? String(this.pressed) : nothing}
        @click=${this.handleClick}
      >
        <span part="start" ?hidden=${!this.hasStart}>
          <slot name="start" @slotchange=${this.handleSlotChange}></slot>
        </span>
        <span part="label"><slot></slot></span>
        <span part="end" ?hidden=${!this.hasEnd}>
          <slot name="end" @slotchange=${this.handleSlotChange}></slot>
        </span>
      </button>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'gs-button': GsButton;
  }
  interface HTMLElementEventMap {
    'gs-toggle': CustomEvent<GsToggleEventDetail>;
  }
}
