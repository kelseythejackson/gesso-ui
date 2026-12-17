import { html } from 'lit';
import { expect, fixture } from '@open-wc/testing';
import { emulateMedia, sendKeys } from '@web/test-runner-commands';
import {
  GsTimeline,
  GsTimelineItem,
  TIMELINE_ITEM_VARIANTS,
  TIMELINE_LAYOUTS,
  TIMELINE_MARKER_ALIGNMENTS,
  TIMELINE_ORIENTATIONS,
  resetTimelineWarnings,
} from './timeline.js';
import { resetVariantWarnings } from '../../internal/variant.js';

// Stage 3 smoke tests: both elements register and render, and hold the approved API's defaults
// (timeline.spec.md, API, with amendments V1–V2). Semantics, styling, the scroller, and the
// narrow layout come with Stages 4–7. Assertions compare strings, numbers, or booleans, never DOM
// nodes (CLAUDE.md section 5).

/** Captures console.warn calls during `run`. */
async function warnings(run: () => Promise<void>): Promise<string[]> {
  const original = console.warn;
  const seen: string[] = [];
  console.warn = (...args: unknown[]) => seen.push(args.map(String).join(' '));
  try {
    await run();
  } finally {
    console.warn = original;
  }
  return seen;
}

describe('gs-timeline (scaffold)', () => {
  it('registers both elements and exports the approved values', async () => {
    await expect(customElements.get('gs-timeline') === GsTimeline).to.equal(true);
    await expect(customElements.get('gs-timeline-item') === GsTimelineItem).to.equal(true);
    await expect(TIMELINE_ORIENTATIONS.join()).to.equal('vertical,horizontal');
    await expect(TIMELINE_LAYOUTS.join()).to.equal('start,end,alternate');
    await expect(TIMELINE_MARKER_ALIGNMENTS.join()).to.equal('start,center');
    await expect(TIMELINE_ITEM_VARIANTS.join()).to.equal('info,success,warning,danger');
  });

  it('starts with the approved defaults and writes no attributes on its hosts', async () => {
    const el = await fixture<GsTimeline>(html`
      <gs-timeline>
        <gs-timeline-item>Ordered</gs-timeline-item>
      </gs-timeline>
    `);
    const item = el.querySelector('gs-timeline-item')!;
    await item.updateComplete;

    await expect(el.label).to.equal(undefined);
    await expect(el.orientation).to.equal('vertical');
    await expect(el.layout).to.equal('start');
    await expect(el.markerAlignment).to.equal('start');
    await expect(item.variant).to.equal(undefined);
    await expect(item.status).to.equal(undefined);
    await expect(item.hideStatus).to.equal(false);
    // Defaults write nothing (CLAUDE.md section 5, reflected properties), and no role or aria-*
    // goes on a host (CLAUDE.md 3.3), nor a `slot` on the author's item (decision B).
    await expect(el.getAttributeNames().join()).to.equal('');
    await expect(item.getAttributeNames().join()).to.equal('');
  });

  it('renders an ordered list with one list item per timeline item, assigned without slot attributes', async () => {
    const el = await fixture<GsTimeline>(html`
      <gs-timeline label="Order 1042">
        <gs-timeline-item>Ordered</gs-timeline-item>
        <p>Not an item</p>
        <gs-timeline-item>Packed</gs-timeline-item>
        <gs-timeline-item>Shipped</gs-timeline-item>
      </gs-timeline>
    `);
    const root = el.shadowRoot!;
    const list = root.querySelector('[part="base"] > ol[part="list"]')!;
    const slots = [...root.querySelectorAll<HTMLSlotElement>('li[part="item"] > slot')];

    await expect(root.mode).to.equal('open');
    await expect(list.getAttribute('role')).to.equal('list');
    await expect(list.getAttribute('aria-label')).to.equal('Order 1042');
    await expect(slots.length).to.equal(3);
    await expect(
      slots.map((s) => (s.assignedElements()[0] as HTMLElement).textContent.trim()).join(),
    ).to.equal('Ordered,Packed,Shipped');
    await expect(el.querySelector('[slot]') === null).to.equal(true);
  });

  it('follows items being added, removed, and reordered', async () => {
    const el = await fixture<GsTimeline>(html`
      <gs-timeline>
        <gs-timeline-item>A</gs-timeline-item>
        <gs-timeline-item>B</gs-timeline-item>
      </gs-timeline>
    `);
    const texts = () =>
      [...el.shadowRoot!.querySelectorAll<HTMLSlotElement>('li[part="item"] > slot')]
        .map((s) => s.assignedElements()[0]?.textContent?.trim())
        .join();
    const c = document.createElement('gs-timeline-item');
    c.textContent = 'C';
    el.prepend(c);
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    await expect(texts()).to.equal('C,A,B');

    el.querySelector('gs-timeline-item:last-child')!.remove();
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    await expect(texts()).to.equal('C,A');
  });

  it("renders the item's parts, with the status attribute as the status slot's fallback", async () => {
    const item = await fixture<GsTimelineItem>(html`
      <gs-timeline-item variant="success" status="Done" hide-status>Ordered</gs-timeline-item>
    `);
    const root = item.shadowRoot!;
    for (const part of ['base', 'axis', 'marker', 'connector', 'content', 'opposite', 'status']) {
      await expect(root.querySelector(`[part="${part}"]`) !== null).to.equal(true);
    }
    await expect(root.querySelector('[part="axis"]')!.getAttribute('aria-hidden')).to.equal('true');
    await expect(root.querySelector('slot[name="status"]')!.textContent.trim()).to.equal('Done');
    await expect(item.variant).to.equal('success');
    await expect(item.getAttribute('variant')).to.equal('success');
    await expect(item.hasAttribute('hide-status')).to.equal(true);
  });

  it('reads and reflects orientation, layout, and marker-alignment', async () => {
    const el = await fixture<GsTimeline>(html`
      <gs-timeline
        orientation="horizontal"
        layout="alternate"
        marker-alignment="center"
      ></gs-timeline>
    `);
    await expect(el.orientation).to.equal('horizontal');
    await expect(el.layout).to.equal('alternate');
    await expect(el.markerAlignment).to.equal('center');

    el.orientation = 'vertical';
    el.layout = 'end';
    await el.updateComplete;
    await expect(el.getAttribute('orientation')).to.equal('vertical');
    await expect(el.getAttribute('layout')).to.equal('end');

    el.removeAttribute('layout');
    await el.updateComplete;
    await expect(el.layout).to.equal('start');
  });

  it('reads unknown values as the default and warns once per page per attribute', async () => {
    resetVariantWarnings();
    const seen = await warnings(async () => {
      const el = await fixture<GsTimeline>(html`
        <gs-timeline orientation="diagonal">
          <gs-timeline-item variant="ghost">A</gs-timeline-item>
          <gs-timeline-item variant="ghost">B</gs-timeline-item>
        </gs-timeline>
      `);
      await expect(el.orientation).to.equal('vertical');
      await expect(el.querySelector('gs-timeline-item')!.variant).to.equal(undefined);
    });
    await expect(seen.length).to.equal(2);
    await expect(
      seen.some((w) => w.includes('<gs-timeline>') && w.includes('orientation')),
    ).to.equal(true);
    await expect(seen.some((w) => w.includes('<gs-timeline-item>'))).to.equal(true);
  });

  it('gives each item its position and side through custom states', async () => {
    const el = await fixture<GsTimeline>(html`
      <gs-timeline layout="alternate">
        <gs-timeline-item>A</gs-timeline-item>
        <gs-timeline-item>B</gs-timeline-item>
        <gs-timeline-item>C</gs-timeline-item>
      </gs-timeline>
    `);
    const items = [...el.querySelectorAll('gs-timeline-item')];
    const states = (i: Element) =>
      ['first', 'last', 'opposite-side'].filter((s) => i.matches(`:state(${s})`)).join();
    await expect(items.map(states).join('|')).to.equal('first|opposite-side|last');

    el.layout = 'start';
    await el.updateComplete;
    await expect(items.map(states).join('|')).to.equal('first||last');
  });
});

