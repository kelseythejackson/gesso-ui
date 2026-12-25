import { LitElement, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import type { PropertyValues } from 'lit';
import { FormControlMixin } from '../../internal/form-control.js';
import { FieldMixin, ReadOnlyMixin } from '../../internal/field.js';
import type { FormValue } from '../../internal/form-control.js';
import { OpenContractMixin } from '../../internal/open-contract.js';
import { hideAnchored, showAnchored, anchoredPopupStyles } from '../../internal/anchored-popup.js';
import { ariaTarget } from '../../internal/describedby-controller.js';
import { TypeAhead } from '../../internal/type-ahead.js';
import {
  edgeEnabledIndex,
  nextEnabledIndex,
  pageIndex,
  scrollOptionIntoView,
} from '../../internal/listbox-model.js';
import {
  StaOption,
  OPTION_CHANGE_EVENT,
  optionInternals,
  optionText,
  type OptionChangeDetail,
} from './option.js';
import {
  toolbarItem,
  type ToolbarContext,
  type ToolbarItemHandle,
} from '../../internal/toolbar-item.js';
import { styles } from './select.styles.js';
import { fieldMessageStyles } from '../../internal/field.styles.js';

export { StaOption };

/**
 * Dispatches the native-shaped value events after a user commit (spec, decision G): `input`
 * crosses shadow roots, `change` does not. A module function, as for the other components.
 */
function dispatchValueEvents(host: HTMLElement): void {
  host.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  host.dispatchEvent(new Event('change', { bubbles: true }));
}

/** The options of a select: its `sta-option` children, in tree order. */
function optionsOf(host: Element): StaOption[] {
  return Array.from(host.children).filter((c): c is StaOption => c instanceof StaOption);
}

/** The closed select's keys, canceled and otherwise ignored while read-only. */
const READ_ONLY_KEYS = new Set(['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' ']);

/**
 * A select-only combobox: shows the chosen option and opens a list to choose another. Takes
 * part in forms. Implements the WAI-ARIA APG Combobox pattern (select-only variant) with the
 * combobox, its label, the listbox, and the options all in the shadow root, linked by
 * same-tree IDs (select.spec.md, Semantics placement decision).
 *
 * @summary Select. Spec: src/components/select/select.spec.md
 *
 * @slot - `sta-option` elements. Data only: hidden and mirrored into the list. Other content is ignored.
 * @slot label - Visible label, for markup; wins over the `label` attribute. Names the select and its list; clicking it focuses the select without opening it.
 * @slot hint - For markup; wins over the `hint` attribute. Instructions or context. Describes the select.
 *
 * @attr {boolean} open - Whether the list is shown. Reflects. Stays `false` while disabled.
 * @attr {boolean} disabled - Disables the select: removes it from the tab order, blocks opening, and leaves it out of the form data and validation.
 * @attr {boolean} required - An option other than the placeholder (a first option with an empty value) must be selected for the form to submit.
 * @attr {string} name - Form field name. Nothing is submitted while it is empty.
 * @attr {string} label - The visible label as plain text; the `label` slot wins over it, for markup.
 * @attr {boolean} hide-label - Hides the label visually; it stays the select's accessible name.
 * @attr {string} hint - The hint as plain text; the `hint` slot wins over it, for markup. Describes the select.
 * @attr {string} error - An author's error message: shown under the select, read with it; the form won't submit while it is set.
 * @attr {boolean} readonly - The user can't change the select; it stays focusable and submitted, and isn't validated.
 * @prop {string} value - The value of the selected option, or `''`. Setting it selects the first option with that value; a value no option has selects nothing for now, and the option is selected when one with that value is added, unless the user or code chooses another first.
 * @prop {boolean} open - Whether the list is shown. Reflects. Stays `false` while disabled.
 * @prop {boolean} disabled - Disables the select: removes it from the tab order, blocks opening, and leaves it out of the form data and validation.
 * @prop {boolean} required - An option other than the placeholder must be selected for the form to submit.
 * @prop {string} name - Form field name. Nothing is submitted while it is empty.
 * @prop {HTMLFormElement | null} form - The owning form, or `null`. Use the `form` attribute to associate with a form by ID.
 * @prop {NodeList} labels - `<label>` elements associated with the select (for example `<label for>`).
 * @prop {ValidityState} validity - The select's validity state.
 * @prop {string} validationMessage - The browser's validation message, or `''` when valid.
 * @prop {boolean} willValidate - Whether the select takes part in constraint validation (`false` while disabled).
 *
 * @fires {Event} input - The user committed a different option. Native-shaped `Event` (bubbles, composed).
 * @fires {Event} change - The user committed a different option, after `input`. Native-shaped `Event` (bubbles, not composed).
 * @fires {CustomEvent<StaOpenEventDetail>} sta-before-open - The user is about to open the list. Cancelable. `detail: { open: true }`.
 * @fires {CustomEvent<StaOpenEventDetail>} sta-before-close - The user is about to close the list. Cancelable, except when focus is leaving (Tab or focus loss). `detail: { open: false }`.
 * @fires {CustomEvent<StaOpenEventDetail>} sta-open - The user opened the list; it is shown with the active option in view. `detail: { open: true }`.
 * @fires {CustomEvent<StaOpenEventDetail>} sta-close - The user closed the list; after `input` and `change` when a commit changed the value. `detail: { open: false }`.
 *
 * @csspart base - Root; wraps the label, the combobox, and the list.
 * @csspart label - The visible label (`<label>` around the `label` slot). Hidden when the slot is empty.
 * @csspart hint - The hint, around the `hint` slot, under the select; hidden while empty.
 * @csspart error - The error message, under the hint; hidden while there is no error.
 * @csspart error-icon - The icon before the error message, so the error isn't shown by color alone.
 * @csspart trigger - The combobox: shows the value and the icon; carries the focus outline.
 * @csspart value - Text of the selected option.
 * @csspart icon - The open indicator (chevron).
 * @csspart listbox - The list of options, shown in the top layer next to the combobox.
 * @csspart option - Each option. Also `option-active` (the active option while the list is open), `option-selected` (the current value; shows a check mark), and `option-disabled`.
 *
 * @cssprop --sta-select-bg - Combobox background. Falls back to `--sta-color-surface`.
 * @cssprop --sta-select-fg - Combobox, label, and list text, and the icon. Falls back to `--sta-color-text`.
 * @cssprop --sta-select-border-color - Combobox border (3:1 against the page). Falls back to `--sta-color-border`.
 * @cssprop --sta-select-border-color-hover - Combobox border on hover and while open; hovered option outline. Falls back to `--sta-color-action-bg`.
 * @cssprop --sta-select-border-width - Combobox and list border width. Falls back to `--sta-border-width`.
 * @cssprop --sta-select-radius - Combobox corners. Falls back to `--sta-radius-control`.
 * @cssprop --sta-select-padding-inline - Combobox and option inline padding. Falls back to `--sta-space-3`.
 * @cssprop --sta-select-padding-block - Combobox and option block padding. Falls back to `--sta-space-1` for the combobox (`--sta-size-control-min` sets its height) and `--sta-space-2` for options.
 * @cssprop --sta-select-gap - Space between label and combobox, and between value and icon. Falls back to `--sta-space-2`.
 * @cssprop --sta-select-min-size - Minimum block size of the combobox and each option. The combobox falls back to `--sta-size-control-min` (40px), each option to `--sta-target-size-min` (24×24 CSS px target).
 * @cssprop --sta-select-icon-size - Icon size. Falls back to `--sta-control-size`.
 * @cssprop --sta-select-bg-disabled - Combobox background when disabled. Falls back to `--sta-color-disabled-bg`.
 * @cssprop --sta-select-fg-disabled - Combobox text, border, and icon, and the label, when disabled; disabled option text. Falls back to `--sta-color-disabled-fg`.
 * @cssprop --sta-select-listbox-bg - List background. Falls back to `--sta-color-surface`.
 * @cssprop --sta-select-listbox-border-color - List border; CanvasText in forced colors. Falls back to `--sta-color-border-subtle`.
 * @cssprop --sta-select-listbox-radius - List corners. Falls back to `--sta-radius-popup`.
 * @cssprop --sta-select-listbox-padding - Space between the list edge and the options. Falls back to `--sta-space-1`.
 * @cssprop --sta-select-listbox-shadow - List elevation; none in forced colors. Falls back to `--sta-shadow-raised`.
 * @cssprop --sta-select-listbox-max-block-size - List height before it scrolls; never taller than the space available. Falls back to `--sta-popup-max-block-size`.
 * @cssprop --sta-select-motion-duration - Fade and scale as the list opens and closes. Falls back to `--sta-motion-duration-short` (0s under reduced motion).
 * @cssprop --sta-select-listbox-offset - Gap between the combobox and the list, so the focus ring stays visible. Falls back to `--sta-space-1`.
 * @cssprop --sta-select-option-bg-active - Active option background. Falls back to `--sta-color-action-bg`.
 * @cssprop --sta-select-option-fg-active - Active option text. Falls back to `--sta-color-action-fg`.
 * @cssprop --sta-select-option-radius - Option corners. Falls back to `--sta-radius-control`.
 * @cssprop --sta-select-focus-ring-color - Focus outline color. Falls back to `--sta-focus-ring-color`.
 * @cssprop --sta-select-focus-ring-width - Focus outline width. Falls back to `--sta-focus-ring-width`.
 * @cssprop --sta-select-focus-ring-offset - Focus outline offset. Falls back to `--sta-focus-ring-offset`.
 * @cssprop --sta-select-hint-fg - The hint. Falls back to `--sta-color-text-subtle`.
 * @cssprop --sta-select-error-fg - The error message and its icon. Falls back to `--sta-color-danger-icon`.
 * @cssprop --sta-select-border-color-invalid - The trigger's edge while user-invalid. Falls back to `--sta-color-danger-border`.
 * @cssprop --sta-select-bg-readonly - The trigger's fill while read-only. Falls back to `--sta-color-surface-raised`.
 */
@customElement('sta-select')
export class StaSelect extends ReadOnlyMixin(
  FieldMixin(OpenContractMixin(FormControlMixin(LitElement))),
) {
  static override styles = [anchoredPopupStyles, fieldMessageStyles, styles];

  /** Focus goes to the inner combobox: one tab stop, no host `tabindex`. */
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  /** An option other than the placeholder must be selected for the form to submit. */
  @property({ type: Boolean, reflect: true }) required = false;

  /**
   * The visible label as plain text; the `label` slot, for markup, wins over it (CLAUDE.md section 6,
   * Labels). It is the slot's fallback content.
   */
  @property() label?: string;

  // `hide-label`, `hint`, `error`, the user-invalid rule (`userValidity`, set when the user picks
  // an option or a submission finds the select invalid, cleared by form reset), which slots have
  // content (`hasLabel`), and `readonly` come from FieldMixin and ReadOnlyMixin
  // (src/internal/field.ts; field-parity.spec.md, decision A).

  /**
   * The option shown as active while the list is open (`aria-activedescendant`), or -1. Moving
   * it never changes `value` (spec, Keyboard).
   */
  protected activeIndex = -1;

  /** Type-ahead search (spec, Keyboard; shared with Menu Button later). */
  private readonly typeAhead = new TypeAhead();

  /** The active option last scrolled into view, so it is scrolled only when it changes. */
  private scrolledIndex = -1;

  constructor() {
    super();
    this.addEventListener(OPTION_CHANGE_EVENT, this.handleOptionChange as EventListener);
  }

  /**
   * A value set when no option had it, kept until an option with it arrives (spec, amendment
   * V1): frameworks such as Svelte and Angular set `value` before they render the options.
   * `null` when nothing is kept.
   */
  private keptValue: string | null = null;

  /** The value of the selected option, or `''` when none is selected (native `select.value`). */
  get value(): string {
    return this.options[this.selectedIndex]?.value ?? '';
  }
  set value(value: string) {
    // Native setter: deselect all, then select the first option with that value, if any. The
    // selectedness setting algorithm does not run, so no match leaves nothing selected. Unlike
    // native, no match also keeps the value for an option added later (amendment V1).
    const wanted = String(value);
    const options = this.options;
    for (const option of options) optionInternals.setSelectedness(option, false);
    const match = options.find((o) => o.value === wanted);
    if (match) match.selected = true;
    this.keptValue = match ? null : wanted;
    this.requestUpdate();
  }

  /**
   * Selects the option with the kept value, if one has arrived, and forgets the value. Returns
   * whether it did.
   */
  private applyKeptValue(): boolean {
    if (this.keptValue === null) return false;
    const options = this.options;
    const match = options.find((o) => o.value === this.keptValue);
    if (!match) return false;
    for (const option of options) optionInternals.setSelectedness(option, option === match);
    this.keptValue = null;
    return true;
  }

  /** The options, in tree order. */
  protected get options(): StaOption[] {
    return optionsOf(this);
  }

  /** Index of the selected option, or -1. */
  protected get selectedIndex(): number {
    return this.options.findIndex((o) => o.selected);
  }

  /** The combobox element in the shadow root. */
  /** The combobox carries the description, `aria-invalid`, and `aria-readonly`. */
  protected override get describedControl(): HTMLElement | null {
    return this.trigger;
  }

  protected get trigger(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('[part="trigger"]') ?? null;
  }

  private get listbox(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('[part="listbox"]') ?? null;
  }

  private get validationSelect(): HTMLSelectElement | null {
    return this.renderRoot?.querySelector<HTMLSelectElement>('select') ?? null;
  }

  /** @internal Description target for `<sta-tooltip>` (spec, decision R): the combobox. */
  [ariaTarget](): Element | null {
    return this.trigger;
  }

  /**
   * HTML "selectedness setting algorithm" for a single select with a display size of 1: keep
   * only the last selected option; if none is selected, select the first enabled option.
   */
  private resetSelectedness(): void {
    if (this.applyKeptValue()) return;
    const options = this.options;
    const selected = options.filter((o) => o.selected);
    if (selected.length > 1) {
      for (const option of selected.slice(0, -1)) optionInternals.setSelectedness(option, false);
    } else if (selected.length === 0) {
      const first = options.find((o) => !o.disabled);
      if (first) optionInternals.setSelectedness(first, true);
    }
  }

  /** Index of the first or last enabled option, or -1. */
  protected edgeEnabledIndex(edge: 'first' | 'last'): number {
    const options = this.options;
    return edgeEnabledIndex(options.length, (i) => options[i].disabled, edge);
  }

  /** The active option when the list opens: the selected option, else the first enabled. */
  private initialActiveIndex(): number {
    const selected = this.selectedIndex;
    return selected >= 0 ? selected : this.edgeEnabledIndex('first');
  }

  /** An option changed: apply the native single-select rules, then re-render. */
  private readonly handleOptionChange = (event: CustomEvent<OptionChangeDetail>): void => {
    const { option, selectedSet } = event.detail;
    if (selectedSet) {
      // A choice made by the user or by code replaces a kept value.
      this.keptValue = null;
      if (option.selected) {
        for (const other of this.options) {
          if (other !== option) optionInternals.setSelectedness(other, false);
        }
      } else {
        this.resetSelectedness();
      }
    } else {
      // An option's value or text changed: it may now have the kept value.
      this.applyKeptValue();
    }
    this.requestUpdate();
  };

  private readonly handleOptionsSlotChange = (): void => {
    this.resetSelectedness();
    this.requestUpdate();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    // Options parsed before the select was defined, or present before the first slotchange.
    this.resetSelectedness();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.typeAhead.reset();
  }

  /** @internal Form reset: default selection, user validity cleared (native). */
  override formResetCallback(): void {
    this.userValidity = false;
    this.keptValue = null;
    for (const option of this.options) optionInternals.resetToDefault(option);
    this.resetSelectedness();
    this.requestUpdate();
  }

  /** @internal Restores a saved value when an option still has it. */
  override formStateRestoreCallback(state: File | string | FormData | null): void {
    if (typeof state === 'string' && this.options.some((o) => o.value === state)) {
      this.value = state;
    }
  }

  /** The selected option's value; nothing when no option is selected (native). */
  protected override formValue(): FormValue {
    const index = this.selectedIndex;
    if (index < 0) return { value: null };
    const value = this.value;
    return { value, state: value };
  }

  /** Copies what affects validity onto the hidden native select (spec, decision F). */
  protected override validationTarget(): HTMLSelectElement | null {
    const select = this.validationSelect;
    if (!select) return null;
    select.required = this.required;
    select.disabled = this.isDisabled;
    select.selectedIndex = this.selectedIndex;
    return select;
  }

  /** The hidden select is not rendered, so the browser's message points at the combobox. */
  protected override validationAnchor(): HTMLElement {
    return this.trigger ?? this;
  }

  /**
   * Never open while disabled (decision N) or read-only (field-parity.spec.md, decision H): the
   * list would offer a choice the user can't make.
   */
  private get cannotOpen(): boolean {
    return this.isDisabled || this.readOnly;
  }

  /** Opens without events. Does nothing while disabled or read-only (spec, decision N). */
  override show(): void {
    if (!this.cannotOpen) super.show();
  }

  /**
   * Toggles without events; returns the new state, which stays `false` while disabled or
   * read-only (N).
   */
  override toggle(force?: boolean): boolean {
    return this.cannotOpen ? false : super.toggle(force);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    // Decision N: never open while disabled or read-only (also closes it, without events, when
    // it becomes one while open). Closing forgets the active option.
    if (this.open && this.cannotOpen) this.open = false;
    if (!this.open) this.activeIndex = -1;
    // Opened without a key choosing the active option (code, Down Arrow, click): start on the
    // current value, or the first enabled option (spec, Keyboard and Open contract rule 1).
    else if (this.activeIndex < 0) this.activeIndex = this.initialActiveIndex();
  }

  protected override updated(changed: PropertyValues<this>): void {
    // FieldMixin sets `aria-invalid` on the combobox and the host's internals ('false' until
    // user-invalid; decision F; CLAUDE.md 5, form-associated hosts), the description, and
    // ReadOnlyMixin `aria-readonly` (field-parity.spec.md, decisions A and G).
    super.updated(changed);
    this.syncPopover();
    this.scrollActiveIntoView();
    const trigger = this.trigger;
    // Decision G of Switch (match native): a disabled control drops focus. Chromium and
    // Firefox do that when tabindex goes; WebKit keeps it, so blur the combobox.
    if (this.isDisabled && trigger && this.shadowRoot?.activeElement === trigger) trigger.blur();
  }

  /** Moves the active option; never changes `value` (spec, Keyboard). */
  private setActive(index: number): void {
    if (index < 0 || index === this.activeIndex) return;
    this.activeIndex = index;
    this.requestUpdate();
  }

  /** The next enabled option from `from` in direction `step`, or `from` if there is none. */
  private nextEnabled(from: number, step: 1 | -1): number {
    const options = this.options;
    return nextEnabledIndex(options.length, (i) => options[i].disabled, from, step);
  }

  /** PageUp / PageDown: up to 10 options away, or the first / last enabled option. */
  private pageFrom(from: number, step: 1 | -1): number {
    const options = this.options;
    return pageIndex(options.length, (i) => options[i].disabled, from, step);
  }

  /** Opens with `index` active, as a user action. Returns false if canceled or disabled. */
  private openAt(index: number): boolean {
    if (this.cannotOpen) return false;
    this.activeIndex = index;
    const opened = this.requestOpen(true);
    if (!opened) {
      // Open contract rule 4: a canceled open also skips the key's other effect.
      this.activeIndex = -1;
      this.typeAhead.reset();
    }
    return opened;
  }

  /**
   * Commits option `index` and closes (spec, Keyboard; decision O). `sta-before-close` is
   * not cancelable when focus is leaving (Tab, focus loss). The value changes, `input` and
   * `change` fire only if it is a different, enabled option (decision G), then `sta-close`.
   * A canceled close commits nothing.
   */
  private commit(index: number, leaving: boolean): void {
    this.requestOpen(false, !leaving, () => {
      this.userValidity = true;
      const option = this.options[index];
      const changes = option !== undefined && !option.disabled && !option.selected;
      if (changes) option.selected = true;
      this.requestUpdate();
      this.performUpdate();
      if (changes) dispatchValueEvents(this);
    });
  }

  /** Type-ahead: the first match from the option after `from`; -1 if none. */
  private typeAheadMatch(event: KeyboardEvent, from: number): number {
    const options = this.options;
    return this.typeAhead.type(
      event.key,
      options.map((o) => optionText(o)),
      from,
      (i) => options[i].disabled,
    );
  }

  /** Set while in a `<sta-toolbar>` (toolbar.spec.md, decision I). */
  private toolbarOrientation: ToolbarContext['orientation'] | undefined = undefined;

  /**
   * @internal Toolbar hook: the open list keeps every key; closed, the select keeps Home and End
   * (they open the list on the first or last option) and the toolbar's arrows move on.
   */
  [toolbarItem](context: ToolbarContext): ToolbarItemHandle {
    this.toolbarOrientation = context.orientation;
    return {
      keeps: ({ step }) => this.open || step === 0,
      leave: () => {
        this.toolbarOrientation = undefined;
      },
    };
  }

  /** Every key in the spec's Closed and Open keyboard tables. DOM focus stays on the trigger. */
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (this.isDisabled || event.ctrlKey || event.metaKey) return;
    const { key, altKey } = event;
    // In a vertical toolbar, Up and Down move between the controls (toolbar.spec.md, decision E).
    const vertical = this.toolbarOrientation === 'vertical';
    if (!this.open && vertical && (key === 'ArrowUp' || key === 'ArrowDown')) return;
    if (this.readOnly) {
      // Read-only (field-parity.spec.md, decision H): the keys that would open the list or
      // choose by type-ahead do nothing. Their defaults are still canceled, so Space and the
      // arrows don't scroll the page from a focused select, as when it is editable.
      if (READ_ONLY_KEYS.has(key)) event.preventDefault();
      return;
    }
    if (!this.open) {
      if (key === 'ArrowDown' || key === 'Enter' || key === ' ') {
        event.preventDefault();
        this.openAt(this.initialActiveIndex());
      } else if (key === 'ArrowUp' || key === 'Home') {
        // Up Arrow opens on the first option (decision L).
        event.preventDefault();
        this.openAt(this.edgeEnabledIndex('first'));
      } else if (key === 'End') {
        event.preventDefault();
        this.openAt(this.edgeEnabledIndex('last'));
      } else if (TypeAhead.isTypeAheadKey(event)) {
        const initial = this.initialActiveIndex();
        const match = this.typeAheadMatch(event, initial);
        this.openAt(match >= 0 ? match : initial);
      }
      return;
    }
    const active = this.activeIndex;
    switch (key) {
      case 'ArrowDown':
        event.preventDefault();
        this.setActive(this.nextEnabled(active, 1));
        return;
      case 'ArrowUp':
        event.preventDefault();
        if (altKey) this.commit(active, false);
        else this.setActive(this.nextEnabled(active, -1));
        return;
      case 'Home':
        event.preventDefault();
        this.setActive(this.edgeEnabledIndex('first'));
        return;
      case 'End':
        event.preventDefault();
        this.setActive(this.edgeEnabledIndex('last'));
        return;
      case 'PageUp':
        event.preventDefault();
        this.setActive(this.pageFrom(active, -1));
        return;
      case 'PageDown':
        event.preventDefault();
        this.setActive(this.pageFrom(active, 1));
        return;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.commit(active, false);
        return;
      case 'Escape':
        // Consumed only while open, so an enclosing <dialog> does not also close.
        event.preventDefault();
        event.stopPropagation();
        this.requestOpen(false);
        return;
      case 'Tab':
        // Commits and lets focus move on; the default action is not prevented.
        this.commit(active, true);
        return;
    }
    if (TypeAhead.isTypeAheadKey(event)) this.setActive(this.typeAheadMatch(event, active));
  };

  /** Focus leaving an open select commits the active option (decision K). */
  private readonly handleBlur = (): void => {
    if (this.open) this.commit(this.activeIndex, true);
  };

  /** Clicking the trigger opens on the current value, or closes without committing. */
  private readonly handleTriggerClick = (): void => {
    if (this.cannotOpen) return;
    if (this.open) this.requestOpen(false);
    else this.openAt(this.initialActiveIndex());
  };

  /** Clicking an enabled option commits it; a disabled option does nothing. */
  private handleOptionClick(index: number): void {
    if (this.options[index]?.disabled) return;
    this.commit(index, false);
  }

  /** Keeps focus on the trigger when the list is clicked (spec, Focus rules). */
  private readonly handleListboxMousedown = (event: MouseEvent): void => {
    event.preventDefault();
  };

  /** The visible label focuses the select without opening it, like a native label. */
  private readonly handleLabelClick = (): void => {
    this.trigger?.focus();
  };

  override render() {
    const options = this.options;
    const selectedIndex = this.selectedIndex;
    const active = this.open ? this.activeIndex : -1;
    const disabled = this.isDisabled;
    const labeled = this.hasLabel || Boolean(this.label);
    return html`
      <div part="base">
        <label part="label" id="label" ?hidden=${!labeled} @click=${this.handleLabelClick}
          ><slot name="label" @slotchange=${this.handleSlotChange}>${this.label ?? ''}</slot></label
        >
        <div
          part="trigger"
          id="trigger"
          role="combobox"
          tabindex=${disabled ? nothing : '0'}
          aria-labelledby=${labeled ? 'label' : nothing}
          aria-controls="listbox"
          aria-expanded=${this.open ? 'true' : 'false'}
          aria-haspopup="listbox"
          aria-activedescendant=${active >= 0 ? `option-${active}` : nothing}
          aria-disabled=${disabled ? 'true' : nothing}
          aria-required=${this.required ? 'true' : nothing}
          @keydown=${this.handleKeydown}
          @click=${this.handleTriggerClick}
          @blur=${this.handleBlur}
        >
          <span part="value">${selectedIndex >= 0 ? optionText(options[selectedIndex]) : ''}</span>
          <span part="icon" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M4 6l4 4 4-4" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
        </div>
        <div
          part="listbox"
          id="listbox"
          role="listbox"
          popover="manual"
          data-placement="block-end"
          data-align="start"
          data-match-anchor-width
          data-scroll
          @mousedown=${this.handleListboxMousedown}
          aria-labelledby=${labeled ? 'label' : nothing}
        >
          ${options.map((option, i) => {
            const parts = [
              'option',
              i === active ? 'option-active' : '',
              i === selectedIndex ? 'option-selected' : '',
              option.disabled ? 'option-disabled' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return html`<div
              part=${parts}
              id="option-${i}"
              role="option"
              aria-selected=${i === active ? 'true' : 'false'}
              aria-disabled=${option.disabled ? 'true' : nothing}
              @click=${() => this.handleOptionClick(i)}
            >
              ${optionText(option)}
            </div>`;
          })}
        </div>
        <div part="hint" ?hidden=${!this.hasHint}>
          <slot name="hint" @slotchange=${this.handleSlotChange}>${this.hint ?? ''}</slot>
        </div>
        ${this.renderError()}
        <slot hidden @slotchange=${this.handleOptionsSlotChange}></slot>
        <select hidden tabindex="-1" aria-hidden="true">
          ${options.map((option) => html`<option .value=${option.value}></option>`)}
        </select>
      </div>
    `;
  }

  /**
   * Browsers do not scroll to an `aria-activedescendant` target, so the active option is
   * scrolled into view when it changes (spec, Focus rules).
   */
  private scrollActiveIntoView(): void {
    if (!this.open || this.activeIndex < 0) {
      this.scrolledIndex = -1;
      return;
    }
    if (this.activeIndex === this.scrolledIndex) return;
    this.scrolledIndex = this.activeIndex;
    scrollOptionIntoView(this.renderRoot.querySelector(`#option-${this.activeIndex}`));
  }

  /** Shows or hides the popover to match `open`; the trigger is its anchor (spec, J and P). */
  private syncPopover(): void {
    const listbox = this.listbox;
    const trigger = this.trigger;
    if (!listbox || !trigger) return;
    if (this.open && this.isConnected) showAnchored(listbox, trigger);
    else hideAnchored(listbox);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-select': StaSelect;
  }
}
