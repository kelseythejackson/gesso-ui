import { html } from 'lit';
import { expect, fixture, waitUntil } from '@open-wc/testing';
import { emulateMedia, sendKeys, sendMouse } from '@web/test-runner-commands';
import { StaMenuButton, type StaMenuSelectEventDetail } from './menu-button.js';
import { StaMenuItem } from './menu-item.js';
import { StaMenuGroup } from './menu-group.js';
// Registered for the decision F test (an item that opens a dialog) and the Button comparison.
import '../dialog/dialog.js';
import '../button/button.js';
import '../tooltip/tooltip.js';

const internalsOf = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;

const part = (el: Element, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`);

/** Lit renders, then the popover's top-layer change: a frame later. */
async function settle(el: StaMenuButton): Promise<void> {
  await el.updateComplete;
  await new Promise((r) => requestAnimationFrame(r));
}

const MENU = `
  <span slot="button">Actions</span>
  <sta-menu-item value="rename">Rename</sta-menu-item>
  <sta-menu-item value="share" disabled>Share</sta-menu-item>
  <hr />
  <sta-menu-item type="checkbox" checked value="wrap">Word wrap</sta-menu-item>
  <sta-menu-group label="Sort by">
    <sta-menu-item type="radio" checked value="name">Name</sta-menu-item>
    <sta-menu-item type="radio" value="date">Date</sta-menu-item>
  </sta-menu-group>`;

async function menuFixture(attrs = '', items = MENU) {
  const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
  wrapper.innerHTML = `<sta-menu-button ${attrs}>${items}</sta-menu-button>`;
  const el = wrapper.querySelector('sta-menu-button')!;
  await settle(el);
  const items_ = [...el.querySelectorAll('sta-menu-item')];
  await Promise.all(items_.map((i) => i.updateComplete));
  return { wrapper, el, items: items_ };
}

/** Role and aria-* attributes on a host; semantics go through ElementInternals (CLAUDE.md 3.3). */
function hostAria(el: Element): string {
  return el
    .getAttributeNames()
    .filter((n) => n === 'role' || n.startsWith('aria-'))
    .join();
}

// Overlays fade and scale as they open and close (2026-12-14). Tests that measure boxes or run
// axe read the settled state, so motion is 0s for this file, except where a test turns it back
// on (CLAUDE.md section 5, "All (testing)": a color that eases reads as the old value).
const noMotion = document.createElement('style');
noMotion.textContent =
  ':root { --sta-motion-duration-short: 0s !important; --sta-motion-duration-medium: 0s !important; }';
document.head.append(noMotion);

describe('sta-menu-button (scaffold)', () => {
  it('registers all three elements, renders, and has the approved defaults', async () => {
    const el = await fixture<StaMenuButton>(html`
      <sta-menu-button>
        <span slot="button">Actions</span>
        <sta-menu-item>Rename</sta-menu-item>
        <hr />
        <sta-menu-group label="Sort by">
          <sta-menu-item type="radio">Name</sta-menu-item>
        </sta-menu-group>
      </sta-menu-button>
    `);
    const item = el.querySelector('sta-menu-item')!;
    const group = el.querySelector('sta-menu-group')!;

    await expect(customElements.get('sta-menu-button') === StaMenuButton).to.equal(true);
    await expect(customElements.get('sta-menu-item') === StaMenuItem).to.equal(true);
    await expect(customElements.get('sta-menu-group') === StaMenuGroup).to.equal(true);
    for (const host of [el, item, group]) await expect(host.shadowRoot !== null).to.equal(true);

    await expect(el.open).to.equal(false);
    await expect(el.disabled).to.equal(false);
    await expect(el.label === undefined).to.equal(true);
    for (const method of ['show', 'hide', 'toggle'] as const) {
      await expect(typeof el[method]).to.equal('function');
    }

    await expect(item.type).to.equal('normal');
    await expect(item.checked).to.equal(false);
    await expect(item.disabled).to.equal(false);
    await expect(item.value).to.equal('');
    await expect(item.keyshortcuts).to.equal('');
    await expect(group.label).to.equal('Sort by');

    for (const host of [el, item, group]) await expect(hostAria(host)).to.equal('');
  });

  it('reads and reflects attributes', async () => {
    const el = await fixture<StaMenuButton>(html`
      <sta-menu-button disabled label="More actions">
        <sta-menu-item type="checkbox" checked disabled value="wrap">Wrap</sta-menu-item>
      </sta-menu-button>
    `);
    const item = el.querySelector('sta-menu-item')!;
    await expect(el.disabled).to.equal(true);
    await expect(el.label).to.equal('More actions');
    await expect([item.type, item.checked, item.disabled, item.value].join()).to.equal(
      'checkbox,true,true,wrap',
    );

    el.disabled = false;
    item.type = 'radio';
    item.checked = false;
    await el.updateComplete;
    await item.updateComplete;
    await expect(el.hasAttribute('disabled')).to.equal(false);
    await expect(item.getAttribute('type')).to.equal('radio');
    await expect(item.hasAttribute('checked')).to.equal(false);
  });
});

describe('sta-menu-button semantics', () => {
  it('renders a native button that has a menu popup, named by its slotted text', async () => {
    const { el } = await menuFixture();
    const button = part(el, 'base')!;
    await expect(button.localName).to.equal('button');
    await expect(button.getAttribute('type')).to.equal('button');
    await expect(button.getAttribute('aria-haspopup')).to.equal('menu');
    await expect(button.getAttribute('aria-expanded')).to.equal('false');
    await expect(button.getAttribute('aria-controls')).to.equal('menu');
    await expect(button.hasAttribute('aria-label')).to.equal(false);
    // The button's name comes from the button slot; the chevron is hidden.
    const slot = button.querySelector<HTMLSlotElement>('slot[name="button"]')!;
    await expect(slot.assignedNodes()[0]?.textContent).to.equal('Actions');
    await expect(part(el, 'indicator')!.getAttribute('aria-hidden')).to.equal('true');
  });

  it('names an icon-only button by label', async () => {
    const { el } = await menuFixture('label="More actions"');
    await expect(part(el, 'base')!.getAttribute('aria-label')).to.equal('More actions');
  });

  it('renders the menu in the same tree, named by and linked to the button', async () => {
    const { el } = await menuFixture();
    const menu = part(el, 'menu')!;
    await expect(menu.getAttribute('role')).to.equal('menu');
    await expect(menu.id).to.equal('menu');
    await expect(menu.getAttribute('aria-labelledby')).to.equal('button');
    await expect(part(el, 'base')!.id).to.equal('button');
    await expect(menu.getAttribute('popover')).to.equal('manual');
    // Items are the menu's children through its default slot.
    const slot = menu.querySelector<HTMLSlotElement>('slot:not([name])')!;
    await expect(slot.assignedElements().length).to.equal(5);
  });

  it('shows the menu while open, with aria-expanded; code changes fire no events', async () => {
    const { el } = await menuFixture();
    const events: string[] = [];
    for (const t of ['sta-before-open', 'sta-open', 'sta-before-close', 'sta-close']) {
      el.addEventListener(t, () => events.push(t));
    }
    const menu = part(el, 'menu')!;
    await expect(menu.matches(':popover-open')).to.equal(false);
    el.show();
    await settle(el);
    await expect(menu.matches(':popover-open')).to.equal(true);
    await expect(part(el, 'base')!.getAttribute('aria-expanded')).to.equal('true');
    el.hide();
    await settle(el);
    await expect(menu.matches(':popover-open')).to.equal(false);
    await expect(part(el, 'base')!.getAttribute('aria-expanded')).to.equal('false');
    await expect(events.join()).to.equal('');
  });

  it('opens from markup, and never while disabled; disabling closes it', async () => {
    const { el } = await menuFixture('open');
    await expect(part(el, 'menu')!.matches(':popover-open')).to.equal(true);
    el.disabled = true;
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(part(el, 'menu')!.matches(':popover-open')).to.equal(false);
    await expect((part(el, 'base') as HTMLButtonElement).disabled).to.equal(true);
    el.show();
    await settle(el);
    await expect(el.open).to.equal(false);
  });

  it('gives items their roles and states through ElementInternals', async () => {
    const { items } = await menuFixture();
    const summary = items.map((item) => {
      const i = internalsOf(item);
      return `${String(i.role)}:${String(i.ariaChecked)}:${String(i.ariaDisabled)}`;
    });
    await expect(summary.join(' ')).to.equal(
      [
        'menuitem:null:null',
        'menuitem:null:true',
        'menuitemcheckbox:true:null',
        'menuitemradio:true:null',
        'menuitemradio:false:null',
      ].join(' '),
    );
    // Names come from content (the axe blind spot for host roles: CLAUDE.md section 5).
    await expect(items.map((i) => i.textContent.trim()).join()).to.equal(
      'Rename,Share,Word wrap,Name,Date',
    );
  });

  it('updates item roles and states when type, checked, or disabled change', async () => {
    const { items } = await menuFixture();
    const item = items[0];
    item.type = 'checkbox';
    item.disabled = true;
    await item.updateComplete;
    await expect(internalsOf(item).role).to.equal('menuitemcheckbox');
    await expect(internalsOf(item).ariaChecked).to.equal('false');
    await expect(internalsOf(item).ariaDisabled).to.equal('true');
    item.checked = true;
    item.type = 'normal';
    await item.updateComplete;
    await expect(internalsOf(item).role).to.equal('menuitem');
    await expect(internalsOf(item).ariaChecked === null).to.equal(true);
    // An unknown type falls back to a plain item.
    item.setAttribute('type', 'toggle');
    await item.updateComplete;
    await expect(internalsOf(item).role).to.equal('menuitem');
  });

  it('shows a hidden check mark on checked checkbox and radio items, and the start slot otherwise', async () => {
    const { items } = await menuFixture();
    await expect(items[0].shadowRoot!.querySelector('slot[name="start"]') !== null).to.equal(true);
    await expect(items[0].shadowRoot!.querySelector('[part="check"]') === null).to.equal(true);
    const check = items[2].shadowRoot!.querySelector('[part="check"]')!;
    await expect(check.getAttribute('aria-hidden')).to.equal('true');
    await expect(check.querySelector('svg') !== null).to.equal(true);
    const unchecked = items[4].shadowRoot!.querySelector('[part="check"]')!;
    await expect(unchecked.querySelector('svg') === null).to.equal(true);
  });

  it('leaves the end hint out of the name, and announces keyshortcuts only when set', async () => {
    const { items } = await menuFixture(
      '',
      `<span slot="button">Edit</span>
       <sta-menu-item>Rename<span slot="end">Ctrl+R</span></sta-menu-item>
       <sta-menu-item keyshortcuts="Control+S">Save<span slot="end">Ctrl+S</span></sta-menu-item>`,
    );
    const end = items[0].shadowRoot!.querySelector('[part="end"]')!;
    await expect(end.getAttribute('aria-hidden')).to.equal('true');
    await expect(end.querySelector('slot[name="end"]') !== null).to.equal(true);
    await expect(internalsOf(items[0]).ariaKeyShortcuts === null).to.equal(true);
    await expect(internalsOf(items[1]).ariaKeyShortcuts).to.equal('Control+S');
    items[1].keyshortcuts = '';
    await items[1].updateComplete;
    await expect(internalsOf(items[1]).ariaKeyShortcuts === null).to.equal(true);
  });

  it('gives groups the group role, named by label, with a hidden visible heading', async () => {
    const { el } = await menuFixture();
    const group = el.querySelector('sta-menu-group')!;
    await expect(internalsOf(group).role).to.equal('group');
    await expect(internalsOf(group).ariaLabel).to.equal('Sort by');
    const label = group.shadowRoot!.querySelector('[part="label"]')!;
    await expect(label.textContent.trim()).to.equal('Sort by');
    await expect(label.getAttribute('aria-hidden')).to.equal('true');
    group.label = '';
    await group.updateComplete;
    await expect(internalsOf(group).ariaLabel === null).to.equal(true);
    await expect(group.shadowRoot!.querySelector('[part="label"]') === null).to.equal(true);
  });

  it('puts nothing on any host (CLAUDE.md 3.3)', async () => {
    const { el, items } = await menuFixture('open');
    for (const host of [el, ...items, el.querySelector('sta-menu-group')!]) {
      await expect(hostAria(host)).to.equal('');
    }
  });
});

describe('sta-menu-button axe', () => {
  it('passes closed, open, with an icon-only label, and disabled', async () => {
    for (const attrs of ['', 'open', 'open label="More actions"', 'disabled']) {
      const { wrapper, el } = await menuFixture(attrs);
      await expect(wrapper).to.be.accessible();
      el.hide();
      await settle(el);
    }
  });
});

/** The deep focused element, as an id, a part name, or a tag. */
function focused(): string {
  let a = document.activeElement;
  while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
  if (!a || a === document.body) return 'body';
  return a.id || a.getAttribute('part') || a.localName;
}

/** Records open, close, click, and select events on a menu button, in order. */
function record(el: StaMenuButton): string[] {
  const log: string[] = [];
  for (const t of ['sta-before-open', 'sta-open', 'sta-before-close', 'sta-close']) {
    el.addEventListener(t, (e) => log.push(`${t.replace('sta-', '')}${e.cancelable ? '?' : ''}`));
  }
  el.addEventListener('click', (e) => {
    const item = (e.target as Element).closest('sta-menu-item');
    if (item) log.push(`click:${item.id}`);
  });
  el.addEventListener('sta-select', (e) => {
    const d = (e as unknown as CustomEvent<StaMenuSelectEventDetail>).detail;
    log.push(`select:${d.value}:${String(d.checked)}`);
  });
  return log;
}

const KEY_MENU = `
  <span slot="button">Actions</span>
  <sta-menu-item id="rename" value="rename">Rename<span slot="end">R</span></sta-menu-item>
  <sta-menu-item id="share" value="share" disabled>Share</sta-menu-item>
  <hr />
  <sta-menu-item id="wrap" type="checkbox" value="wrap">Word wrap</sta-menu-item>
  <sta-menu-group label="Sort by">
    <sta-menu-item id="name" type="radio" checked value="name">Name</sta-menu-item>
    <sta-menu-item id="date" type="radio" value="date">Date</sta-menu-item>
  </sta-menu-group>
  <sta-menu-item id="delete" value="delete">Delete</sta-menu-item>`;

async function keyFixture(attrs = '', items = KEY_MENU) {
  const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
  wrapper.innerHTML = `<input id="before" aria-label="Before" />
    <sta-menu-button id="mb" ${attrs}>${items}</sta-menu-button>
    <input id="after" aria-label="After" />`;
  const el = wrapper.querySelector('sta-menu-button')!;
  await settle(el);
  return { wrapper, el, log: record(el) };
}

/** Focuses the menu button's inner button (WebKit leaves buttons out of the Tab order). */
async function focusButton(el: StaMenuButton): Promise<void> {
  el.focus();
  await el.updateComplete;
}

describe('sta-menu-button keyboard: the button', () => {
  for (const key of ['Enter', ' ']) {
    it(`${key === ' ' ? 'Space' : key} opens the menu and focuses the first item`, async () => {
      const { el, log } = await keyFixture();
      await focusButton(el);
      await sendKeys({ press: key === ' ' ? 'Space' : key });
      await settle(el);
      await expect(el.open).to.equal(true);
      await expect(focused()).to.equal('rename');
      await expect(log.join()).to.equal('before-open?,open');
    });
  }

  it('Down Arrow opens on the first item, Up Arrow on the last', async () => {
    const { el } = await keyFixture();
    await focusButton(el);
    await sendKeys({ press: 'ArrowDown' });
    await settle(el);
    await expect(focused()).to.equal('rename');
    await sendKeys({ press: 'Escape' });
    await settle(el);
    await expect(focused()).to.equal('button');
    await sendKeys({ press: 'ArrowUp' });
    await settle(el);
    await expect(el.open).to.equal(true);
    await expect(focused()).to.equal('delete');
  });

  it('a canceled sta-before-open keeps it closed, with focus on the button', async () => {
    const { el } = await keyFixture();
    el.addEventListener('sta-before-open', (e) => e.preventDefault());
    await focusButton(el);
    await sendKeys({ press: 'Enter' });
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(focused()).to.equal('button');
  });

  it('a click opens on the first item; clicking the button again closes it', async () => {
    const { el, log } = await keyFixture();
    const r = part(el, 'base')!.getBoundingClientRect();
    const at: [number, number] = [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)];
    await sendMouse({ type: 'click', position: at });
    await settle(el);
    await expect(el.open).to.equal(true);
    await expect(focused()).to.equal('rename');
    await sendMouse({ type: 'click', position: at });
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(log.join()).to.equal('before-open?,open,before-close?,close');
  });

  it('does nothing while disabled', async () => {
    const { el, log } = await keyFixture('disabled');
    part(el, 'base')!.click();
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(log.join()).to.equal('');
  });
});

describe('sta-menu-button keyboard: the menu', () => {
  async function openOn(attrs = '', items = KEY_MENU) {
    const f = await keyFixture(attrs, items);
    await focusButton(f.el);
    await sendKeys({ press: 'ArrowDown' });
    await settle(f.el);
    f.log.length = 0;
    return f;
  }

  it('Down and Up move through items, wrapping, including disabled ones; separators and group labels are skipped', async () => {
    await openOn();
    const seen: string[] = [];
    for (let i = 0; i < 6; i++) {
      await sendKeys({ press: 'ArrowDown' });
      seen.push(focused());
    }
    await expect(seen.join()).to.equal('share,wrap,name,date,delete,rename');
    await sendKeys({ press: 'ArrowUp' });
    await expect(focused()).to.equal('delete');
  });

  it('Home and End go to the first and last item', async () => {
    await openOn();
    await sendKeys({ press: 'End' });
    await expect(focused()).to.equal('delete');
    await sendKeys({ press: 'Home' });
    await expect(focused()).to.equal('rename');
  });

  it('printable characters move to the next item starting with them (the end hint is not part of the label)', async () => {
    await openOn();
    await sendKeys({ press: 'd' });
    await expect(focused()).to.equal('date');
    await sendKeys({ press: 'd' });
    await expect(focused()).to.equal('delete');
    // "R" is only Rename's end hint: typing it finds Rename by its label, not the hint.
    await new Promise((r) => setTimeout(r, 600));
    await sendKeys({ press: 'w' });
    await expect(focused()).to.equal('wrap');
  });

  it('Enter activates an item: closes, focuses the button, then click and sta-select', async () => {
    const { el, log } = await openOn();
    await sendKeys({ press: 'Enter' });
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(focused()).to.equal('button');
    await expect(log.join()).to.equal('before-close,close,click:rename,select:rename:false');
  });

  it('Enter on a checkbox item toggles it and closes', async () => {
    const { el, log } = await openOn();
    await sendKeys({ press: 'ArrowDown' });
    await sendKeys({ press: 'ArrowDown' });
    await sendKeys({ press: 'Enter' });
    await settle(el);
    await expect(el.querySelector<StaMenuItem>('#wrap')!.checked).to.equal(true);
    await expect(el.open).to.equal(false);
    await expect(log.join()).to.equal('before-close,close,click:wrap,select:wrap:true');
  });

  it('Space toggles a checkbox item and checks a radio item without closing', async () => {
    const { el, log } = await openOn();
    const item = (id: string) => el.querySelector<StaMenuItem>(`#${id}`)!;
    await sendKeys({ press: 'ArrowDown' });
    await sendKeys({ press: 'ArrowDown' });
    await sendKeys({ press: 'Space' });
    await settle(el);
    await expect(item('wrap').checked).to.equal(true);
    await expect(el.open).to.equal(true);
    await expect(focused()).to.equal('wrap');
    await sendKeys({ press: 'ArrowDown' });
    await sendKeys({ press: 'ArrowDown' });
    await sendKeys({ press: 'Space' });
    await settle(el);
    await expect(`${String(item('name').checked)},${String(item('date').checked)}`).to.equal(
      'false,true',
    );
    await expect(el.open).to.equal(true);
    await expect(log.join()).to.equal('click:wrap,select:wrap:true,click:date,select:date:true');
  });

  it('Space on a plain item activates it and closes, without reopening on key up', async () => {
    const { el, log } = await openOn();
    await sendKeys({ press: 'Space' });
    await settle(el);
    await new Promise((r) => requestAnimationFrame(r));
    await expect(el.open).to.equal(false);
    await expect(focused()).to.equal('button');
    await expect(log.join()).to.equal('before-close,close,click:rename,select:rename:false');
  });

  it('a disabled item is focusable but Enter and Space do nothing', async () => {
    const { el, log } = await openOn();
    await sendKeys({ press: 'ArrowDown' });
    await expect(focused()).to.equal('share');
    await sendKeys({ press: 'Enter' });
    await sendKeys({ press: 'Space' });
    await settle(el);
    await expect(el.open).to.equal(true);
    await expect(log.join()).to.equal('');
  });

  it('Escape closes, focuses the button, and is consumed', async () => {
    const { wrapper, el, log } = await openOn();
    let reached = false;
    wrapper.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') reached = true;
    });
    await sendKeys({ press: 'Escape' });
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(focused()).to.equal('button');
    await expect(reached).to.equal(false);
    await expect(log.join()).to.equal('before-close?,close');
  });

  it('a canceled sta-before-close keeps it open on Escape', async () => {
    const { el } = await openOn();
    el.addEventListener('sta-before-close', (e) => e.preventDefault());
    await sendKeys({ press: 'Escape' });
    await settle(el);
    await expect(el.open).to.equal(true);
    await expect(focused()).to.equal('rename');
  });

  it('Tab closes (not cancelably) and moves on from the button; Shift+Tab moves back', async () => {
    const { el, log } = await openOn();
    el.addEventListener('sta-before-close', (e) => e.preventDefault());
    await sendKeys({ press: 'Tab' });
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(focused()).to.equal('after');
    await expect(log.join()).to.equal('before-close,close');
    await focusButton(el);
    await sendKeys({ press: 'ArrowDown' });
    await settle(el);
    await sendKeys({ press: 'Shift+Tab' });
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(focused()).to.equal('before');
  });

  it('Right and Left do nothing (no submenus)', async () => {
    const { el, log } = await openOn();
    await sendKeys({ press: 'ArrowRight' });
    await sendKeys({ press: 'ArrowLeft' });
    await settle(el);
    await expect(el.open).to.equal(true);
    await expect(focused()).to.equal('rename');
    await expect(log.join()).to.equal('');
  });
});

