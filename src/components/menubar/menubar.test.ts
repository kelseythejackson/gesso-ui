import { html } from 'lit';
import { expect, fixture, waitUntil } from '@open-wc/testing';
import { emulateMedia, resetMouse, sendKeys, sendMouse } from '@web/test-runner-commands';
import { StaMenubar, StaMenu } from './menubar.js';
import type { StaMenuItem } from '../menu-button/menu-item.js';

type WithInternals = { internals: ElementInternals };
const internalsOf = (el: Element) => (el as unknown as WithInternals).internals;
const ids = (els: readonly Element[] | null | undefined) => (els ?? []).map((e) => e.id).join();

/** Renders markup in a wrapper and returns its first menubar, with every element rendered. */
async function menubar(markup: string): Promise<StaMenubar> {
  const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
  wrapper.innerHTML = markup;
  const el = wrapper.querySelector('sta-menubar')!;
  await el.updateComplete;
  for (const child of wrapper.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>(
    'sta-menu, sta-menu-item',
  )) {
    await child.updateComplete;
  }
  return el;
}

const frames = (n = 2) =>
  new Promise<void>((resolve) => {
    const step = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
    step(n);
  });

const EDITOR = `<sta-menubar id="bar" label="Editor">
  <sta-menu-item id="file">File</sta-menu-item>
  <sta-menu id="m-file">
    <sta-menu-item id="new">New</sta-menu-item>
    <sta-menu-item id="recent">Open recent</sta-menu-item>
    <sta-menu id="m-recent">
      <sta-menu-item id="report">Report.pdf</sta-menu-item>
    </sta-menu>
    <hr />
    <sta-menu-item id="export">Export…</sta-menu-item>
  </sta-menu>
  <sta-menu-item id="view">View</sta-menu-item>
  <sta-menu id="m-view">
    <sta-menu-item id="ruler" type="checkbox" checked>Ruler</sta-menu-item>
    <sta-menu-group label="Zoom">
      <sta-menu-item id="z1" type="radio" checked>100%</sta-menu-item>
      <sta-menu-item id="z2" type="radio">200%</sta-menu-item>
    </sta-menu-group>
  </sta-menu>
  <sta-menu-item id="help">Help</sta-menu-item>
</sta-menubar>`;

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

// Sizes come from tokens: without them items have no size and pointer tests miss (CLAUDE.md 5).
before(async () => {
  if (document.querySelector('link[data-test-tokens]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/src/tokens/tokens.css';
  link.dataset.testTokens = '';
  const loaded = new Promise((resolve) => link.addEventListener('load', resolve));
  document.head.append(link);
  await loaded;
});

/** The focused element's id (through shadow roots, the nearest light-DOM id). */
function focused(): string {
  let a: Element | null = document.activeElement;
  while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
  for (let n: Node | null = a; n; n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null)) {
    if (n instanceof Element && n.id && n.getRootNode() === document) return n.id;
  }
  return a?.localName ?? 'none';
}

/** Which menus are open, by id. */
const openMenus = () =>
  [...document.querySelectorAll<StaMenu>('sta-menu')]
    .filter((m) => m.open)
    .map((m) => m.id)
    .join(',') || 'none';

/** Presses each key and records "focus[open menus]" after each. */
async function keys(list: string[]): Promise<string> {
  const out: string[] = [];
  for (const key of list) {
    await sendKeys({ press: key });
    await frames(1);
    out.push(`${focused()}[${openMenus()}]`);
  }
  return out.join(' ');
}

/** Clicks the middle of an element with the real mouse. */
async function click(el: Element): Promise<void> {
  const r = el.getBoundingClientRect();
  await sendMouse({
    type: 'click',
    position: [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)],
  });
  await frames();
}

/** Moves the real mouse over the middle of an element. */
async function hover(el: Element): Promise<void> {
  const r = el.getBoundingClientRect();
  await sendMouse({
    type: 'move',
    position: [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)],
  });
  await frames();
}

describe('sta-menubar', () => {
  it('registers both elements, renders their bases, and finds the menubar’s own items', async () => {
    const el = await menubar(EDITOR);
    await expect(customElements.get('sta-menubar') === StaMenubar).to.equal(true);
    await expect(customElements.get('sta-menu') === StaMenu).to.equal(true);
    await expect(el.shadowRoot?.querySelector('[part="base"] slot') !== null).to.equal(true);
    await expect(el.items.map((i) => i.id).join()).to.equal('file,view,help');
    await expect(el.orientation).to.equal('horizontal');
  });
});

