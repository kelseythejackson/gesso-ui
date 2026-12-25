import { LitElement, html, nothing, svg } from 'lit';
import type { ComplexAttributeConverter, PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import { LocalizeController } from '../../internal/localize.js';
import { warnUnknownVariant } from '../../internal/variant.js';
import { tagItem, tagLabel } from './tag-item.js';
import { actAfterClick } from '../../internal/activation.js';
import { styles } from './tag.styles.js';
// Registers `<sta-tag-group>` with the tag, so `staple-ui/tag` defines both (tag.spec.md,
// decision A). The group doesn't import this module back: it finds tags through `tag-item.ts`.
import './tag-group.js';

/** A tag's tone. Appearance only (tag.spec.md, decision H). Unset is neutral. */
export const TAG_VARIANTS = ['info', 'success', 'warning', 'danger'] as const;

/** `info`, `success`, `warning`, or `danger`; `undefined` (no attribute) is neutral. */
export type StaTagVariant = (typeof TAG_VARIANTS)[number];

/** Detail of `sta-remove`. */
export interface StaTagRemoveEventDetail {
  /** The tag's `value`. */
  value: string;
}

/**
 * The `variant` converter: a missing attribute is the neutral default (`undefined`, so nothing is
 * reflected); an unknown value reads as neutral and warns once per page (CLAUDE.md section 6,
 * Variants). `variantConverter()` needs a named fallback value, and neutral has none.
 */
const variantAttribute: ComplexAttributeConverter<StaTagVariant | undefined> = {
  fromAttribute(value: string | null): StaTagVariant | undefined {
    if (value === null) return undefined;
    if ((TAG_VARIANTS as readonly string[]).includes(value)) return value as StaTagVariant;
    warnUnknownVariant('sta-tag', value, TAG_VARIANTS, 'neutral');
    return undefined;
  },
  toAttribute(value: StaTagVariant | undefined): string | null {
    return value ?? null;
  },
};

/** The house × (16×16 viewBox, 1.5 stroke, round caps; tag.visual.md section 2.5). */
const removeIcon = svg`<svg part="remove-icon" aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>`;

/**
 * Sets or clears the host's role. A module function rather than an assignment in the class,
 * which the manifest analyzer would list as a public `role` field (CLAUDE.md section 5).
 */
function setTagRole(internals: ElementInternals, inGroup: boolean): void {
  internals.role = inGroup ? 'listitem' : null;
}

/** The empty-text warning is logged once per page, not once per tag. */
const warned = { empty: false };

/**
 * Fires `sta-remove` on `tag`. A module-level helper so the manifest analyzer records the event
 * from `@fires` rather than an unnamed one (CLAUDE.md section 5, docs tooling).
 */
function dispatchRemove(tag: HTMLElement, value: string): void {
  tag.dispatchEvent(
    new CustomEvent<StaTagRemoveEventDetail>('sta-remove', {
      bubbles: true,
      composed: true,
      detail: { value },
    }),
  );
}

/**
 * A short label for a value, with an optional remove button. Put tags in a
 * `<sta-tag-group>`, which makes them a named list and moves focus when one is removed. The tag
 * doesn't remove itself: it fires `sta-remove`, and the page removes it (tag.spec.md,
 * decision B). There is no WAI-ARIA APG pattern for tags (tag.spec.md, Deviations).
 *
 * @summary Tag. Spec: src/components/tag/tag.spec.md
 *
 * @attr {boolean} removable - Shows the remove button. Reflects.
 * @attr {boolean} disabled - Disables the remove button and dims the tag. Reflects.
 * @attr {'info' | 'success' | 'warning' | 'danger'} variant - Tone, appearance only. No attribute is neutral. An unknown value reads as neutral and logs one warning per page. Reflects.
 * @attr {string} value - An identifier for the page, sent in `sta-remove`'s detail. Not shown or announced.
 * @attr {string} remove-label - The remove button's whole accessible name, overriding the `removeTag` term ("Remove Apples") for this tag.
 *
 * @fires {CustomEvent<StaTagRemoveEventDetail>} sta-remove - The user activated the remove button (after `click`, unless `click` was canceled). Not cancelable: the page removes the tag in response.
 *
 * @slot - The tag's text: short, plain text with no interactive content.
 * @slot start - A decorative icon or small avatar before the text.
 *
 * @csspart base - The tag's box: background, border, radius.
 * @csspart start - Wrapper of the `start` slot.
 * @csspart label - Wrapper of the default slot.
 * @csspart remove - The remove button.
 * @csspart remove-icon - The × inside the remove button.
 *
 * @cssprop --sta-tag-bg - Background. Falls back to `--sta-color-surface-raised`, or the variant's `--sta-color-<tone>-bg`; `Canvas` in forced colors.
 * @cssprop --sta-tag-fg - Text and ×. Falls back to `--sta-color-text`, or the variant's `--sta-color-<tone>-fg`; `CanvasText` in forced colors.
 * @cssprop --sta-tag-border-color - Edge. Falls back to `--sta-color-border`, or the variant's `--sta-color-<tone>-border`; `CanvasText` in forced colors.
 * @cssprop --sta-tag-border-width - Edge width. Falls back to `--sta-border-width`.
 * @cssprop --sta-tag-radius - Corners. Falls back to half of `--sta-tag-min-block-size` (12px): a pill on one line, a rounded box when the text wraps.
 * @cssprop --sta-tag-min-block-size - Minimum height. Falls back to `--sta-size-control-xs` (24px).
 * @cssprop --sta-tag-padding-inline - Inline padding. Falls back to `--sta-space-2`.
 * @cssprop --sta-tag-gap - Space between the icon, the text, and the remove button. Falls back to `--sta-space-1`.
 * @cssprop --sta-tag-font-size - Text size. Falls back to `--sta-type-label-sm-font-size`.
 * @cssprop --sta-tag-line-height - Text line height. Falls back to `--sta-type-label-sm-line-height`.
 * @cssprop --sta-tag-font-weight - Text weight. Falls back to `--sta-type-label-sm-font-weight`.
 * @cssprop --sta-tag-letter-spacing - Text letter spacing. Falls back to `--sta-type-label-sm-letter-spacing`.
 * @cssprop --sta-tag-remove-color - The ×. Falls back to `--sta-tag-fg`; `ButtonText` in forced colors.
 * @cssprop --sta-tag-remove-bg-hover - The remove button's circle on hover and while pressed. Falls back to `--sta-tag-fg`; `Highlight` in forced colors.
 * @cssprop --sta-tag-remove-color-hover - The × on hover and while pressed. Falls back to `--sta-tag-bg`; `HighlightText` in forced colors.
 * @cssprop --sta-tag-remove-radius - The remove button's corners. Falls back to `--sta-radius-full`.
 * @cssprop --sta-tag-remove-size - The remove button's size, never below 24px. Falls back to `--sta-size-control-xs`.
 * @cssprop --sta-tag-disabled-bg - Disabled background. Falls back to `--sta-color-disabled-bg`.
 * @cssprop --sta-tag-disabled-fg - Disabled text and edge. Falls back to `--sta-color-disabled-fg`; `GrayText` in forced colors.
 * @cssprop --sta-tag-focus-ring-color - The remove button's focus ring. Falls back to `--sta-focus-ring-color`.
 * @cssprop --sta-tag-focus-ring-width - Focus ring width. Falls back to `--sta-focus-ring-width`.
 * @cssprop --sta-tag-focus-ring-offset - Focus ring offset. Falls back to `--sta-focus-ring-offset`.
 */
@customElement('sta-tag')
export class StaTag extends LitElement {
  static override styles = styles;

  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  private readonly internals: ElementInternals = this.attachInternals();

  private readonly localize = new LocalizeController(this);

  /** The tag's text, for the remove button's name; read from the light DOM in `willUpdate`. */
  @state() private text = '';

  /** Whether anything is in the `start` slot; read from the light DOM in `willUpdate`. */
  @state() private hasStart = false;

  /** Keeps the remove button's name in step with the text while removable. */
  private readonly textObserver = new MutationObserver(() => this.requestUpdate());

  @query('[part="remove"]') private readonly removeButton!: HTMLButtonElement | null;

  /** Shows the remove button. */
  @property({ type: Boolean, reflect: true }) removable = false;

  /** Disables the remove button and dims the tag. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /** Tone, appearance only: `info`, `success`, `warning`, `danger`, or `undefined` (neutral). */
  @property({ reflect: true, converter: variantAttribute }) variant: StaTagVariant | undefined;

  /** An identifier for the page, sent in `sta-remove`'s detail. Not shown or announced. */
  @property() value = '';

  /**
   * The remove button's whole accessible name for this tag, overriding the `removeTag` term
   * (English: "Remove Apples"). `undefined` until set.
   */
  @property({ attribute: 'remove-label' }) removeLabel: string | undefined;

  /** @internal Group hook (tag-item.ts): the tag's text, whitespace collapsed. */
  [tagLabel](): string {
    return this.readText();
  }

  /** @internal Group hook (tag-item.ts): the remove button if it can take focus, else `null`. */
  [tagItem](): HTMLButtonElement | null {
    return this.removable && !this.disabled ? this.removeButton : null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // A tag in a group is one of its list items (tag.spec.md, Roles; Stage 4 results: the tag
    // reads its parent itself, as the group can upgrade before its tags do).
    const inGroup = this.parentElement?.localName === 'sta-tag-group';
    setTagRole(this.internals, inGroup);
    if (inGroup) this.internals.states.add('in-group');
    else this.internals.states.delete('in-group');
    this.observeText();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    setTagRole(this.internals, false);
    this.internals.states.delete('in-group');
    this.textObserver.disconnect();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    // Slot content is read from the light DOM, so the first render is right (CLAUDE.md section 5).
    this.text = this.readText();
    this.hasStart = this.querySelector(':scope > [slot="start"]') !== null;
    if (changed.has('removable')) this.observeText();
  }

  protected override updated(): void {
    if (this.text === '' && !warned.empty) {
      warned.empty = true;
      console.warn(
        '<sta-tag>: a tag has no text. Its remove button is named "Remove" alone; give every tag a short label.',
      );
    }
  }

  /** The default slot's text: the light-DOM children that aren't in a named slot. */
  private readText(): string {
    let text = '';
    for (const node of this.childNodes) {
      if (node instanceof Element && node.hasAttribute('slot')) continue;
      text += node.textContent ?? '';
    }
    return text.replace(/\s+/g, ' ').trim();
  }

  /** Observes the text only while removable and connected (tag.spec.md, Flagged risks). */
  private observeText(): void {
    this.textObserver.disconnect();
    if (this.removable && this.isConnected) {
      this.textObserver.observe(this, { childList: true, characterData: true, subtree: true });
    }
  }

  /**
   * Enter, Space, and clicks reach here as the native button's `click`. `sta-remove` fires once
   * the click has reached the page's listeners, unless one canceled it (tag.spec.md, Keyboard;
   * CLAUDE.md section 5, Button click row). The page removes the tag (decision B).
   */
  private readonly handleRemoveClick = (event: MouseEvent): void => {
    actAfterClick(event, () => {
      if (this.disabled || !this.removable) return;
      dispatchRemove(this, this.value);
    });
  };

  private removeName(): string {
    return this.removeLabel ?? this.localize.term('removeTag', this.text).trim();
  }

  protected override render() {
    return html`<span part="base"
      ><span part="start" ?hidden=${!this.hasStart}
        ><slot name="start" @slotchange=${() => this.requestUpdate()}></slot></span
      ><span part="label"><slot @slotchange=${() => this.requestUpdate()}></slot></span>${
        this.removable
          ? html`<button
              part="remove"
              type="button"
              aria-label=${this.removeName()}
              ?disabled=${this.disabled}
              @click=${this.handleRemoveClick}
            >
              ${removeIcon}
            </button>`
          : nothing
      }</span
    >`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-tag': StaTag;
  }
  interface HTMLElementEventMap {
    'sta-remove': CustomEvent<StaTagRemoveEventDetail>;
  }
}
