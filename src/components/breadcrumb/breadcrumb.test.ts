import { html } from 'lit';
import { expect, fixture } from '@open-wc/testing';
import { emulateMedia, sendKeys } from '@web/test-runner-commands';
import { GsBreadcrumb } from './breadcrumb.js';
import { GsBreadcrumbItem } from './breadcrumb-item.js';

const part = (el: Element, name: string) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>(`[part~="${name}"]`),
];

/** The item's rendered link or text element. */
const inner = (el: Element) =>
  el.shadowRoot!.querySelector<HTMLElement>('[part="link"], [part="text"]')!;

const TRAIL = `<gs-breadcrumb-item href="/" id="home">Home</gs-breadcrumb-item>
  <gs-breadcrumb-item href="/docs/" id="docs">Docs</gs-breadcrumb-item>
  <gs-breadcrumb-item href="/docs/breadcrumb/" id="here">Breadcrumb</gs-breadcrumb-item>`;

async function trail(markup = TRAIL, attrs = '') {
  const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
  wrapper.innerHTML = `<gs-breadcrumb ${attrs}>${markup}</gs-breadcrumb>`;
  const el = wrapper.querySelector('gs-breadcrumb')!;
  await settle(el);
  return { wrapper, el };
}

/** Mutation observer callback, then Lit's render, then the items' renders. */
async function settle(el: GsBreadcrumb): Promise<void> {
  await new Promise((r) => setTimeout(r));
  await el.updateComplete;
  await Promise.all([...el.querySelectorAll('gs-breadcrumb-item')].map((i) => i.updateComplete));
}

/** Each list item's slotted item id, in order. */
const itemIds = (el: GsBreadcrumb) =>
  part(el, 'item').map((li) => li.querySelector('slot')!.assignedElements()[0]?.id ?? '');

/** Each item's rendered current state, `page` or `-`. */
const currents = (el: GsBreadcrumb) =>
  [...el.querySelectorAll('gs-breadcrumb-item')]
    .map((i) => inner(i).getAttribute('aria-current') ?? '-')
    .join(',');

/** Role and aria-* attributes on a host (CLAUDE.md 3.3). */
const hostAria = (el: Element) =>
  el
    .getAttributeNames()
    .filter((n) => n === 'role' || n.startsWith('aria-'))
    .join();

/** Runs `check` in the first animation frame after the caller inserted an element: before paint. */
function beforeFirstPaint<T>(check: () => T): Promise<T> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve(check())));
}

describe('gs-breadcrumb (scaffold)', () => {
  it('registers both elements, renders, and has the approved defaults', async () => {
    const { el } = await trail();
    const item = el.querySelector('gs-breadcrumb-item')!;
    await expect(customElements.get('gs-breadcrumb') === GsBreadcrumb).to.equal(true);
    await expect(customElements.get('gs-breadcrumb-item') === GsBreadcrumbItem).to.equal(true);
    // No label: the name comes from the locale's `breadcrumb` term ("Breadcrumb" in English).
    await expect(el.label).to.equal(undefined);
    await expect([item.href, String(item.current)].join()).to.equal('/,false');
    for (const host of [el, item]) await expect(hostAria(host)).to.equal('');
  });

  it('reads its attributes; label is not reflected, current is', async () => {
    const { el } = await trail(
      '<gs-breadcrumb-item href="/a/" current id="a">A</gs-breadcrumb-item>',
      'label="Fil d’Ariane"',
    );
    const item = el.querySelector('gs-breadcrumb-item')!;
    await expect([el.label, String(item.current)].join()).to.equal('Fil d’Ariane,true');
    el.label = 'Breadcrumb';
    item.current = false;
    await settle(el);
    await expect(el.getAttribute('label')).to.equal('Fil d’Ariane');
    await expect(item.hasAttribute('current')).to.equal(false);
  });
});

