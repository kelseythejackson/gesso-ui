import { LitElement, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import { syncScrollStop } from '../../internal/scroll-region.js';
import { variantConverter } from '../../internal/variant.js';
import {
  StaTimelineItem,
  TIMELINE_ITEM_VARIANTS,
  timelineItemState,
  type StaTimelineItemVariant,
} from './timeline-item.js';
import { styles } from './timeline.styles.js';

export { StaTimelineItem, TIMELINE_ITEM_VARIANTS, type StaTimelineItemVariant };

/** Axis directions (timeline.spec.md, API). */
export const TIMELINE_ORIENTATIONS = ['vertical', 'horizontal'] as const;

/** `vertical` (default) or `horizontal`. */
export type StaTimelineOrientation = (typeof TIMELINE_ORIENTATIONS)[number];

/** Where a vertical axis sits (timeline.spec.md, API). */
export const TIMELINE_LAYOUTS = ['start', 'end', 'alternate'] as const;

/** `start` (default), `end`, or `alternate`. */
export type StaTimelineLayout = (typeof TIMELINE_LAYOUTS)[number];

/** Where a marker sits against its item (timeline.spec.md, API). */
export const TIMELINE_MARKER_ALIGNMENTS = ['start', 'center'] as const;

/** `start` (default: on the first line) or `center`. */
export type StaTimelineMarkerAlignment = (typeof TIMELINE_MARKER_ALIGNMENTS)[number];

/** Warnings already given on this page, so each is logged once (as Table's). */
const warned = new Set<string>();
function warnOnce(key: string, message: string): void {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(message);
}

/** Forgets which warnings were given. Tests only. */
export function resetTimelineWarnings(): void {
  warned.clear();
}

/**
 * A list of dated events in order: an order's history, an account's activity, a project's
 * milestones. Its items are drawn on an axis, vertical or horizontal, and read as an ordered list
 * ("list, 5 items"). Each item's tone has a status word, so meaning is never in color alone.
 *
 * @summary Timeline. Spec: src/components/timeline/timeline.spec.md
 *
 * @slot - The `sta-timeline-item`s, in the order they are read. Other children aren't shown.
 *
 * @attr {string} label - The list's accessible name; set it when a page has more than one timeline. Also names the scroller while it is a Tab stop.
 * @attr {'vertical' | 'horizontal'} orientation - The axis direction. Default `vertical`. A horizontal timeline in a container narrower than 30rem is drawn vertical. Reflects.
 * @attr {'start' | 'end' | 'alternate'} layout - Vertical only: the axis at the inline start, at the inline end, or down the middle with items on alternating sides. Default `start`. Below 30rem, `end` and `alternate` draw as `start`. Reflects.
 * @attr {'start' | 'center'} marker-alignment - Each marker on its item's first line (default) or centered on the item. Reflects.
 *
 * @csspart base - The scroller around the list. A Tab stop, named by `label`, only while a horizontal timeline overflows and holds nothing focusable.
 * @csspart list - The ordered list.
 * @csspart item - Each list item, holding one `sta-timeline-item`.
 *
 * @cssstate stacked - Drawn as one vertical column because the timeline is narrower than 30rem: a horizontal timeline, and the `end` and `alternate` layouts, draw as vertical `start`.
 *
 * @cssprop --sta-timeline-gap - Space between items. Falls back to `--sta-space-6`.
 * @cssprop --sta-timeline-axis-gap - Space between the axis and the content and opposite columns. Falls back to `--sta-space-3`.
 * @cssprop --sta-timeline-marker-size - Dot diameter. Falls back to `--sta-space-3`.
 * @cssprop --sta-timeline-marker-icon-size - A marker holding an icon, and the axis column's width. Falls back to `--sta-size-icon` plus twice `--sta-space-1`.
 * @cssprop --sta-timeline-marker-bg - Marker fill. Falls back to `--sta-color-text-subtle`, or the item's `--sta-color-<tone>-icon`; `CanvasText` in forced colors.
 * @cssprop --sta-timeline-marker-fg - Icon color in a marker. Falls back to `--sta-color-text-inverse`; `Canvas` in forced colors.
 * @cssprop --sta-timeline-marker-offset - The marker's block offset from its item's first line. Falls back to half of one line minus the marker; set it when the first line is a larger heading.
 * @cssprop --sta-timeline-connector-color - The line between markers. Falls back to `--sta-color-border`; `CanvasText` in forced colors.
 * @cssprop --sta-timeline-connector-width - Line thickness. Falls back to `--sta-border-width-strong`.
 * @cssprop --sta-timeline-connector-gap - Space between a marker and the line leaving it. Falls back to `--sta-space-1`.
 * @cssprop --sta-timeline-status-fg - Status text. Falls back to `--sta-color-text`, or the item's `--sta-color-<tone>-fg`; `CanvasText` in forced colors.
 * @cssprop --sta-timeline-status-font-size - Status text size. Falls back to `--sta-type-label-sm-font-size`.
 * @cssprop --sta-timeline-status-line-height - Status line height. Falls back to `--sta-type-label-sm-line-height`.
 * @cssprop --sta-timeline-status-font-weight - Status weight. Falls back to `--sta-type-label-sm-font-weight`.
 * @cssprop --sta-timeline-status-letter-spacing - Status letter spacing. Falls back to `--sta-type-label-sm-letter-spacing`.
 * @cssprop --sta-timeline-opposite-fg - Opposite column text. Falls back to `--sta-color-text-subtle`; `CanvasText` in forced colors.
 * @cssprop --sta-timeline-opposite-inline-size - Opposite column width in the `start` and `end` layouts. Falls back to `auto` (the widest item's).
 * @cssprop --sta-timeline-item-min-inline-size - Minimum width of each horizontal item. Falls back to `--sta-size-timeline`.
 * @cssprop --sta-timeline-min-inline-size - The timeline's minimum width. Falls back to `--sta-size-timeline`.
 */
@customElement('sta-timeline')
export class StaTimeline extends LitElement {
  static override styles = styles;

  // Items are assigned to their list items by script, so the author writes no `slot` attributes
  // (timeline.spec.md decision B).
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    slotAssignment: 'manual',
  };

  /** The list's accessible name. Also names the scroller while it is a Tab stop. */
  @property() label: string | undefined;

  /** The axis direction. A horizontal timeline narrower than 30rem is drawn vertical. */
  @property({
    reflect: true,
    useDefault: true,
    converter: variantConverter('sta-timeline', TIMELINE_ORIENTATIONS, 'vertical', 'orientation'),
  })
  orientation: StaTimelineOrientation = 'vertical';

  /** Vertical only: where the axis sits. Below 30rem, `end` and `alternate` draw as `start`. */
  @property({
    reflect: true,
    useDefault: true,
    converter: variantConverter('sta-timeline', TIMELINE_LAYOUTS, 'start', 'layout'),
  })
  layout: StaTimelineLayout = 'start';

  /** Each marker on its item's first line (`start`) or centered on the item (`center`). */
  @property({
    attribute: 'marker-alignment',
    reflect: true,
    useDefault: true,
    converter: variantConverter(
      'sta-timeline',
      TIMELINE_MARKER_ALIGNMENTS,
      'start',
      'marker-alignment',
    ),
  })
  markerAlignment: StaTimelineMarkerAlignment = 'start';

  private readonly internals = this.attachInternals();

  /** Narrower than the breakpoint (decision E), so drawn stacked; from the `ResizeObserver`. */
  private narrow = false;

  /** The items, in order; read from the light DOM before each render. */
  private items: StaTimelineItem[] = [];

  /**
   * Sees items added, removed, or reordered, and content added inside them (a link makes the
   * scroller stop being a Tab stop).
   */
  private readonly childObserver = new MutationObserver(() => this.requestUpdate());

  /**
   * Watches the host's inline size for the narrow fallback (decision E), and the scroller and
   * list for the scroll stop (scroll-region.ts).
   */
  private readonly resizeObserver =
    typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver((entries) => {
          for (const entry of entries) {
            if (entry.target.classList.contains('sizer')) this.measure(entry);
          }
          this.syncScroller();
        });

  /**
   * Stacks below 30rem of the root font size, the breakpoint a container query would use
   * (decision E). Measured in script so the timeline, its items, and `:state(stacked)` always
   * agree on one answer.
   */
  private measure(entry: ResizeObserverEntry): void {
    const inline = entry.contentBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const narrow = inline > 0 && inline < 30 * rem;
    if (narrow !== this.narrow) {
      this.narrow = narrow;
      if (narrow) this.internals.states.add('stacked');
      else this.internals.states.delete('stacked');
      this.requestUpdate();
    }
  }

  override connectedCallback(): void {
    // Items parsed with the timeline connect after it (CLAUDE.md section 5, child upgrade order).
    customElements.upgrade(this);
    super.connectedCallback();
    this.childObserver.observe(this, { childList: true, subtree: true });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.childObserver.disconnect();
    this.resizeObserver?.disconnect();
  }

  protected override firstUpdated(): void {
    // The sizer is a zero-height block, so it changes size only with the timeline's inline size;
    // the list sits deeper in the tree. Stacking changes the list's and base's block size, which a
    // ResizeObserver delivers in a deeper pass rather than as a loop error (CLAUDE.md section 5,
    // Toolbar: observing an element that the callback resizes at the same depth is a loop).
    for (const selector of ['.sizer', '[part="list"]']) {
      const el = this.renderRoot.querySelector(selector);
      if (el) this.resizeObserver?.observe(el);
    }
  }

  protected override willUpdate(): void {
    this.items = Array.from(this.children).filter(
      (child): child is StaTimelineItem => child instanceof StaTimelineItem,
    );
    if (this.items.length < this.children.length) {
      warnOnce(
        'children',
        '<sta-timeline>: only <sta-timeline-item> children are shown; other children are left out.',
      );
    }
    const { orientation, layout } = this.drawn();
    this.items.forEach((item, i) => {
      const oppositeSide = layout === 'alternate' && i % 2 === 1;
      item[timelineItemState]({
        first: i === 0,
        last: i === this.items.length - 1,
        oppositeSide,
        orientation,
        contentSide: layout === 'end' || oppositeSide ? 'before' : 'after',
        stacked: this.narrow,
        center: this.markerAlignment === 'center',
      });
    });
  }

  /**
   * The layout as drawn: below the breakpoint every timeline is vertical `start`, and a
   * horizontal timeline has no `layout` (decision E).
   */
  private drawn(): { orientation: StaTimelineOrientation; layout: StaTimelineLayout } {
    if (this.narrow) return { orientation: 'vertical', layout: 'start' };
    if (this.orientation === 'horizontal') return { orientation: 'horizontal', layout: 'start' };
    return { orientation: 'vertical', layout: this.layout };
  }

  protected override render() {
    // Native list semantics in the shadow root (timeline.spec.md decision B); `role="list"` keeps
    // the role in WebKit, which drops it from a list without markers (Deviations).
    return html`
      <div class="sizer" aria-hidden="true"></div>
      <div part="base">
        <ol
          part="list"
          role="list"
          aria-label=${this.label || nothing}
          class=${`${this.drawn().orientation} ${this.drawn().layout}${this.narrow ? ' stacked' : ''}`}
        >
          ${this.items.map(() => html`<li part="item"><slot></slot></li>`)}
        </ol>
      </div>
    `;
  }

  protected override updated(): void {
    const slots = this.renderRoot.querySelectorAll<HTMLSlotElement>('[part="item"] > slot');
    slots.forEach((slot, i) => {
      const item = this.items[i];
      if (item && slot.assignedNodes()[0] !== item) slot.assign(item);
    });
    this.syncScroller();
  }

  /**
   * While a horizontal timeline overflows and its items hold nothing focusable, `base` is a Tab
   * stop (so Safari users can scroll it from the keyboard) and a region named by `label`
   * (CLAUDE.md section 5, scrolling regions). Otherwise it is a plain container.
   */
  private syncScroller(): void {
    const base = this.renderRoot.querySelector<HTMLElement>('[part="base"]');
    if (!base) return;
    const stop = this.drawn().orientation === 'horizontal' && syncScrollStop(base, this.items);
    if (!stop) {
      base.removeAttribute('tabindex');
      base.removeAttribute('role');
      base.removeAttribute('aria-label');
      return;
    }
    if (this.label) {
      base.setAttribute('role', 'region');
      base.setAttribute('aria-label', this.label);
    } else {
      base.removeAttribute('role');
      base.removeAttribute('aria-label');
      warnOnce(
        'scroller-name',
        '<sta-timeline>: a scrolling horizontal timeline is a Tab stop; give it a label to name it.',
      );
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-timeline': StaTimeline;
  }
}
