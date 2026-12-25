import { LitElement, html, nothing } from 'lit';
import type { PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { customElement } from '../../internal/define.js';
import { FormControlMixin } from '../../internal/form-control.js';
import type { FormValue } from '../../internal/form-control.js';
import { FieldMixin, ReadOnlyMixin } from '../../internal/field.js';
import { OpenContractMixin } from '../../internal/open-contract.js';
import { variantConverter } from '../../internal/variant.js';
import { LocalizeController } from '../../internal/localize.js';
import { formatNumber } from '../../internal/format.js';
import { ariaTarget } from '../../internal/describedby-controller.js';
import { anchoredPopupStyles, hideAnchored, showAnchored } from '../../internal/anchored-popup.js';
import { fieldMessageStyles } from '../../internal/field.styles.js';
import { actAfterClick } from '../../internal/activation.js';
import { iconTemplate } from '../../internal/icons.js';
import { deepActiveElement } from '../../internal/roving-tabindex.js';
import { rangeKeyDelta } from '../../internal/range.js';
import {
  blocksImplicitSubmission,
  clickDefaultButton,
  whenKeyUnhandled,
} from '../../internal/text-field.js';
import {
  colorKey,
  contrastRatio,
  formatColor,
  hsvToRgb,
  luminance,
  parseColor,
  rgbToHsv,
  type Hsv,
  type Rgba,
} from '../../internal/color.js';
import { OPTION_CHANGE_EVENT, optionText } from '../select/option.js';
import '../select/option.js';
import { styles } from './color-picker.styles.js';

/** The ways a color picker writes its value (color-picker.spec.md, API). */
export const COLOR_PICKER_FORMATS = ['hex', 'rgb', 'hsl', 'oklch'] as const;

/** `hex` (default, `#rrggbb`), `rgb`, `hsl`, or `oklch`. */
export type StaColorPickerFormat = (typeof COLOR_PICKER_FORMATS)[number];

/** Which of the picker's sliders a value text is for (`valueFormatter`). */
export type StaColorPickerAxis = 'saturation' | 'brightness' | 'hue' | 'alpha';

/** The value when none is given, as a native color input (decision E). */
const DEFAULT_COLOR = '#000000';
const BLACK: Rgba = { r: 0, g: 0, b: 0, a: 1 };

/** Warnings already given on this page, so each is logged once. */
const warned = new Set<string>();
function warnOnce(key: string, message: string): void {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(message);
}

/** Forgets which warnings were given. Tests only. */
export function resetColorPickerWarnings(): void {
  warned.clear();
}

/**
 * Dispatches the host's native-shaped `input` (bubbles, composed) or `change` (bubbles, not
 * composed) after a user change (decision G). A module function, so the manifest analyzer records
 * no unnamed event; the events are documented with `@fires`.
 */
function dispatchFormEvent(host: HTMLElement, type: 'input' | 'change'): void {
  host.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
}

/** The parent of `node` across shadow boundaries (a shadow root's parent is its host). */
function composedParent(node: Node): Node | null {
  return node.parentNode instanceof ShadowRoot ? node.parentNode.host : node.parentNode;
}

/** Whether `inner` is `outer` or inside it, across shadow boundaries. */
function composedContains(outer: Node, inner: Node | null): boolean {
  for (let n: Node | null = inner; n; n = composedParent(n)) if (n === outer) return true;
  return false;
}

/** A color as CSS text for the styles (the drawn swatches, thumbs, and tracks). */
const cssColor = (color: Rgba): string => formatColor(color, 'rgb', true);

/** Whether a check mark on `color` (over white, where translucent) is drawn dark, for contrast. */
function darkMark(color: Rgba): boolean {
  const over = (c: number) => c * color.a + (1 - color.a);
  const lum = luminance({ r: over(color.r), g: over(color.g), b: over(color.b) });
  // The dark mark is --sta-color-gray-950, #18191c.
  const dark = luminance({ r: 0x18 / 255, g: 0x19 / 255, b: 0x1c / 255 });
  return contrastRatio(lum, dark) >= contrastRatio(lum, 1);
}

const hasModifier = (event: KeyboardEvent | MouseEvent) =>
  event.altKey || event.ctrlKey || event.metaKey;

/** The color for a value with a warning for one that doesn't parse (decision E). */
function sanitize(text: string): Rgba {
  const color = parseColor(text);
  if (color) return color;
  warnOnce(
    `value:${text}`,
    `sta-color-picker: "${text}" is not a color it reads, so it uses #000000. Use hex, rgb(), hsl(), hwb(), oklch(), or a color name.`,
  );
  return BLACK;
}

/**
 * Chooses a color, optionally with opacity, by dragging, keys, typing, or a preset swatch. The
 * typed value is always visible in a text field; the controls (a saturation and brightness area,
 * hue and opacity sliders, swatches, and an eyedropper) open in a panel from a button inside the
 * field, or sit in place with `inline`. The value is never empty and is submitted with its form.
 *
 * Swatches are `sta-option` children, each with a `value` and its name as content:
 * `<sta-option value="#1e40af">Brand blue</sta-option>`.
 *
 * @summary Color picker. Spec: src/components/color-picker/color-picker.spec.md
 *
 * @slot label - Visible label, for markup; wins over the `label` attribute.
 * @slot hint - For markup; wins over the `hint` attribute. Describes the field.
 *
 * @attr {string} value - The starting color (`defaultValue`), restored on form reset. Default `#000000`.
 * @attr {'hex' | 'rgb' | 'hsl' | 'oklch'} format - How the value is written, shown, and submitted. Other values read as `hex`.
 * @attr {boolean} alpha - Adds the opacity slider, and the value keeps its transparency.
 * @attr {boolean} inline - Shows the controls in place instead of in a panel opened from the field's button.
 * @attr {boolean} open - Whether the panel is shown. Ignored with `inline`.
 * @attr {boolean} eyedropper - Shows a button that picks a color from the screen, where the browser can.
 * @attr {string} label - The visible label as plain text; the `label` slot wins over it, for markup.
 * @attr {boolean} hide-label - Hides the label visually; it stays the accessible name.
 * @attr {string} hint - The hint as plain text; the `hint` slot wins over it, for markup. Describes the field.
 * @attr {string} error - An author's error message: shown under the hint, read with the field; the form won't submit while it is set.
 * @attr {string} trigger-label - Name of the button that opens the panel, after the label. Default: the locale's `chooseColor` term ("Choose color" in English).
 * @attr {string} saturation-label - Name of the area's horizontal slider, after the label. Default: the locale's `colorSaturation` term ("Saturation").
 * @attr {string} brightness-label - Name of the area's vertical slider, after the label. Default: the locale's `colorBrightness` term ("Brightness").
 * @attr {string} hue-label - Name of the hue slider, after the label. Default: the locale's `colorHue` term ("Hue").
 * @attr {string} alpha-label - Name of the opacity slider, after the label. Default: the locale's `colorOpacity` term ("Opacity").
 * @attr {string} swatches-label - Name of the swatch group, after the label. Default: the locale's `colorSwatches` term ("Swatches").
 * @attr {string} eyedropper-label - Name of the eyedropper button. Default: the locale's `pickFromScreen` term ("Pick a color from the screen").
 * @attr {string} invalid-message - Message for typed text that isn't a color. Default: the locale's `colorInvalid` term ("Enter a color, such as #1e40af").
 * @omit required
 * @attr {string} name - Form field name. Nothing is submitted while it is empty.
 * @attr {boolean} disabled - Disables every part: out of the tab order, not changeable, not submitted.
 * @attr {boolean} readonly - Focusable and submitted, but the color can't change and the panel doesn't open.
 * @prop {HTMLFormElement | null} form - The owning form, or `null`.
 * @prop {(value: number, axis: StaColorPickerAxis) => string} valueFormatter - Words read for a slider's value (a percentage, or degrees for hue). Default: the page's number format.
 *
 * @fires {Event} input - The user changed the color: each step of a drag or key, a swatch, an eyedropper result, or a typed value committed.
 * @fires {Event} change - The user committed a color. Native-shaped `Event` (bubbles, not composed).
 * @fires {CustomEvent<StaOpenEventDetail>} sta-before-open - The button was activated while closed. Cancelable.
 * @fires {CustomEvent<StaOpenEventDetail>} sta-open - The panel is shown and focus is in it.
 * @fires {CustomEvent<StaOpenEventDetail>} sta-before-close - The panel is about to close. Cancelable, except when focus is already leaving.
 * @fires {CustomEvent<StaOpenEventDetail>} sta-close - The panel is hidden and focus has moved.
 *
 * @csspart base - Root: a group named by the label with `inline`, else the label, field, and panel.
 * @csspart label - The visible label.
 * @csspart field - The text field holding the typed value.
 * @csspart field-box - Popup only: the bordered box around the field and the trigger; draws the field's focus ring.
 * @csspart trigger - The button inside the field that opens the panel; shows the current color.
 * @csspart trigger-swatch - The current color inside the button, over a checkerboard.
 * @csspart panel - The panel holding the controls (not with `inline`).
 * @csspart area - The saturation and brightness surface.
 * @csspart area-thumb - The area's thumb; draws its focus ring.
 * @csspart saturation - The area's saturation range (transparent).
 * @csspart brightness - The area's brightness range (transparent).
 * @csspart hue - The hue slider.
 * @csspart alpha - The opacity slider, with `alpha`.
 * @csspart swatches - The group of swatches.
 * @csspart swatch - One swatch.
 * @csspart eyedropper - The eyedropper button, with `eyedropper` where the browser has one.
 * @csspart hint - The hint text, around the `hint` slot.
 * @csspart error - The error message with its icon; shown only while there is an error.
 * @csspart error-icon - The error's icon, so the error is not shown by color alone.
 *
 * @cssprop --sta-color-picker-area-inline-size - The area's width, and the inline picker's. Falls back to `--sta-size-color-area` (15rem); never wider than the container.
 * @cssprop --sta-color-picker-area-block-size - The area's height. Falls back to `--sta-size-color-area-block` (10rem).
 * @cssprop --sta-color-picker-area-radius - The area's corners. Falls back to `--sta-radius-box`.
 * @cssprop --sta-color-picker-thumb-size - The area's, hue's, and opacity's thumbs. Falls back to `--sta-control-size`.
 * @cssprop --sta-color-picker-thumb-inner-color - The thumbs' inner ring, and the check mark on dark swatches. Falls back to `--sta-color-gray-0`.
 * @cssprop --sta-color-picker-thumb-outer-color - The thumbs' outer edge, and the check mark on light swatches. Falls back to `--sta-color-gray-950`.
 * @cssprop --sta-color-picker-track-size - The hue and opacity tracks' thickness. Falls back to `--sta-space-3`.
 * @cssprop --sta-color-picker-track-border-color - The edges of the area, the tracks, and the button's swatch. Falls back to `--sta-color-border`.
 * @cssprop --sta-color-picker-checker-light - The checkerboard under translucent colors, light squares. Falls back to `--sta-color-gray-0`.
 * @cssprop --sta-color-picker-checker-dark - The checkerboard's dark squares. Falls back to `--sta-color-gray-200`.
 * @cssprop --sta-color-picker-checker-size - One checkerboard square. Falls back to `--sta-space-2`.
 * @cssprop --sta-color-picker-swatch-size - A swatch's size; keep it 24px or more. Falls back to `--sta-size-control-sm`.
 * @cssprop --sta-color-picker-swatch-radius - A swatch's corners, and the button's swatch. Falls back to `--sta-radius-sm`.
 * @cssprop --sta-color-picker-swatch-border-color - A swatch's edge. Falls back to `--sta-color-border`.
 * @cssprop --sta-color-picker-swatch-checked-color - The ring around the checked swatch. Falls back to `--sta-color-action-bg`.
 * @cssprop --sta-color-picker-gap - Space between the picker's rows. Falls back to `--sta-space-3`.
 * @cssprop --sta-color-picker-panel-padding - The panel's padding. Falls back to `--sta-space-4`.
 * @cssprop --sta-color-picker-panel-bg - The panel's background. Falls back to `--sta-popover-bg`, then `--sta-color-surface-raised`.
 * @cssprop --sta-color-picker-panel-border-color - The panel's edge. Falls back to `--sta-popover-border-color`, then `--sta-color-border`.
 * @cssprop --sta-color-picker-panel-radius - The panel's corners. Falls back to `--sta-popover-radius`, then `--sta-radius-popup`.
 * @cssprop --sta-color-picker-panel-shadow - The panel's shadow. Falls back to `--sta-popover-shadow`, then `--sta-shadow-raised`.
 * @cssprop --sta-color-picker-hint-fg - Hint text. Falls back to `--sta-color-text-subtle`.
 * @cssprop --sta-color-picker-error-fg - Error text and icon. Falls back to `--sta-color-danger-icon`.
 * @cssprop --sta-color-picker-focus-ring-color - Focus rings. Falls back to `--sta-focus-ring-color`.
 * @cssprop --sta-color-picker-focus-ring-width - Focus ring width. Falls back to `--sta-focus-ring-width`.
 * @cssprop --sta-color-picker-focus-ring-offset - Focus ring offset. Falls back to `--sta-focus-ring-offset`.
 *
 * The field reads Input's tokens (`--sta-input-fg`, `--sta-input-bg`, `--sta-input-border-color`, `--sta-input-radius`, and the rest), so a page that themes Input themes this field.
 */
@customElement('sta-color-picker')
export class StaColorPicker extends ReadOnlyMixin(
  FieldMixin(OpenContractMixin(FormControlMixin(LitElement))),
) {
  static override styles = [anchoredPopupStyles, fieldMessageStyles, styles];

  /** The starting color (the `value` attribute), restored on form reset. */
  @property({ attribute: 'value', reflect: true, useDefault: true })
  defaultValue = DEFAULT_COLOR;

  /** How the value is written, shown in the field, and submitted. Other values read as `hex`. */
  @property({
    reflect: true,
    useDefault: true,
    converter: variantConverter('sta-color-picker', COLOR_PICKER_FORMATS, 'hex', 'format'),
  })
  format: StaColorPickerFormat = 'hex';

  /** Adds the opacity slider; the value keeps its transparency. */
  @property({ type: Boolean, reflect: true }) alpha = false;

  /** Shows the controls in place instead of in a panel. */
  @property({ type: Boolean, reflect: true }) inline = false;

  /** Shows the eyedropper button where the browser has one. */
  @property({ type: Boolean, reflect: true }) eyedropper = false;

  /** Name of the trigger, after the label. Default: the locale's `chooseColor` term ("Choose color"). */
  @property({ attribute: 'trigger-label' }) triggerLabel?: string;

  /** Name of the area's horizontal slider. Default: the locale's `colorSaturation` term ("Saturation"). */
  @property({ attribute: 'saturation-label' }) saturationLabel?: string;

  /** Name of the area's vertical slider. Default: the locale's `colorBrightness` term ("Brightness"). */
  @property({ attribute: 'brightness-label' }) brightnessLabel?: string;

  /** Name of the hue slider. Default: the locale's `colorHue` term ("Hue"). */
  @property({ attribute: 'hue-label' }) hueLabel?: string;

  /** Name of the opacity slider. Default: the locale's `colorOpacity` term ("Opacity"). */
  @property({ attribute: 'alpha-label' }) alphaLabel?: string;

  /** Name of the swatch group. Default: the locale's `colorSwatches` term ("Swatches"). */
  @property({ attribute: 'swatches-label' }) swatchesLabel?: string;

  /** Name of the eyedropper button. Default: the locale's `pickFromScreen` term. */
  @property({ attribute: 'eyedropper-label' }) eyedropperLabel?: string;

  /** Message for typed text that isn't a color. Default: the locale's `colorInvalid` term. */
  @property({ attribute: 'invalid-message' }) invalidMessage?: string;

  /** Words read for a slider's value. Default: a percentage, or degrees for hue, in the page's language. */
  @property({ attribute: false }) valueFormatter?: (
    value: number,
    axis: StaColorPickerAxis,
  ) => string;

  // `label`, `hint`, `hide-label`, `error`, and the user-invalid rule come from FieldMixin, and
  // `readonly` from ReadOnlyMixin (src/internal/field.ts). Its `required` does nothing here: the
  // value is never empty (decision E), so it is left out of the docs (`@omit`). `open`, `show()`,
  // `hide()`, and `toggle()` come from OpenContractMixin.

  private readonly localize = new LocalizeController(this);

  /** The color set by the user or by code; until then the color follows `defaultValue`. */
  private colorValue: Rgba = BLACK;
  private dirty = false;

  /** The HSV the area and hue show. Kept apart from the color, so a gray keeps its hue. */
  private hsv: Hsv = { h: 0, s: 0, v: 0 };
  /** The 8-bit color `hsv` was last derived from or written to. */
  private hsvKey = '';

  /** Text typed in the field and not yet committed, or `null`. */
  private typed: string | null = null;

  /** The swatches' `sta-option` children, read in `willUpdate`. */
  private options: HTMLElement[] = [];

  private readonly observer = new MutationObserver(() => this.requestUpdate());
  private eyedropperAbort?: AbortController;

  /** The live color, written in `format`. Setting it fires no events. */
  get value(): string {
    return formatColor(this.currentColor, this.format, this.alpha);
  }
  set value(value: string) {
    const old = this.value;
    this.colorValue = sanitize(
      value === null || value === undefined ? DEFAULT_COLOR : String(value),
    );
    this.dirty = true;
    this.typed = null;
    this.requestUpdate('value', old);
  }

  /** The current color, with its alpha dropped unless `alpha` is set. */
  private get currentColor(): Rgba {
    const color = this.dirty ? this.colorValue : (parseColor(this.defaultValue) ?? BLACK);
    return this.alpha ? color : { ...color, a: 1 };
  }

  private get field(): HTMLInputElement | null {
    return this.renderRoot?.querySelector<HTMLInputElement>('[part="field"]') ?? null;
  }

  private get trigger(): HTMLButtonElement | null {
    return this.renderRoot?.querySelector<HTMLButtonElement>('[part="trigger"]') ?? null;
  }

  private get panel(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('[part="panel"]') ?? null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // It reads its sta-option children (CLAUDE.md section 5, child upgrade order).
    customElements.upgrade(this);
    this.observer.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['value', 'disabled'],
    });
    this.addEventListener(OPTION_CHANGE_EVENT, this.handleOptionChange);
    this.addEventListener('click', this.handleHostClick);
    // Reconnected while open: removing the element hid its popover, and Lit doesn't render again
    // on its own, so render to show it again; the press-outside listener comes back too.
    if (this.hasUpdated && this.open && !this.inline) {
      this.watchWhileOpen();
      this.requestUpdate();
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.observer.disconnect();
    this.removeEventListener(OPTION_CHANGE_EVENT, this.handleOptionChange);
    this.eyedropperAbort?.abort();
    this.stopWatchingWhileOpen();
    this.drag = null;
  }

  /**
   * A click aimed at the host itself (an external `<label for>`, `host.click()`) focuses the field,
   * as a native text field's label does (Radio Group's rule). Clicks inside are left alone.
   */
  private readonly handleHostClick = (event: MouseEvent): void => {
    if (event.composedPath()[0] !== this || this.isDisabled) return;
    this.focus();
  };

  /** Removes focus from whichever part has it (the field, a slider, a swatch, a button). */
  override blur(): void {
    const active = this.shadowRoot?.activeElement;
    if (active instanceof HTMLElement) active.blur();
  }

  /** Focuses the text field, in both layouts (Focus rules). */
  override focus(options?: FocusOptions): void {
    this.field?.focus(options);
  }

  /** @internal The element a `<sta-tooltip>` describes: the field. */
  [ariaTarget](): Element | null {
    return this.field;
  }

  /** Opens without events; never with `inline`, or while disabled or read-only. */
  override show(): void {
    if (!this.inline && !this.isDisabled && !this.readOnly) super.show();
  }

  /** Toggles without events; stays closed with `inline`, or while disabled or read-only. */
  override toggle(force?: boolean): boolean {
    return this.inline || this.isDisabled || this.readOnly ? false : super.toggle(force);
  }

  /** @internal Form reset: the default color, the typed text dropped, user validity cleared. */
  override formResetCallback(): void {
    super.formResetCallback();
    this.dirty = false;
    this.colorValue = BLACK;
    this.typed = null;
    this.requestUpdate();
  }

  /** @internal Restores a saved value (back/forward, session restore); one that doesn't parse is ignored. */
  override formStateRestoreCallback(state: File | string | FormData | null): void {
    if (typeof state === 'string' && parseColor(state)) this.value = state;
  }

  /** The color, always submitted while the control has a name (decision E). */
  protected override formValue(): FormValue {
    const value = this.value;
    return { value, state: value };
  }

  /** The field: the browser's messages and the `error` point at it. */
  protected override validationTarget(): HTMLInputElement | null {
    const field = this.field;
    if (!field) return null;
    field.readOnly = this.readOnly;
    field.disabled = this.isDisabled;
    return field;
  }

  /** Typed text that isn't a color is `badInput` (decision F), unless something else is wrong. */
  protected override syncFormState(): void {
    super.syncFormState();
    const field = this.field;
    if (!field || this.typed === null || this.isDisabled || this.readOnly) return;
    if (!this.internals.validity.valid || parseColor(this.typed)) return;
    this.internals.setValidity(
      { badInput: true },
      this.invalidMessage ?? this.localize.term('colorInvalid'),
      field,
    );
  }

  /** The field's native `readonly` says read-only; the ranges and swatches carry `aria-readonly`. */
  protected override applyReadOnly(): void {}

  /** The field carries the name, the description, and `aria-invalid`. */
  protected override get describedControl(): HTMLElement | null {
    return this.field;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    this.options = [...this.children].filter((child) => {
      if (child.localName === 'sta-option') return true;
      const slot = child.getAttribute('slot');
      if (slot !== 'label' && slot !== 'hint') {
        warnOnce(
          'children',
          'sta-color-picker: only sta-option children (swatches) and label and hint slots are used; other content is ignored.',
        );
      }
      return false;
    }) as HTMLElement[];
    // `alpha` off drops the alpha (spec, Lifecycle): a value set by the user or in code is
    // opaque from now on. Until a value is set, the `value` attribute stays the default as written.
    if (changed.has('alpha') && !this.alpha && this.dirty && this.colorValue.a < 1) {
      this.colorValue = { ...this.colorValue, a: 1 };
    }
    if (this.inline && this.open) this.open = false;
    // Focus rules: focus on a part that is about to be removed or hidden moves to its target in
    // `updated` (CLAUDE.md 3.5). Read here, before the render removes it.
    const active = deepActiveElement();
    const inside = (name: string) => {
      const el = this.renderRoot?.querySelector(`[part="${name}"]`);
      return Boolean(el && active && composedContains(el, active));
    };
    if (changed.has('inline') && changed.get('inline') !== undefined && inside('base')) {
      // The whole template changes: the field is in both layouts.
      this.focusAfterUpdate = 'field';
    } else if (
      changed.has('open') &&
      !this.open &&
      this.closeCause !== 'focus' &&
      inside('panel')
    ) {
      this.focusAfterUpdate = this.closeCause === 'outside' ? 'after-press' : 'trigger';
    } else if (this.options.length === 0 && inside('swatches')) {
      this.focusAfterUpdate = 'field';
    } else if (changed.has('alpha') && !this.alpha && inside('alpha'))
      this.focusAfterUpdate = 'field';
    else if (changed.has('eyedropper') && !this.eyedropper && inside('eyedropper')) {
      this.focusAfterUpdate = 'field';
    }
    if (changed.has('defaultValue') && !parseColor(this.defaultValue)) sanitize(this.defaultValue);
    // The area and hue follow the color unless the user moved them to it (spec, round trips).
    // Keyed on the opaque color: changing only the opacity leaves the area and hue alone.
    const key = colorKey({ ...this.currentColor, a: 1 });
    if (key !== this.hsvKey) {
      const { r, g, b } = this.currentColor;
      this.hsv = rgbToHsv(r, g, b, this.hsv.h, this.hsv.s);
      this.hsvKey = key;
    }
    const contrast = contrastRatio(luminance(this.currentColor), 1);
    this.setCustomState('light', contrast < 4.5);
    this.setCustomState('dark', contrast >= 4.5);
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const panel = this.panel;
    const trigger = this.trigger;
    if (panel && trigger) {
      if (this.open) showAnchored(panel, trigger);
      else hideAnchored(panel);
    }
    if (changed.has('open')) {
      if (this.open && !this.inline) this.watchWhileOpen();
      else this.stopWatchingWhileOpen();
    }
    const target = this.focusAfterUpdate;
    this.focusAfterUpdate = null;
    if (target === 'trigger') this.trigger?.focus();
    else if (target === 'field') this.field?.focus();
    else if (target === 'after-press') {
      // The press's own focus change runs after `pointerdown` (as `mousedown`'s default): a
      // focusable element pressed keeps focus; otherwise it goes back to the trigger (Popover).
      setTimeout(() => {
        const now = deepActiveElement();
        if (this.open) return;
        if (!now || now === document.body || composedContains(this, now)) this.trigger?.focus();
      });
    }
    if (!this.hasLabel && !this.label) {
      warnOnce(
        'label',
        'sta-color-picker: it has no label, so its field and sliders have no name. Set label, or put the label in the "label" slot.',
      );
    }
  }

  /**
   * Why the panel is closing, while a user close renders: focus leaving keeps focus where it
   * went; a press outside lets the press decide (Focus rules).
   */
  private closeCause: 'focus' | 'outside' | null = null;

  /** Where focus goes after this update, when the focused part is removed or hidden. */
  private focusAfterUpdate: 'trigger' | 'field' | 'after-press' | null = null;

  /** @internal Enter in the field takes part in implicit submission, as a native text field. */
  get [blocksImplicitSubmission](): boolean {
    return true;
  }

  private watchWhileOpen(): void {
    document.addEventListener('pointerdown', this.handleDocumentPointerDown, { capture: true });
  }

  private stopWatchingWhileOpen(): void {
    document.removeEventListener('pointerdown', this.handleDocumentPointerDown, {
      capture: true,
    });
  }

  /** Opens the panel for the user; focus moves to the area before `sta-open` (Focus rules). */
  private userOpen(): void {
    this.requestOpen(true, true, () => this.area('saturation')?.focus());
  }

  /** Closes the panel for the user; focus inside it moves to the trigger (`willUpdate`). */
  private userClose(cancelable = true, cause: 'focus' | 'outside' | null = null): void {
    this.closeCause = cause;
    try {
      this.requestOpen(false, cancelable);
    } finally {
      this.closeCause = null;
    }
  }

  /** A press outside the picker closes the panel (Popover's rule). */
  private readonly handleDocumentPointerDown = (event: PointerEvent): void => {
    if (!this.open || event.composedPath().includes(this)) return;
    this.userClose(true, 'outside');
  };

  /**
   * Focus leaving the picker closes the panel; a move to the field or trigger doesn't. Only a
   * move to a known element counts (Popover's rule): `relatedTarget` is null when the window
   * loses focus or a press lands on something that takes no focus, which the press rule handles.
   * Not cancelable: focus is already leaving (as Select).
   */
  private readonly handleFocusOut = (event: FocusEvent): void => {
    if (!this.open) return;
    const next = event.relatedTarget as Node | null;
    if (!next || composedContains(this, next)) return;
    this.userClose(false, 'focus');
  };

  /**
   * Escape anywhere in the picker closes an open panel; consumed only while open and only if
   * nothing inside used it first, so a dialog around stays open (Select's rule).
   */
  private readonly handleBaseKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.open || event.defaultPrevented) return;
    if (hasModifier(event) || event.shiftKey) return;
    event.preventDefault();
    event.stopPropagation();
    // Focus goes to the trigger when it was in the panel (willUpdate) or on the trigger.
    this.userClose();
  };

  /** The area's range for `axis`. */
  private area(axis: 'saturation' | 'brightness'): HTMLInputElement | null {
    return this.renderRoot?.querySelector<HTMLInputElement>(`[part="${axis}"]`) ?? null;
  }

  /**
   * Sets a range as a native key would: its value, then its own `input` and `change`, so the
   * rest follows the native path (`handleRangeInput`, `handleRangeChange`). Slider's rule.
   */
  private stepRange(range: HTMLInputElement, next: number): void {
    const max = Number(range.max);
    const value = Math.min(max, Math.max(0, Math.round(next)));
    if (value === Number(range.value)) return;
    range.value = String(value);
    range.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    range.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /**
   * The area's keys (decision C): Left / Right move saturation (mirrored in right-to-left) and Up /
   * Down brightness, focus following the axis; Page keys move the focused axis by 10; Home and End
   * stay native. Read-only: focus still follows the axis, but nothing changes and the key isn't
   * canceled (field parity).
   */
  private readonly handleAreaKeydown = (event: KeyboardEvent): void => {
    if (hasModifier(event) || this.isDisabled) return;
    const range = event.currentTarget as HTMLInputElement;
    const focused = range.dataset.axis as 'saturation' | 'brightness';
    const rtl = getComputedStyle(range).direction === 'rtl';
    const moves: Record<string, ['saturation' | 'brightness', number]> = {
      ArrowRight: ['saturation', rtl ? -1 : 1],
      ArrowLeft: ['saturation', rtl ? 1 : -1],
      ArrowUp: ['brightness', 1],
      ArrowDown: ['brightness', -1],
      PageUp: [focused, 10],
      PageDown: [focused, -10],
    };
    const move = moves[event.key];
    if (!move) return;
    const [axis, delta] = move;
    const target = this.area(axis);
    if (!target) return;
    if (target !== range) {
      target.tabIndex = 0;
      range.tabIndex = -1;
      target.focus();
    }
    // Read-only cancels the change, not the key (field parity): a native change the key makes is
    // put back by the range's input handler.
    if (this.readOnly) return;
    event.preventDefault();
    this.stepRange(target, Number(target.value) + delta);
  };

  /** Focus leaving the area gives its Tab stop back to the saturation range (decision C). */
  private readonly handleAreaFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    const area = event.currentTarget as HTMLElement;
    if (next && area.contains(next)) return;
    const saturation = this.area('saturation');
    const brightness = this.area('brightness');
    if (saturation) saturation.tabIndex = 0;
    if (brightness) brightness.tabIndex = -1;
  };

  /** Hue and opacity: Slider's keys (Page keys by a tenth, Left / Right follow the track). */
  private readonly handleSliderKeydown = (event: KeyboardEvent): void => {
    if (hasModifier(event) || this.isDisabled) return;
    const range = event.currentTarget as HTMLInputElement;
    const max = Number(range.max);
    const delta = rangeKeyDelta(event.key, {
      step: 1,
      pageStep: Math.round((max + 1) / 10),
      rightToLeft: getComputedStyle(range).direction === 'rtl',
    });
    if (delta === null) return;
    if (this.readOnly) return;
    event.preventDefault();
    this.stepRange(range, Number(range.value) + delta);
  };

  /** The drag in progress on the area, or `null`. */
  private drag: { pointerId: number } | null = null;

  /**
   * A press on the area focuses it and moves both axes to the point; dragging follows the
   * pointer; release fires `change` (Focus rules; Multi-Thumb Slider's rule for WebKit, which
   * doesn't focus a range on click). Read-only: focus only.
   */
  private readonly handleAreaPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0 || this.isDisabled || hasModifier(event)) return;
    const area = event.currentTarget as HTMLElement;
    event.preventDefault();
    const saturation = this.area('saturation');
    saturation?.focus();
    if (this.readOnly) return;
    try {
      area.setPointerCapture(event.pointerId);
    } catch {
      // A pointer made by script isn't active (CLAUDE.md section 5, pointer capture).
    }
    this.drag = { pointerId: event.pointerId };
    this.moveToPointer(area, event);
  };

  private readonly handleAreaPointerMove = (event: PointerEvent): void => {
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    this.moveToPointer(event.currentTarget as HTMLElement, event);
  };

  private readonly handleAreaPointerUp = (event: PointerEvent): void => {
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    this.drag = null;
    this.fireChange();
  };

  /** Sets saturation and brightness from the pointer's place on the area (mirrored in RTL). */
  private moveToPointer(area: HTMLElement, event: PointerEvent): void {
    const rect = area.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const clamp = (n: number) => Math.min(1, Math.max(0, n));
    let x = clamp((event.clientX - rect.left) / rect.width);
    if (getComputedStyle(area).direction === 'rtl') x = 1 - x;
    const y = clamp((event.clientY - rect.top) / rect.height);
    const hsv = { ...this.hsv, s: Math.round(x * 100) / 100, v: Math.round((1 - y) * 100) / 100 };
    if (hsv.s === this.hsv.s && hsv.v === this.hsv.v) return;
    this.hsv = hsv;
    const [r, g, b] = hsvToRgb(hsv);
    this.commitColor({ r, g, b, a: this.currentColor.a }, { fromHsv: true, commit: false });
  }

  /**
   * The field's keys: Enter commits typed text, or, with nothing to commit, submits as a native
   * text field (implicit submission, decided after page listeners). Escape with uncommitted text
   * puts the value back and is consumed; otherwise it passes on.
   */
  private readonly handleFieldKeydown = (event: KeyboardEvent): void => {
    if (event.isComposing || hasModifier(event)) return;
    if (event.key === 'Enter') {
      if (event.repeat) return;
      if (this.typed !== null) {
        this.commitTyped();
        return;
      }
      whenKeyUnhandled(event, () => this.implicitSubmit());
      return;
    }
    if (event.key === 'Escape' && this.typed !== null) {
      event.preventDefault();
      event.stopPropagation();
      this.typed = null;
      this.requestUpdate();
    }
  };

  /** HTML implicit submission: the default button, else submit when this is the only text field. */
  private implicitSubmit(): void {
    const form = this.form;
    if (!form || clickDefaultButton(form)) return;
    const blocking = [...form.elements].filter(
      (el) =>
        (el as { [blocksImplicitSubmission]?: boolean })[blocksImplicitSubmission] === true ||
        (el instanceof HTMLInputElement &&
          /^(text|search|url|tel|email|password|date|month|week|time|datetime-local|number)$/.test(
            el.type,
          )),
    );
    if (blocking.length === 1) form.requestSubmit();
  }

  /**
   * The swatches' keys (Radio Group's rule, the same in every engine): the arrows move to the
   * next or previous swatch, wrapping, skipping disabled ones, Left / Right following the
   * direction, and pick it by `click()`; read-only moves without picking. Enter clicks the form's
   * default button. Modified keys are left to the engine (read-only cancels a modified arrow,
   * which WebKit would use to check a radio).
   */
  private readonly handleSwatchKeydown = (event: KeyboardEvent): void => {
    const arrow = event.key.startsWith('Arrow');
    if (hasModifier(event) || event.isComposing) {
      if (this.readOnly && arrow) event.preventDefault();
      return;
    }
    const input = event.target as HTMLInputElement;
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
    const inputs = [
      ...this.renderRoot.querySelectorAll<HTMLInputElement>('[part="swatches"] input'),
    ];
    const from = inputs.indexOf(input);
    for (let n = 1; n < inputs.length; n++) {
      const target = inputs[(from + step * n + inputs.length * n) % inputs.length];
      if (target.disabled) continue;
      target.focus();
      if (!this.readOnly) target.click();
      return;
    }
  };

  /** An `input` was fired that no `change` has followed yet (a drag in progress). */
  private changePending = false;

  /**
   * Sets the color from a user action and fires `input` when it changed. `commit` also fires
   * `change` (a swatch, the eyedropper, typed text); a range fires `change` from its own native
   * `change`, at the end of a drag or after a key, and only after an `input` (Slider's rule).
   */
  private commitColor(color: Rgba, { fromHsv = false, commit = true } = {}): void {
    const before = this.value;
    this.colorValue = color;
    this.dirty = true;
    this.typed = null;
    if (fromHsv) this.hsvKey = colorKey({ ...this.currentColor, a: 1 });
    this.userValidity = true;
    this.requestUpdate();
    if (this.value !== before) {
      dispatchFormEvent(this, 'input');
      this.changePending = true;
    }
    if (commit) this.fireChange();
  }

  private fireChange(): void {
    if (!this.changePending) return;
    this.changePending = false;
    dispatchFormEvent(this, 'change');
  }

  private readonly handleRangeChange = (event: Event): void => {
    event.stopPropagation();
    this.fireChange();
  };

  private readonly handleOptionChange = (event: Event): void => {
    // Selectedness means nothing here: the checked swatch follows the color.
    event.stopPropagation();
    this.requestUpdate();
  };

  /** Inner native events stop at the shadow root; the host fires its own (decision G). */
  private readonly stopInner = (event: Event): void => {
    event.stopPropagation();
  };

  private readonly handleRangeInput = (event: Event): void => {
    event.stopPropagation();
    const range = event.target as HTMLInputElement;
    const n = Number(range.value);
    if (this.readOnly) {
      // Read-only cancels the change, not the key (field parity).
      this.requestUpdate();
      return;
    }
    const axis = range.dataset.axis as StaColorPickerAxis;
    if (axis === 'alpha') {
      this.commitColor({ ...this.currentColor, a: n / 100 }, { commit: false });
      return;
    }
    const hsv = { ...this.hsv };
    if (axis === 'saturation') hsv.s = n / 100;
    else if (axis === 'brightness') hsv.v = n / 100;
    else hsv.h = n;
    this.hsv = hsv;
    const [r, g, b] = hsvToRgb(hsv);
    this.commitColor({ r, g, b, a: this.currentColor.a }, { fromHsv: true, commit: false });
  };

  private readonly handleFieldInput = (event: Event): void => {
    event.stopPropagation();
    this.typed = (event.target as HTMLInputElement).value;
  };

  /** The field commits when the user leaves it after an edit (its native `change`). */
  private readonly handleFieldChange = (event: Event): void => {
    event.stopPropagation();
    this.commitTyped();
  };

  /** Commits the typed text: a color sets the value; anything else is kept and shown invalid. */
  private commitTyped(): void {
    if (this.typed === null || this.readOnly) return;
    const color = parseColor(this.typed);
    if (!color) {
      this.userValidity = true;
      this.requestUpdate();
      return;
    }
    this.commitColor(color);
  }

  private readonly handleSwatchClick = (event: MouseEvent): void => {
    // Read-only: the radio's own click is canceled, so it unchecks back (field parity).
    if (this.readOnly) event.preventDefault();
  };

  private readonly handleSwatchChange = (event: Event): void => {
    event.stopPropagation();
    const index = Number((event.target as HTMLInputElement).dataset.index);
    const option = this.options[index];
    const color = option ? parseColor(this.optionValue(option)) : null;
    if (color) this.commitColor(color);
  };

  /** The trigger toggles the panel, after page listeners could cancel its click. */
  private readonly handleTriggerClick = (event: MouseEvent): void => {
    actAfterClick(event, () => {
      if (this.isDisabled || this.readOnly || this.inline) return;
      if (this.open) this.userClose();
      else this.userOpen();
    });
  };

  private readonly handleEyedropperClick = async (): Promise<void> => {
    const EyeDropperClass = (
      window as unknown as {
        EyeDropper?: new () => {
          open(options?: { signal?: AbortSignal }): Promise<{ sRGBHex: string }>;
        };
      }
    ).EyeDropper;
    if (!EyeDropperClass || this.readOnly || this.isDisabled) return;
    this.eyedropperAbort?.abort();
    const abort = new AbortController();
    this.eyedropperAbort = abort;
    try {
      const { sRGBHex } = await new EyeDropperClass().open({ signal: abort.signal });
      const color = parseColor(sRGBHex);
      if (color) this.commitColor({ ...color, a: this.currentColor.a });
    } catch {
      // Escape in the browser's eyedropper, or a disconnect: nothing changes (decision H).
    }
  };

  private optionValue(option: HTMLElement): string {
    return option.getAttribute('value') ?? optionText(option);
  }

  private valueText(value: number, axis: StaColorPickerAxis): string {
    const custom = this.valueFormatter?.(value, axis);
    if (custom !== undefined) return custom;
    return axis === 'hue'
      ? formatNumber(
          value,
          { style: 'unit', unit: 'degree', unitDisplay: 'narrow', maximumFractionDigits: 0 },
          this,
        )
      : formatNumber(value / 100, { style: 'percent', maximumFractionDigits: 0 }, this);
  }

  private renderRange(axis: StaColorPickerAxis, value: number, max: number, labelId: string) {
    const disabled = this.isDisabled;
    return html`<input
      part=${axis}
      type="range"
      data-axis=${axis}
      min="0"
      max=${max}
      step="1"
      .value=${live(String(value))}
      tabindex=${axis === 'brightness' ? '-1' : nothing}
      ?disabled=${disabled}
      aria-labelledby=${`label-text ${labelId}`}
      aria-valuetext=${this.valueText(value, axis)}
      aria-readonly=${this.readOnly && !disabled ? 'true' : nothing}
      @input=${this.handleRangeInput}
      @change=${this.handleRangeChange}
      @keydown=${
        axis === 'saturation' || axis === 'brightness'
          ? this.handleAreaKeydown
          : this.handleSliderKeydown
      }
    />`;
  }

  /** The colors the styles draw from (color-picker.styles.ts), on `base`. */
  private colorStyle(): string {
    const to8 = (c: number) => Math.round(c * 255);
    const [r, g, b] = [this.currentColor.r, this.currentColor.g, this.currentColor.b].map(to8);
    const [hr, hg, hb] = hsvToRgb({ h: this.hsv.h, s: 1, v: 1 }).map(to8);
    return [
      `--_sta-cp-color: ${cssColor(this.currentColor)}`,
      `--_sta-cp-solid: rgb(${r} ${g} ${b})`,
      `--_sta-cp-clear: rgb(${r} ${g} ${b} / 0)`,
      `--_sta-cp-hue: rgb(${hr} ${hg} ${hb})`,
      `--_sta-cp-s: ${Math.round(this.hsv.s * 100) / 100}`,
      `--_sta-cp-v: ${Math.round(this.hsv.v * 100) / 100}`,
    ].join('; ');
  }

  private renderControls() {
    const s = Math.round(this.hsv.s * 100);
    const v = Math.round(this.hsv.v * 100);
    const h = Math.round(this.hsv.h) % 360;
    const a = Math.round(this.currentColor.a * 100);
    return html`<div
        part="area"
        @pointerdown=${this.handleAreaPointerDown}
        @pointermove=${this.handleAreaPointerMove}
        @pointerup=${this.handleAreaPointerUp}
        @pointercancel=${this.handleAreaPointerUp}
        @focusout=${this.handleAreaFocusOut}
      >
        ${this.renderRange('saturation', s, 100, 'saturation-name')}
        ${this.renderRange('brightness', v, 100, 'brightness-name')}
        <div part="area-thumb" aria-hidden="true"></div>
      </div>
      ${this.renderRange('hue', h, 359, 'hue-name')}
      ${this.alpha ? this.renderRange('alpha', a, 100, 'alpha-name') : nothing}`;
  }

  private renderSwatches() {
    if (this.options.length === 0) return nothing;
    const key = colorKey(this.currentColor);
    const disabled = this.isDisabled;
    return html`<fieldset
      part="swatches"
      role="radiogroup"
      aria-labelledby="label-text swatches-name"
      aria-readonly=${this.readOnly && !disabled ? 'true' : nothing}
      ?disabled=${disabled}
    >
      ${this.options.map((option, i) => {
        const color = parseColor(this.optionValue(option));
        const swatchKey = color ? colorKey(this.alpha ? color : { ...color, a: 1 }) : '';
        const mark = color && darkMark(color) ? 'dark' : 'light';
        return html`<label
          part="swatch"
          data-mark=${mark}
          style=${color ? `--_sta-cp-swatch: ${cssColor(color)}` : nothing}
        >
          <input
            type="radio"
            name="swatch"
            data-index=${i}
            .checked=${live(swatchKey === key)}
            ?disabled=${disabled || option.hasAttribute('disabled') || !color}
            @click=${this.handleSwatchClick}
            @input=${this.stopInner}
            @change=${this.handleSwatchChange}
            @keydown=${this.handleSwatchKeydown}
          />${iconTemplate('check')}<span class="visually-hidden">${this.swatchName(option)}</span>
        </label>`;
      })}
    </fieldset>`;
  }

  /** A swatch's name: its text, else its value, with a warning (decision D). */
  private swatchName(option: HTMLElement): string {
    const text = optionText(option).trim();
    if (text) return text;
    warnOnce(
      'swatch-name',
      'sta-color-picker: a sta-option has no text, so its swatch is named by its value. Give each swatch a name people know it by.',
    );
    return this.optionValue(option);
  }

  private renderEyedropper() {
    if (!this.eyedropper || !('EyeDropper' in window)) return nothing;
    return html`<button
      part="eyedropper"
      type="button"
      aria-label=${this.eyedropperLabel ?? this.localize.term('pickFromScreen')}
      ?disabled=${this.isDisabled}
      @click=${this.handleEyedropperClick}
    >
      ${iconTemplate('eyedropper')}
    </button>`;
  }

  private renderField() {
    const disabled = this.isDisabled;
    return html`<input
      part="field"
      id="field"
      type="text"
      dir="ltr"
      autocomplete="off"
      spellcheck="false"
      .value=${live(this.typed ?? this.value)}
      ?readonly=${this.readOnly}
      ?disabled=${disabled}
      aria-labelledby="label-text"
      @input=${this.handleFieldInput}
      @change=${this.handleFieldChange}
      @keydown=${this.handleFieldKeydown}
    />`;
  }

  /** Words that name the parts after the label, hidden and referenced by `aria-labelledby`. */
  private renderNames() {
    const term = this.localize.term.bind(this.localize);
    return html`<span hidden id="trigger-name">${this.triggerLabel ?? term('chooseColor')}</span>
      <span hidden id="saturation-name">${this.saturationLabel ?? term('colorSaturation')}</span>
      <span hidden id="brightness-name">${this.brightnessLabel ?? term('colorBrightness')}</span>
      <span hidden id="hue-name">${this.hueLabel ?? term('colorHue')}</span>
      <span hidden id="alpha-name">${this.alphaLabel ?? term('colorOpacity')}</span>
      <span hidden id="swatches-name">${this.swatchesLabel ?? term('colorSwatches')}</span>`;
  }

  private renderLabelText() {
    return html`<span id="label-text" class=${this.hideLabel ? 'visually-hidden' : ''}
      ><slot name="label" @slotchange=${this.handleSlotChange}>${this.label ?? ''}</slot></span
    >`;
  }

  private renderMessages() {
    return html`<div part="hint" id="hint" ?hidden=${!this.hasHint}>
        <slot name="hint" @slotchange=${this.handleSlotChange}>${this.hint ?? ''}</slot>
      </div>
      ${this.renderError()}`;
  }

  protected override render() {
    const disabled = this.isDisabled;
    if (this.inline) {
      return html`<fieldset part="base" style=${this.colorStyle()} ?disabled=${disabled}>
        <legend part="label">${this.renderLabelText()}</legend>
        ${this.renderNames()} ${this.renderControls()} ${this.renderField()}
        ${this.renderMessages()} ${this.renderSwatches()} ${this.renderEyedropper()}
      </fieldset>`;
    }
    return html`<div
      part="base"
      style=${this.colorStyle()}
      @keydown=${this.handleBaseKeydown}
      @focusout=${this.handleFocusOut}
    >
      <label part="label" for="field">${this.renderLabelText()}</label>
      ${this.renderNames()}
      <div part="field-box">
        ${this.renderField()}
        <button
          part="trigger"
          type="button"
          aria-haspopup="dialog"
          aria-expanded=${this.open ? 'true' : 'false'}
          aria-controls="panel"
          aria-labelledby="label-text trigger-name"
          ?disabled=${disabled}
          @click=${this.handleTriggerClick}
        >
          <span part="trigger-swatch" aria-hidden="true"></span>
        </button>
      </div>
      ${this.renderMessages()}
      <div
        part="panel"
        id="panel"
        role="dialog"
        popover="manual"
        data-placement="block-end"
        data-align="start"
        aria-labelledby="label-text"
      >
        ${this.renderControls()} ${this.renderSwatches()} ${this.renderEyedropper()}
      </div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-color-picker': StaColorPicker;
  }
}
