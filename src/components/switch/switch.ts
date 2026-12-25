import { LitElement, html } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import type { PropertyValues } from 'lit';
import { CheckedStateMixin } from '../../internal/checked-state.js';
import { FieldMixin, ReadOnlyMixin } from '../../internal/field.js';
import { toolbarItem, type ToolbarItemHandle } from '../../internal/toolbar-item.js';
import { descriptionSink } from '../../internal/describedby-controller.js';
import { styles } from './switch.styles.js';
import { fieldMessageStyles } from '../../internal/field.styles.js';

/**
 * Sets the host's role. A module function rather than an assignment in the constructor, which
 * the manifest analyzer would list as a public `role` field.
 */
function setSwitchRole(internals: ElementInternals): void {
  internals.role = 'switch';
}

/**
 * A switch that turns an option on or off and takes part in forms. Implements the WAI-ARIA APG
 * Switch pattern with `role="switch"` and its states on the host through `ElementInternals`.
 *
 * @summary Switch. Spec: src/components/switch/switch.spec.md
 *
 * @slot - Label, for markup; wins over the `label` attribute. Names the switch; clicking it toggles the switch.
 * @slot hint - For markup; wins over the `hint` attribute. Instructions or context. Describes the switch.
 *
 * @attr {boolean} checked - Initial on/off state (`defaultChecked`), restored on form reset. The live state is the `checked` property.
 * @attr {string} value - Value submitted with `name` when on. Defaults to `on`.
 * @attr {boolean} disabled - Disables the switch: removes it from the tab order, blocks toggling, and leaves it out of the form data and validation.
 * @attr {boolean} required - The switch must be on for its form to submit.
 * @attr {string} name - Form field name. Nothing is submitted while it is empty.
 * @attr {string} label - The visible label as plain text; the default slot wins over it, for markup.
 * @attr {boolean} hide-label - Hides the label visually; it stays the switch's accessible name.
 * @attr {string} hint - The hint as plain text; the `hint` slot wins over it, for markup. Describes the switch.
 * @attr {string} error - An author's error message: shown under the label, read with the switch; the form won't submit while it is set.
 * @attr {boolean} readonly - The user can't change the switch; it stays focusable and submitted, and isn't validated.
 * @prop {boolean} checked - Live on/off state. Starts from `defaultChecked`; has no attribute (the `checked` attribute sets `defaultChecked`).
 * @prop {boolean} defaultChecked - Initial on/off state, restored on form reset. Set by the `checked` attribute. Until the state is dirty, `checked` follows it at once.
 * @prop {boolean} disabled - Disables the switch: removes it from the tab order, blocks toggling, and leaves it out of the form data and validation.
 * @prop {boolean} required - The switch must be on for its form to submit.
 * @prop {string} name - Form field name. Nothing is submitted while it is empty.
 * @prop {string} value - Value submitted with `name` when on. Defaults to `on`.
 * @prop {HTMLFormElement | null} form - The owning form, or `null`. Use the `form` attribute to associate with a form by ID.
 *
 * @fires {Event} input - The user toggled the switch. Native-shaped `Event` (bubbles, composed).
 * @fires {Event} change - The user toggled the switch, after `input`. Native-shaped `Event` (bubbles, not composed).
 *
 * @csspart base - Lays out the track and the label text; the pointer target.
 * @csspart track - The switch graphic's container.
 * @csspart thumb - The knob: at inline-start when off, inline-end when on.
 * @csspart label - Container for the default slot.
 * @csspart hint - The hint, around the `hint` slot, under the label text inside `base` (clicking it toggles); hidden while empty.
 * @csspart error - The error message, under the hint inside `base`; hidden while there is no error.
 * @csspart error-icon - The icon before the error message, so the error isn't shown by color alone.
 *
 * @cssprop --sta-switch-track-inline-size - Track width. Falls back to `--sta-size-switch-inline` (40px).
 * @cssprop --sta-switch-track-block-size - Track height. Falls back to `--sta-size-switch-block` (22px).
 * @cssprop --sta-switch-thumb-size - Thumb inline and block size. Falls back to `--sta-size-switch-thumb` (16px).
 * @cssprop --sta-switch-radius - Track and thumb corners. Falls back to `--sta-radius-full`.
 * @cssprop --sta-switch-border-width - Track border, and the gap between thumb and border. Falls back to `--sta-border-width`.
 * @cssprop --sta-switch-border-color - Track border when off. Falls back to `--sta-color-border`.
 * @cssprop --sta-switch-border-color-hover - Track border on hover when off. Falls back to `--sta-color-action-bg`.
 * @cssprop --sta-switch-track-bg - Track fill when off. Falls back to `--sta-color-surface`.
 * @cssprop --sta-switch-track-bg-checked - Track fill and border when on. Falls back to `--sta-color-action-bg`.
 * @cssprop --sta-switch-track-bg-checked-hover - Track fill and border when on, on hover. Falls back to `--sta-color-action-bg-hover`.
 * @cssprop --sta-switch-thumb-bg - Thumb fill when off. Falls back to `--sta-color-border`.
 * @cssprop --sta-switch-thumb-bg-checked - Thumb fill when on. Falls back to `--sta-color-action-fg`.
 * @cssprop --sta-switch-fg - Label text. Falls back to `--sta-color-text`.
 * @cssprop --sta-switch-bg-disabled - Track fill when disabled. Falls back to `--sta-color-disabled-bg`.
 * @cssprop --sta-switch-fg-disabled - Label text, track border, and thumb when disabled. Falls back to `--sta-color-disabled-fg`.
 * @cssprop --sta-switch-gap - Space between track and label. Falls back to `--sta-space-2`.
 * @cssprop --sta-switch-min-size - Minimum block and inline size of `base` (24×24 CSS px target). Falls back to `--sta-target-size-min`.
 * @cssprop --sta-switch-focus-ring-color - Focus outline color. Falls back to `--sta-focus-ring-color`.
 * @cssprop --sta-switch-focus-ring-width - Focus outline width. Falls back to `--sta-focus-ring-width`.
 * @cssprop --sta-switch-focus-ring-offset - Focus outline offset. Falls back to `--sta-focus-ring-offset`.
 * @cssprop --sta-switch-hint-fg - The hint. Falls back to `--sta-color-text-subtle`.
 * @cssprop --sta-switch-error-fg - The error message and its icon. Falls back to `--sta-color-danger-icon`.
 * @cssprop --sta-switch-border-color-invalid - The track's edge while user-invalid. Falls back to `--sta-color-danger-border`.
 * @cssprop --sta-switch-bg-readonly - The track's fill while read-only. Falls back to `--sta-color-surface-raised`.
 * @cssprop --sta-switch-bg-checked-readonly - The on track's fill while read-only. Falls back to `--sta-color-text-subtle`.
 */