describe('sta-menu-button pointer and focus rules', () => {
  async function clickOn(target: Element): Promise<void> {
    const r = target.getBoundingClientRect();
    await sendMouse({
      type: 'click',
      position: [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)],
    });
  }

  it('clicking an item activates it and closes, also for a checkbox item; a disabled item does nothing', async () => {
    const { el, log } = await keyFixture('open');
    await clickOn(el.querySelector('#share')!);
    await settle(el);
    await expect(el.open).to.equal(true);
    await clickOn(el.querySelector('#wrap')!);
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(el.querySelector<StaMenuItem>('#wrap')!.checked).to.equal(true);
    await expect(log.join()).to.equal('before-close,close,click:wrap,select:wrap:true');
  });

  it('a radio item without a group is exclusive across the menu', async () => {
    const { el } = await keyFixture(
      'open',
      `<span slot="button">View</span>
       <sta-menu-item id="a" type="radio" checked>List</sta-menu-item>
       <sta-menu-item id="b" type="radio">Grid</sta-menu-item>`,
    );
    el.querySelector<StaMenuItem>('#b')!.click();
    await settle(el);
    const checked = [...el.querySelectorAll('sta-menu-item')].map((i) => String(i.checked));
    await expect(checked.join()).to.equal('false,true');
  });

  it('a click outside closes it, not cancelably, leaving focus where the click put it', async () => {
    const { wrapper, el, log } = await keyFixture();
    await focusButton(el);
    await sendKeys({ press: 'ArrowDown' });
    await settle(el);
    log.length = 0;
    el.addEventListener('sta-before-close', (e) => e.preventDefault());
    await clickOn(wrapper.querySelector('#after')!);
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(focused()).to.equal('after');
    await expect(log.join()).to.equal('before-close,close');
  });

  it('pressing on a group heading (not an item) keeps the menu open and focus on the item', async () => {
    const { el } = await keyFixture();
    await focusButton(el);
    await sendKeys({ press: 'ArrowDown' });
    await settle(el);
    await clickOn(el.querySelector('sta-menu-group')!.shadowRoot!.querySelector('[part="label"]')!);
    await settle(el);
    await expect(el.open).to.equal(true);
    await expect(focused()).to.equal('rename');
  });

  it('hide() with focus on an item moves focus to the button, with no events', async () => {
    const { el, log } = await keyFixture();
    await focusButton(el);
    await sendKeys({ press: 'ArrowDown' });
    await settle(el);
    log.length = 0;
    el.hide();
    await settle(el);
    await expect(focused()).to.equal('button');
    await expect(log.join()).to.equal('');
  });

  it('decision F: an item that opens a dialog returns focus to the menu button when it closes', async () => {
    const { wrapper, el } = await keyFixture();
    wrapper.insertAdjacentHTML(
      'beforeend',
      '<sta-dialog label="Confirm"><button id="ok">OK</button></sta-dialog>',
    );
    const dialog = wrapper.querySelector('sta-dialog')!;
    await dialog.updateComplete;
    el.querySelector('#delete')!.addEventListener('click', () => dialog.show());
    await focusButton(el);
    await sendKeys({ press: 'ArrowUp' });
    await settle(el);
    await sendKeys({ press: 'Enter' });
    await dialog.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    await expect(focused()).to.equal('ok');
    await sendKeys({ press: 'Escape' });
    await dialog.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    await expect(dialog.open).to.equal(false);
    await expect(focused()).to.equal('button');
  });

  it('Escape inside a modal dialog closes only the menu', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<sta-dialog label="Edit"><sta-menu-button>
        <span slot="button">More</span><sta-menu-item id="x">Copy</sta-menu-item>
      </sta-menu-button></sta-dialog>`;
    const dialog = wrapper.querySelector('sta-dialog')!;
    const el = wrapper.querySelector('sta-menu-button')!;
    dialog.show();
    await dialog.updateComplete;
    await settle(el);
    await focusButton(el);
    await sendKeys({ press: 'ArrowDown' });
    await settle(el);
    await sendKeys({ press: 'Escape' });
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(dialog.open).to.equal(true);
    await expect(focused()).to.equal('button');
    dialog.hide();
    await dialog.updateComplete;
  });
});

describe('sta-menu-button styling', () => {
  before(async () => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/tokens/tokens.css';
    const loaded = new Promise((resolve) => link.addEventListener('load', resolve));
    document.head.append(link);
    await loaded;
    const still = document.createElement('style');
    still.id = 'menu-still';
    still.textContent =
      ':root { --sta-motion-duration-short: 0s; --sta-motion-duration-medium: 0s; }';
    document.head.append(still);
  });

  after(() => document.getElementById('menu-still')?.remove());

  afterEach(async () => {
    for (const m of document.querySelectorAll('sta-menu-button')) m.hide();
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

  function resolve(value: string, inside: Element = document.body): string {
    const probe = document.createElement('div');
    probe.style.color = value;
    inside.append(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    return computed;
  }

  /** Opens with the keyboard, so the first item has real focus. */
  async function openStyled(attrs = '', items = KEY_MENU) {
    const f = await keyFixture(attrs, items);
    await focusButton(f.el);
    await sendKeys({ press: 'ArrowDown' });
    await settle(f.el);
    return f;
  }

  const itemById = (el: StaMenuButton, id: string) => el.querySelector<StaMenuItem>(`#${id}`)!;

  it('styles the button with Button styles and tokens, like sta-button', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<sta-button>Plain</sta-button>
      <sta-menu-button><span slot="button">Menu</span><sta-menu-item>A</sta-menu-item></sta-menu-button>
      <sta-menu-button style="--sta-button-bg: rgb(0, 128, 0)"><span slot="button">Green</span></sta-menu-button>`;
    const [plain, menu, green] = [...wrapper.children] as HTMLElement[];
    await (menu as StaMenuButton).updateComplete;
    await (green as StaMenuButton).updateComplete;
    const cs = (el: HTMLElement) => getComputedStyle(part(el, 'base')!);
    await expect(
      ['backgroundColor', 'color', 'borderRadius', 'paddingInlineStart', 'minBlockSize'].map(
        (p) => cs(menu)[p as 'color'] === cs(plain)[p as 'color'],
      ),
    ).to.deep.equal([true, true, true, true, true]);
    await expect(cs(menu).boxShadow).to.equal('none');
    await expect(cs(green).backgroundColor).to.equal('rgb(0, 128, 0)');
  });

  it('the menu has no shadow by default; --sta-menu-shadow adds one', async () => {
    const { el } = await openStyled();
    await expect(getComputedStyle(part(el, 'menu')!).boxShadow).to.equal('none');
    el.style.setProperty('--sta-menu-shadow', '0 1px 0 rgb(1, 2, 3)');
    await expect(getComputedStyle(part(el, 'menu')!).boxShadow).to.equal(
      'rgb(1, 2, 3) 0px 1px 0px 0px',
    );
  });

  it('flips the chevron while open', async () => {
    const { el } = await openStyled();
    await expect(getComputedStyle(part(el, 'indicator')!).transform).to.not.equal('none');
    el.hide();
    await settle(el);
    await expect(getComputedStyle(part(el, 'indicator')!).transform).to.equal('none');
  });

  it('draws the menu on the surface below the button, at least as wide; tokens win', async () => {
    const { el } = await openStyled('style="--sta-menu-bg: rgb(250, 240, 230)"');
    const menu = part(el, 'menu')!;
    const [b, m] = [part(el, 'base')!.getBoundingClientRect(), menu.getBoundingClientRect()];
    await expect(getComputedStyle(menu).backgroundColor).to.equal('rgb(250, 240, 230)');
    await expect([
      m.top >= b.bottom,
      Math.round(m.left - b.left),
      m.width >= b.width,
    ]).to.deep.equal([true, 0, true]);
  });

  it('item text has 4.5:1 or more, normal and focused, in light and dark', async () => {
    for (const theme of ['light', 'dark']) {
      document.documentElement.setAttribute('data-sta-theme', theme);
      try {
        const { el } = await openStyled();
        const bg = getComputedStyle(part(el, 'menu')!).backgroundColor;
        const focusedItem = getComputedStyle(itemById(el, 'rename'));
        const plain = getComputedStyle(itemById(el, 'delete'));
        await expect(contrast(plain.color, bg) >= 4.5).to.equal(true);
        await expect(contrast(focusedItem.color, focusedItem.backgroundColor) >= 4.5).to.equal(
          true,
        );
        el.hide();
        await settle(el);
      } finally {
        document.documentElement.removeAttribute('data-sta-theme');
      }
    }
  });

  it('marks the focused item with a solid highlight at 3:1 or more, and no bar', async () => {
    const { el } = await openStyled();
    const item = itemById(el, 'rename');
    const cs = getComputedStyle(item);
    await expect(cs.backgroundColor).to.equal(resolve('var(--sta-color-action-bg)'));
    await expect(cs.color).to.equal(resolve('var(--sta-color-action-fg)'));
    const menuBg = getComputedStyle(part(el, 'menu')!).backgroundColor;
    await expect(contrast(cs.backgroundColor, menuBg) >= 3).to.equal(true);
    await expect(contrast(cs.color, cs.backgroundColor) >= 4.5).to.equal(true);
    await expect(getComputedStyle(item, '::before').content).to.equal('none');
    // An unfocused item keeps the menu's background.
    const other = itemById(el, 'delete');
    await expect(getComputedStyle(other).backgroundColor).to.not.equal(cs.backgroundColor);
  });

  it('dims a disabled item, also when focused', async () => {
    const { el } = await openStyled();
    await sendKeys({ press: 'ArrowDown' });
    const disabled = resolve('var(--sta-color-disabled-fg)');
    const share = getComputedStyle(itemById(el, 'share'));
    await expect(share.color).to.equal(disabled);
    // Focused, it shows a ring in the focus color instead of the highlight.
    await expect(share.outlineStyle).to.equal('solid');
    await expect(share.outlineColor).to.equal(resolve('var(--sta-focus-ring-color)'));
    await expect(share.backgroundColor).to.not.equal(resolve('var(--sta-color-action-bg)'));
  });

  it('gives items a 24px target, a separator line, and a subtle group heading', async () => {
    const { el } = await openStyled();
    for (const item of el.querySelectorAll('sta-menu-item')) {
      await expect(item.getBoundingClientRect().height >= 24).to.equal(true);
    }
    const hr = getComputedStyle(el.querySelector('hr')!);
    await expect(hr.borderTopStyle).to.equal('solid');
    await expect(hr.borderTopColor).to.equal(resolve('var(--sta-color-border-subtle)'));
    const label = el.querySelector('sta-menu-group')!.shadowRoot!.querySelector('[part="label"]')!;
    await expect(getComputedStyle(label).color).to.equal(resolve('var(--sta-color-text-subtle)'));
  });

  it('aligns checkbox and radio labels and puts the end hint at the inline end', async () => {
    const { el } = await openStyled();
    const textStart = (id: string) => {
      const range = document.createRange();
      range.selectNodeContents(itemById(el, id).firstChild!);
      return Math.round(range.getBoundingClientRect().left);
    };
    await expect(textStart('wrap')).to.equal(textStart('name'));
    const rename = itemById(el, 'rename');
    const end = rename.shadowRoot!.querySelector('[part="end"]')!.getBoundingClientRect();
    await expect(Math.round(rename.getBoundingClientRect().right - end.right) > 0).to.equal(true);
    await expect(end.left > textStart('rename')).to.equal(true);
  });

  it('defaults to the space available, not the 20rem popup token; the token caps it', async () => {
    const many = Array.from(
      { length: 16 },
      (_, i) => `<sta-menu-item>Item ${i}</sta-menu-item>`,
    ).join('');
    const { el } = await openStyled('', `<span slot="button">Many</span>${many}`);
    const menu = part(el, 'menu')!;
    // The whole box (content, padding, and the borders scrollHeight leaves out) must fit.
    const borders = menu.offsetHeight - menu.clientHeight;
    const fits = menu.scrollHeight + borders <= innerHeight - menu.getBoundingClientRect().top;
    if (fits) await expect(menu.scrollHeight - menu.clientHeight <= 1).to.equal(true);
    el.style.setProperty('--sta-menu-max-block-size', '6rem');
    await new Promise((r) => requestAnimationFrame(r));
    await expect(menu.clientHeight < menu.scrollHeight).to.equal(true);
  });

  it("RTL page: the menu aligns with the button's inline-start (right) edge", async () => {
    document.documentElement.dir = 'rtl';
    const { el } = await openStyled();
    const [b, m] = [
      part(el, 'base')!.getBoundingClientRect(),
      part(el, 'menu')!.getBoundingClientRect(),
    ];
    await expect(Math.round(b.right - m.right)).to.equal(0);
  });

  it('reduced motion: items change color instantly', async () => {
    document.getElementById('menu-still')!.remove();
    try {
      const supported = await emulateMedia({ reducedMotion: 'reduce' }).then(
        () => true,
        () => false,
      );
      if (!supported) return;
      const { el } = await openStyled();
      await expect(getComputedStyle(itemById(el, 'rename')).transitionDuration).to.equal('0s');
    } finally {
      const still = document.createElement('style');
      still.id = 'menu-still';
      still.textContent =
        ':root { --sta-motion-duration-short: 0s; --sta-motion-duration-medium: 0s; }';
      document.head.append(still);
    }
  });

  it('forced colors: a border and no shadow on the menu; the focused item in Highlight', async () => {
    const supported = await emulateMedia({ forcedColors: 'active' }).then(
      () => true,
      () => false,
    );
    if (!supported || !matchMedia('(forced-colors: active)').matches) return;
    const { el } = await openStyled();
    const menu = getComputedStyle(part(el, 'menu')!);
    const item = getComputedStyle(itemById(el, 'rename'));
    await expect([
      menu.boxShadow,
      menu.borderTopColor,
      item.backgroundColor,
      item.color,
    ]).to.deep.equal([
      'none',
      resolve('CanvasText'),
      resolve('Highlight'),
      resolve('HighlightText'),
    ]);
  });

  // Decision O: Button's appearance attributes, as real properties.
  const baseStyle = (el: StaMenuButton) => getComputedStyle(part(el, 'base')!);

  it('variant: the same tones as <sta-button>, 4.5:1 text; the menu looks the same in each', async () => {
    const { el } = await menuFixture();
    await expect([el.variant, el.getAttribute('variant')].join()).to.equal('default,');
    const menuBg = getComputedStyle(part(el, 'menu')!).backgroundColor;
    const seen: string[] = [];
    for (const [variant, token] of [
      ['default', 'neutral-solid'],
      ['primary', 'action'],
      ['success', 'success-solid'],
      ['warning', 'warning-solid'],
      ['danger', 'danger-solid'],
    ]) {
      el.variant = variant as StaMenuButton['variant'];
      await el.updateComplete;
      const s = baseStyle(el);
      seen.push(
        `${variant} ${s.backgroundColor === resolve(`var(--sta-color-${token}-bg)`)} ${
          s.color === resolve(`var(--sta-color-${token}-fg)`)
        } ${contrast(s.color, s.backgroundColor) >= 4.5} ${
          getComputedStyle(part(el, 'menu')!).backgroundColor === menuBg
        }`,
      );
    }
    await expect(seen).to.deep.equal([
      'default true true true true',
      'primary true true true true',
      'success true true true true',
      'warning true true true true',
      'danger true true true true',
    ]);
  });

  it('variant: component tokens still win; an unknown value shows default and warns', async () => {
    const { el } = await menuFixture('variant="danger" style="--sta-button-bg: rgb(1, 2, 3)"');
    await expect(baseStyle(el).backgroundColor).to.equal('rgb(1, 2, 3)');
    const warn = console.warn;
    const warnings: string[] = [];
    console.warn = (m: string) => warnings.push(String(m));
    try {
      el.setAttribute('variant', 'loud-menu');
      el.style.removeProperty('--sta-button-bg');
      await el.updateComplete;
    } finally {
      console.warn = warn;
    }
    await expect(el.variant).to.equal('default');
    await expect(baseStyle(el).backgroundColor).to.equal(
      resolve('var(--sta-color-neutral-solid-bg)'),
    );
    await expect(warnings.every((w) => w.includes('sta-menu-button'))).to.equal(true);
  });

  it("writes no default variant, size, or item type onto the hosts; keeps an author's value", async () => {
    const { el, items } = await menuFixture();
    await expect(
      [el.hasAttribute('variant'), el.hasAttribute('size'), el.variant, el.size].join(),
    ).to.equal('false,false,default,m');
    const normal = items.find((i) => i.type === 'normal')!;
    await expect(normal.hasAttribute('type')).to.equal(false);
    const warn = console.warn;
    console.warn = () => {};
    try {
      const { el: authored } = await menuFixture('variant="ghost" size="huge"');
      await expect(
        [authored.getAttribute('variant'), authored.getAttribute('size')].join(),
      ).to.equal('ghost,huge');
      await expect([authored.variant, authored.size].join()).to.equal('default,m');
    } finally {
      console.warn = warn;
    }
  });

  it('size: block size, padding, text, and chevron per step; aliases match; items keep their size', async () => {
    const { el } = await menuFixture('open');
    const item = el.querySelector('sta-menu-item')!;
    const itemHeight = item.getBoundingClientRect().height;
    const measure = async (size: string) => {
      el.setAttribute('size', size);
      await settle(el);
      const s = baseStyle(el);
      const chevron = part(el, 'indicator')!.getBoundingClientRect().height;
      return `${s.minBlockSize} ${s.paddingInlineStart} ${s.fontSize} ${chevron}`;
    };
    const pageFont = getComputedStyle(el).fontSize;
    await expect([el.size, el.getAttribute('size')].join()).to.equal('m,');
    const rows = [];
    for (const size of ['xs', 's', 'm', 'l', 'xl']) rows.push(`${size} ${await measure(size)}`);
    await expect(rows).to.deep.equal([
      'xs 24px 8px 12px 12',
      's 32px 12px 14px 14',
      `m 40px 16px ${pageFont} ${parseFloat(getComputedStyle(document.documentElement).fontSize)}`,
      'l 48px 20px 18px 18',
      'xl 56px 24px 20px 20',
    ]);
    const aliases = [];
    for (const [alias, short] of [
      ['small', 's'],
      ['medium', 'm'],
      ['large', 'l'],
    ]) {
      aliases.push((await measure(alias)) === (await measure(short)));
    }
    await expect(aliases).to.deep.equal([true, true, true]);
    await expect(item.getBoundingClientRect().height).to.equal(itemHeight);
  });

  it('size: keeps Button heights under a tall page line height', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div style="line-height: 2"></div>`);
    wrapper.innerHTML = ['xs', 's', 'm', 'l', 'xl']
      .map(
        (size) =>
          `<sta-menu-button size="${size}"><span slot="button">Sort</span></sta-menu-button>`,
      )
      .join('');
    const buttons = [...wrapper.querySelectorAll('sta-menu-button')];
    await Promise.all(buttons.map((b) => b.updateComplete));
    await expect(buttons.map((b) => part(b, 'base')!.getBoundingClientRect().height)).to.deep.equal(
      [24, 32, 40, 48, 56],
    );
  });

  it('size: xs keeps the 24px target, icon-only too; an unknown value shows m', async () => {
    const { el } = await menuFixture(
      'size="xs" label="More"',
      '<svg slot="button" aria-hidden="true" width="12" height="12"></svg><sta-menu-item>Copy</sta-menu-item>',
    );
    const rect = part(el, 'base')!.getBoundingClientRect();
    await expect(rect.width >= 24 && rect.height >= 24).to.equal(true);
    const warn = console.warn;
    console.warn = () => {};
    try {
      el.setAttribute('size', 'huge');
      await el.updateComplete;
    } finally {
      console.warn = warn;
    }
    await expect(`${el.size} ${baseStyle(el).minBlockSize}`).to.equal('m 40px');
  });

  it('pill: fully rounded ends, over the radius token; reflects; the menu keeps its corners', async () => {
    const { el } = await menuFixture('style="--sta-button-radius: 2px"');
    await expect(baseStyle(el).borderTopLeftRadius).to.equal('2px');
    const menuRadius = getComputedStyle(part(el, 'menu')!).borderTopLeftRadius;
    el.pill = true;
    await el.updateComplete;
    await expect(el.hasAttribute('pill')).to.equal(true);
    await expect(baseStyle(el).borderTopLeftRadius).to.equal('9999px');
    await expect(getComputedStyle(part(el, 'menu')!).borderTopLeftRadius).to.equal(menuRadius);
  });
});

