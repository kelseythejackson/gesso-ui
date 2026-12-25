import { LitElement, html } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import { live } from 'lit/directives/live.js';
import type { PropertyValues } from 'lit';
import { CheckedStateMixin } from '../../internal/checked-state.js';
import { FieldMixin, ReadOnlyMixin } from '../../internal/field.js';
import { ariaTarget } from '../../internal/describedby-controller.js';
import { styles } from './checkbox.styles.js';
import { fieldMessageStyles } from '../../internal/field.styles.js';

/**
 * A checkbox with checked, unchecked, and mixed (indeterminate) states that takes part in
 * forms. Implements the WAI-ARIA APG Checkbox pattern with a native `<input type="checkbox">`
 * in its shadow root.
 *
 * @summary Checkbox. Spec: src/components/checkbox/checkbox.spec.md
 *
 * @slot - Label, for markup; wins over the `label` attribute. Names the checkbox; clicking it toggles the checkbox.
 * @slot hint - For markup; wins over the `hint` attribute. Instructions or context. Describes the checkbox.
 *
 * @attr {boolean} indeterminate - Shows the mixed state. Not reflected: the property changes without changing the attribute.
 * @attr {boolean} disabled - Disables the checkbox: removes it from the tab order, blocks activation, and leaves it out of the form data and validation.
 * @attr {boolean} required - The checkbox must be checked for its form to submit.
 * @attr {string} name - Form field name. Nothing is submitted while it is empty.
 * @attr {string} label - The visible label as plain text; the default slot wins over it, for markup.
 * @attr {boolean} hide-label - Hides the label visually; it stays the checkbox's accessible name.
 * @attr {string} hint - The hint as plain text; the `hint` slot wins over it, for markup. Describes the checkbox.
 * @attr {string} error - An author's error message: shown under the label, read with the checkbox; the form won't submit while it is set.
 * @attr {boolean} readonly - The user can't change the checkbox; it stays focusable and submitted, and isn't validated.
 * @prop {boolean} required - The checkbox must be checked for its form to submit.
 * @prop {boolean} disabled - Disables the checkbox: removes it from the tab order, blocks activation, and leaves it out of the form data and validation.
 * @prop {string} name - Form field name. Nothing is submitted while it is empty.
 * @prop {HTMLFormElement | null} form - The owning form, or `null`. Use the `form` attribute to associate with a form by ID.
 *
 * @fires {Event} change - The user toggled the checkbox. Native-shaped `Event` (bubbles, not composed).
 *
 * @csspart base - The `<label>` that wraps the box and the label text; the pointer target.
 * @csspart control - The native `<input type="checkbox">`, drawn as the box.
 * @csspart indicator - The checkmark or dash drawn over the box.
 * @csspart label - Container for the default slot.
 * @csspart hint - The hint, around the `hint` slot, under the label text inside `base` (clicking it toggles); hidden while empty.
 * @csspart error - The error message, under the hint inside `base`; hidden while there is no error.
 * @csspart error-icon - The icon before the error message, so the error isn't shown by color alone.
 *
 * @cssprop --sta-checkbox-size - Box inline and block size. Falls back to `--sta-size-check` (18px).
 * @cssprop --sta-checkbox-radius - Box corner radius. Falls back to `--sta-radius-box`.
 * @cssprop --sta-checkbox-border-width - Box border width. Falls back to `--sta-border-width`.
 * @cssprop --sta-checkbox-border-color - Box border when unchecked. Falls back to `--sta-color-border`.
 * @cssprop --sta-checkbox-border-color-hover - Box border when unchecked, on hover. Falls back to `--sta-color-action-bg`.
 * @cssprop --sta-checkbox-bg - Box background when unchecked. Falls back to `--sta-color-surface`.
 * @cssprop --sta-checkbox-bg-checked - Box background and border when checked or indeterminate. Falls back to `--sta-color-action-bg`.
 * @cssprop --sta-checkbox-bg-checked-hover - Box background and border when checked or indeterminate, on hover. Falls back to `--sta-color-action-bg-hover`.
 * @cssprop --sta-checkbox-indicator-color - Checkmark and dash. Falls back to `--sta-color-action-fg`.
 * @cssprop --sta-checkbox-fg - Label text. Falls back to `--sta-color-text`.
 * @cssprop --sta-checkbox-border-color-disabled - Box border when disabled. Falls back to `--sta-color-disabled-fg`.
 * @cssprop --sta-checkbox-bg-disabled - Box background when disabled. Falls back to `--sta-color-disabled-bg`.
 * @cssprop --sta-checkbox-fg-disabled - Label text and indicator when disabled. Falls back to `--sta-color-disabled-fg`.
 * @cssprop --sta-checkbox-gap - Space between the box and the label. Falls back to `--sta-space-2`.
 * @cssprop --sta-checkbox-min-size - Minimum block and inline size of `base` (24×24 CSS px target). Falls back to `--sta-target-size-min`.
 * @cssprop --sta-checkbox-focus-ring-color - Focus outline color. Falls back to `--sta-focus-ring-color`.
 * @cssprop --sta-checkbox-focus-ring-width - Focus outline width. Falls back to `--sta-focus-ring-width`.
 * @cssprop --sta-checkbox-focus-ring-offset - Focus outline offset. Falls back to `--sta-focus-ring-offset`.
 * @cssprop --sta-checkbox-hint-fg - The hint. Falls back to `--sta-color-text-subtle`.
 * @cssprop --sta-checkbox-error-fg - The error message and its icon. Falls back to `--sta-color-danger-icon`.
 * @cssprop --sta-checkbox-border-color-invalid - The box's edge while user-invalid. Falls back to `--sta-color-danger-border`.
 * @cssprop --sta-checkbox-bg-readonly - The box's fill while read-only. Falls back to `--sta-color-surface-raised`.
 * @cssprop --sta-checkbox-bg-checked-readonly - The checked or indeterminate box's fill while read-only. Falls back to `--sta-color-text-subtle`.
 */
