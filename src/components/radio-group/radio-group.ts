import { LitElement, html, nothing } from 'lit';
import type { PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import { live } from 'lit/directives/live.js';
import { FormControlMixin } from '../../internal/form-control.js';
import { FieldMixin, ReadOnlyMixin } from '../../internal/field.js';
import type { FormValue } from '../../internal/form-control.js';
import { clickDefaultButton, errorIcon, whenKeyUnhandled } from '../../internal/text-field.js';
import {
  toolbarItem,
  type ToolbarContext,
  type ToolbarItemHandle,
} from '../../internal/toolbar-item.js';
import { ariaTarget } from '../../internal/describedby-controller.js';
import { variantConverter } from '../../internal/variant.js';
import { StaRadio, RADIO_CHANGE_EVENT } from './radio.js';
import { styles } from './radio-group.styles.js';

export { StaRadio };

/** The radios' layout: a column, or a wrapping row. */
export type StaRadioGroupOrientation = 'vertical' | 'horizontal';

/** The group's looks (radio-group.spec.md, amendment V1): circles with labels, or joined buttons. */
export const RADIO_GROUP_VARIANTS = ['default', 'segmented'] as const;

/** `default` (circles with labels, no attribute) or `segmented` (joined buttons). Appearance only. */
export type StaRadioGroupVariant = (typeof RADIO_GROUP_VARIANTS)[number];

/** Whether an element has content of its own to show as a label (an element, or text). */
function hasContent(el: Element): boolean {
  return [...el.childNodes].some(
    (node) =>
      node.nodeType === Node.ELEMENT_NODE ||
      (node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim() !== ''),
  );
}

/** Dispatches the host's native-shaped `change` (bubbles, not composed; CLAUDE.md section 6). */
function dispatchChange(host: HTMLElement): void {
  host.dispatchEvent(new Event('change', { bubbles: true }));
}

/**
 * A set of radio buttons, of which at most one is checked, that takes part in forms. Implements
 * the WAI-ARIA APG Radio Group pattern with native `<input type="radio">` elements rendered in the
 * group's shadow `<fieldset>`, one per `<sta-radio>` child, each showing its `<sta-radio>`
 * (and so its content) in its label (radio-group.spec.md decision B).
 *
 * Each `--sta-*` token falls back to the matching `--sta-checkbox-*` token, then Checkbox's semantic fallback, so theming Checkbox themes radios too (decision J).
 *
 * @summary Radio Group. Spec: src/components/radio-group/radio-group.spec.md
 *
 * @slot - The `<sta-radio>` elements; each one's content is shown as its label.
 * @slot label - The group's visible label, for markup; wins over the `label` attribute.
 * @slot hint - The group's hint, for markup; wins over the `hint` attribute.
 *
 * @attr {string} name - Form field name.
 * @attr {boolean} required - A radio must be checked for the form to submit.
 * @attr {boolean} disabled - Disables every radio: out of the tab order, not checkable, not submitted.
 * @attr {'vertical' | 'horizontal'} orientation - The radios' layout: a column (default) or a wrapping row. The arrow keys work the same either way.
 * @attr {'default' | 'segmented'} variant - The look: `default` (circles with labels; no attribute) or `segmented` (the radios drawn as joined buttons). Appearance only: the same radios, keys, and form behavior. Other values read as `default` and log one warning per page.
 * @attr {string} label - The group's visible label as plain text; the `label` slot wins over it, for markup.
 * @attr {boolean} hide-label - Hides the label visually; it stays the group's accessible name.
 * @attr {string} hint - The group's hint as plain text; the `hint` slot wins over it, for markup.
 * @attr {string} error - An author's error message: shown, read with the group, and the form won't submit.
 * @attr {boolean} readonly - The user can't change which radio is checked; the radios stay focusable, the value is submitted, and it isn't validated.
 * @prop {string} value - The checked radio's `value`, or `''` when none is checked. Setting it checks that radio (or none) without firing events.
 * @prop {HTMLFormElement | null} form - The owning form, or `null`.
 *
 * @fires {Event} input - The user checked a radio (a click, Space, an arrow key).
 * @fires {Event} change - Right after `input`. Native-shaped `Event` (bubbles, not composed).
 *
 * @csspart base - Root: the `<fieldset>` holding the label, hint, radios, and error.
 * @csspart label - The `<legend>`: the group's label.
 * @csspart hint - The group's hint.
 * @csspart radios - The column or row of radios.
 * @csspart radio - A radio's row (`<label>`, one per radio): its control and label; the pointer target and focus ring. With `variant="segmented"`, the segment.
 * @csspart control - The native `<input type="radio">` (each), drawn as a circle.
 * @csspart indicator - The dot drawn when checked (each). Not drawn with `variant="segmented"`.
 * @csspart radio-label - Around the radio's content (each).
 * @csspart radio-hint - The radio's hint (each).
 * @csspart error - The group's error message.
 * @csspart error-icon - The icon before the error message, so the error isn't shown by color alone.
 *
 * @cssprop --sta-radio-group-control-size - Circle diameter. Falls back to `--sta-checkbox-size`, then `--sta-size-check` (18px).
 * @cssprop --sta-radio-group-indicator-size - Dot diameter. Falls back to half the circle.
 * @cssprop --sta-radio-group-border-width - Circle edge width. Falls back to `--sta-checkbox-border-width`, then `--sta-border-width`.
 * @cssprop --sta-radio-group-border-color - Circle edge when unchecked (3:1). Falls back to `--sta-checkbox-border-color`, then `--sta-color-border`.
 * @cssprop --sta-radio-group-border-color-hover - Circle edge when unchecked, on hover. Falls back to `--sta-checkbox-border-color-hover`, then `--sta-color-action-bg`.
 * @cssprop --sta-radio-group-bg - Circle when unchecked. Falls back to `--sta-checkbox-bg`, then `--sta-color-surface`.
 * @cssprop --sta-radio-group-bg-checked - Circle fill and edge when checked. Falls back to `--sta-checkbox-bg-checked`, then `--sta-color-action-bg`.
 * @cssprop --sta-radio-group-bg-checked-hover - Circle fill and edge when checked, on hover. Falls back to `--sta-checkbox-bg-checked-hover`, then `--sta-color-action-bg-hover`.
 * @cssprop --sta-radio-group-indicator-color - The dot. Falls back to `--sta-checkbox-indicator-color`, then `--sta-color-action-fg`.
 * @cssprop --sta-radio-group-fg - Label text (the group's and each radio's). Falls back to `--sta-checkbox-fg`, then `--sta-color-text`.
 * @cssprop --sta-radio-group-border-color-disabled - Circle edge when disabled. Falls back to `--sta-checkbox-border-color-disabled`, then `--sta-color-disabled-fg`.
 * @cssprop --sta-radio-group-bg-disabled - Circle when disabled. Falls back to `--sta-checkbox-bg-disabled`, then `--sta-color-disabled-bg`.
 * @cssprop --sta-radio-group-fg-disabled - Text and dot when disabled. Falls back to `--sta-checkbox-fg-disabled`, then `--sta-color-disabled-fg`.
 * @cssprop --sta-radio-group-gap - Space between the circle and its label, and between the label, hint, radios, and error. Falls back to `--sta-checkbox-gap`, then `--sta-space-2`.
 * @cssprop --sta-radio-group-row-gap - Space between radios (in a column or a row). Falls back to `--sta-space-2`.
 * @cssprop --sta-radio-group-min-size - Minimum block size of each radio's row, and the circle's column (24×24 CSS px target). Falls back to `--sta-checkbox-min-size`, then `--sta-target-size-min`.
 * @cssprop --sta-radio-group-hint-fg - The group's and each radio's hint. Falls back to `--sta-color-text-subtle`.
 * @cssprop --sta-radio-group-error-fg - The error message and its icon. Falls back to `--sta-color-danger-icon`.
 * @cssprop --sta-radio-group-focus-ring-color - Focus ring around the radio's row. Falls back to `--sta-checkbox-focus-ring-color`, then `--sta-focus-ring-color`.
 * @cssprop --sta-radio-group-focus-ring-width - Focus ring width. Falls back to `--sta-checkbox-focus-ring-width`, then `--sta-focus-ring-width`.
 * @cssprop --sta-radio-group-focus-ring-offset - Focus ring offset. Falls back to `--sta-checkbox-focus-ring-offset`, then `--sta-focus-ring-offset`.
 * @cssprop --sta-radio-group-bg-readonly - Each circle's fill while read-only. Falls back to `--sta-checkbox-bg-readonly`, then `--sta-color-surface-raised`.
 * @cssprop --sta-radio-group-bg-checked-readonly - The checked circle's fill while read-only. Falls back to `--sta-checkbox-bg-checked-readonly`, then `--sta-color-text-subtle`.
 * @cssprop --sta-radio-group-segment-bg - `variant="segmented"`: an unchecked segment's fill. Falls back to `--sta-color-surface`. The checked segment takes `--sta-radio-group-bg-checked` and `--sta-radio-group-indicator-color` (its text), the edges `--sta-radio-group-border-color`.
 * @cssprop --sta-radio-group-segment-fg - `variant="segmented"`: an unchecked segment's text. Falls back to `--sta-color-text`.
 * @cssprop --sta-radio-group-segment-bg-hover - `variant="segmented"`: an unchecked segment's fill on hover. Falls back to `--sta-color-surface-raised`.
 * @cssprop --sta-radio-group-segment-radius - `variant="segmented"`: the outer corners of the joined segments. Falls back to `--sta-radius-button`.
 * @cssprop --sta-radio-group-segment-padding-inline - `variant="segmented"`: a segment's inline padding. Falls back to `--sta-space-4`.
 *
 * @cssstate stacked - With `variant="segmented"` and `orientation="horizontal"`, the joined row doesn't fit, so the segments are drawn as a column.
 */
@customElement('sta-radio-group')
export class StaRadioGroup extends ReadOnlyMixin(FieldMixin(FormControlMixin(LitElement))) {
  static override styles = styles;

  /**
   * Manual slot assignment puts each `<sta-radio>` in its own radio's label (decision B). No
   * `delegatesFocus`: with it, a click on the legend or a hint focused the first radio in
   * Chromium and Firefox, where a native fieldset focuses nothing (measured, Stage 5), and it
   * can't pick the checked radio. `focus()` and host clicks pick the radio instead (decision I).
   */
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    slotAssignment: 'manual',
  };

  /** A radio must be checked for the form to submit. */
  @property({ type: Boolean, reflect: true }) required = false;

  /** The radios' layout: a column or a wrapping row (decision D). */
  @property({ reflect: true, useDefault: true }) orientation: StaRadioGroupOrientation = 'vertical';

  /**
   * The look: `default` (circles with labels) or `segmented` (joined buttons). Appearance only;
   * the radios, keys, and form behavior are the same (amendment V1, V2). Reflects; with no
   * attribute the look is `default`, and other values read as `default` and log one warning per
   * page (CLAUDE.md section 6, Variants; `useDefault`, section 5, reflected properties).
   */
  @property({
    reflect: true,
    useDefault: true,
    converter: variantConverter('sta-radio-group', RADIO_GROUP_VARIANTS, 'default'),
  })
  variant: StaRadioGroupVariant = 'default';

  /** The group's visible label as plain text; the `label` slot wins (CLAUDE.md section 6, Labels). */
  @property() label?: string;

  // `hint`, `hide-label`, `error` (and `setCustomValidity()`, which it wins over), the
  // user-invalid rule (`userValidity`, set when the user checks a radio or a submit is attempted),
  // the shown message (`shownError`), which slots have content (`hasLabel`, `hasHint`), and
  // `readonly` come from FieldMixin and ReadOnlyMixin (src/internal/field.ts;
  // field-parity.spec.md, decision A).

  /**
   * The live value: `undefined` until the user or code checks a radio (until then, and after a
   * form reset, the radio marked `checked` is the checked one).
   */
  private liveValue: string | undefined = undefined;

  // Read from the light-DOM children in willUpdate (CLAUDE.md section 5, slotted content).
  private radioList: StaRadio[] = [];

  /** Watches the radios' content and the group's children, which the group shows. */
  private readonly observer = new MutationObserver(() => this.requestUpdate());

  /** The `<sta-radio>` children, in order. */
  protected get radios(): StaRadio[] {
    return [...this.children].filter((el): el is StaRadio => el instanceof StaRadio);
  }

  /**
   * The checked radio: the first whose value is the live value, else (before any check) the last
   * one marked `checked`, as native parsing leaves the last `checked` radio of a group checked.
   */
  private get checkedRadio(): StaRadio | null {
    const radios = this.radios;
    if (this.liveValue !== undefined) {
      return radios.find((radio) => radio.value === this.liveValue) ?? null;
    }
    for (let i = radios.length - 1; i >= 0; i--) if (radios[i].checked) return radios[i];
    return null;
  }

  /** The checked radio's `value`, or `''` when none is checked (decision C). */
  get value(): string {
    return this.checkedRadio?.value ?? '';
  }
  set value(value: string) {
    const old = this.value;
    this.liveValue = String(value ?? '');
    this.requestUpdate('value', old);
  }

  override connectedCallback(): void {
    // Radios inserted with the group upgrade after it connects (CLAUDE.md 5, child upgrade order).
    customElements.upgrade(this);
    super.connectedCallback();
    this.addEventListener(RADIO_CHANGE_EVENT, this.handleRadioChange);
    this.addEventListener('click', this.handleHostClick);
    this.addEventListener('click', this.cancelReadOnlyClick, { capture: true });
    this.observer.observe(this, { subtree: true, childList: true, characterData: true });
    // Lit doesn't re-render a reconnected element, so watch the row again here.
    if (this.hasUpdated) this.observeLayout();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.observer.disconnect();
    this.layoutObserver?.disconnect();
    cancelAnimationFrame(this.measureFrame);
    this.measureFrame = 0;
  }

  /**
   * Segmented row (amendment V6): sizes of the row and its segments, watched only while the
   * group is segmented and horizontal; each change re-measures in the next frame.
   */
  private layoutObserver: ResizeObserver | null = null;

  /** The pending measuring frame. */
  private measureFrame = 0;

  /** Watches the row and its segments, or stops and clears `stacked` when no row is drawn. */
  private observeLayout(): void {
    this.layoutObserver?.disconnect();
    const radios = this.renderRoot?.querySelector<HTMLElement>('[part="radios"]');
    if (this.variant !== 'segmented' || this.orientation !== 'horizontal' || !radios) {
      cancelAnimationFrame(this.measureFrame);
      this.measureFrame = 0;
      this.setCustomState('stacked', false);
      return;
    }
    this.layoutObserver ??= new ResizeObserver(() => this.scheduleMeasure());
    this.layoutObserver.observe(radios);
    for (const segment of radios.querySelectorAll('[part="radio"]')) {
      this.layoutObserver.observe(segment);
    }
  }

  /** Measures in the next frame, once however many changes ask (Toolbar's rule, CLAUDE.md 5). */
  private scheduleMeasure(): void {
    if (this.measureFrame || !this.isConnected) return;
    this.measureFrame = requestAnimationFrame(() => {
      this.measureFrame = 0;
      this.measureRow();
    });
  }

  /**
   * Draws the joined row, then keeps it only if every segment fits inside the row's box; else
   * `stacked` draws a column. Synchronous, so the row is never painted where it doesn't fit. The
   * resulting size change re-measures once, with the same result, so it settles (no loop).
   */
  private measureRow(): void {
    const radios = this.renderRoot?.querySelector<HTMLElement>('[part="radios"]');
    if (!radios || this.variant !== 'segmented' || this.orientation !== 'horizontal') return;
    this.setCustomState('stacked', false);
    const box = radios.getBoundingClientRect();
    const segments = [...radios.querySelectorAll<HTMLElement>('[part="radio"]')].map((s) =>
      s.getBoundingClientRect(),
    );
    // Half a pixel of slack: boxes can be fractional (CLAUDE.md 5, All (testing, Linux)).
    const fits = segments.every((r) => r.left >= box.left - 0.5 && r.right <= box.right + 0.5);
    this.setCustomState('stacked', !fits);
  }

  /**
   * Focuses the checked radio, or the first enabled one when none is checked (or the checked one
   * is disabled): where Tab lands (decision I).
   */
  override focus(options?: FocusOptions): void {
    this.focusTarget()?.focus(options);
  }

  /** Removes focus from the focused radio. */
  override blur(): void {
    const active = this.shadowRoot?.activeElement;
    if (active instanceof HTMLElement) active.blur();
  }

  /** The radio `focus()` goes to, or `null` when every radio is disabled. */
  private focusTarget(): HTMLInputElement | null {
    const inputs = this.inputs;
    const checked = inputs.find((input) => input.checked && !input.disabled);
    return checked ?? inputs.find((input) => !input.disabled) ?? null;
  }

  /** @internal Form reset: the radio marked `checked`, or none. */
  override formResetCallback(): void {
    this.liveValue = undefined;
    this.userValidity = false;
    this.requestUpdate();
  }

  /** @internal Restores a saved value. */
  override formStateRestoreCallback(state: File | string | FormData | null): void {
    if (typeof state === 'string') this.value = state;
  }

  /** `name=value` of the checked radio; nothing when none is checked. */
  protected override formValue(): FormValue {
    const checked = this.checkedRadio;
    return checked ? { value: checked.value, state: checked.value } : { value: null };
  }

  /** The native radios, once rendered. */
  private get inputs(): HTMLInputElement[] {
    return [...(this.renderRoot?.querySelectorAll<HTMLInputElement>('[part="control"]') ?? [])];
  }

  /**
   * The first native radio: its group's validity (`valueMissing` when `required` and none is
   * checked) is the group's. State is copied first, so validity is current before a render.
   */
  protected override validationTarget(): HTMLInputElement | null {
    const inputs = this.inputs;
    const checked = this.checkedRadio;
    const radios = this.radios;
    if (inputs.length === 0 || inputs.length !== radios.length) return null;
    inputs.forEach((input, i) => {
      input.required = this.required;
      input.disabled = this.isDisabled || radios[i].disabled;
      input.checked = radios[i] === checked;
    });
    // A disabled radio is barred from validation; use the first one that isn't.
    return inputs.find((input) => !input.disabled) ?? inputs[0];
  }

  /** The focused radio's index before a render that may remove it (CLAUDE.md 5, open-state row). */
  private focusedIndex = -1;

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    const active = this.shadowRoot?.activeElement;
    this.focusedIndex = active instanceof HTMLInputElement ? this.inputs.indexOf(active) : -1;
    this.radioList = this.radios;
  }

  protected override updated(changed: PropertyValues<this>): void {
    // The mixin syncs value and validity first, so the error reads them current.
    super.updated(changed);
    this.assignSlots();
    // Radios rendered later take the toolbar's roving state too.
    if (!this.toolbarStop) this.syncToolbarStop();
    this.keepFocus();
    this.observeLayout();
  }

  /**
   * The radiogroup (`part="base"`) carries the description, `aria-invalid`, and `aria-readonly`;
   * the error message and the user-invalid state come from FieldMixin (field-parity.spec.md,
   * decision A).
   */
  protected override get describedControl(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('[part="base"]') ?? null;
  }

  /**
   * Each radio says what the group says (as Input's field), so a required radio with none
   * checked isn't exposed as invalid from its native validity before any interaction.
   */
  protected override applyInvalid(control: HTMLElement, invalid: boolean): void {
    super.applyInvalid(control, invalid);
    for (const input of this.inputs) input.setAttribute('aria-invalid', String(invalid));
  }

  /**
   * @internal Description controller hook: a `<sta-tooltip>` describes the radiogroup, after the
   * hint and error (FieldMixin keeps its entry), not the host, which has no role. The group's
   * description is by element reflection, as the other fields' (field-parity.spec.md, Stage 7).
   */
  [ariaTarget](): Element | null {
    return this.describedControl;
  }

  /**
   * Manual slot assignment: each `<sta-radio>` with content goes in its own radio's label (one
   * without content shows its `label` attribute, the slot's fallback); `slot="label"` and
   * `slot="hint"` children go in the label and hint slots.
   */
  private assignSlots(): void {
    const root = this.renderRoot as ShadowRoot;
    const slot = (name: string) => root.querySelector<HTMLSlotElement>(`slot[name="${name}"]`);
    const children = [...this.children];
    slot('label')?.assign(...children.filter((c) => c.getAttribute('slot') === 'label'));
    slot('hint')?.assign(...children.filter((c) => c.getAttribute('slot') === 'hint'));
    this.radioList.forEach((radio, i) => {
      const radioSlot = slot(`radio-${i}`);
      if (!radioSlot) return;
      if (hasContent(radio)) radioSlot.assign(radio);
      else radioSlot.assign();
    });
  }

  /**
   * A focused radio removed: focus the radio now in its place, else the last one (focus rules;
   * CLAUDE.md 3.5). The radios' DOM is reused by position, so focus is lost only when the last
   * input goes, or when the focused one became disabled (native: focus may leave, 3.5 exception).
   */
  private keepFocus(): void {
    const index = this.focusedIndex;
    this.focusedIndex = -1;
    if (index < 0 || this.shadowRoot?.activeElement) return;
    const inputs = this.inputs;
    if (index < inputs.length) return; // Still there: disabled while focused, left as native.
    const target = inputs[inputs.length - 1];
    if (target && !target.disabled) target.focus();
  }

  /**
   * A click aimed at the host itself (an external `<label for>`, `host.click()`): focus the radio
   * `focus()` picks, without checking it. Clicks inside the shadow root are left alone.
   */
  private readonly handleHostClick = (event: MouseEvent): void => {
    if (event.composedPath()[0] !== this || this.isDisabled) return;
    this.focus();
  };

  /**
   * Arrows: the next or previous enabled radio, focused and checked, wrapping at the ends, in
   * every engine (decision F; WebKit's native radios don't wrap). Left and Right follow the
   * writing direction (Right is the previous radio in right-to-left, as Chromium and Firefox;
   * WebKit doesn't flip them). With Control, Alt, or Meta the key is left alone, as Chromium and
   * Firefox do (screen reader commands use them). Enter clicks the form's default button, as a
   * native radio does in all three engines (measured, Stage 5).
   */
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const arrow = event.key.startsWith('Arrow');
    if (event.ctrlKey || event.altKey || event.metaKey || event.isComposing) {
      // Read-only: WebKit moves and checks a radio on a modified arrow; that move is canceled.
      if (this.readOnly && arrow) event.preventDefault();
      return;
    }
    const input = event.target as HTMLInputElement;
    if (this.toolbarOrientation) {
      this.handleToolbarKeydown(event, input);
      return;
    }
    if (event.key === 'Enter') {
      if (event.repeat) return;
      whenKeyUnhandled(event, () => {
        const form = this.form;
        if (form) clickDefaultButton(form);
      });
      return;
    }
    const rtl = getComputedStyle(input).direction === 'rtl';
    const forward: Record<string, number> = {
      ArrowDown: 1,
      ArrowUp: -1,
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
    };
    const step = forward[event.key];
    if (!step) return;
    event.preventDefault();
    const inputs = this.inputs;
    const from = inputs.indexOf(input);
    for (let n = 1; n < inputs.length; n++) {
      const target = inputs[(from + step * n + inputs.length * n) % inputs.length];
      if (target.disabled) continue;
      target.focus();
      // A click checks it and fires click, input, and change, as a native arrow key does.
      // Read-only: focus moves without checking, as in a toolbar (field-parity.spec.md,
      // decision I), so every option can still be read.
      if (!this.readOnly) target.click();
      return;
    }
  };

  /**
   * Read-only (field-parity.spec.md, decisions G and I): a click on a radio (a pointer, Space, a
   * click on its label, or `click()` from code) is canceled, so nothing is checked and no `input`
   * or `change` fires, as a canceled click on a native radio.
   */
  private readonly cancelReadOnlyClick = (event: MouseEvent): void => {
    if (!this.readOnly || this.isDisabled) return;
    const target = event.composedPath()[0];
    if (target instanceof HTMLInputElement && this.inputs.includes(target)) event.preventDefault();
  };

  /** Set while the group is in a `<sta-toolbar>`: its keys change (toolbar.spec.md, decision C). */
  private toolbarOrientation: ToolbarContext['orientation'] | undefined = undefined;

  /**
   * @internal Toolbar hook (Radio Group decision H; toolbar.spec.md decision C): each radio is a
   * toolbar stop; the toolbar's arrows go through them one at a time; the other pair moves between
   * the radios without checking; Space or Enter checks. The roving `tabindex` goes on the radios,
   * not the host: `-1` on each takes the group out of the Tab order, none lets them take part
   * natively. A host `tabindex` doesn't work: `0` focuses the host itself, and Chromium drops focus
   * from a radio when its host's `tabindex` is removed (measured in Stage 5).
   */
  [toolbarItem](context: ToolbarContext): ToolbarItemHandle {
    this.toolbarOrientation = context.orientation;
    return {
      stops: () => this.inputs,
      keeps: () => false,
      setStop: (isStop) => {
        this.toolbarStop = isStop;
        this.syncToolbarStop();
      },
      leave: () => {
        this.toolbarOrientation = undefined;
        this.toolbarStop = true;
        this.syncToolbarStop();
      },
    };
  }

  /** Whether the group holds a toolbar's Tab stop (always true outside a toolbar). */
  private toolbarStop = true;

  /** The radios' roving `tabindex`: none while the group holds the stop, `-1` otherwise. */
  private syncToolbarStop(): void {
    for (const input of this.inputs) {
      if (this.toolbarStop) input.removeAttribute('tabindex');
      else if (input.getAttribute('tabindex') !== '-1') input.setAttribute('tabindex', '-1');
    }
  }

  /**
   * Keys in a toolbar (APG's toolbar example): the toolbar's own pair of arrows is only stopped
   * here (a native radio would move and check) and handled by the toolbar; the other pair moves
   * focus to the next or previous enabled radio, wrapping, without checking; Enter checks the
   * focused radio (instead of submitting).
   */
  private handleToolbarKeydown(event: KeyboardEvent, input: HTMLInputElement): void {
    const horizontal = this.toolbarOrientation === 'horizontal';
    if (event.key === 'Enter') {
      if (event.repeat) return;
      event.preventDefault();
      if (!input.checked) input.click();
      return;
    }
    const toolbarKeys = horizontal ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    if (toolbarKeys.includes(event.key)) {
      event.preventDefault();
      return;
    }
    const rtl = getComputedStyle(input).direction === 'rtl';
    const forward: Record<string, number> = horizontal
      ? { ArrowDown: 1, ArrowUp: -1 }
      : { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };
    const step = forward[event.key];
    if (!step) return;
    event.preventDefault();
    const inputs = this.inputs;
    const from = inputs.indexOf(input);
    for (let n = 1; n < inputs.length; n++) {
      const target = inputs[(from + step * n + inputs.length * n) % inputs.length];
      if (target.disabled) continue;
      target.focus();
      return;
    }
  }

  private readonly handleRadioChange = (): void => {
    this.requestUpdate();
  };

  /** The user checked a radio: it becomes the live value. Native `input` is composed and passes through. */
  private readonly handleInput = (event: Event): void => {
    const index = this.inputs.indexOf(event.target as HTMLInputElement);
    const radio = this.radioList[index];
    if (!radio) return;
    this.liveValue = radio.value;
    this.userValidity = true;
    this.requestUpdate();
  };

  /** Native `change` isn't composed, so it stops at the shadow root: dispatch one on the host. */
  private readonly handleChange = (event: Event): void => {
    event.stopPropagation();
    dispatchChange(this);
  };

  protected override render() {
    const checked = this.checkedRadio;
    const disabled = this.isDisabled;
    return html`<fieldset
      part="base"
      role="radiogroup"
      aria-required=${this.required ? 'true' : nothing}
      ?disabled=${disabled}
    >
      <legend part="label">
        <span class=${this.hideLabel ? 'visually-hidden' : ''}
          ><slot name="label" @slotchange=${this.handleSlotChange}>${this.label ?? ''}</slot></span
        >
      </legend>
      <div part="hint" id="hint" ?hidden=${!this.hasHint}>
        <slot name="hint" @slotchange=${this.handleSlotChange}>${this.hint ?? ''}</slot>
      </div>
      <div part="radios">
        ${this.radioList.map(
          (radio, i) =>
            html`<label part="radio">
              <input
                part="control"
                type="radio"
                name="radio"
                .value=${radio.value}
                .checked=${live(radio === checked)}
                ?disabled=${disabled || radio.disabled}
                ?required=${this.required}
                aria-labelledby=${`radio-label-${i}`}
                aria-describedby=${radio.hint ? `radio-hint-${i}` : nothing}
                @input=${this.handleInput}
                @change=${this.handleChange}
                @keydown=${this.handleKeydown}
              /><span part="indicator" aria-hidden="true"></span>
              <span part="radio-label" id=${`radio-label-${i}`}
                ><slot name=${`radio-${i}`}>${radio.label ?? ''}</slot></span
              >
              ${
                radio.hint
                  ? html`<span part="radio-hint" id=${`radio-hint-${i}`}>${radio.hint}</span>`
                  : nothing
              }
            </label>`,
        )}
      </div>
      <div part="error" id="error" hidden>
        <span part="error-icon" aria-hidden="true">${errorIcon}</span><span data-text></span>
      </div>
    </fieldset>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-radio-group': StaRadioGroup;
  }
}
