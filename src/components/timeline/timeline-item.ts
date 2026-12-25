import { LitElement, html, nothing } from 'lit';
import type { ComplexAttributeConverter } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import { warnUnknownVariant } from '../../internal/variant.js';
import { itemStyles } from './timeline.styles.js';

/** An item's tone. Appearance only (timeline.spec.md, API). Unset is neutral. */
export const TIMELINE_ITEM_VARIANTS = ['info', 'success', 'warning', 'danger'] as const;

/** `info`, `success`, `warning`, or `danger`; `undefined` (no attribute) is neutral. */
export type StaTimelineItemVariant = (typeof TIMELINE_ITEM_VARIANTS)[number];

/**
 * The `variant` converter: a missing attribute is the neutral default (`undefined`, so nothing is
 * reflected); an unknown value reads as neutral and warns once per page (CLAUDE.md section 6,
 * Variants). `variantConverter()` needs a named fallback value, and neutral has none (Tag's rule).
 */
const variantAttribute: ComplexAttributeConverter<StaTimelineItemVariant | undefined> = {
  fromAttribute(value: string | null): StaTimelineItemVariant | undefined {
    if (value === null) return undefined;
    if ((TIMELINE_ITEM_VARIANTS as readonly string[]).includes(value)) {
      return value as StaTimelineItemVariant;
    }
    warnUnknownVariant('sta-timeline-item', value, TIMELINE_ITEM_VARIANTS, 'neutral');
    return undefined;
  },
  toAttribute(value: StaTimelineItemVariant | undefined): string | null {
    return value ?? null;
  },
};

/** What a timeline tells its item (see `timelineItemState`). */
export interface TimelineItemState {
  /** The first item in the list. */
  first: boolean;
  /** The last item in the list: it draws no connector. */
  last: boolean;
  /** Drawn on the other side of the axis (`layout="alternate"`, even positions). */
  oppositeSide: boolean;
  /** The axis as drawn: a horizontal timeline in a narrow container is drawn vertical. */
  orientation: 'vertical' | 'horizontal';
  /** Whether the event (`content`) is drawn before or after the axis; `opposite` takes the other side. */
  contentSide: 'before' | 'after';
  /** Drawn stacked: `opposite` moves into the event's column, above it. */
  stacked: boolean;
  /** `marker-alignment="center"`. */
  center: boolean;
}

/** The drawn layout before a timeline tells the item otherwise (a lone item draws as `start`). */
const STANDALONE: TimelineItemState = {
  first: true,
  last: true,
  oppositeSide: false,
  orientation: 'vertical',
  contentSide: 'after',
  stacked: false,
  center: false,
};

/**
 * @internal
 * Package-internal hook (not public API) for `<sta-timeline>`, as Tree view's `treeItemState`: the
 * timeline tells each item its position and side, and the item sets its own custom states.
 */
export const timelineItemState = Symbol('staple.timelineItemState');

/**
 * One event in a `<sta-timeline>`: a marker on the axis, an optional status word, and the author's
 * content, with optional content across the axis (usually its date). The marker and connector are
 * decorative; the status text carries the item's meaning, so a tone is never shown by color alone.
 *
 * @summary Timeline item. Spec: src/components/timeline/timeline.spec.md
 *
 * @slot - The event: a heading, a `<time>`, text, links.
 * @slot opposite - Content across the axis from the event, usually its `<time>`.
 * @slot marker - An icon (a `<sta-icon>`, an `<svg>`) drawn in a larger marker. Decorative: never read.
 * @slot status - Status markup, when plain text isn't enough. Wins over the `status` attribute.
 *
 * @attr {'info' | 'success' | 'warning' | 'danger'} variant - Tone of the marker and the status text, appearance only. No attribute is neutral. An unknown value reads as neutral and logs one warning per page. Reflects.
 * @attr {string} status - Status text ("Delivered", "Failed"), read before the content. The `status` slot's fallback.
 * @attr {boolean} hide-status - Hides the status text visually; it is still read. Reflects.
 *
 * @csspart base - The item's root: the opposite, axis, and content columns.
 * @csspart axis - The column holding the marker and the connector.
 * @csspart marker - The dot, or the circle around a `marker` slot icon.
 * @csspart connector - The line from the marker to the next item.
 * @csspart opposite - The column across the axis.
 * @csspart content - The status and the event.
 * @csspart status - The status text.
 *
 * @cssstate first - The first item in its timeline.
 * @cssstate last - The last item in its timeline; it draws no connector.
 * @cssstate opposite-side - Drawn on the other side of the axis, in an `alternate` timeline.
 */