// Stage 4: semantics. Chromium's tree was read through CDP (timeline.spec.md, Stage 4 results);
// these tests assert the DOM that tree comes from, in all three engines, and axe for each state.

/** Waits for observers (MutationObserver, ResizeObserver) and the render they request. */
async function settle(el: GsTimeline): Promise<void> {
  for (let i = 0; i < 2; i++) {
    await new Promise((r) => requestAnimationFrame(r));
    await el.updateComplete;
  }
}

const base = (el: GsTimeline) => el.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;
const stopState = (el: GsTimeline) => {
  const b = base(el);
  return `${b.getAttribute('tabindex')} ${b.getAttribute('role')} ${b.getAttribute('aria-label')}`;
};

/**
 * A horizontal timeline in a 500px box (wider than the 30rem breakpoint, so it isn't stacked)
 * whose three items are each 200px, so it overflows.
 */
const HORIZONTAL = (label: string | undefined, link = false) => html`
  <div style="inline-size: 500px; --gs-timeline-item-min-inline-size: 200px">
    <gs-timeline orientation="horizontal" label=${label ?? ''}>
      <gs-timeline-item status="Done">Kickoff</gs-timeline-item>
      <gs-timeline-item status="Done">Beta</gs-timeline-item>
      <gs-timeline-item>${link ? html`<a href="#launch">Launch</a>` : 'Launch'}</gs-timeline-item>
    </gs-timeline>
  </div>
`;

describe('gs-timeline semantics', () => {
  it('names the list from label and drops the name when label is removed', async () => {
    const el = await fixture<GsTimeline>(html`
      <gs-timeline label="Order 1042"><gs-timeline-item>A</gs-timeline-item></gs-timeline>
    `);
    const list = el.shadowRoot!.querySelector('ol')!;
    await expect(list.getAttribute('aria-label')).to.equal('Order 1042');
    el.label = undefined;
    await el.updateComplete;
    await expect(list.hasAttribute('aria-label')).to.equal(false);
  });

  it('reads the status before the content, and renders no status element without status text', async () => {
    const el = await fixture<GsTimeline>(html`
      <gs-timeline>
        <gs-timeline-item status="Done"><h3>Ordered</h3></gs-timeline-item>
        <gs-timeline-item
          ><span slot="status">Expected Friday</span>
          <h3>Delivery</h3></gs-timeline-item
        >
        <gs-timeline-item><h3>No status</h3></gs-timeline-item>
      </gs-timeline>
    `);
    const items = [...el.querySelectorAll('gs-timeline-item')];
    await Promise.all(items.map((i) => i.updateComplete));
    const status = (i: GsTimelineItem) =>
      i.shadowRoot!.querySelector<HTMLElement>('[part="status"]')!;
    await expect(items.map((i) => status(i).hidden).join()).to.equal('false,false,true');
    // DOM order in the shadow root: the status comes before the default slot.
    const content = items[0].shadowRoot!.querySelector('[part="content"]')!;
    await expect(
      [...content.children].map((c) => c.getAttribute('part') ?? c.localName).join(),
    ).to.equal('status,slot');

    items[2].status = 'Delayed';
    await items[2].updateComplete;
    await expect(status(items[2]).hidden).to.equal(false);
    items[1].querySelector('[slot="status"]')!.remove();
    await items[1].updateComplete;
    await new Promise((r) => setTimeout(r));
    await items[1].updateComplete;
    await expect(status(items[1]).hidden).to.equal(true);
  });

  it('hides the status visually with hide-status but keeps it in the tree', async () => {
    const item = await fixture<GsTimelineItem>(html`
      <gs-timeline-item status="Done" hide-status>Ordered</gs-timeline-item>
    `);
    const status = item.shadowRoot!.querySelector<HTMLElement>('[part="status"]')!;
    const style = getComputedStyle(status);
    await expect(status.hidden).to.equal(false);
    await expect(style.display === 'none' || style.visibility === 'hidden').to.equal(false);
    await expect(`${status.offsetWidth}x${status.offsetHeight}`).to.equal('1x1');
    await expect(style.position).to.equal('absolute');
  });

  it('keeps the marker and connector out of the tree, marker slot content included', async () => {
    const item = await fixture<GsTimelineItem>(html`
      <gs-timeline-item
        ><svg slot="marker" role="img" aria-label="Truck"></svg>Shipped</gs-timeline-item
      >
    `);
    const axis = item.shadowRoot!.querySelector('[part="axis"]')!;
    await expect(axis.getAttribute('aria-hidden')).to.equal('true');
    await expect(axis.querySelector('[part="marker"] slot[name="marker"]') !== null).to.equal(true);
    await expect(axis.querySelector('[part="connector"]') !== null).to.equal(true);
  });

  it('warns once per page about children that are not items, and leaves them out', async () => {
    resetTimelineWarnings();
    const seen = await warnings(async () => {
      await fixture(
        html`<gs-timeline
          ><p>One</p>
          <gs-timeline-item>A</gs-timeline-item></gs-timeline
        >`,
      );
      await fixture(html`<gs-timeline><p>Two</p></gs-timeline>`);
    });
    await expect(seen.length).to.equal(1);
    await expect(seen[0].includes('<gs-timeline-item>')).to.equal(true);
  });
});