describe('sta-menu-button properties, events, and edge cases', () => {
  it('toggle() and toggle(force) open and close silently, without moving focus', async () => {
    const { el, log } = await keyFixture();
    await focusButton(el);
    await expect(el.toggle()).to.equal(true);
    await settle(el);
    await expect(part(el, 'menu')!.matches(':popover-open')).to.equal(true);
    await expect(focused()).to.equal('button');
    await expect(el.toggle(true)).to.equal(true);
    await expect(el.toggle(false)).to.equal(false);
    await settle(el);
    await expect(part(el, 'menu')!.matches(':popover-open')).to.equal(false);
    await expect(log.join()).to.equal('');
  });

  it('Escape on the button closes a menu opened in code', async () => {
    const { el, log } = await keyFixture();
    await focusButton(el);
    el.show();
    await settle(el);
    await sendKeys({ press: 'Escape' });
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(focused()).to.equal('button');
    await expect(log.join()).to.equal('before-close?,close');
  });

  it('open and close events bubble and are composed; sta-select is not cancelable', async () => {
    const { wrapper, el } = await keyFixture();
    const seen: string[] = [];
    for (const t of [
      'sta-before-open',
      'sta-open',
      'sta-before-close',
      'sta-close',
      'sta-select',
    ]) {
      wrapper.addEventListener(t, (e) =>
        seen.push(`${t}:${String(e.bubbles && e.composed)}:${String(e.cancelable)}`),
      );
    }
    await focusButton(el);
    await sendKeys({ press: 'Enter' });
    await settle(el);
    await sendKeys({ press: 'Escape' });
    await settle(el);
    await sendKeys({ press: 'Enter' });
    await settle(el);
    await sendKeys({ press: 'Enter' });
    await settle(el);
    await expect(seen.join(' ')).to.equal(
      [
        'sta-before-open:true:true',
        'sta-open:true:false',
        'sta-before-close:true:true',
        'sta-close:true:false',
        'sta-before-open:true:true',
        'sta-open:true:false',
        'sta-before-close:true:false',
        'sta-close:true:false',
        'sta-select:true:false',
      ].join(' '),
    );
  });

  it('sta-select names the item; a plain item reports checked false and an empty value by default', async () => {
    const { el } = await keyFixture(
      '',
      `<span slot="button">Go</span><sta-menu-item id="plain">Plain</sta-menu-item>`,
    );
    const details: string[] = [];
    el.addEventListener('sta-select', (e) => {
      const d = (e as unknown as CustomEvent<StaMenuSelectEventDetail>).detail;
      details.push(`${d.item.id}:${JSON.stringify(d.value)}:${String(d.checked)}`);
    });
    await focusButton(el);
    await sendKeys({ press: 'Enter' });
    await settle(el);
    await sendKeys({ press: 'Enter' });
    await settle(el);
    await expect(details.join()).to.equal('plain:"":false');
  });

  it('a stopped item click still chooses, just after it, so checked and sta-select agree (decision N)', async () => {
    const { el, log } = await keyFixture('open');
    const wrap = el.querySelector<StaMenuItem>('#wrap')!;
    wrap.addEventListener('click', (e) => e.stopPropagation());
    wrap.click();
    await expect(
      `${String(wrap.checked)} ${String(log.some((l) => l.startsWith('select')))}`,
    ).to.equal('false false');
    await new Promise((r) => setTimeout(r));
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(
      `${String(wrap.checked)} ${log.filter((l) => l.startsWith('select')).length}`,
    ).to.equal('true 1');
  });

  for (const where of ['item', 'ancestor'] as const) {
    it(`preventDefault() on an item's click (${where}) chooses nothing; the menu still closes (decision N)`, async () => {
      const { wrapper, el, log } = await keyFixture('open');
      const wrap = el.querySelector<StaMenuItem>('#wrap')!;
      const date = el.querySelector<StaMenuItem>('#date')!;
      (where === 'item' ? el : wrapper).addEventListener('click', (e) => e.preventDefault());
      wrap.click();
      await settle(el);
      await expect(el.open).to.equal(false);
      el.show();
      await settle(el);
      date.click();
      await settle(el);
      await new Promise((r) => setTimeout(r));
      const names = el.querySelector<StaMenuItem>('#name')!;
      await expect(
        `${String(wrap.checked)} ${String(date.checked)} ${String(names.checked)} ${String(log.some((l) => l.startsWith('select')))}`,
      ).to.equal('false false true false');
    });
  }

  it('page click listeners on an item read checked before it changes; sta-select after', async () => {
    const { el } = await keyFixture('open');
    const wrap = el.querySelector<StaMenuItem>('#wrap')!;
    const seen: string[] = [];
    wrap.addEventListener('click', () => seen.push(`click:${String(wrap.checked)}`));
    el.addEventListener('sta-select', () => seen.push(`select:${String(wrap.checked)}`));
    wrap.click();
    await expect(seen.join()).to.equal('click:false,select:true');
  });

  it('el.click() on the host opens and closes the menu, with one click seen by the page', async () => {
    const { el, log } = await keyFixture();
    let clicks = 0;
    el.addEventListener('click', () => clicks++);
    el.click();
    await settle(el);
    await expect(`${String(el.open)} ${clicks}`).to.equal('true 1');
    await expect(focused()).to.equal('rename');
    el.click();
    await settle(el);
    await expect(`${String(el.open)} ${clicks}`).to.equal('false 2');
    await expect(log.join()).to.equal('before-open?,open,before-close?,close');
  });

  it('an external <label for> opens the menu', async () => {
    const { wrapper, el } = await keyFixture();
    const label = document.createElement('label');
    label.htmlFor = 'mb';
    label.textContent = 'More';
    wrapper.prepend(label);
    label.click();
    await settle(el);
    await expect(el.open).to.equal(true);
  });

  it("preventDefault() on the button's click keeps the menu closed (decision N)", async () => {
    const { el, log } = await keyFixture();
    el.addEventListener('click', (e) => e.preventDefault());
    part(el, 'base')!.click();
    el.click();
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(log.join()).to.equal('');
  });

  it('a <fieldset disabled> disables it, as a native button, and enabling it again restores it (decision M)', async () => {
    const wrapper = await fixture<HTMLFieldSetElement>(
      html`<fieldset disabled><button id="native">N</button></fieldset>`,
    );
    wrapper.insertAdjacentHTML('beforeend', `<sta-menu-button>${KEY_MENU}</sta-menu-button>`);
    const el = wrapper.querySelector('sta-menu-button')!;
    await settle(el);
    const base = part(el, 'base') as HTMLButtonElement;
    const native = wrapper.querySelector<HTMLButtonElement>('#native')!;
    await expect(
      `${String(base.matches(':disabled'))} ${String(native.matches(':disabled'))}`,
    ).to.equal('true true');
    base.click();
    el.click();
    await settle(el);
    await expect(el.open).to.equal(false);
    wrapper.disabled = false;
    await settle(el);
    await expect(base.matches(':disabled')).to.equal(false);
    el.click();
    await settle(el);
    await expect(el.open).to.equal(true);
    await expect(el.form).to.equal(null);
  });

  it('in a form it submits nothing and appears in form.elements, as a native button', async () => {
    const form = await fixture<HTMLFormElement>(html`<form><input name="q" value="x" /></form>`);
    form.insertAdjacentHTML('beforeend', `<sta-menu-button>${KEY_MENU}</sta-menu-button>`);
    const el = form.querySelector('sta-menu-button')!;
    await settle(el);
    await expect(el.form === form).to.equal(true);
    await expect([...new FormData(form).keys()].join()).to.equal('q');
  });

  it('focus moved away in code closes the menu, not cancelably', async () => {
    const { wrapper, el, log } = await keyFixture();
    await focusButton(el);
    await sendKeys({ press: 'ArrowDown' });
    await settle(el);
    log.length = 0;
    el.addEventListener('sta-before-close', (e) => e.preventDefault());
    wrapper.querySelector<HTMLInputElement>('#after')!.focus();
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(focused()).to.equal('after');
    await expect(log.join()).to.equal('before-close,close');
  });

  it('an item added while open is reachable; a hidden item is skipped', async () => {
    const { el } = await keyFixture();
    await focusButton(el);
    await sendKeys({ press: 'ArrowDown' });
    await settle(el);
    el.querySelector<StaMenuItem>('#delete')!.hidden = true;
    el.insertAdjacentHTML('beforeend', '<sta-menu-item id="archive">Archive</sta-menu-item>');
    await settle(el);
    await sendKeys({ press: 'End' });
    await expect(focused()).to.equal('archive');
    await sendKeys({ press: 'ArrowUp' });
    await expect(focused()).to.equal('date');
  });

  it('label changes update the button name', async () => {
    const { el } = await keyFixture('label="More"');
    el.label = 'More actions';
    await el.updateComplete;
    await expect(part(el, 'base')!.getAttribute('aria-label')).to.equal('More actions');
    el.label = undefined;
    await el.updateComplete;
    await expect(part(el, 'base')!.hasAttribute('aria-label')).to.equal(false);
  });

  it('checking a radio item in code changes only that item and fires nothing', async () => {
    const { el, log } = await keyFixture();
    el.querySelector<StaMenuItem>('#date')!.checked = true;
    await settle(el);
    const checked = ['name', 'date'].map((id) =>
      String(el.querySelector<StaMenuItem>(`#${id}`)!.checked),
    );
    await expect(checked.join()).to.equal('true,true');
    await expect(log.join()).to.equal('');
  });

  it('removed while open, it leaves the top layer; added back, it shows again', async () => {
    const { wrapper, el } = await keyFixture('open');
    el.remove();
    await expect(part(el, 'menu')!.matches(':popover-open')).to.equal(false);
    // A press anywhere no longer reaches it.
    await sendMouse({ type: 'click', position: [2, 2] });
    await expect(el.open).to.equal(true);
    wrapper.append(el);
    await settle(el);
    await expect(part(el, 'menu')!.matches(':popover-open')).to.equal(true);
  });

  it("works inside another component's shadow root", async () => {
    const host = await fixture<HTMLDivElement>(html`<div></div>`);
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<sta-menu-button><span slot="button">Nested</span>
      <sta-menu-item id="n1">One</sta-menu-item><sta-menu-item id="n2">Two</sta-menu-item>
    </sta-menu-button><input id="next" aria-label="Next" />`;
    const el = root.querySelector('sta-menu-button')!;
    await settle(el);
    await focusButton(el);
    await sendKeys({ press: 'ArrowDown' });
    await settle(el);
    await expect(focused()).to.equal('n1');
    await sendKeys({ press: 'ArrowDown' });
    await expect(focused()).to.equal('n2');
    await sendKeys({ press: 'Escape' });
    await settle(el);
    await expect([el.open, focused()].join()).to.equal('false,button');
  });

  it('a sta-tooltip on the menu button describes its button', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`
      <div>
        <sta-menu-button id="tm" label="More actions">
          <sta-menu-item>Copy</sta-menu-item>
        </sta-menu-button>
        <sta-tooltip id="tip" for="tm">More actions</sta-tooltip>
      </div>
    `);
    const el = wrapper.querySelector('sta-menu-button')!;
    await el.updateComplete;
    await wrapper.querySelector('sta-tooltip')!.updateComplete;
    const ids = (part(el, 'base')!.ariaDescribedByElements ?? []).map((e) => e.id);
    await expect(ids.join()).to.equal('tip');
  });
});

describe('sta-menu-button axe, more variants', () => {
  it('passes in the dark theme, right to left, with hints and shortcuts, and inside a dialog', async () => {
    for (const attrs of [
      'open data-sta-theme="dark"',
      'open dir="rtl" lang="ar"',
      'variant="primary" size="xs" pill',
      'variant="success" size="xl"',
      'variant="warning" data-sta-theme="dark"',
      'variant="danger" size="small"',
    ]) {
      const { wrapper, el } = await keyFixture(attrs);
      await expect(wrapper).to.be.accessible();
      el.hide();
      await settle(el);
    }
    const hints = await keyFixture(
      'open',
      `<span slot="button">Edit</span>
       <sta-menu-item keyshortcuts="Control+Z">Undo<span slot="end">Ctrl+Z</span></sta-menu-item>
       <sta-menu-group><sta-menu-item type="radio" checked>Unnamed group</sta-menu-item></sta-menu-group>`,
    );
    await expect(hints.wrapper).to.be.accessible();
    hints.el.hide();
    await settle(hints.el);
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<sta-dialog label="Edit"><sta-menu-button open>
        <span slot="button">More</span><sta-menu-item>Copy</sta-menu-item>
      </sta-menu-button></sta-dialog>`;
    const dialog = wrapper.querySelector('sta-dialog')!;
    dialog.show();
    await dialog.updateComplete;
    await settle(wrapper.querySelector('sta-menu-button')!);
    await expect(wrapper).to.be.accessible();
    dialog.hide();
    await dialog.updateComplete;
  });
});