describe('gs-breadcrumb semantics', () => {
  it('renders a nav landmark named "Breadcrumb" around an ordered list, one item per crumb', async () => {
    const { el } = await trail();
    const nav = part(el, 'base')[0];
    await expect(nav.localName).to.equal('nav');
    await expect(nav.getAttribute('aria-label')).to.equal('Breadcrumb');
    await expect(part(el, 'list')[0].localName).to.equal('ol');
    await expect(
      part(el, 'item')
        .map((li) => li.localName)
        .join(),
    ).to.equal('li,li,li');
    await expect(itemIds(el).join()).to.equal('home,docs,here');
  });

  it('names the landmark by label', async () => {
    const { el } = await trail(TRAIL, 'label="Fil d’Ariane"');
    await expect(part(el, 'base')[0].getAttribute('aria-label')).to.equal('Fil d’Ariane');
  });

  it('each item renders a native link to its href, named by its text', async () => {
    const { el } = await trail();
    const item = el.querySelector('#docs')!;
    const link = inner(item) as HTMLAnchorElement;
    await expect(link.localName).to.equal('a');
    await expect(link.getAttribute('href')).to.equal('/docs/');
    await expect(link.querySelector('slot')!.assignedNodes()[0]?.textContent).to.equal('Docs');
  });

  it('an item without href renders text, not a link', async () => {
    const { el } = await trail(
      '<gs-breadcrumb-item href="/" id="a">Home</gs-breadcrumb-item><gs-breadcrumb-item id="t">This page</gs-breadcrumb-item>',
    );
    const text = inner(el.querySelector('#t')!);
    await expect([text.localName, text.getAttribute('part')].join()).to.equal('span,text');
  });

  it('the last item is the current page when none is marked', async () => {
    const { el } = await trail();
    await expect(currents(el)).to.equal('-,-,page');
  });

  it('an item marked current wins; a text current page is marked too', async () => {
    const marked = await trail(
      '<gs-breadcrumb-item href="/" id="a">Home</gs-breadcrumb-item><gs-breadcrumb-item href="/b/" current id="b">B</gs-breadcrumb-item><gs-breadcrumb-item href="/c/" id="c">C</gs-breadcrumb-item>',
    );
    await expect(currents(marked.el)).to.equal('-,page,-');
    const text = await trail(
      '<gs-breadcrumb-item href="/" id="a">Home</gs-breadcrumb-item><gs-breadcrumb-item id="t">This page</gs-breadcrumb-item>',
    );
    await expect(currents(text.el)).to.equal('-,page');
  });

  it('the current page moves with the trail and with current', async () => {
    const { el } = await trail();
    el.insertAdjacentHTML(
      'beforeend',
      '<gs-breadcrumb-item href="/docs/breadcrumb/api/" id="deeper">API</gs-breadcrumb-item>',
    );
    await settle(el);
    await expect([itemIds(el).join(), currents(el)].join(' ')).to.equal(
      'home,docs,here,deeper -,-,-,page',
    );
    el.querySelector<GsBreadcrumbItem>('#docs')!.current = true;
    await settle(el);
    await expect(currents(el)).to.equal('-,page,-,-');
    el.querySelector<GsBreadcrumbItem>('#docs')!.current = false;
    await settle(el);
    await expect(currents(el)).to.equal('-,-,-,page');
  });

  it('draws a separator before every crumb after the first, hidden from screen readers', async () => {
    const { el } = await trail();
    const seps = part(el, 'separator');
    await expect(seps.length).to.equal(2);
    await expect(
      seps.every((s) => s.getAttribute('aria-hidden') === 'true' && s.textContent === ''),
    ).to.equal(true);
    await expect(part(el, 'item')[0].querySelector('[part="separator"]') === null).to.equal(true);
  });

  it('children that are not items are not shown', async () => {
    const { el } = await trail(
      '<gs-breadcrumb-item href="/" id="a">Home</gs-breadcrumb-item><a href="/x/" id="x">X</a><gs-breadcrumb-item href="/b/" id="b">B</gs-breadcrumb-item>',
    );
    await expect(itemIds(el).join()).to.equal('a,b');
    await expect(el.querySelector<HTMLElement>('#x')!.getBoundingClientRect().width).to.equal(0);
  });

  it('puts nothing on either host and never makes the hosts focusable', async () => {
    const { el } = await trail();
    for (const host of [el, ...el.querySelectorAll('gs-breadcrumb-item')]) {
      await expect(hostAria(host)).to.equal('');
      await expect(host.hasAttribute('tabindex')).to.equal(false);
    }
  });
});