describe('sta-menubar semantics', () => {
  it('the menubar role on the host, named by label', async () => {
    const el = await menubar(EDITOR);
    const i = internalsOf(el);
    await expect(`${i.role} ${i.ariaLabel} [${ids(i.ariaLabelledByElements)}]`).to.equal(
      'menubar Editor []',
    );
  });

  it('labelledby names it by element reflection and wins over label', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<h2 id="app">Draw</h2><sta-menubar labelledby="app" label="X">
      <sta-menu-item>File</sta-menu-item></sta-menubar>`;
    const el = wrapper.querySelector('sta-menubar')!;
    await el.updateComplete;
    const i = internalsOf(el);
    await expect(`${i.ariaLabel} [${ids(i.ariaLabelledByElements)}]`).to.equal('null [app]');
  });

  it('aria-orientation: vertical only when vertical', async () => {
    const el = await menubar(EDITOR);
    await expect(internalsOf(el).ariaOrientation).to.equal(null);
    el.orientation = 'vertical';
    await el.updateComplete;
    await expect(internalsOf(el).ariaOrientation).to.equal('vertical');
  });

  it('each menu has the menu role and is named by its parent item', async () => {
    await menubar(EDITOR);
    for (const [menu, item] of [
      ['m-file', 'file'],
      ['m-recent', 'recent'],
      ['m-view', 'view'],
    ]) {
      const i = internalsOf(byId(menu));
      await expect(`${menu}: ${i.role} [${ids(i.ariaLabelledByElements)}] ${i.ariaLabel}`).to.equal(
        `${menu}: menu [${item}] null`,
      );
    }
  });

  it('label names a menu instead of its parent item', async () => {
    await menubar(EDITOR);
    const menu = byId<StaMenu>('m-file');
    menu.label = 'File commands';
    await menu.updateComplete;
    const i = internalsOf(menu);
    await expect(`${i.ariaLabel} [${ids(i.ariaLabelledByElements)}]`).to.equal('File commands []');
  });

  it('parent items: haspopup menu, expanded false, controls their menu; others none', async () => {
    await menubar(EDITOR);
    const state = (id: string) => {
      const i = internalsOf(byId(id));
      return `${id}:${i.role}:${i.ariaHasPopup}:${i.ariaExpanded}:${ids(i.ariaControlsElements)}`;
    };
    await expect(['file', 'recent', 'view', 'help', 'new'].map(state).join(' ')).to.equal(
      'file:menuitem:menu:false:m-file recent:menuitem:menu:false:m-recent view:menuitem:menu:false:m-view help:menuitem:null:null: new:menuitem:null:null:',
    );
  });

  it('a parent item shows a decorative chevron; other items don’t', async () => {
    await menubar(EDITOR);
    const chevron = (id: string) =>
      byId(id)
        .shadowRoot!.querySelector('[part="submenu-indicator"]')
        ?.getAttribute('aria-hidden') ?? 'none';
    await expect(['file', 'recent', 'help'].map(chevron).join()).to.equal('true,true,none');
  });

  it('opening a menu sets its item expanded and shows it as a popover; closing reverses both', async () => {
    await menubar(EDITOR);
    const menu = byId<StaMenu>('m-file');
    await expect(`${menu.getAttribute('popover')} ${menu.matches(':popover-open')}`).to.equal(
      'manual false',
    );
    menu.show();
    await menu.updateComplete;
    await expect(
      `${internalsOf(byId('file')).ariaExpanded} ${menu.matches(':popover-open')}`,
    ).to.equal('true true');
    menu.hide();
    await menu.updateComplete;
    await expect(
      `${internalsOf(byId('file')).ariaExpanded} ${menu.matches(':popover-open')}`,
    ).to.equal('false false');
  });

  it('opening a submenu in code opens the menus it sits in; closing a menu closes its submenus', async () => {
    await menubar(EDITOR);
    const outer = byId<StaMenu>('m-file');
    const inner = byId<StaMenu>('m-recent');
    inner.show();
    await inner.updateComplete;
    await outer.updateComplete;
    await frames();
    await expect(`${outer.open} ${inner.open}`).to.equal('true true');
    await expect(`${outer.matches(':popover-open')} ${inner.matches(':popover-open')}`).to.equal(
      'true true',
    );
    // The submenu stacks above its menu (shown after it).
    // Read once it has been placed: on a slow run the first reading came before (CI's image,
    // emulated x86-64, 2026-12-14).
    const topMenu = () => {
      const r = inner.getBoundingClientRect();
      const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return top?.closest('sta-menu')?.id;
    };
    await waitUntil(() => topMenu() === 'm-recent', `${topMenu()} was on top`, { timeout: 2000 });
    outer.hide();
    await outer.updateComplete;
    await inner.updateComplete;
    await expect(`${outer.open} ${inner.open} ${inner.matches(':popover-open')}`).to.equal(
      'false false false',
    );
    await expect(internalsOf(byId('recent')).ariaExpanded).to.equal('false');
  });

  it('a menu whose item goes away lets the item go; a new item before it becomes its parent', async () => {
    await menubar(EDITOR);
    const menu = byId<StaMenu>('m-view');
    const view = byId<StaMenuItem>('view');
    menu.remove();
    await expect(internalsOf(view).ariaHasPopup).to.equal(null);
    byId('help').after(menu);
    await menu.updateComplete;
    await expect(internalsOf(byId('help')).ariaHasPopup).to.equal('menu');
    await expect(ids(internalsOf(menu).ariaLabelledByElements)).to.equal('help');
  });

  it('an item inserted before a menu becomes its parent', async () => {
    await menubar(EDITOR);
    const menu = byId<StaMenu>('m-view');
    const item = document.createElement('sta-menu-item');
    item.id = 'layout';
    item.textContent = 'Layout';
    menu.before(item);
    await new Promise((r) => setTimeout(r));
    await menu.updateComplete;
    await expect(
      `${internalsOf(item).ariaHasPopup} ${internalsOf(byId('view')).ariaHasPopup} ${ids(internalsOf(menu).ariaLabelledByElements)}`,
    ).to.equal('menu null layout');
  });

  it('no role or aria-* attributes on any host', async () => {
    const el = await menubar(EDITOR);
    const hosts = [el, ...el.querySelectorAll('sta-menu, sta-menu-item, sta-menu-group')];
    const attrs = hosts.flatMap((h) =>
      h.getAttributeNames().filter((n) => n === 'role' || n.startsWith('aria-')),
    );
    await expect(attrs.join()).to.equal('');
  });
});

describe('sta-menubar axe', () => {
  it('passes with every menu closed', async () => {
    const el = await menubar(EDITOR);
    await expect(el.parentElement).to.be.accessible();
  });

  it('passes with a menu and its submenu open', async () => {
    const el = await menubar(EDITOR);
    byId<StaMenu>('m-recent').show();
    await frames(3);
    await expect(el.parentElement).to.be.accessible();
  });

  it('passes vertical, labeled by a heading, with a disabled item', async () => {
    const el =
      await menubar(`<h2 id="t">Tools</h2><sta-menubar labelledby="t" orientation="vertical">
      <sta-menu-item>Shapes</sta-menu-item>
      <sta-menu><sta-menu-item disabled>Star</sta-menu-item></sta-menu>
      <sta-menu-item>Text</sta-menu-item></sta-menubar>`);
    await expect(el.parentElement).to.be.accessible();
  });
});

describe('sta-menubar keyboard', () => {
  afterEach(async () => {
    await resetMouse();
  });

  it('one Tab stop: tabindex 0 on the first menubar item, -1 on the rest and every menu item', async () => {
    const el = await menubar(EDITOR);
    const all = [...el.querySelectorAll('sta-menu-item')].map(
      (i) => `${i.id}=${i.getAttribute('tabindex')}`,
    );
    await expect(all.join(' ')).to.equal(
      'file=0 new=-1 recent=-1 report=-1 export=-1 view=-1 ruler=-1 z1=-1 z2=-1 help=-1',
    );
  });

  it('Tab: into the first item, out; Shift+Tab back to the last focused one', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<input id="pre" aria-label="pre" />${EDITOR}<input id="post" aria-label="post" />`;
    const el = wrapper.querySelector('sta-menubar')!;
    await el.updateComplete;
    byId('pre').focus();
    const result = await keys(['Tab', 'ArrowRight', 'Tab', 'Shift+Tab']);
    await expect(result).to.equal('file[none] view[none] post[none] view[none]');
  });

  it('in the menubar: Right and Left move and wrap; Home and End', async () => {
    await menubar(EDITOR);
    byId('file').focus();
    await expect(
      await keys(['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'End', 'Home']),
    ).to.equal('view[none] help[none] file[none] help[none] help[none] file[none]');
  });

  it('Down, Enter, and Space open a menu on its first item; Up on its last', async () => {
    await menubar(EDITOR);
    for (const [key, expected] of [
      ['ArrowDown', 'new[m-file]'],
      ['Enter', 'new[m-file]'],
      ['Space', 'new[m-file]'],
      ['ArrowUp', 'export[m-file]'],
    ]) {
      byId<StaMenu>('m-file').hide();
      await frames(1);
      byId('file').focus();
      await expect(`${key}: ${await keys([key])}`).to.equal(`${key}: ${expected}`);
    }
  });

  it('in a menu: Down and Up move and wrap (skipping a separator); Home and End', async () => {
    await menubar(EDITOR);
    byId('file').focus();
    await expect(
      await keys(['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'End', 'Home']),
    ).to.equal(
      'new[m-file] recent[m-file] export[m-file] new[m-file] export[m-file] export[m-file] new[m-file]',
    );
  });

  it('Right on a parent item opens its submenu; Left and Escape close it, back to the item', async () => {
    await menubar(EDITOR);
    byId('file').focus();
    await expect(
      await keys(['ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowLeft', 'Enter', 'Escape']),
    ).to.equal(
      'new[m-file] recent[m-file] report[m-file,m-recent] recent[m-file] report[m-file,m-recent] recent[m-file]',
    );
  });

  it('Right from an item without a submenu: the next menubar item, its menu open, focus on it', async () => {
    await menubar(EDITOR);
    byId('file').focus();
    await expect(await keys(['ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowRight'])).to.equal(
      'new[m-file] recent[m-file] report[m-file,m-recent] view[m-view]',
    );
    await expect(await keys(['ArrowDown', 'ArrowRight'])).to.equal('ruler[m-view] help[none]');
  });

  it('Left from a top-level menu: the previous menubar item, its menu open; wraps', async () => {
    await menubar(EDITOR);
    byId('view').focus();
    await expect(await keys(['ArrowDown', 'ArrowLeft', 'ArrowLeft'])).to.equal(
      'ruler[m-view] file[m-file] help[none]',
    );
  });

  it('moving along the menubar keeps a menu open on the item reached (when it has one)', async () => {
    await menubar(EDITOR);
    byId('file').focus();
    await expect(await keys(['ArrowDown', 'Escape', 'ArrowRight'])).to.equal(
      'new[m-file] file[none] view[none]',
    );
  });

  it('Escape in the menubar closes an open menu, focus staying', async () => {
    await menubar(EDITOR);
    byId('file').focus();
    await keys(['ArrowDown']);
    byId('file').focus();
    await expect(await keys(['Escape'])).to.equal('file[none]');
  });

  it('Enter on an item: menus close, focus on the menubar item, then click, then sta-select', async () => {
    const el = await menubar(EDITOR);
    const order: string[] = [];
    byId('new').addEventListener('click', () => order.push(`click:${focused()}:${openMenus()}`));
    el.addEventListener('sta-select', (e) =>
      order.push(`select:${(e as unknown as CustomEvent<{ item: Element }>).detail.item.id}`),
    );
    byId('file').focus();
    await keys(['ArrowDown', 'Enter']);
    await expect(order.join(' ')).to.equal('click:file:none select:new');
    await expect(focused()).to.equal('file');
  });

  it('Space on a checkbox item toggles it and keeps the menu open; Enter on a radio checks it and closes', async () => {
    await menubar(EDITOR);
    byId('view').focus();
    await expect(await keys(['ArrowDown', 'Space'])).to.equal('ruler[m-view] ruler[m-view]');
    await expect(byId<StaMenuItem>('ruler').checked).to.equal(false);
    await expect(await keys(['ArrowDown', 'ArrowDown', 'Enter'])).to.equal(
      'z1[m-view] z2[m-view] view[none]',
    );
    await expect(`${byId<StaMenuItem>('z1').checked} ${byId<StaMenuItem>('z2').checked}`).to.equal(
      'false true',
    );
  });

  it('a menubar item without a menu: Enter activates it (click and sta-select)', async () => {
    const el = await menubar(EDITOR);
    const seen: string[] = [];
    byId('help').addEventListener('click', () => seen.push('click'));
    el.addEventListener('sta-select', () => seen.push('select'));
    byId('help').focus();
    await keys(['Enter', 'ArrowDown']);
    await expect(`${seen.join()} ${openMenus()}`).to.equal('click,select none');
  });

  it('disabled items are focusable but do nothing; a disabled parent doesn’t open', async () => {
    const el = await menubar(EDITOR);
    byId<StaMenuItem>('export').disabled = true;
    byId<StaMenuItem>('view').disabled = true;
    const seen: string[] = [];
    el.addEventListener('sta-select', () => seen.push('select'));
    byId('export').addEventListener('click', () => seen.push('click'));
    byId('file').focus();
    await expect(await keys(['ArrowUp', 'Enter'])).to.equal('export[m-file] export[m-file]');
    await expect(seen.join()).to.equal('');
    byId('view').focus();
    await expect(await keys(['ArrowDown', 'Enter'])).to.equal('view[none] view[none]');
  });

  it('Tab from a menu closes every menu and leaves the menubar', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `${EDITOR}<input id="post" aria-label="post" />`;
    const el = wrapper.querySelector('sta-menubar')!;
    await el.updateComplete;
    byId('file').focus();
    await keys(['ArrowDown', 'ArrowDown', 'ArrowRight']);
    await expect(await keys(['Tab'])).to.equal('post[none]');
  });

  it('type-ahead: the next item starting with the letter, in the menubar and in a menu', async function () {
    // Three real pauses (1.8s) for the 500ms type-ahead buffer to clear, plus the key round
    // trips: over mocha's 2s on a busy machine (timed out in full runs, 2026-12-02).
    this.timeout(6000);
    await menubar(EDITOR);
    const pause = () => new Promise((r) => setTimeout(r, 600));
    byId('file').focus();
    await expect(await keys(['h'])).to.equal('help[none]');
    await pause();
    await expect(await keys(['v', 'ArrowDown'])).to.equal('view[none] ruler[m-view]');
    await pause();
    await expect(await keys(['r'])).to.equal('ruler[m-view]');
    byId('file').focus();
    await pause();
    await expect(await keys(['ArrowDown', 'e'])).to.equal('new[m-file] export[m-file]');
  });

  it('right-to-left: Left is the next menubar item; in a menu, Left opens a submenu', async () => {
    const el = await menubar(EDITOR);
    el.dir = 'rtl';
    byId('file').focus();
    await expect(
      await keys(['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight']),
    ).to.equal(
      'view[none] file[none] new[m-file] recent[m-file] report[m-file,m-recent] recent[m-file]',
    );
  });

  it('vertical: Down and Up move along the menubar; Right opens a menu', async () => {
    const el = await menubar(EDITOR);
    el.orientation = 'vertical';
    await el.updateComplete;
    byId('file').focus();
    await expect(await keys(['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'])).to.equal(
      'view[none] file[none] new[m-file] file[none]',
    );
  });

  it('keys with Control, Alt, or Meta are left alone', async () => {
    await menubar(EDITOR);
    byId('file').focus();
    await expect(await keys(['Control+ArrowRight', 'Alt+ArrowDown'])).to.equal(
      'file[none] file[none]',
    );
  });

  it('a canceled sta-before-open keeps the menu closed and focus where it was', async () => {
    await menubar(EDITOR);
    byId('m-file').addEventListener('sta-before-open', (e) => e.preventDefault());
    byId('file').focus();
    await expect(await keys(['ArrowDown'])).to.equal('file[none]');
  });

  it('open and close events on each menu for user actions, none for code', async () => {
    await menubar(EDITOR);
    const seen: string[] = [];
    for (const type of ['sta-open', 'sta-close']) {
      byId('bar').addEventListener(type, (e) =>
        seen.push(`${type.slice('sta-'.length)}:${(e.target as Element).id}`),
      );
    }
    byId<StaMenu>('m-file').show();
    await frames(1);
    byId<StaMenu>('m-file').hide();
    await frames(1);
    await expect(seen.join()).to.equal('');
    byId('file').focus();
    await keys(['ArrowDown', 'ArrowDown', 'ArrowRight', 'Escape', 'Escape']);
    await expect(seen.join()).to.equal('open:m-file,open:m-recent,close:m-recent,close:m-file');
  });

  it('a menu closed in code with focus inside gives focus to its item', async () => {
    await menubar(EDITOR);
    byId('file').focus();
    await keys(['ArrowDown', 'ArrowDown', 'ArrowRight']);
    byId<StaMenu>('m-recent').hide();
    await frames(1);
    await expect(focused()).to.equal('recent');
  });
});

describe('sta-menubar pointer', () => {
  afterEach(async () => {
    await resetMouse();
  });

  it('a click on a menubar item opens its menu (focus on the item); another click closes it', async () => {
    await menubar(EDITOR);
    await click(byId('file'));
    await expect(`${focused()}[${openMenus()}]`).to.equal('file[m-file]');
    await click(byId('file'));
    await expect(`${focused()}[${openMenus()}]`).to.equal('file[none]');
  });

  it('while a menu is open, hovering another menubar item switches to its menu', async () => {
    await menubar(EDITOR);
    await click(byId('file'));
    await hover(byId('view'));
    await expect(`${focused()}[${openMenus()}]`).to.equal('view[m-view]');
    await hover(byId('help'));
    await expect(`${focused()}[${openMenus()}]`).to.equal('help[none]');
  });

  it('with no menu open, hovering a menubar item opens nothing', async () => {
    await menubar(EDITOR);
    await hover(byId('view'));
    await expect(openMenus()).to.equal('none');
  });

  it('hovering an item in an open menu focuses it and opens its submenu; another closes it', async () => {
    await menubar(EDITOR);
    await click(byId('file'));
    await hover(byId('recent'));
    await expect(`${focused()}[${openMenus()}]`).to.equal('recent[m-file,m-recent]');
    await hover(byId('new'));
    await expect(`${focused()}[${openMenus()}]`).to.equal('new[m-file]');
  });

  it('a click on an item activates it and closes every menu', async () => {
    const el = await menubar(EDITOR);
    const seen: string[] = [];
    el.addEventListener('sta-select', (e) =>
      seen.push((e as unknown as CustomEvent<{ item: Element }>).detail.item.id),
    );
    await click(byId('file'));
    await hover(byId('recent'));
    await click(byId('report'));
    await expect(`${seen.join()} ${focused()}[${openMenus()}]`).to.equal('report file[none]');
  });

  it('a click outside closes every menu; focus goes where the click put it', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `${EDITOR}<p style="margin-top:20rem"><input id="far" aria-label="far" /></p>`;
    const el = wrapper.querySelector('sta-menubar')!;
    await el.updateComplete;
    await click(byId('file'));
    await click(byId('far'));
    await expect(`${focused()}[${openMenus()}]`).to.equal('far[none]');
  });

  it('a disabled item’s click reaches no page listener', async () => {
    await menubar(EDITOR);
    byId<StaMenuItem>('help').disabled = true;
    let clicks = 0;
    document.addEventListener('click', () => clicks++);
    byId('help').click();
    await expect(clicks).to.equal(0);
  });
});

describe('sta-menubar styling', () => {
  afterEach(async () => {
    await emulateMedia({ forcedColors: 'none' }).catch(() => undefined);
    await resetMouse();
  });

  /** Resolves a CSS color keyword (e.g. a system color) to its computed value. */
  function resolveColor(value: string): string {
    const probe = document.createElement('span');
    probe.style.color = value;
    document.body.append(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    return computed;
  }

  const base = (el: Element) =>
    getComputedStyle(el.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!);
  const isFirefox = navigator.userAgent.includes('Firefox');

  it('the bar: a wrapping row with a gap, padding, a border, and corners (its tokens)', async () => {
    const el = await menubar(EDITOR);
    const s = base(el);
    await expect([s.display, s.flexDirection, s.flexWrap, s.borderTopStyle].join()).to.equal(
      'flex,row,wrap,solid',
    );
    el.style.setProperty('--sta-menubar-bg', 'rgb(1, 2, 3)');
    el.style.setProperty('--sta-menubar-gap', '9px');
    el.style.setProperty('--sta-menubar-border-color', 'rgb(4, 5, 6)');
    const t = base(el);
    await expect(`${t.backgroundColor}|${t.columnGap}|${t.borderTopColor}`).to.equal(
      'rgb(1, 2, 3)|9px|rgb(4, 5, 6)',
    );
  });

  it('vertical: a column', async () => {
    const el = await menubar(EDITOR);
    el.orientation = 'vertical';
    await el.updateComplete;
    await expect(base(el).flexDirection).to.equal('column');
  });

  it('menus read Menu Button’s --sta-menu-* tokens', async () => {
    const el = await menubar(EDITOR);
    el.style.setProperty('--sta-menu-bg', 'rgb(7, 8, 9)');
    const menu = byId<StaMenu>('m-file');
    menu.show();
    await frames();
    await expect(getComputedStyle(menu).backgroundColor).to.equal('rgb(7, 8, 9)');
  });

  it('menus have no shadow by default; --sta-menu-shadow adds one', async () => {
    const el = await menubar(EDITOR);
    const menu = byId<StaMenu>('m-file');
    menu.show();
    await frames();
    await expect(getComputedStyle(menu).boxShadow).to.equal('none');
    el.style.setProperty('--sta-menu-shadow', '0 1px 0 rgb(1, 2, 3)');
    await expect(getComputedStyle(menu).boxShadow).to.equal('rgb(1, 2, 3) 0px 1px 0px 0px');
  });

  it('a menubar item’s menu opens below it, aligned to its start', async () => {
    await menubar(EDITOR);
    byId<StaMenu>('m-file').show();
    await frames();
    const item = byId('file').getBoundingClientRect();
    const menu = byId('m-file').getBoundingClientRect();
    await expect(menu.top >= item.bottom - 1 && Math.abs(menu.left - item.left) < 2).to.equal(true);
  });

  it('a submenu opens to the inline end of its item, aligned to its top', async () => {
    await menubar(EDITOR);
    byId<StaMenu>('m-recent').show();
    await frames(3);
    const item = byId('recent').getBoundingClientRect();
    const menu = byId('m-recent').getBoundingClientRect();
    await expect(menu.left >= item.right - 1 && Math.abs(menu.top - item.top) < 2).to.equal(true);
  });

  it('right-to-left: menus open toward the left (Firefox mirrors them: known defect)', async () => {
    const el = await menubar(EDITOR);
    el.dir = 'rtl';
    byId<StaMenu>('m-file').show();
    await frames();
    const item = byId('file').getBoundingClientRect();
    const menu = byId('m-file').getBoundingClientRect();
    const alignedRight = Math.abs(menu.right - item.right) < 2;
    // CLAUDE.md section 5, Anchored popups: Firefox mirrors an RTL popover in an LTR page.
    await expect(alignedRight).to.equal(!isFirefox);
  });

  it('an open parent item keeps a background while focus is in its menu', async () => {
    await menubar(EDITOR);
    const before = getComputedStyle(byId('file')).backgroundColor;
    byId('file').focus();
    await sendKeys({ press: 'ArrowDown' });
    await frames();
    await expect(getComputedStyle(byId('file')).backgroundColor === before).to.equal(false);
  });

  it('a menubar item in a row: focused, a solid highlight and no bar; its chevron points down', async () => {
    await menubar(EDITOR);
    byId('file').focus();
    await expect(getComputedStyle(byId('file'), '::before').content).to.equal('none');
    const svg = (id: string) =>
      getComputedStyle(byId(id).shadowRoot!.querySelector('[part="submenu-indicator"] svg')!)
        .transform;
    await expect(svg('file') === 'none').to.equal(false);
    await expect(svg('recent')).to.equal('none');
  });

  it('a submenu chevron is mirrored in right-to-left', async () => {
    const el = await menubar(EDITOR);
    el.dir = 'rtl';
    byId<StaMenu>('m-file').show();
    await frames();
    const svg = getComputedStyle(
      byId('recent').shadowRoot!.querySelector('[part="submenu-indicator"] svg')!,
    ).transform;
    await expect(svg.startsWith('matrix(-1')).to.equal(true);
  });

  it('separators: an <hr> in a menu draws a line from the menu tokens', async () => {
    const el = await menubar(EDITOR);
    el.style.setProperty('--sta-menu-separator-color', 'rgb(3, 2, 1)');
    byId<StaMenu>('m-file').show();
    await frames();
    const hr = byId('m-file').querySelector('hr')!;
    await expect(getComputedStyle(hr).borderTopColor).to.equal('rgb(3, 2, 1)');
  });

  it('forced colors: bar and menu edges CanvasText, no shadow', async function () {
    await emulateMedia({ forcedColors: 'active' }).catch(() => undefined);
    if (!matchMedia('(forced-colors: active)').matches) this.skip();
    const el = await menubar(EDITOR);
    byId<StaMenu>('m-file').show();
    await frames();
    const menu = getComputedStyle(byId('m-file'));
    await expect(`${base(el).borderTopColor}|${menu.borderTopColor}|${menu.boxShadow}`).to.equal(
      `${resolveColor('CanvasText')}|${resolveColor('CanvasText')}|none`,
    );
  });
});

describe('sta-menubar properties and edges', () => {
  afterEach(async () => {
    await resetMouse();
  });

  it('defaults; only orientation (menubar) and open (menu) reflect, defaults unwritten', async () => {
    const el = await menubar(EDITOR);
    const menu = byId<StaMenu>('m-file');
    await expect(
      `${el.label} ${el.labelledby} ${el.orientation} ${menu.open} ${menu.label}`,
    ).to.equal('Editor undefined horizontal false undefined');
    el.labelledby = 'x';
    menu.label = 'L';
    menu.toggle();
    await el.updateComplete;
    await menu.updateComplete;
    await expect(
      `${el.hasAttribute('labelledby')} ${menu.hasAttribute('label')} ${menu.hasAttribute('open')} ${el.getAttribute('orientation')}`,
    ).to.equal('false false true null');
    el.orientation = 'vertical';
    await el.updateComplete;
    await expect(el.getAttribute('orientation')).to.equal('vertical');
  });

  it('toggle(force) and the open attribute work as the open contract', async () => {
    await menubar(EDITOR);
    const menu = byId<StaMenu>('m-view');
    await expect(`${menu.toggle(true)} ${menu.toggle(true)} ${menu.toggle()}`).to.equal(
      'true true false',
    );
    menu.setAttribute('open', '');
    await menu.updateComplete;
    await expect(menu.matches(':popover-open')).to.equal(true);
  });

  it('closeAll() closes every menu without events', async () => {
    const el = await menubar(EDITOR);
    const seen: string[] = [];
    el.addEventListener('sta-close', () => seen.push('close'));
    byId<StaMenu>('m-recent').show();
    await frames(2);
    el.closeAll();
    await frames(2);
    await expect(`${openMenus()} ${seen.length}`).to.equal('none 0');
  });

  it('focus() focuses the Tab stop', async () => {
    const el = await menubar(EDITOR);
    el.focus();
    await expect(focused()).to.equal('file');
    byId('view').focus();
    byId('help').blur();
    (document.activeElement as HTMLElement | null)?.blur();
    el.focus();
    await expect(focused()).to.equal('view');
  });

  it('hidden items are left out of the menubar and menus (arrows skip them)', async () => {
    const el = await menubar(EDITOR);
    byId('view').hidden = true;
    byId('recent').hidden = true;
    await expect(el.items.map((i) => i.id).join()).to.equal('file,help');
    byId('file').focus();
    await expect(await keys(['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowDown'])).to.equal(
      'help[none] file[none] new[m-file] export[m-file]',
    );
  });

  it('sta-select’s detail: the item, its value, and its checked state', async () => {
    const el = await menubar(EDITOR);
    byId<StaMenuItem>('ruler').value = 'ruler';
    let detail = '';
    el.addEventListener('sta-select', (e) => {
      const d = (e as unknown as CustomEvent<{ item: Element; value: string; checked: boolean }>)
        .detail;
      detail = `${d.item.id} ${d.value} ${d.checked}`;
    });
    byId('view').focus();
    await keys(['ArrowDown', 'Enter']);
    await expect(detail).to.equal('ruler ruler false');
  });

  it('a stopped item click still chooses, just after it (as Menu Button)', async () => {
    const el = await menubar(EDITOR);
    let selects = 0;
    el.addEventListener('sta-select', () => selects++);
    byId('new').addEventListener('click', (e) => e.stopPropagation());
    byId('file').focus();
    await keys(['ArrowDown', 'Enter']);
    await new Promise((r) => setTimeout(r));
    await expect(`${selects} ${openMenus()}`).to.equal('1 none');
  });

  it("preventDefault() on an item's click chooses nothing (as Menu Button)", async () => {
    const el = await menubar(EDITOR);
    let selects = 0;
    el.addEventListener('sta-select', () => selects++);
    el.addEventListener('click', (e) => e.preventDefault());
    const ruler = byId<StaMenuItem>('ruler');
    byId('view').focus();
    await keys(['ArrowDown', 'Space']);
    await new Promise((r) => setTimeout(r));
    await expect(`${selects} ${String(ruler.checked)}`).to.equal('0 true');
  });

  it('a parent item’s click fires no sta-select', async () => {
    const el = await menubar(EDITOR);
    let selects = 0;
    el.addEventListener('sta-select', () => selects++);
    byId('file').click();
    await frames(1);
    byId('recent').click();
    await frames(1);
    await expect(`${selects} ${openMenus()}`).to.equal('0 m-file,m-recent');
  });

  it('focus leaving the menubar for another element closes every menu', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `${EDITOR}<input id="away" aria-label="away" />`;
    const el = wrapper.querySelector('sta-menubar')!;
    await el.updateComplete;
    byId('file').focus();
    await keys(['ArrowDown']);
    byId('away').focus();
    await frames(1);
    await expect(`${focused()}[${openMenus()}]`).to.equal('away[none]');
  });

  it('pressing a separator in an open menu keeps focus on the item', async () => {
    await menubar(EDITOR);
    byId('file').focus();
    await keys(['ArrowDown']);
    const hr = byId('m-file').querySelector('hr')!;
    const r = hr.getBoundingClientRect();
    await sendMouse({ type: 'click', position: [Math.round(r.x + r.width / 2), Math.round(r.y)] });
    await frames();
    await expect(`${focused()}[${openMenus()}]`).to.equal('new[m-file]');
  });

  it('Escape in a menu inside a modal dialog closes the menu, not the dialog', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<dialog id="dlg">${EDITOR}</dialog>`;
    const dialog = byId<HTMLDialogElement>('dlg');
    dialog.showModal();
    await wrapper.querySelector('sta-menubar')!.updateComplete;
    byId('file').focus();
    await keys(['ArrowDown', 'Escape']);
    await expect(`${dialog.open} ${focused()}[${openMenus()}]`).to.equal('true file[none]');
    dialog.close();
  });

  it('a menu’s sta-before-close canceled by Escape keeps it open', async () => {
    await menubar(EDITOR);
    byId('m-file').addEventListener('sta-before-close', (e) => e.preventDefault());
    byId('file').focus();
    await expect(await keys(['ArrowDown', 'Escape'])).to.equal('new[m-file] new[m-file]');
    byId<StaMenu>('m-file').hide();
  });

  it('activating an item closes menus even when a sta-before-close listener cancels', async () => {
    await menubar(EDITOR);
    byId('m-file').addEventListener('sta-before-close', (e) => e.preventDefault());
    byId('file').focus();
    await expect(await keys(['ArrowDown', 'Enter'])).to.equal('new[m-file] file[none]');
  });

  it('a menu with no item before it still opens and is named by label', async () => {
    const el = await menubar(`<sta-menubar label="M"><sta-menu id="orphan" label="Orphan">
      <sta-menu-item>Lonely</sta-menu-item></sta-menu></sta-menubar>`);
    const menu = byId<StaMenu>('orphan');
    menu.show();
    await frames();
    await expect(`${menu.matches(':popover-open')} ${internalsOf(menu).ariaLabel}`).to.equal(
      'true Orphan',
    );
    await expect(el.items.length).to.equal(0);
  });
});

describe('sta-menubar axe, more states', () => {
  // A focused item eases into its highlight; axe run mid-fade measures blended colors
  // (CLAUDE.md section 5), so these checks run with motion at 0s.
  let still: HTMLStyleElement;
  before(() => {
    still = document.createElement('style');
    still.textContent = ':root { --sta-motion-duration-short: 0s; }';
    document.head.append(still);
  });
  after(() => still.remove());

  it('passes with focus in an open submenu', async () => {
    const el = await menubar(EDITOR);
    byId('file').focus();
    await keys(['ArrowDown', 'ArrowDown', 'ArrowRight']);
    await expect(el.parentElement).to.be.accessible();
  });

  it('passes with checkbox and radio items in a group open', async () => {
    const el = await menubar(EDITOR);
    byId<StaMenu>('m-view').show();
    await frames();
    await expect(el.parentElement).to.be.accessible();
  });

  it('passes in right-to-left with a menu open', async () => {
    const el = await menubar(EDITOR);
    el.dir = 'rtl';
    byId<StaMenu>('m-file').show();
    await frames();
    await expect(el.parentElement).to.be.accessible();
  });

  it('passes with a disabled parent item', async () => {
    const el = await menubar(EDITOR);
    byId<StaMenuItem>('view').disabled = true;
    await frames(1);
    await expect(el.parentElement).to.be.accessible();
  });
});

describe('sta-menu motion (2026-12-14)', () => {
  // What is transitioning on the element right now (after a style read starts it).
  const moving = (part: Element): string => {
    void getComputedStyle(part).opacity;
    return [
      ...new Set(
        part
          .getAnimations()
          .map((a) => (a as CSSTransition).transitionProperty)
          .filter((p) => p === 'opacity' || p === 'scale'),
      ),
    ]
      .sort()
      .join();
  };

  it('fades and scales in as it opens, and out as it closes where the engine can', async () => {
    try {
      const bar = await menubar(EDITOR);
      const part = bar.querySelector<StaMenu>('#m-view')!;
      const open = async () => {
        part.show();
        await part.updateComplete;
      };
      const close = async () => {
        part.hide();
        await part.updateComplete;
      };
      await open();
      await expect(moving(part)).to.equal('opacity,scale');
      // Wait for the settled values: \`animation.finished\` resolved mid-fade in Linux WebKit
      // (found 2026-12-14 in CI's image).
      await waitUntil(
        () => getComputedStyle(part).opacity === '1' && getComputedStyle(part).scale === 'none',
        'the opening fade never settled',
        { timeout: 2000 },
      );
      await expect([getComputedStyle(part).opacity, getComputedStyle(part).scale]).to.deep.equal([
        '1',
        'none',
      ]);
      await close();
      // Closing motion needs \`overlay\` transitions (Chromium); Firefox and WebKit remove the
      // last overlay at once (CLAUDE.md section 5, Toast). A change there is noticed here.
      await expect(moving(part)).to.equal(CSS.supports('overlay', 'auto') ? 'opacity,scale' : '');
    } finally {
      /* nothing to restore */
    }
  });

  it('reduced motion: nothing moves', async () => {
    try {
      await emulateMedia({ reducedMotion: 'reduce' });
      const bar = await menubar(EDITOR);
      const part = bar.querySelector<StaMenu>('#m-view')!;
      const open = async () => {
        part.show();
        await part.updateComplete;
      };
      const close = async () => {
        part.hide();
        await part.updateComplete;
      };
      await open();
      await expect(moving(part)).to.equal('');
      await expect(getComputedStyle(part).opacity).to.equal('1');
      await close();
    } finally {
      await emulateMedia({ reducedMotion: 'no-preference' });
    }
  });
});