describe('sta-menu-button dry-run gaps', () => {
  it('the button shows a focus ring after the menu closes from the keyboard', async () => {
    document.documentElement.removeAttribute('data-sta-theme');
    const { el } = await keyFixture();
    await focusButton(el);
    await sendKeys({ press: 'ArrowDown' });
    await settle(el);
    await sendKeys({ press: 'Escape' });
    await settle(el);
    const button = part(el, 'base')!;
    await expect(focused()).to.equal('button');
    await expect(button.matches(':focus-visible')).to.equal(true);
    const cs = getComputedStyle(button);
    await expect([cs.outlineStyle, parseFloat(cs.outlineWidth) > 0]).to.deep.equal(['solid', true]);
  });

  it('disabled while an item has focus: the menu closes without events and focus leaves the menu (CLAUDE.md 3.5)', async () => {
    const { el, log } = await keyFixture();
    await focusButton(el);
    await sendKeys({ press: 'ArrowDown' });
    await settle(el);
    log.length = 0;
    el.disabled = true;
    await settle(el);
    await expect(el.open).to.equal(false);
    await expect(part(el, 'menu')!.matches(':popover-open')).to.equal(false);
    // Like a native control disabled while focused: focus may fall to the page, never stays
    // on a hidden item. The docs tell authors to move focus first.
    await expect(['rename', 'button'].includes(focused())).to.equal(false);
    await expect(log.join()).to.equal('');
  });

  it('never submits an enclosing form, by click or Enter', async () => {
    const wrapper = await fixture<HTMLFormElement>(html`<form></form>`);
    wrapper.innerHTML = `<input name="q" aria-label="Query" />
      <sta-menu-button><span slot="button">Options</span>
        <sta-menu-item id="opt">Option</sta-menu-item></sta-menu-button>`;
    let submits = 0;
    wrapper.addEventListener('submit', (e) => {
      e.preventDefault();
      submits++;
    });
    const el = wrapper.querySelector('sta-menu-button')!;
    await settle(el);
    part(el, 'base')!.click();
    await settle(el);
    await sendKeys({ press: 'Enter' }); // chooses the item
    await settle(el);
    await sendKeys({ press: 'Enter' }); // on the button: opens again
    await settle(el);
    await expect(submits).to.equal(0);
    await expect(part(el, 'base')!.getAttribute('type')).to.equal('button');
  });
});