describe('gs-timeline scroller (scroll-region.ts)', () => {
  it('is a Tab stop and a region named by label while horizontal, overflowing, and holding nothing focusable', async () => {
    const wrapper = await fixture<HTMLElement>(HORIZONTAL('Milestones'));
    const el = wrapper.querySelector('gs-timeline')!;
    await settle(el);
    await expect(stopState(el)).to.equal('0 region Milestones');

    // Wide enough: no longer overflows.
    wrapper.style.inlineSize = '800px';
    await settle(el);
    await expect(stopState(el)).to.equal('null null null');

    // Vertical: never a stop.
    wrapper.style.inlineSize = '500px';
    el.orientation = 'vertical';
    await settle(el);
    await expect(stopState(el)).to.equal('null null null');
  });

  it('is not a stop when an item holds a link, and stops being one when a link is added', async () => {
    const withLink = await fixture<HTMLElement>(HORIZONTAL('Milestones', true));
    const a = withLink.querySelector('gs-timeline')!;
    await settle(a);
    await expect(stopState(a)).to.equal('null null null');

    const plain = await fixture<HTMLElement>(HORIZONTAL('Milestones'));
    const b = plain.querySelector('gs-timeline')!;
    await settle(b);
    await expect(stopState(b)).to.equal('0 region Milestones');
    const link = document.createElement('a');
    link.href = '#x';
    link.textContent = 'More';
    b.querySelector('gs-timeline-item')!.append(link);
    await settle(b);
    await expect(stopState(b)).to.equal('null null null');
  });

  it('is an unnamed Tab stop without a label, and warns once per page', async () => {
    resetTimelineWarnings();
    const seen = await warnings(async () => {
      const wrapper = await fixture<HTMLElement>(HORIZONTAL(undefined));
      const el = wrapper.querySelector('gs-timeline')!;
      el.removeAttribute('label');
      await settle(el);
      await expect(stopState(el)).to.equal('0 null null');
    });
    await expect(seen.filter((w) => w.includes('label')).length).to.equal(1);
  });

  it('is reached by Tab', async () => {
    const wrapper = await fixture<HTMLElement>(html`
      <div>
        <button id="before">Before</button>
        ${HORIZONTAL('Milestones')}
      </div>
    `);
    const el = wrapper.querySelector('gs-timeline')!;
    await settle(el);
    wrapper.querySelector<HTMLButtonElement>('#before')!.focus();
    await sendKeys({ press: 'Tab' });
    await expect(el.shadowRoot!.activeElement?.getAttribute('part') ?? 'none').to.equal('base');
  });
});

describe('gs-timeline axe', () => {
  const STATES: [string, ReturnType<typeof html>][] = [
    [
      'vertical with every status form',
      html`<gs-timeline label="Order 1042">
        <gs-timeline-item variant="success" status="Done"
          ><time slot="opposite" datetime="2026-12-01">Dec 1</time>
          <h3>Ordered</h3></gs-timeline-item
        >
        <gs-timeline-item variant="info" status="In progress" hide-status
          ><svg slot="marker" viewBox="0 0 16 16"></svg>
          <h3>Shipped</h3>
          <a href="#t">Track the package</a></gs-timeline-item
        >
        <gs-timeline-item variant="warning"
          ><span slot="status">Delayed</span>
          <h3>Out for delivery</h3></gs-timeline-item
        >
        <gs-timeline-item variant="danger" status="Failed"><h3>Delivery</h3></gs-timeline-item>
        <gs-timeline-item><h3>Returned</h3></gs-timeline-item>
      </gs-timeline>`,
    ],
    [
      'alternate, no label',
      html`<gs-timeline layout="alternate" marker-alignment="center">
        <gs-timeline-item status="Done">A</gs-timeline-item>
        <gs-timeline-item>B</gs-timeline-item>
      </gs-timeline>`,
    ],
    ['empty', html`<gs-timeline label="Nothing yet"></gs-timeline>`],
    ['horizontal, scrolling', HORIZONTAL('Milestones')],
    ['horizontal, with a link', HORIZONTAL('Milestones', true)],
  ];
  for (const [name, template] of STATES) {
    it(`passes: ${name}`, async () => {
      const wrapper = await fixture<HTMLElement>(html`<main>${template}</main>`);
      const el = wrapper.querySelector('gs-timeline')!;
      await settle(el);
      await expect(wrapper).to.be.accessible();
    });
  }
});

// Stage 5: keyboard and focus. The timeline adds no keys (timeline.spec.md, Keyboard); each row of
// the keyboard table has a test here or in the scroller tests above. Fields stand in for an item's
// controls: WebKit leaves links and buttons out of the Tab order with Safari's defaults (CLAUDE.md
// section 5), but always tabs to text fields.

/** A timeline whose three items each hold a field, between two fields outside it. */
const WITH_FIELDS = (attrs: { layout?: string; orientation?: string; dir?: string }) => html`
  <div dir=${attrs.dir ?? 'ltr'} style="inline-size: 900px">
    <input id="before" aria-label="Before" />
    <gs-timeline
      label="Steps"
      layout=${attrs.layout ?? 'start'}
      orientation=${attrs.orientation ?? 'vertical'}
    >
      <gs-timeline-item status="Done"
        ><span slot="opposite">Dec 1</span>One <input id="f1" aria-label="One"
      /></gs-timeline-item>
      <gs-timeline-item status="Done"
        ><span slot="opposite">Dec 2</span>Two <input id="f2" aria-label="Two"
      /></gs-timeline-item>
      <gs-timeline-item
        ><span slot="opposite">Dec 3</span>Three <input id="f3" aria-label="Three"
      /></gs-timeline-item>
    </gs-timeline>
    <input id="after" aria-label="After" />
  </div>
`;