describe('gs-breadcrumb inserted as markup', () => {
  it('assigns items and the current page before the first paint', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<gs-breadcrumb>${TRAIL}</gs-breadcrumb>`;
    const el = wrapper.querySelector('gs-breadcrumb')!;
    const state = await beforeFirstPaint(() => `${itemIds(el).join()} ${currents(el)}`);
    await expect(state).to.equal('home,docs,here -,-,page');
  });
});

describe('gs-breadcrumb axe', () => {
  it('passes with links, a text current page, a marked current, and one item', async () => {
    for (const markup of [
      TRAIL,
      '<gs-breadcrumb-item href="/">Home</gs-breadcrumb-item><gs-breadcrumb-item>This page</gs-breadcrumb-item>',
      '<gs-breadcrumb-item href="/">Home</gs-breadcrumb-item><gs-breadcrumb-item href="/a/" current>A</gs-breadcrumb-item><gs-breadcrumb-item href="/a/b/">B</gs-breadcrumb-item>',
      '<gs-breadcrumb-item href="/">Home</gs-breadcrumb-item>',
    ]) {
      const { wrapper } = await trail(markup);
      await expect(wrapper).to.be.accessible();
    }
  });
});

describe('gs-breadcrumb keyboard and focus (no keys of its own)', () => {
  /** The ids (of the item hosts, for shadow links) Tab visits from a start field to an end field. */
  async function tabOrder(container: HTMLElement): Promise<string> {
    container.querySelector<HTMLInputElement>('.start')!.focus();
    const seen: string[] = [];
    for (let i = 0; i < 8; i++) {
      await sendKeys({ press: 'Tab' });
      const active = document.activeElement;
      if (active?.classList.contains('end')) break;
      seen.push(active?.id.replace(/^p-/, '') ?? '');
    }
    return seen.join();
  }

  it('Tab visits the links as it visits the same plain links (native parity)', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `
      <div id="inside"><input class="start" aria-label="Start" /><gs-breadcrumb>
        <gs-breadcrumb-item href="/" id="h">Home</gs-breadcrumb-item>
        <gs-breadcrumb-item href="/d/" id="d">Docs</gs-breadcrumb-item>
        <gs-breadcrumb-item id="t">This page</gs-breadcrumb-item>
      </gs-breadcrumb><input class="end" aria-label="End" /></div>
      <div id="plain"><input class="start" aria-label="Start" /><nav>
        <a href="/" id="p-h">Home</a><a href="/d/" id="p-d">Docs</a><span id="p-t">This page</span>
      </nav><input class="end" aria-label="End" /></div>`;
    await settle(wrapper.querySelector('gs-breadcrumb')!);
    const inside = await tabOrder(wrapper.querySelector('#inside')!);
    const plain = await tabOrder(wrapper.querySelector('#plain')!);
    // Safari's defaults leave links out of the Tab order (CLAUDE.md section 5): compare with the
    // same links in the same engine, rather than with a fixed list.
    await expect(inside).to.equal(plain);
    await expect(inside.split(',').includes('t')).to.equal(false);
  });

  it('changing the trail never moves focus', async () => {
    const { el } = await trail();
    const docsLink = inner(el.querySelector('#docs')!);
    docsLink.focus();
    el.insertAdjacentHTML(
      'beforeend',
      '<gs-breadcrumb-item href="/more/" id="more">More</gs-breadcrumb-item>',
    );
    el.querySelector('#home')!.remove();
    el.label = 'Path';
    await settle(el);
    await expect(document.activeElement?.id).to.equal('docs');
    await expect(el.querySelector('#docs')!.shadowRoot!.activeElement === docsLink).to.equal(true);
  });
});

describe('gs-breadcrumb styling', () => {
  before(async () => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/tokens/tokens.css';
    const loaded = new Promise((resolve) => link.addEventListener('load', resolve));
    document.head.append(link);
    await loaded;
  });

  afterEach(async () => {
    document.documentElement.removeAttribute('data-gs-theme');
    document.documentElement.removeAttribute('dir');
    await emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' }).catch(
      () => undefined,
    );
  });

  function rgb(color: string): [number, number, number] {
    const [r, g, b] = (color.match(/[\d.]+/g) ?? []).map(Number);
    return [r, g, b];
  }

  function contrast(a: string, b: string): number {
    const lum = (c: string) => {
      const [r, g, bl] = rgb(c).map((v) => {
        const x = v / 255;
        return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
    };
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  }

  function resolve(value: string): string {
    const probe = document.createElement('div');
    probe.style.color = value;
    document.body.append(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    return computed;
  }

  it('draws each separator as a rotated chevron of two borders, with no text', async () => {
    const { el } = await trail();
    const sep = getComputedStyle(part(el, 'separator')[0]);
    await expect(
      [sep.borderTopStyle, sep.borderRightStyle, sep.borderBottomStyle, sep.borderLeftStyle].join(),
    ).to.equal('solid,solid,none,none');
    await expect(sep.transform).to.not.equal('none');
    await expect(sep.borderTopColor).to.equal(resolve('var(--gs-color-text-subtle)'));
    await expect(getComputedStyle(part(el, 'separator')[0], '::before').content).to.equal('none');
  });

  it('RTL: the chevron is drawn on the other side and turned the other way', async () => {
    const { el } = await trail();
    const ltr = getComputedStyle(part(el, 'separator')[0]).transform;
    document.documentElement.dir = 'rtl';
    const rtl = await trail();
    const sep = getComputedStyle(part(rtl.el, 'separator')[0]);
    await expect([sep.borderLeftStyle, sep.borderRightStyle].join()).to.equal('solid,none');
    await expect(sep.transform === ltr).to.equal(false);
  });

  it('links are the text color, the current page the subtle color, both 4.5:1 in light and dark', async () => {
    for (const theme of ['light', 'dark']) {
      document.documentElement.setAttribute('data-gs-theme', theme);
      const { el } = await trail();
      const page = resolve('var(--gs-color-surface)');
      const link = getComputedStyle(inner(el.querySelector('#home')!)).color;
      const current = getComputedStyle(inner(el.querySelector('#here')!)).color;
      await expect(link).to.equal(resolve('var(--gs-color-text)'));
      await expect(current).to.equal(resolve('var(--gs-color-text-subtle)'));
      await expect(contrast(link, page) >= 4.5 && contrast(current, page) >= 4.5).to.equal(true);
    }
  });

  it('tokens set on the breadcrumb reach the items', async () => {
    const { el } = await trail(TRAIL, 'style="--gs-breadcrumb-link-color: rgb(0, 100, 0)"');
    await expect(getComputedStyle(inner(el.querySelector('#home')!)).color).to.equal(
      'rgb(0, 100, 0)',
    );
  });

  it('every link is at least 24×24 CSS px', async () => {
    const { el } = await trail(
      '<gs-breadcrumb-item href="/" id="a">A</gs-breadcrumb-item><gs-breadcrumb-item href="/b/" id="b">B</gs-breadcrumb-item>',
    );
    for (const item of el.querySelectorAll('gs-breadcrumb-item')) {
      const r = inner(item).getBoundingClientRect();
      await expect(r.width >= 24 && r.height >= 24).to.equal(true);
    }
  });

  it('shows a focus ring on a link focused from the keyboard', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<input id="before" aria-label="Before" /><gs-breadcrumb>${TRAIL}</gs-breadcrumb>`;
    const el = wrapper.querySelector('gs-breadcrumb')!;
    await settle(el);
    const start = document.createElement('input');
    wrapper.prepend(start);
    start.focus();
    await sendKeys({ press: 'Tab' }); // keyboard modality, on a field every engine tabs to
    start.remove();
    const link = inner(el.querySelector('#docs')!);
    link.focus();
    await expect(link.matches(':focus-visible')).to.equal(true);
    const cs = getComputedStyle(link);
    await expect([cs.outlineStyle, parseFloat(cs.outlineWidth) > 0].join()).to.equal('solid,true');
  });

  it('wraps onto more lines in a narrow container without overflowing', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div style="inline-size: 12rem"></div>`);
    wrapper.innerHTML = `<gs-breadcrumb><gs-breadcrumb-item href="/">Home</gs-breadcrumb-item>
      <gs-breadcrumb-item href="/a/">Accessibility</gs-breadcrumb-item>
      <gs-breadcrumb-item href="/a/k/">Keyboard map</gs-breadcrumb-item>
      <gs-breadcrumb-item href="/a/k/x/">Exceptions</gs-breadcrumb-item></gs-breadcrumb>`;
    const el = wrapper.querySelector('gs-breadcrumb')!;
    await settle(el);
    const list = part(el, 'list')[0];
    const tops = new Set(part(el, 'item').map((li) => Math.round(li.getBoundingClientRect().top)));
    await expect(tops.size > 1).to.equal(true);
    await expect(list.scrollWidth <= list.clientWidth + 1).to.equal(true);
  });

  it('reduced motion: link color changes are instant', async () => {
    const supported = await emulateMedia({ reducedMotion: 'reduce' }).then(
      () => true,
      () => false,
    );
    if (!supported) return;
    const { el } = await trail();
    await expect(getComputedStyle(inner(el.querySelector('#home')!)).transitionDuration).to.equal(
      '0s',
    );
    await emulateMedia({ reducedMotion: 'no-preference' });
  });

  it('forced colors: separators in CanvasText, links in LinkText', async () => {
    const supported = await emulateMedia({ forcedColors: 'active' }).then(
      () => true,
      () => false,
    );
    if (!supported || !matchMedia('(forced-colors: active)').matches) return;
    const { el } = await trail();
    await expect([
      getComputedStyle(part(el, 'separator')[0]).borderTopColor,
      getComputedStyle(inner(el.querySelector('#home')!)).color,
    ]).to.deep.equal([resolve('CanvasText'), resolve('LinkText')]);
  });
});

describe('gs-breadcrumb properties and edge cases', () => {
  it('label changes rename the landmark; an empty label leaves it unnamed', async () => {
    const { el } = await trail();
    el.label = 'Trail';
    await el.updateComplete;
    await expect(part(el, 'base')[0].getAttribute('aria-label')).to.equal('Trail');
    el.label = '';
    await el.updateComplete;
    await expect(part(el, 'base')[0].hasAttribute('aria-label')).to.equal(false);
  });

  it('an item gaining or losing its href switches between link and text', async () => {
    const { el } = await trail();
    const item = el.querySelector<GsBreadcrumbItem>('#docs')!;
    item.removeAttribute('href');
    await item.updateComplete;
    await expect(inner(item).localName).to.equal('span');
    item.href = '/again/';
    await item.updateComplete;
    await expect(inner(item).getAttribute('href')).to.equal('/again/');
  });

  it('an empty breadcrumb renders an empty list; adding an item fills it', async () => {
    const { el } = await trail('');
    await expect(part(el, 'item').length).to.equal(0);
    el.innerHTML = '<gs-breadcrumb-item href="/" id="only">Home</gs-breadcrumb-item>';
    await settle(el);
    await expect(
      [itemIds(el).join(), currents(el), String(part(el, 'separator').length)].join(' '),
    ).to.equal('only page 0');
  });

  it('reordering the items reorders the list and moves the current page', async () => {
    const { el } = await trail();
    el.prepend(el.querySelector('#here')!);
    await settle(el);
    await expect([itemIds(el).join(), currents(el)].join(' ')).to.equal('here,home,docs -,-,page');
  });

  it('removed, changed, and added back, it re-reads its items', async () => {
    const { wrapper, el } = await trail();
    el.remove();
    el.insertAdjacentHTML(
      'beforeend',
      '<gs-breadcrumb-item href="/x/" id="x">X</gs-breadcrumb-item>',
    );
    wrapper.append(el);
    await settle(el);
    await expect([itemIds(el).join(), currents(el)].join(' ')).to.equal(
      'home,docs,here,x -,-,-,page',
    );
  });

  it("works inside another component's shadow root", async () => {
    const host = await fixture<HTMLDivElement>(html`<div></div>`);
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<gs-breadcrumb>${TRAIL}</gs-breadcrumb>`;
    const el = root.querySelector('gs-breadcrumb')!;
    await settle(el);
    await expect([itemIds(el).join(), currents(el)].join(' ')).to.equal('home,docs,here -,-,page');
  });

  it('two breadcrumbs on a page each keep their own name and current page', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<gs-breadcrumb label="Top"><gs-breadcrumb-item href="/">A</gs-breadcrumb-item><gs-breadcrumb-item href="/b/">B</gs-breadcrumb-item></gs-breadcrumb>
      <gs-breadcrumb label="Bottom"><gs-breadcrumb-item href="/">A</gs-breadcrumb-item><gs-breadcrumb-item href="/c/">C</gs-breadcrumb-item></gs-breadcrumb>`;
    const [one, two] = [...wrapper.querySelectorAll('gs-breadcrumb')];
    await settle(one);
    await settle(two);
    await expect([currents(one), currents(two)].join(' ')).to.equal('-,page -,page');
    await expect(
      [one, two].map((b) => part(b, 'base')[0].getAttribute('aria-label')).join(),
    ).to.equal('Top,Bottom');
  });

  it('a single item can be used outside a breadcrumb as a plain link', async () => {
    const item = await fixture<GsBreadcrumbItem>(
      html`<gs-breadcrumb-item href="/x/">X</gs-breadcrumb-item>`,
    );
    await expect(
      [inner(item).localName, String(inner(item).getAttribute('aria-current'))].join(),
    ).to.equal('a,null');
  });
});

describe('gs-breadcrumb axe, more variants', () => {
  it('passes in the dark theme, right to left, wrapped, and with two breadcrumbs', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `
      <div data-gs-theme="dark" style="background: var(--gs-color-surface); color: var(--gs-color-text)">
        <gs-breadcrumb>${TRAIL}</gs-breadcrumb>
      </div>
      <div dir="rtl" lang="ar"><gs-breadcrumb label="مسار التنقل"><gs-breadcrumb-item href="/">الرئيسية</gs-breadcrumb-item><gs-breadcrumb-item href="/d/">المستندات</gs-breadcrumb-item></gs-breadcrumb></div>
      <div style="inline-size: 10rem"><gs-breadcrumb label="Narrow"><gs-breadcrumb-item href="/">Home</gs-breadcrumb-item><gs-breadcrumb-item href="/a/">Accessibility</gs-breadcrumb-item><gs-breadcrumb-item>Keyboard map</gs-breadcrumb-item></gs-breadcrumb></div>`;
    for (const b of wrapper.querySelectorAll('gs-breadcrumb')) await settle(b);
    await expect(wrapper).to.be.accessible();
  });
});