@customElement('sta-checkbox')
export class StaCheckbox extends ReadOnlyMixin(FieldMixin(CheckedStateMixin(LitElement))) {
  static override styles = [fieldMessageStyles, styles];

  /** Focus goes to the inner native input: one tab stop, no host `tabindex`. */
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  // `checked`, `defaultChecked` (the `checked` attribute), the dirty flag, `required`,
  // `value`, the form value, reset, and restore come from CheckedStateMixin
  // (src/internal/checked-state.ts). This class adds the inner native input.

  private indeterminateValue = false;
  private indeterminatePendingRender = false;

  /** Shows the mixed state. Cleared when the user toggles. Not submitted and not reset. */
  @property({ type: Boolean })
  get indeterminate(): boolean {
    const input = this.input;
    return input && !this.indeterminatePendingRender
      ? input.indeterminate
      : this.indeterminateValue;
  }
  set indeterminate(value: boolean) {
    const old = this.indeterminate;
    this.indeterminateValue = Boolean(value);
    this.indeterminatePendingRender = true;
    this.requestUpdate('indeterminate', old);
    this.requestUpdate();
  }

  /**
   * The visible label as plain text; the default slot, for markup, wins over it (CLAUDE.md section 6,
   * Labels). It is the slot's fallback content.
   */
  @property() label?: string;

  // `hide-label`, `hint`, `error`, the user-invalid rule, and `readonly` come from FieldMixin and
  // ReadOnlyMixin (src/internal/field.ts; field-parity.spec.md, decision A).

  /**
   * The inner input carries the description and `aria-invalid` (field-parity.spec.md,
   * placement): `false` until the user toggles or a submit fails (decision E).
   */
  protected override get describedControl(): HTMLElement | null {
    return this.input;
  }

  /** The inner native checkbox, once rendered. */
  private get input(): HTMLInputElement | null {
    return this.renderRoot?.querySelector<HTMLInputElement>('[part="control"]') ?? null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // Capture phase, after the mixin's disabled check (registered first).
    this.addEventListener('click', this.forwardHostClick, { capture: true });
    this.addEventListener('click', this.cancelReadOnlyClick, { capture: true });
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.indeterminatePendingRender = false;
    super.updated(changed);
    this.setCustomState('indeterminate', this.indeterminate);
  }