/** The id of each element focused by pressing `key` `count` times from `start`. */
async function focusPath(wrapper: HTMLElement, start: string, key: string, count: number) {
  wrapper.querySelector<HTMLInputElement>(`#${start}`)!.focus();
  const path: string[] = [];
  for (let i = 0; i < count; i++) {
    await sendKeys({ press: key });
    path.push(document.activeElement?.id ?? 'none');
  }
  return path.join();
}

describe('gs-timeline keyboard', () => {
  const CASES: [string, { layout?: string; orientation?: string; dir?: string }][] = [
    ['start', {}],
    ['end', { layout: 'end' }],
    ['alternate', { layout: 'alternate' }],
    ['horizontal', { orientation: 'horizontal' }],
    ['alternate, right-to-left', { layout: 'alternate', dir: 'rtl' }],
    ['horizontal, right-to-left', { orientation: 'horizontal', dir: 'rtl' }],
  ];
  for (const [name, attrs] of CASES) {
    it(`Tab and Shift + Tab follow DOM order: ${name}`, async () => {
      const wrapper = await fixture<HTMLElement>(WITH_FIELDS(attrs));
      await settle(wrapper.querySelector('gs-timeline')!);
      await expect(await focusPath(wrapper, 'before', 'Tab', 4)).to.equal('f1,f2,f3,after');
      await expect(await focusPath(wrapper, 'after', 'Shift+Tab', 4)).to.equal('f3,f2,f1,before');
    });
  }

  it('adds no Tab stop of its own while nothing scrolls', async () => {
    const wrapper = await fixture<HTMLElement>(html`
      <div>
        <input id="before" aria-label="Before" />
        <gs-timeline label="Steps"
          ><gs-timeline-item status="Done">One</gs-timeline-item></gs-timeline
        >
        <input id="after" aria-label="After" />
      </div>
    `);
    await settle(wrapper.querySelector('gs-timeline')!);
    await expect(await focusPath(wrapper, 'before', 'Tab', 1)).to.equal('after');
  });

  it('Shift + Tab reaches the scroller from after it', async () => {
    const wrapper = await fixture<HTMLElement>(html`
      <div>${HORIZONTAL('Milestones')}<input id="after" aria-label="After" /></div>
    `);
    const el = wrapper.querySelector('gs-timeline')!;
    await settle(el);
    wrapper.querySelector<HTMLInputElement>('#after')!.focus();
    await sendKeys({ press: 'Shift+Tab' });
    await expect(el.shadowRoot!.activeElement?.getAttribute('part') ?? 'none').to.equal('base');
  });

  it('the arrow keys scroll the focused scroller, as a focused native scroller in this engine', async () => {
    const wrapper = await fixture<HTMLElement>(html`
      <div>
        <div id="native" tabindex="0" style="overflow-x: auto; inline-size: 300px">
          <div style="inline-size: 600px">native</div>
        </div>
        ${HORIZONTAL('Milestones')}
      </div>
    `);
    const el = wrapper.querySelector('gs-timeline')!;
    await settle(el);
    const native = wrapper.querySelector<HTMLElement>('#native')!;
    native.focus();
    await sendKeys({ press: 'ArrowRight' });
    await sendKeys({ press: 'ArrowRight' });
    await new Promise((r) => setTimeout(r, 300));
    const b = base(el);
    b.focus();
    await expect(el.shadowRoot!.activeElement === b).to.equal(true);
    await sendKeys({ press: 'ArrowRight' });
    await sendKeys({ press: 'ArrowRight' });
    await new Promise((r) => setTimeout(r, 300));
    // Where the native baseline scrolls (Chromium, Firefox), the timeline's scroller must too.
    // Playwright's WebKit is inconsistent: it scrolled neither at first, then this scroller 40px on
    // a second try while the native one stayed at 0 (measured 2026-12-16), so there the baseline
    // proves nothing and Safari is checked in Stage 9.
    if (native.scrollLeft > 0) await expect(b.scrollLeft > 0).to.equal(true);
  });

  it('keeps focus on a control inside an item when the layout changes', async () => {
    const wrapper = await fixture<HTMLElement>(WITH_FIELDS({}));
    const el = wrapper.querySelector('gs-timeline')!;
    await settle(el);
    wrapper.querySelector<HTMLInputElement>('#f2')!.focus();
    el.layout = 'alternate';
    await settle(el);
    el.orientation = 'horizontal';
    await settle(el);
    await expect(document.activeElement?.id ?? 'none').to.equal('f2');
  });
});