describe('sta-menu-button motion (2026-12-14)', () => {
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
    noMotion.disabled = true;
    try {
      const el = await fixture<StaMenuButton>(
        html`<sta-menu-button label="Actions"
          ><sta-menu-item>Copy</sta-menu-item><sta-menu-item>Paste</sta-menu-item></sta-menu-button
        >`,
      );
      const part = el.shadowRoot!.querySelector('[part="menu"]')!;
      const open = async () => {
        el.show();
        await el.updateComplete;
      };
      const close = async () => {
        el.hide();
        await el.updateComplete;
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
      noMotion.disabled = false;
    }
  });

  it('reduced motion: nothing moves', async () => {
    noMotion.disabled = true;
    try {
      await emulateMedia({ reducedMotion: 'reduce' });
      const el = await fixture<StaMenuButton>(
        html`<sta-menu-button label="Actions"
          ><sta-menu-item>Copy</sta-menu-item><sta-menu-item>Paste</sta-menu-item></sta-menu-button
        >`,
      );
      const part = el.shadowRoot!.querySelector('[part="menu"]')!;
      const open = async () => {
        el.show();
        await el.updateComplete;
      };
      const close = async () => {
        el.hide();
        await el.updateComplete;
      };
      await open();
      await expect(moving(part)).to.equal('');
      await expect(getComputedStyle(part).opacity).to.equal('1');
      await close();
    } finally {
      await emulateMedia({ reducedMotion: 'no-preference' });
      noMotion.disabled = false;
    }
  });
});