@customElement('sta-timeline-item')
export class StaTimelineItem extends LitElement {
  static override styles = itemStyles;

  private readonly internals = this.attachInternals();

  /**
   * Tone of the marker and the status text: `info`, `success`, `warning`, or `danger`.
   * `undefined` (no attribute) is neutral. Appearance only; meaning goes in `status`.
   */
  @property({ reflect: true, converter: variantAttribute })
  variant: StaTimelineItemVariant | undefined;

  /** Status text, read before the content. The `status` slot wins when both are set. */
  @property() status: string | undefined;

  /** Hides the status text visually; it is still read. */
  @property({ type: Boolean, reflect: true, attribute: 'hide-status' }) hideStatus = false;

  /** @internal Called by the timeline (`timelineItemState`); sets this item's custom states. */
  [timelineItemState](state: TimelineItemState): void {
    const states = this.internals.states;
    const set = (name: string, on: boolean) => (on ? states.add(name) : states.delete(name));
    set('first', state.first);
    set('last', state.last);
    set('opposite-side', state.oppositeSide);
    const d = this.drawn;
    if (
      d.orientation !== state.orientation ||
      d.contentSide !== state.contentSide ||
      d.stacked !== state.stacked ||
      d.center !== state.center
    ) {
      this.drawn = state;
      this.requestUpdate();
    }
  }

  /** How the timeline draws this item (`timelineItemState`); drives the shadow classes. */
  private drawn: TimelineItemState = STANDALONE;

  /** Whether the item has status text to show: the `status` attribute or `status` slot content. */
  private hasStatus = false;

  /** Whether the author gave opposite content, or an icon for the marker. */
  private hasOpposite = false;
  private hasIcon = false;

  protected override willUpdate(): void {
    // Read from the light DOM, not `slotchange`, so the first render is right (CLAUDE.md
    // section 5, slotted content).
    this.hasStatus =
      Boolean(this.status) || this.querySelector(':scope > [slot="status"]') !== null;
    this.hasOpposite = this.querySelector(':scope > [slot="opposite"]') !== null;
    this.hasIcon = this.querySelector(':scope > [slot="marker"]') !== null;
  }

  protected override render() {
    // Reading order is DOM order: the opposite content (usually the date), then the status, then
    // the event (decision C). The axis is decorative (decision D): the marker slot sits inside it,
    // so an icon there is never read. The status element is hidden while there is no status text,
    // so it adds nothing to the tree. Each part is a block, so the parts' text is read apart.
    return html`
      <div part="base" class=${this.layoutClasses()}>
        <div part="opposite" ?hidden=${!this.hasOpposite}>
          <slot name="opposite" @slotchange=${this.handleSlotChange}></slot>
        </div>
        <div part="axis" aria-hidden="true">
          <span part="marker" class=${this.hasIcon ? 'icon' : 'dot'}
            ><slot name="marker" @slotchange=${this.handleSlotChange}></slot
          ></span>
          <span part="connector"></span>
        </div>
        <div part="content">
          <div part="status" ?hidden=${!this.hasStatus}>
            <slot name="status" @slotchange=${this.handleSlotChange}
              >${this.status ?? nothing}</slot
            >
          </div>
          <slot></slot>
        </div>
      </div>
    `;
  }

  /** Shadow classes for the drawn layout (styles: `itemStyles`). Internal, not public API. */
  private layoutClasses(): string {
    const d = this.drawn;
    return [
      d.orientation,
      `content-${d.contentSide}`,
      d.stacked ? 'stacked' : '',
      d.center ? 'center' : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  /** Slotted status, opposite, or marker content was added or removed: re-read it in `willUpdate`. */
  private readonly handleSlotChange = (): void => {
    this.requestUpdate();
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-timeline-item': StaTimelineItem;
  }
}