// Stage 6: styling and tokens (timeline.spec.md, Tokens; timeline.visual.md, sections 2–6).
describe('gs-timeline styling', () => {
  /** Kept connected for the whole block: WebKit's shared sheet keeps stale media results once
   * every instance disconnects (CLAUDE.md section 5, shadow stylesheet media). */
  let keeper: HTMLElement;

  before(async () => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/tokens/tokens.css';
    const loaded = new Promise((resolve) => link.addEventListener('load', resolve));
    document.head.append(link);
    await loaded;
    keeper = document.createElement('div');
    keeper.innerHTML = '<gs-timeline><gs-timeline-item>keep</gs-timeline-item></gs-timeline>';
    keeper.hidden = true;
    document.body.append(keeper);
  });

  after(() => keeper.remove());

  afterEach(async () => {
    await emulateMedia({ forcedColors: 'none' }).catch(() => undefined);
    document.documentElement.style.fontSize = '';
  });

  /** A color value computed to rgb(), inside `inside` (so theme subtrees apply). */
  function resolveColor(value: string, inside: Element = document.body): string {
    const probe = document.createElement('span');
    probe.style.color = value;
    inside.append(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    return computed;
  }

  function luminance(c: string): number {
    const [r, g, b] = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map((v) => {
      const x = Number(v) / 255;
      return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrast(a: string, b: string): number {
    const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  }

  const part = (item: Element, name: string) =>
    item.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
  const rect = (item: Element, name: string) => part(item, name).getBoundingClientRect();
  const itemsOf = (el: Element) => [...el.querySelectorAll('gs-timeline-item')];

  /** A timeline in a box of `width`px, settled. */
  async function timeline(
    attrs: string,
    width = 640,
    wrapperAttrs = '',
    items = ORDER,
  ): Promise<GsTimeline> {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<div ${wrapperAttrs} style="inline-size: ${width}px; line-height: 1.5; font-size: 16px; background: var(--gs-color-surface); color: var(--gs-color-text)"><gs-timeline ${attrs}>${items}</gs-timeline></div>`;
    const el = wrapper.querySelector('gs-timeline')!;
    await settle(el);
    await Promise.all(itemsOf(el).map((i) => i.updateComplete));
    return el;
  }

  const ORDER = `
    <gs-timeline-item variant="success" status="Done"><time slot="opposite">Dec 1</time><svg slot="marker" viewBox="0 0 16 16"></svg><h3 style="margin:0">Ordered</h3></gs-timeline-item>
    <gs-timeline-item variant="info" status="In progress"><time slot="opposite">December 3</time><p style="margin:0">Shipped</p></gs-timeline-item>
    <gs-timeline-item><time slot="opposite">Dec 5</time><p style="margin:0">Delivery</p></gs-timeline-item>`;

  describe('vertical layouts', () => {
    it('start: opposite before the axis, the event after it, columns shared down the list', async () => {
      const el = await timeline('');
      const items = itemsOf(el);
      const [a, b] = items;
      await expect(rect(a, 'opposite').right <= rect(a, 'axis').left + 0.5).to.equal(true);
      await expect(rect(a, 'content').left >= rect(a, 'axis').right - 0.5).to.equal(true);
      // Shared columns: every axis at the same place, and the opposite column as wide as the widest
      // date ("December 3"), so the short dates line up with it.
      const axes = items.map((i) => Math.round(rect(i, 'axis').left));
      await expect(new Set(axes).size).to.equal(1);
      await expect(Math.round(rect(a, 'opposite').width)).to.equal(
        Math.round(rect(b, 'opposite').width),
      );
      // Text aligns toward the axis (visual spec, assumption 12).
      await expect(getComputedStyle(part(a, 'opposite')).textAlign).to.equal('end');
      await expect(getComputedStyle(part(a, 'content')).textAlign).to.equal('start');
      // Axis gap 12px (--gs-space-3) on the side toward the axis; 24px (--gs-space-6) to the next item.
      await expect(getComputedStyle(part(a, 'content')).paddingInlineStart).to.equal('12px');
      await expect(getComputedStyle(part(a, 'opposite')).paddingInlineEnd).to.equal('12px');
      await expect(getComputedStyle(part(a, 'content')).paddingBlockEnd).to.equal('24px');
      await expect(getComputedStyle(part(items[2], 'content')).paddingBlockEnd).to.equal('0px');
      // The axis is 24px wide (assumption 6).
      await expect(Math.round(rect(a, 'axis').width)).to.equal(24);
    });

    it('end: the event before the axis and the opposite after it', async () => {
      const [a] = itemsOf(await timeline('layout="end"'));
      await expect(rect(a, 'content').right <= rect(a, 'axis').left + 0.5).to.equal(true);
      await expect(rect(a, 'opposite').left >= rect(a, 'axis').right - 0.5).to.equal(true);
      await expect(getComputedStyle(part(a, 'content')).textAlign).to.equal('end');
    });

    it('alternate: the axis down the middle, sides swapping on every second item', async () => {
      const el = await timeline('layout="alternate"');
      const [a, b] = itemsOf(el);
      const box = el.getBoundingClientRect();
      const axis = rect(a, 'axis');
      await expect(Math.abs(axis.left + axis.width / 2 - (box.left + box.width / 2)) < 1).to.equal(
        true,
      );
      await expect(rect(a, 'content').left >= axis.right - 0.5).to.equal(true);
      await expect(rect(b, 'content').right <= rect(b, 'axis').left + 0.5).to.equal(true);
      await expect(rect(b, 'opposite').left >= rect(b, 'axis').right - 0.5).to.equal(true);
    });

    it('right-to-left mirrors the columns', async () => {
      const [a] = itemsOf(await timeline('', 640, 'dir="rtl"'));
      await expect(rect(a, 'opposite').left >= rect(a, 'axis').right - 0.5).to.equal(true);
      await expect(rect(a, 'content').right <= rect(a, 'axis').left + 0.5).to.equal(true);
    });
  });

  describe('markers and connectors', () => {
    it('a 12px dot and a 24px icon marker, centered on one line, the connector 2px wide and 4px below', async () => {
      const [icon, dot, last] = itemsOf(await timeline(''));
      await expect(`${rect(dot, 'marker').width}x${rect(dot, 'marker').height}`).to.equal('12x12');
      await expect(`${rect(icon, 'marker').width}x${rect(icon, 'marker').height}`).to.equal(
        '24x24',
      );
      const center = (r: DOMRect) => Math.round(r.left + r.width / 2);
      await expect(center(rect(dot, 'marker'))).to.equal(center(rect(icon, 'marker')));
      await expect(center(rect(dot, 'connector'))).to.equal(center(rect(dot, 'marker')));
      await expect(rect(dot, 'connector').width).to.equal(2);
      await expect(Math.round(rect(dot, 'connector').top - rect(dot, 'marker').bottom)).to.equal(4);
      // On the first line: half of (1lh − 12px) = 6px down, for a 24px line (amendment V2).
      await expect(Math.round(rect(dot, 'marker').top - rect(dot, 'base').top)).to.equal(6);
      await expect(getComputedStyle(part(last, 'connector')).visibility).to.equal('hidden');
    });

    it('--gs-timeline-marker-offset moves the marker; marker-alignment="center" centers it on the item', async () => {
      const [, dot] = itemsOf(await timeline('', 640, 'style="--gs-timeline-marker-offset: 10px"'));
      // The wrapper's inline style is replaced by `timeline()`, so set the token on the timeline.
      dot.parentElement!.style.setProperty('--gs-timeline-marker-offset', '10px');
      await expect(Math.round(rect(dot, 'marker').top - rect(dot, 'base').top)).to.equal(10);

      const [, mid] = itemsOf(await timeline('marker-alignment="center"'));
      const base = rect(mid, 'base');
      const marker = rect(mid, 'marker');
      await expect(
        Math.abs(marker.top + marker.height / 2 - (base.top + base.height / 2)) <= 1,
      ).to.equal(true);
    });

    it('colors: neutral and tone markers, tone status text, subtle opposite text, border connector', async () => {
      const el = await timeline('');
      const [success, info, neutral] = itemsOf(el);
      const css = (i: Element, p: string) => getComputedStyle(part(i, p));
      await expect(css(neutral, 'marker').backgroundColor).to.equal(
        resolveColor('var(--gs-color-text-subtle)'),
      );
      await expect(css(info, 'marker').backgroundColor).to.equal(
        resolveColor('var(--gs-color-info-icon)'),
      );
      await expect(css(success, 'marker').color).to.equal(
        resolveColor('var(--gs-color-text-inverse)'),
      );
      await expect(css(success, 'status').color).to.equal(
        resolveColor('var(--gs-color-success-fg)'),
      );
      await expect(css(info, 'opposite').color).to.equal(
        resolveColor('var(--gs-color-text-subtle)'),
      );
      await expect(css(info, 'connector').backgroundColor).to.equal(
        resolveColor('var(--gs-color-border)'),
      );
      // Status text: the label sm role.
      await expect(`${css(info, 'status').fontSize} ${css(info, 'status').fontWeight}`).to.equal(
        '14px 500',
      );
    });

    it('component tokens win over the variant and the semantic fallbacks', async () => {
      const el = await timeline(
        'style="--gs-timeline-marker-bg: rgb(1, 2, 3); --gs-timeline-gap: 40px; --gs-timeline-marker-size: 16px"',
      );
      const [, info] = itemsOf(el);
      await expect(getComputedStyle(part(info, 'marker')).backgroundColor).to.equal('rgb(1, 2, 3)');
      await expect(getComputedStyle(part(info, 'content')).paddingBlockEnd).to.equal('40px');
      await expect(rect(info, 'marker').width).to.equal(16);
    });
  });

  describe('horizontal', () => {
    it('items in a row: opposite above the axis, the event below, each at least 12rem', async () => {
      const el = await timeline('orientation="horizontal"', 1000);
      const [a, b] = itemsOf(el);
      await expect(rect(a, 'opposite').bottom <= rect(a, 'axis').top + 0.5).to.equal(true);
      await expect(rect(a, 'content').top >= rect(a, 'axis').bottom - 0.5).to.equal(true);
      await expect(rect(b, 'axis').left >= rect(a, 'axis').right - 0.5).to.equal(true);
      // Shared rows: every axis at the same height.
      await expect(Math.round(rect(a, 'axis').top)).to.equal(Math.round(rect(b, 'axis').top));
      await expect(rect(a, 'connector').height).to.equal(2);
      await expect(el.matches(':state(stacked)')).to.equal(false);
    });

    it('overflows into its base when the items need more room, and draws the focus ring inside', async () => {
      const el = await timeline('orientation="horizontal" label="Steps"', 500);
      const b = base(el);
      await expect(b.scrollWidth > b.clientWidth).to.equal(true);
      // Each item is 192px (--gs-size-timeline) at least.
      await expect(Math.round(rect(itemsOf(el)[0], 'base').width) >= 192).to.equal(true);
      const field = document.createElement('input');
      field.setAttribute('aria-label', 'Before');
      el.before(field);
      field.focus();
      await sendKeys({ press: 'Tab' });
      await expect(b.matches(':focus-visible')).to.equal(true);
      const style = getComputedStyle(b);
      await expect(`${style.outlineWidth} ${style.outlineOffset} ${style.outlineColor}`).to.equal(
        `2px -2px ${resolveColor('var(--gs-focus-ring-color)')}`,
      );
      field.remove();
    });

    it('right-to-left runs the row from the right', async () => {
      const [a, b] = itemsOf(await timeline('orientation="horizontal"', 1000, 'dir="rtl"'));
      await expect(rect(b, 'axis').right <= rect(a, 'axis').left + 0.5).to.equal(true);
    });
  });

  describe('narrow (stacked)', () => {
    it('below 30rem every layout draws vertical start, the opposite above the event in its column', async () => {
      for (const attrs of ['', 'layout="end"', 'layout="alternate"', 'orientation="horizontal"']) {
        const el = await timeline(attrs, 400);
        const [a, b] = itemsOf(el);
        await expect(`${attrs}: ${el.matches(':state(stacked)')}`).to.equal(`${attrs}: true`);
        await expect(rect(a, 'content').left >= rect(a, 'axis').right - 0.5).to.equal(true);
        await expect(rect(b, 'content').left >= rect(b, 'axis').right - 0.5).to.equal(true);
        await expect(Math.round(rect(a, 'opposite').left)).to.equal(
          Math.round(rect(a, 'content').left),
        );
        await expect(rect(a, 'opposite').bottom <= rect(a, 'content').top + 0.5).to.equal(true);
        await expect(base(el).scrollWidth <= base(el).clientWidth).to.equal(true);
      }
    });

    it('follows its own width, not the viewport, both ways', async () => {
      const el = await timeline('layout="alternate"', 640);
      await expect(el.matches(':state(stacked)')).to.equal(false);
      el.parentElement!.style.inlineSize = '470px';
      await settle(el);
      await expect(el.matches(':state(stacked)')).to.equal(true);
      el.parentElement!.style.inlineSize = '490px';
      await settle(el);
      await expect(el.matches(':state(stacked)')).to.equal(false);
    });

    it('larger text moves the breakpoint (200% text: 30rem is 960px)', async () => {
      document.documentElement.style.fontSize = '32px';
      const el = await timeline('', 720);
      await expect(el.matches(':state(stacked)')).to.equal(true);
    });

    it('has a minimum width in a shrink-to-fit parent, never wider than its container', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div style="display: flex; flex-direction: column; align-items: center; inline-size: 600px">
          <gs-timeline><gs-timeline-item>A</gs-timeline-item></gs-timeline>
        </div>
      `);
      const el = wrapper.querySelector('gs-timeline')!;
      await settle(el);
      await expect(Math.round(el.getBoundingClientRect().width)).to.equal(192);
      wrapper.style.inlineSize = '150px';
      await settle(el);
      await expect(Math.round(el.getBoundingClientRect().width)).to.equal(150);
    });
  });

  describe('contrast', () => {
    for (const theme of ['light', 'dark']) {
      it(`${theme}: markers 3:1 and status and opposite text 4.5:1 on the surface and inside a raised Card`, async () => {
        for (const surface of ['--gs-color-surface', '--gs-color-surface-raised']) {
          const all = `<gs-timeline-item status="N"><span slot="opposite">d</span>n</gs-timeline-item>${TIMELINE_ITEM_VARIANTS.map((v) => `<gs-timeline-item variant="${v}" status="${v}">${v}</gs-timeline-item>`).join('')}`;
          const el = await timeline('', 640, `data-gs-theme="${theme}"`, all);
          const scope = el.parentElement!;
          scope.style.background = `var(${surface})`;
          const bg = getComputedStyle(scope).backgroundColor;
          for (const item of itemsOf(el)) {
            const name = `${theme} ${surface} ${item.variant ?? 'neutral'}`;
            await expect(
              `${name} marker ${contrast(getComputedStyle(part(item, 'marker')).backgroundColor, bg) >= 3}`,
            ).to.equal(`${name} marker true`);
            await expect(
              `${name} status ${contrast(getComputedStyle(part(item, 'status')).color, bg) >= 4.5}`,
            ).to.equal(`${name} status true`);
          }
          const opp = getComputedStyle(part(itemsOf(el)[0], 'opposite')).color;
          await expect(contrast(opp, bg) >= 4.5).to.equal(true);
          await expect(scope).to.be.accessible();
        }
      });
    }
  });

  describe('forced colors', () => {
    beforeEach(async function () {
      await emulateMedia({ forcedColors: 'active' }).catch(() => undefined);
      if (!matchMedia('(forced-colors: active)').matches) this.skip();
    });

    it('markers and lines in CanvasText, the icon in Canvas, every tone collapsing to CanvasText text', async () => {
      const [success, info] = itemsOf(await timeline(''));
      const css = (i: Element, p: string) => getComputedStyle(part(i, p));
      await expect(css(info, 'marker').backgroundColor).to.equal(resolveColor('CanvasText'));
      await expect(css(info, 'connector').backgroundColor).to.equal(resolveColor('CanvasText'));
      await expect(css(success, 'marker').color).to.equal(resolveColor('Canvas'));
      await expect(css(success, 'status').color).to.equal(resolveColor('CanvasText'));
      await expect(css(info, 'opposite').color).to.equal(resolveColor('CanvasText'));
      await expect(css(info, 'marker').boxShadow).to.equal('none');
    });
  });
});