  /**
   * Once rendered, the inner input is the source of truth unless code has set a value it has
   * not received yet. So during a click, every listener (even a capture listener on the
   * document) sees the toggled state, and a canceled click reverts it, as natively.
   * (`indeterminate` is not reset on form reset: native.)
   */
  protected override liveChecked(): boolean | null {
    return this.input?.checked ?? null;
  }

  /**
   * Copies the state that affects validity onto the inner input first, so validity is
   * current even before the next render (e.g. `el.checked = true; el.checkValidity()`).
   * `checked` is copied only when code changed it: during a user click the input already
   * holds the new state, and copying the old one would undo the toggle.
   */
  protected override validationTarget(): HTMLInputElement | null {
    const input = this.input;
    if (!input) return null;
    if (this.checkedPendingRender) input.checked = this.checked;
    input.required = this.required;
    return input;
  }

  /**
   * A click aimed at the host itself (an external `<label for>`, `host.click()`, or a click
   * on bare slotted text) does not reach the inner input. Replace it with a click on the
   * input, which toggles natively and reaches host listeners once (spec, decision D).
   */
  /**
   * Read-only (field-parity.spec.md, decision G): a click on the inner input (a pointer, Space,
   * a click on the label, hint, or error, or one forwarded from the host) is canceled, so the box
   * doesn't flip and no `input` or `change` fires, as a canceled click on a native checkbox.
   */
  private readonly cancelReadOnlyClick = (event: MouseEvent): void => {
    if (this.readOnly && !this.isDisabled && event.composedPath()[0] === this.input) {
      event.preventDefault();
    }
  };

  private readonly forwardHostClick = (event: MouseEvent): void => {
    if (event.composedPath()[0] !== this) return;
    event.stopImmediatePropagation();
    this.input?.click();
  };

  /**
   * Shadow content other than the input (the label text, the indicator) gets its own click
   * before the label re-dispatches it to the input. Stop that first click at the label, so
   * host listeners see one click per activation, like a native checkbox.
   */
  private readonly handleLabelClick = (event: MouseEvent): void => {
    if (event.composedPath()[0] !== this.input) event.stopPropagation();
  };

  /** User toggle (click, Space, label): `input` fires after the native state changed. */
  private readonly handleInput = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    this.checked = input.checked;
    this.indeterminate = input.indeterminate;
    // The user toggled: from now on an error shows (user-invalid rule; field-parity decision E).
    this.userValidity = true;
  };

  /** The native `change` is not composed and stops at the shadow root; re-fire it on the host. */
  private readonly handleChange = (): void => {
    this.dispatchEvent(new Event('change', { bubbles: true }));
  };

  /**
   * @internal Package-internal hook for the description controller
   * (src/internal/describedby-controller.ts): descriptions such as a `sta-tooltip` attach to
   * the inner native checkbox, which is the element with the checkbox role.
   */
  [ariaTarget](): Element | null {
    return this.input;
  }

  override render() {
    // The input has no name, value, or form owner in the shadow root; the host reports value
    // and validity through ElementInternals (src/internal/form-control.ts). The hint and error sit
    // inside the label, under its text, so clicking them toggles; the input is named by the
    // label text alone (`aria-labelledby`) and described by them (field-parity.spec.md, decision B).
    return html`
      <label part="base" @click=${this.handleLabelClick}>
        <input
          part="control"
          type="checkbox"
          .checked=${live(this.checked)}
          .indeterminate=${live(this.indeterminate)}
          ?disabled=${this.isDisabled}
          ?required=${this.required}
          aria-labelledby="label"
          @input=${this.handleInput}
          @change=${this.handleChange}
        />
        <span part="indicator" aria-hidden="true">
          <svg
            viewBox="0 0 16 16"
            focusable="false"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline class="check" points="3.5 8.5 6.5 11.5 12.5 4.5"></polyline>
            <line class="dash" x1="4" y1="8" x2="12" y2="8"></line>
          </svg>
        </span>
        <span part="label" id="label"><slot>${this.label ?? ''}</slot></span>
        <span part="hint" ?hidden=${!this.hasHint}
          ><slot name="hint" @slotchange=${this.handleSlotChange}>${this.hint ?? ''}</slot></span
        >
        ${this.renderError(true)}
      </label>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-checkbox': StaCheckbox;
  }
}