@customElement('sta-switch')
export class StaSwitch extends ReadOnlyMixin(FieldMixin(CheckedStateMixin(LitElement))) {
  static override styles = [fieldMessageStyles, styles];

  /**
   * The visible label as plain text; the default slot, for markup, wins over it (CLAUDE.md section 6,
   * Labels). It is the slot's fallback content.
   */
  @property() label?: string;

  // `hide-label`, `hint`, `error`, `required`, the user-invalid rule (`userValidity`, set when the
  // user toggles or a submission finds the switch invalid, cleared by form reset), and `readonly`
  // come from FieldMixin and ReadOnlyMixin (src/internal/field.ts; field-parity.spec.md, decision A).

  /** Space went down on this switch; it activates on keyup, as native controls do. */
  private spaceDown = false;

  constructor() {
    super();
    // The host is the switch (spec, decision A). Role and states only through ElementInternals.
    setSwitchRole(this.internals);
    // Registered first, so the toggle happens before author listeners on the host run.
    this.addEventListener('click', this.handleClick);
    this.addEventListener('keydown', this.handleKeydown);
    this.addEventListener('keyup', this.handleKeyup);
    this.addEventListener('blur', this.handleBlur);
  }

  /** The hidden native checkbox that supplies validity (spec, decision D). */
  private get validationInput(): HTMLInputElement | null {
    return this.renderRoot?.querySelector<HTMLInputElement>('input') ?? null;
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const internals = this.internals;
    internals.ariaChecked = String(this.checked);
    internals.ariaDisabled = this.isDisabled ? 'true' : null;
    internals.ariaRequired = this.required ? 'true' : null;
    // `aria-invalid` ('false' until user-invalid: Chromium otherwise exposes the host's validity
    // as invalid from the start, which HTML-AAM forbids for native controls), the description,
    // and `aria-readonly` are set by FieldMixin and ReadOnlyMixin through the hooks below. The
    // name is the label part alone, so the hint and error inside `base` stay out of it
    // (field-parity.spec.md, decision C; measured in Chromium).
    const label = this.renderRoot.querySelector<HTMLElement>('[part="label"]');
    if (label && internals.ariaLabelledByElements?.[0] !== label) {
      internals.ariaLabelledByElements = [label];
    }
    // Focusable while enabled, removed from focus and the tab order while disabled. tabindex
    // is not a role or aria-* attribute (CLAUDE.md 3.3); it is the one attribute Staple sets.
    if (this.isDisabled) {
      this.removeAttribute('tabindex');
      // Decision G (match native): a native checkbox loses focus when disabled. Chromium and
      // Firefox do that when tabindex goes; WebKit keeps focus on the host, so blur it.
      if (this.matches(':focus')) this.blur();
    } else if (!this.inToolbar) {
      this.setAttribute('tabindex', '0');
    }
  }

  /**
   * The host is the switch, so `aria-invalid` goes only in its internals, never as a host
   * attribute (CLAUDE.md 3.3; field-parity.spec.md, decision A).
   */
  protected override applyInvalid(_control: HTMLElement, invalid: boolean): void {
    this.internals.ariaInvalid = String(invalid);
  }