// Stage 7: the rest of the testing outline (timeline.spec.md, Testing outline): every property's
// live change, the status slot's precedence, every enumerated attribute's unknown value, no events
// and no motion, and axe over every layout, orientation, direction, tone, and theme with the token
// sheet loaded.
describe('gs-timeline properties and states', () => {
  it('the status slot wins over the status attribute', async () => {
    const item = await fixture<GsTimelineItem>(html`
      <gs-timeline-item status="Done"><span slot="status">Delivered</span>Ordered</gs-timeline-item>
    `);
    const slot = item.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="status"]')!;
    await expect(
      slot
        .assignedElements()
        .map((e) => e.textContent)
        .join(),
    ).to.equal('Delivered');
    // The attribute's text is fallback content, not rendered while the slot has content.
    await expect(
      slot
        .assignedNodes({ flatten: true })
        .map((n) => n.textContent)
        .join(),
    ).to.equal('Delivered');
  });

  it('opposite is hidden while its slot is empty and shown once content arrives', async () => {
    const item = await fixture<GsTimelineItem>(html`<gs-timeline-item>Ordered</gs-timeline-item>`);
    const opposite = item.shadowRoot!.querySelector<HTMLElement>('[part="opposite"]')!;
    await expect(opposite.hidden).to.equal(true);
    const time = document.createElement('time');
    time.slot = 'opposite';
    time.textContent = 'Dec 1';
    item.append(time);
    await new Promise((r) => setTimeout(r));
    await item.updateComplete;
    await expect(opposite.hidden).to.equal(false);
  });

  it('a marker slot icon makes the marker an icon marker; removing it brings the dot back', async () => {
    const item = await fixture<GsTimelineItem>(html`
      <gs-timeline-item><svg slot="marker" viewBox="0 0 16 16"></svg>Ordered</gs-timeline-item>
    `);
    const marker = item.shadowRoot!.querySelector('[part="marker"]')!;
    await expect(marker.className).to.equal('icon');
    item.querySelector('svg')!.remove();
    await new Promise((r) => setTimeout(r));
    await item.updateComplete;
    await expect(marker.className).to.equal('dot');
  });

  it('variant, status, and hide-status change live and reflect', async () => {
    const item = await fixture<GsTimelineItem>(html`<gs-timeline-item>Ordered</gs-timeline-item>`);
    const status = item.shadowRoot!.querySelector<HTMLElement>('[part="status"]')!;
    item.variant = 'danger';
    item.status = 'Failed';
    item.hideStatus = true;
    await item.updateComplete;
    await expect(item.getAttribute('variant')).to.equal('danger');
    await expect(item.hasAttribute('hide-status')).to.equal(true);
    await expect(status.hidden).to.equal(false);
    await expect(status.textContent.trim()).to.equal('Failed');
    item.variant = undefined;
    item.status = undefined;
    item.hideStatus = false;
    await item.updateComplete;
    await expect(item.getAttributeNames().join()).to.equal('');
    await expect(status.hidden).to.equal(true);
  });

  it('marker-alignment and layout changes reach every item', async () => {
    const el = await fixture<GsTimeline>(html`
      <gs-timeline style="inline-size: 640px">
        <gs-timeline-item>A</gs-timeline-item>
        <gs-timeline-item>B</gs-timeline-item>
      </gs-timeline>
    `);
    await settle(el);
    const classes = () =>
      [...el.querySelectorAll('gs-timeline-item')]
        .map((i) => i.shadowRoot!.querySelector('[part="base"]')!.className)
        .join('|');
    await expect(classes()).to.equal('vertical content-after|vertical content-after');
    el.markerAlignment = 'center';
    el.layout = 'alternate';
    await settle(el);
    await expect(classes()).to.equal(
      'vertical content-after center|vertical content-before center',
    );
    el.layout = 'end';
    el.orientation = 'horizontal';
    await settle(el);
    // A horizontal timeline has no layout: events after the axis.
    await expect(classes()).to.equal(
      'horizontal content-after center|horizontal content-after center',
    );
  });

  it('reads unknown layout and marker-alignment values as the default, one warning each', async () => {
    resetVariantWarnings();
    const seen = await warnings(async () => {
      const el = await fixture<GsTimeline>(html`
        <gs-timeline layout="zigzag" marker-alignment="end"></gs-timeline>
      `);
      await expect(`${el.layout} ${el.markerAlignment}`).to.equal('start start');
      await fixture(html`<gs-timeline layout="zigzag"></gs-timeline>`);
    });
    await expect(seen.filter((w) => w.includes('layout')).length).to.equal(1);
    await expect(seen.filter((w) => w.includes('marker-alignment')).length).to.equal(1);
  });

  it('fires no events: changes from code, items added, and resizing are silent', async () => {
    const wrapper = await fixture<HTMLElement>(html`
      <div style="inline-size: 640px">
        <gs-timeline><gs-timeline-item status="Done">A</gs-timeline-item></gs-timeline>
      </div>
    `);
    const el = wrapper.querySelector('gs-timeline')!;
    const fired: string[] = [];
    const record = (e: Event) => {
      if (e.type.startsWith('gs-')) fired.push(e.type);
    };
    // Listen for every gs- event name used in the library at the timeline's level and above.
    const names = ['gs-open', 'gs-close', 'gs-select', 'gs-toggle', 'gs-change', 'gs-scroll'];
    for (const n of names) wrapper.addEventListener(n, record);
    el.layout = 'alternate';
    el.orientation = 'horizontal';
    el.append(document.createElement('gs-timeline-item'));
    wrapper.style.inlineSize = '300px';
    await settle(el);
    await expect(fired.join()).to.equal('');
  });

  it('nothing moves: no transitions or animations on any part', async () => {
    const el = await fixture<GsTimeline>(html`
      <gs-timeline orientation="horizontal" label="Steps">
        <gs-timeline-item status="Done"><span slot="opposite">Dec 1</span>A</gs-timeline-item>
      </gs-timeline>
    `);
    const item = el.querySelector('gs-timeline-item')!;
    const parts = [
      ...el.shadowRoot!.querySelectorAll('[part]'),
      ...item.shadowRoot!.querySelectorAll('[part]'),
    ];
    const moving = parts.filter((p) => {
      const s = getComputedStyle(p);
      return (
        s.animationName !== 'none' || s.transitionDuration.split(',').some((d) => parseFloat(d) > 0)
      );
    });
    await expect(moving.map((p) => p.getAttribute('part')).join()).to.equal('');
  });

  it('upgrades items parsed in one go with the timeline (child upgrade order)', async () => {
    const wrapper = await fixture<HTMLElement>(html`<div></div>`);
    wrapper.innerHTML =
      '<gs-timeline label="Parsed"><gs-timeline-item status="Done">A</gs-timeline-item><gs-timeline-item>B</gs-timeline-item></gs-timeline>';
    const el = wrapper.querySelector('gs-timeline')!;
    await settle(el);
    const slots = el.shadowRoot!.querySelectorAll<HTMLSlotElement>('li > slot');
    await expect(slots.length).to.equal(2);
    await expect([...slots].map((s) => s.assignedElements()[0]?.textContent).join()).to.equal(
      'A,B',
    );
    await expect(el.querySelector('gs-timeline-item')!.matches(':state(first)')).to.equal(true);
  });
});

describe('gs-timeline axe, styled', () => {
  before(async () => {
    if (document.querySelector('link[data-timeline-tokens]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/tokens/tokens.css';
    link.dataset.timelineTokens = '';
    const loaded = new Promise((resolve) => link.addEventListener('load', resolve));
    document.head.append(link);
    await loaded;
  });

  /** Every tone, hide-status, a marker icon, opposite dates, slotted status, and a link. */
  const ALL_ITEMS = `
    <gs-timeline-item status="Note"><time slot="opposite" datetime="2026-12-01">Dec 1</time><h3>Neutral</h3></gs-timeline-item>
    <gs-timeline-item variant="info" status="In progress"><time slot="opposite">Dec 2</time><svg slot="marker" viewBox="0 0 16 16"></svg><h3>Info</h3><a href="#track">Track the package</a></gs-timeline-item>
    <gs-timeline-item variant="success" status="Done" hide-status><time slot="opposite">Dec 3</time><h3>Success</h3></gs-timeline-item>
    <gs-timeline-item variant="warning"><span slot="status">Delayed</span><h3>Warning</h3></gs-timeline-item>
    <gs-timeline-item variant="danger" status="Failed"><h3>Danger</h3></gs-timeline-item>
    <gs-timeline-item><h3>No status</h3></gs-timeline-item>`;

  /** Horizontal with no focusable content, so the scroller is a named region. */
  const NO_LINKS = ALL_ITEMS.replace('<a href="#track">Track the package</a>', '');

  const LAYOUTS: [string, string, number, string][] = [
    ['start', '', 720, ALL_ITEMS],
    ['end', 'layout="end"', 720, ALL_ITEMS],
    ['alternate', 'layout="alternate"', 720, ALL_ITEMS],
    ['center', 'marker-alignment="center"', 720, ALL_ITEMS],
    ['horizontal, fits', 'orientation="horizontal"', 1400, ALL_ITEMS],
    ['horizontal, scrolling', 'orientation="horizontal"', 600, NO_LINKS],
    ['stacked', 'layout="alternate"', 320, ALL_ITEMS],
  ];

  for (const theme of ['light', 'dark']) {
    for (const dir of ['ltr', 'rtl']) {
      it(`${theme}, ${dir}: every layout, orientation, tone, and status form`, async function () {
        this.timeout(20000);
        // Items scrolled out of view inside the scroller are measured by axe against the page
        // behind them, so the whole test page takes the theme and its surface.
        const root = document.documentElement;
        root.dataset.gsTheme = theme;
        root.style.background = 'var(--gs-color-surface)';
        try {
          for (const [name, attrs, width, items] of LAYOUTS) {
            const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
            wrapper.innerHTML = `<main data-gs-theme="${theme}" dir="${dir}" style="inline-size: ${width}px; line-height: 1.5; background: var(--gs-color-surface); color: var(--gs-color-text)"><h2>${name}</h2><gs-timeline label="${name}" ${attrs}>${items}</gs-timeline></main>`;
            const el = wrapper.querySelector('gs-timeline')!;
            await settle(el);
            if (name === 'horizontal, scrolling') {
              await expect(`${name}: ${base(el).getAttribute('role')}`).to.equal(`${name}: region`);
            }
            await expect(wrapper).to.be.accessible();
            // One main landmark on the page at a time.
            wrapper.remove();
          }
        } finally {
          delete root.dataset.gsTheme;
          root.style.background = '';
        }
      });
    }
  }
});