  /** The host is the switch: it carries the description, through its internals. */
  protected override get describedControl(): HTMLElement | null {
    return this.hasUpdated ? this : null;
  }

  /**
   * The description Switch last wrote into its internals. Kept here, not read back: WebKit's
   * getter leaves out elements in the host's own shadow root (CLAUDE.md section 5, Switch).
   */
  private description: Element[] = [];

  protected override readDescription(): readonly Element[] {
    return this.description;
  }

  protected override writeDescription(_control: HTMLElement, elements: HTMLElement[]): void {
    this.description = elements;
    this.internals.ariaDescribedByElements = elements.length ? elements : null;
  }

  /**
   * @internal Description controller hook: a Tooltip's description joins the internals' list,
   * after the hint and error, instead of the host's own `ariaDescribedByElements`, which would
   * replace them (field-parity.spec.md, Stage 7).
   */
  [descriptionSink](description: Element, linked: boolean): void {
    const rest = this.description.filter((e) => e !== description);
    this.writeDescription(this, (linked ? [...rest, description] : rest) as HTMLElement[]);
  }

  protected override applyReadOnly(_control: HTMLElement, readOnly: boolean): void {
    this.internals.ariaReadOnly = readOnly ? 'true' : null;
  }

  /** Set while a `<sta-toolbar>` manages this switch's `tabindex` (toolbar.spec.md, decision I). */
  private inToolbar = false;

  /**
   * @internal Toolbar hook: the toolbar sets the roving `tabindex` (`0` or `-1`) instead of the
   * switch's own `0`; a disabled switch still has none.
   */
  [toolbarItem](): ToolbarItemHandle {
    this.inToolbar = true;
    return {
      setStop: (isStop) => {
        if (this.isDisabled) this.removeAttribute('tabindex');
        else this.setAttribute('tabindex', isStop ? '0' : '-1');
      },
      leave: () => {
        this.inToolbar = false;
        this.requestUpdate();
      },
    };
  }

  /** Copies the state that affects validity onto the hidden checkbox (spec, Form behavior). */
  protected override validationTarget(): HTMLInputElement | null {
    const input = this.validationInput;
    if (!input) return null;
    input.checked = this.checked;
    input.required = this.required;
    input.disabled = this.isDisabled;
    return input;
  }

  /** The hidden checkbox is not rendered, so the browser's message points at the switch. */
  protected override validationAnchor(): HTMLElement {
    return this;
  }

  /**
   * Activation (spec, decision C): pointer clicks, an external `<label for>`, `host.click()`,
   * and Space / Enter (which dispatch `click`) all arrive here. A click canceled before this
   * listener does not toggle. The mixin's capture listener already stops clicks while disabled.
   */
  private readonly handleClick = (event: MouseEvent): void => {
    // Read-only: the click (and Space or Enter, which dispatch one) changes nothing and fires
    // nothing (field-parity.spec.md, decision G). Space and Enter keep canceling their defaults.
    if (event.defaultPrevented || this.isDisabled || this.readOnly) return;
    this.checked = !this.checked;
    this.userValidity = true;
    // Native-shaped events (spec, decision H): `input` crosses shadow roots, `change` does not.
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  };

  /** Keys that start an activation; anything typed in slotted content is ignored. */
  private isOwnKey(event: KeyboardEvent): boolean {
    return (
      event.composedPath()[0] === this &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.metaKey &&
      !this.isDisabled
    );
  }

  /** Space: prevent the page scroll now, activate on keyup. Enter: activate now (decision B). */
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (!this.isOwnKey(event)) return;
    if (event.key === ' ') {
      event.preventDefault();
      this.spaceDown = true;
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) this.click();
    }
  };

  private readonly handleKeyup = (event: KeyboardEvent): void => {
    if (event.key !== ' ' || !this.spaceDown) return;
    this.spaceDown = false;
    if (!this.isOwnKey(event)) return;
    event.preventDefault();
    this.click();
  };

  /** Moving focus away between Space down and up cancels the activation, as natively. */
  private readonly handleBlur = (): void => {
    this.spaceDown = false;
  };

  override render() {
    // Shadow content is decorative: role="switch" has presentational children, and the track
    // is aria-hidden so it never joins the name. The hidden input is for validation only.
    return html`
      <span part="base">
        <span part="track" aria-hidden="true"><span part="thumb"></span></span>
        <span part="label"><slot>${this.label ?? ''}</slot></span>
        <span part="hint" ?hidden=${!this.hasHint}
          ><slot name="hint" @slotchange=${this.handleSlotChange}>${this.hint ?? ''}</slot></span
        >
        ${this.renderError(true)}
        <input type="checkbox" hidden tabindex="-1" aria-hidden="true" />
      </span>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-switch': StaSwitch;
  }
}
