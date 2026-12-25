import { html } from 'lit';
import { expect, fixture } from '@open-wc/testing';
import { emulateMedia, sendKeys, setViewport } from '@web/test-runner-commands';
import * as root from '../index.js';
import * as entry from '../announce.js';
import { announce, clearAnnouncements } from './announce.js';
import '../components/dialog/dialog.js';
import type { StaDialog } from '../components/dialog/dialog.js';
import { deepActiveElement } from './roving-tabindex.js';

// docs/format-and-announce.spec.md, Part 2. No test can hear an announcement (CLAUDE.md section 5,
// "All (testing)"): these check the DOM each engine builds its live regions from, plus axe.
// Announcements themselves are confirmed in Stage 9.

const frames = (n = 2) =>
  new Promise<void>((resolve) => {
    const step = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
    step(n);
  });

const container = () => document.querySelector<HTMLElement>('[data-sta-announcer]');
const status = () => container()!.querySelector<HTMLElement>('[role="status"]')!;
const alert = () => container()!.querySelector<HTMLElement>('[role="alert"]')!;

describe('staple-ui/announce', () => {
  // Must run first: the announcer is one per page.
  it('creates nothing until the first call', async () => {
    await expect(container() === null).to.equal(true);
  });

  it('is exported from its entry and from the package root', async () => {
    await expect(
      [entry.announce, entry.clearAnnouncements, root.announce, root.clearAnnouncements]
        .map((f) => typeof f)
        .join(' '),
    ).to.equal('function function function function');
  });

  afterEach(() => clearAnnouncements());

  describe('regions (decisions I, K, N)', () => {
    it('creates an empty status and alert at the end of <body>, then sets the text two frames later', async () => {
      const done = announce('Saved');
      const el = container()!;
      await expect(el.parentElement === document.body).to.equal(true);
      await expect(el === document.body.lastElementChild).to.equal(true);
      await expect(
        [...el.children].map((c) => `${c.localName}[role=${c.getAttribute('role')}]`).join(' '),
      ).to.equal('div[role=status] div[role=alert]');
      // In the tree, empty, before its content changes (Alert's rule).
      await expect(status().textContent).to.equal('');
      await frames(1);
      await expect(status().textContent).to.equal('');
      await done;
      await expect(status().textContent).to.equal('Saved');
      await expect(alert().textContent).to.equal('');
    });

    it('sets no ARIA or tabindex on the regions beyond the role (status and alert imply the rest)', async () => {
      await announce('Saved');
      await expect(
        [...status().attributes, ...alert().attributes]
          .map((a) => a.name)
          .filter((n) => n.startsWith('aria-') || n === 'tabindex')
          .join(','),
      ).to.equal('');
    });

    it('is visually hidden through element.style, a 1px clipped box (decision N)', async () => {
      await announce('Saved');
      const style = getComputedStyle(container()!);
      await expect(
        [style.position, style.width, style.height, style.overflow, style.clipPath].join(' '),
      ).to.equal('absolute 1px 1px hidden inset(50%)');
      // Page CSS can't undo it: inline styles beat author rules without !important.
      const sheet = document.createElement('style');
      sheet.textContent =
        '[data-sta-announcer] { position: static; width: auto; clip-path: none; }';
      document.head.append(sheet);
      try {
        const after = getComputedStyle(container()!);
        await expect([after.position, after.width, after.clipPath].join(' ')).to.equal(
          'absolute 1px inset(50%)',
        );
      } finally {
        sheet.remove();
      }
    });

    it('keeps one container, reused by every call', async () => {
      await announce('One');
      await announce('Two', { politeness: 'assertive' });
      await expect(document.querySelectorAll('[data-sta-announcer]').length).to.equal(1);
    });

    it('makes a new container when the page removed it', async () => {
      await announce('One');
      container()!.remove();
      await announce('Two');
      await expect(document.querySelectorAll('[data-sta-announcer]').length).to.equal(1);
      await expect(status().textContent).to.equal('Two');
    });
  });

  describe('messages (decisions I, J)', () => {
    it('polite goes to role=status, assertive to role=alert', async () => {
      await announce('Saved');
      await announce('Failed', { politeness: 'assertive' });
      await expect(`${status().textContent}|${alert().textContent}`).to.equal('Saved|Failed');
    });

    it('a repeated message is cleared, then set again', async () => {
      await announce('Saved');
      const again = announce('Saved');
      await expect(status().textContent).to.equal('');
      await again;
      await expect(status().textContent).to.equal('Saved');
    });

    it('a call before the previous message was set replaces it, and both promises resolve', async () => {
      await announce('Ready');
      const seen: string[] = [];
      const observer = new MutationObserver(() => seen.push(status().textContent ?? ''));
      observer.observe(status(), { childList: true, characterData: true, subtree: true });
      const first = announce('Loading');
      const second = announce('Loaded 20 results');
      await Promise.all([first, second]);
      observer.disconnect();
      await expect(seen.filter(Boolean).join('|')).to.equal('Loaded 20 results');
    });

    it('trims the message; an empty one only clears', async () => {
      await announce('  Saved  ');
      await expect(status().textContent).to.equal('Saved');
      await announce('   ');
      await frames();
      await expect(status().textContent).to.equal('');
    });

    it('clears a set message after clearAfter; 0 keeps it', async () => {
      await announce('Brief', { clearAfter: 50 });
      await expect(status().textContent).to.equal('Brief');
      await new Promise((r) => setTimeout(r, 150));
      await expect(status().textContent).to.equal('');
      await announce('Kept', { clearAfter: 0 });
      await new Promise((r) => setTimeout(r, 150));
      await expect(status().textContent).to.equal('Kept');
    });

    it("a newer message isn't cleared by the older one's timer", async () => {
      await announce('Old', { clearAfter: 60 });
      await announce('New', { clearAfter: 0 });
      await new Promise((r) => setTimeout(r, 150));
      await expect(status().textContent).to.equal('New');
    });

    it('clearAnnouncements() empties both regions and cancels a pending message', async () => {
      await announce('Saved', { clearAfter: 0 });
      await announce('Failed', { politeness: 'assertive', clearAfter: 0 });
      const pending = announce('Later');
      clearAnnouncements();
      await pending;
      await frames();
      await expect(`${status().textContent}|${alert().textContent}`).to.equal('|');
    });
  });

  describe('defaults and platform (decisions H, J)', () => {
    it('keeps a message 7000 ms by default', async () => {
      const delays: number[] = [];
      const descriptor = Object.getOwnPropertyDescriptor(window, 'setTimeout')!;
      const original = window.setTimeout.bind(window);
      window.setTimeout = ((handler: TimerHandler, delay?: number, ...rest: unknown[]) => {
        delays.push(delay ?? 0);
        return original(handler, delay, ...rest);
      }) as typeof window.setTimeout;
      try {
        await announce('Default');
      } finally {
        Object.defineProperty(window, 'setTimeout', descriptor);
      }
      await expect(delays.join(',')).to.equal('7000');
      await expect(status().textContent).to.equal('Default');
    });

    it("doesn't call ariaNotify() where the engine has it (decision H)", async () => {
      const calls: string[] = [];
      const targets = [Document.prototype, Element.prototype] as unknown as Record<
        string,
        unknown
      >[];
      const saved = targets.map((t) => Object.getOwnPropertyDescriptor(t, 'ariaNotify'));
      for (const t of targets) {
        Object.defineProperty(t, 'ariaNotify', {
          configurable: true,
          value: (message: string) => calls.push(message),
        });
      }
      try {
        await announce('Saved');
        await announce('Failed', { politeness: 'assertive' });
      } finally {
        targets.forEach((t, i) => {
          if (saved[i]) Object.defineProperty(t, 'ariaNotify', saved[i]);
          else delete t.ariaNotify;
        });
      }
      await expect(calls.length).to.equal(0);
      await expect(`${status().textContent}|${alert().textContent}`).to.equal('Saved|Failed');
    });

    it('uses the document of an element passed as lang (an iframe gets its own regions)', async () => {
      const frame = document.createElement('iframe');
      document.body.append(frame);
      try {
        const doc = frame.contentDocument!;
        doc.documentElement.setAttribute('lang', 'fr');
        const p = doc.createElement('p');
        doc.body.append(p);
        await announce('Enregistré', { lang: p, clearAfter: 0 });
        const region = doc.querySelector('[data-sta-announcer] [role="status"]');
        await expect(`${region?.textContent}|${region?.getAttribute('lang')}`).to.equal(
          'Enregistré|fr',
        );
        await expect(document.querySelector('[data-sta-announcer]')?.textContent ?? '').to.equal(
          '',
        );
      } finally {
        frame.remove();
      }
    });
  });

  describe('other documents (Stage 10)', () => {
    it("clearAnnouncements() also empties an iframe's regions", async () => {
      const frame = document.createElement('iframe');
      document.body.append(frame);
      try {
        const p = frame.contentDocument!.createElement('p');
        frame.contentDocument!.body.append(p);
        await announce('Enregistré', { lang: p, clearAfter: 0 });
        const region = frame.contentDocument!.querySelector(
          '[data-sta-announcer] [role="status"]',
        )!;
        await expect(region.textContent).to.equal('Enregistré');
        clearAnnouncements();
        await expect(region.textContent).to.equal('');
      } finally {
        frame.remove();
      }
    });

    it('an element whose document has no <body> announces through the page', async () => {
      const doc = document.implementation.createDocument(null, 'root', null);
      const el = doc.createElementNS('http://www.w3.org/1999/xhtml', 'p');
      doc.documentElement.append(el);
      await announce('Saved', { lang: el, clearAfter: 0 });
      await expect(status().textContent).to.equal('Saved');
    });
  });

  describe('language (decision M)', () => {
    it("sets the region's lang from an element, a tag, or the page", async () => {
      const el = await fixture(html`<p lang="fr-CA">x</p>`);
      await announce('Enregistré', { lang: el });
      await expect(status().getAttribute('lang')).to.equal('fr-ca');
      await announce('Guardado', { lang: 'es' });
      await expect(status().getAttribute('lang')).to.equal('es');
      const page = document.documentElement.getAttribute('lang');
      document.documentElement.setAttribute('lang', 'de');
      try {
        await announce('Gespeichert');
        await expect(status().getAttribute('lang')).to.equal('de');
      } finally {
        if (page === null) document.documentElement.removeAttribute('lang');
        else document.documentElement.setAttribute('lang', page);
      }
    });
  });

  describe('modal dialogs (decision K)', () => {
    it('moves into an open Staple dialog through its layer slot, emptied, and back after', async () => {
      const dialog = await fixture<StaDialog>(
        html`<sta-dialog label="Settings"><p>Body</p></sta-dialog>`,
      );
      await announce('Before', { clearAfter: 0 });
      dialog.show();
      await dialog.updateComplete;
      await expect(container()!.parentElement === dialog).to.equal(true);
      await expect(container()!.getAttribute('slot')).to.equal('layer');
      // Emptied before the move, so it isn't read again.
      await expect(status().textContent).to.equal('');
      // Slotted inside the native dialog, so not inert.
      await expect(container()!.assignedSlot?.getAttribute('name')).to.equal('layer');
      await announce('Inside');
      await expect(status().textContent).to.equal('Inside');

      dialog.hide();
      await dialog.updateComplete;
      await expect(container()!.parentElement === document.body).to.equal(true);
      await expect(container()!.hasAttribute('slot')).to.equal(false);
      await expect(status().textContent).to.equal('');
    });

    it("doesn't change the dialog's body", async () => {
      const dialog = await fixture<StaDialog>(
        html`<sta-dialog label="Settings"><p>Body</p></sta-dialog>`,
      );
      dialog.show();
      await dialog.updateComplete;
      await announce('Inside', { clearAfter: 0 });
      const body = dialog.shadowRoot!.querySelector<HTMLSlotElement>('slot:not([name])')!;
      await expect(
        body
          .assignedElements()
          .map((e) => e.localName)
          .join(','),
      ).to.equal('p');
      dialog.hide();
      await dialog.updateComplete;
    });

    it('joins a native modal <dialog> when called, and leaves when it closes', async () => {
      const native = await fixture<HTMLDialogElement>(html`<dialog><p>Native</p></dialog>`);
      native.showModal();
      await announce('Inside');
      await expect(container()!.parentElement === native).to.equal(true);
      await expect(container()!.hasAttribute('slot')).to.equal(false);
      await expect(status().textContent).to.equal('Inside');
      const closed = new Promise((r) => native.addEventListener('close', r, { once: true }));
      native.close();
      await closed;
      await expect(container()!.parentElement === document.body).to.equal(true);
    });
  });

  describe('focus (Stage 5)', () => {
    // The spec's focus rules: the regions are never focusable, an announcement never moves focus,
    // and moving the container into or out of a modal never moves or drops it. No keys (APG Alert).

    it('the container and regions are never focusable and hold text only', async () => {
      const button = await fixture<HTMLButtonElement>(html`<button>Save</button>`);
      button.focus();
      await announce('Saved', { clearAfter: 0 });
      for (const el of [container()!, status(), alert()]) {
        el.focus();
        await expect(document.activeElement === button).to.equal(true);
        await expect(el.hasAttribute('tabindex')).to.equal(false);
      }
      await expect(container()!.querySelectorAll('*').length).to.equal(2);
      await expect(status().children.length + alert().children.length).to.equal(0);
    });

    it('Tab never stops in the regions', async () => {
      // The container is the last thing in <body>, so Tab from the last button would reach it.
      await announce('Saved', { clearAfter: 0 });
      const button = document.createElement('button');
      button.textContent = 'Last';
      container()!.before(button);
      try {
        button.focus();
        await sendKeys({ press: 'Tab' });
        const active = deepActiveElement();
        await expect(!!active && container()!.contains(active)).to.equal(false);
      } finally {
        button.remove();
      }
    });

    it('an announcement leaves focus where it is, in either politeness', async () => {
      const input = await fixture<HTMLInputElement>(html`<input aria-label="Name" />`);
      input.focus();
      input.setSelectionRange(0, 0);
      await announce('Saved');
      await announce('Failed', { politeness: 'assertive' });
      await expect(document.activeElement === input).to.equal(true);
    });

    it("moving into and out of a Staple dialog doesn't move focus", async () => {
      const wrapper = await fixture<HTMLElement>(
        html`<div>
          <button id="invoker">Open</button>
          <sta-dialog label="Settings"><button id="inside">Inside</button></sta-dialog>
        </div>`,
      );
      const invoker = wrapper.querySelector<HTMLButtonElement>('#invoker')!;
      const inside = wrapper.querySelector<HTMLButtonElement>('#inside')!;
      const dialog = wrapper.querySelector<StaDialog>('sta-dialog')!;
      // The container exists before the dialog opens, so opening moves it.
      await announce('Ready');
      invoker.focus();
      dialog.show();
      await dialog.updateComplete;
      await expect(container()!.parentElement === dialog).to.equal(true);
      inside.focus();
      await announce('Inside');
      await expect(deepActiveElement() === inside).to.equal(true);

      dialog.hide();
      await dialog.updateComplete;
      await expect(container()!.parentElement === document.body).to.equal(true);
      // The dialog's own rule: focus goes back to its invoker.
      await expect(deepActiveElement() === invoker).to.equal(true);
    });

    it("joining a native modal <dialog> doesn't move focus", async () => {
      const native = await fixture<HTMLDialogElement>(
        html`<dialog><input aria-label="Search" /></dialog>`,
      );
      native.showModal();
      const input = native.querySelector('input')!;
      input.focus();
      await announce('3 results');
      await expect(container()!.parentElement === native).to.equal(true);
      await expect(document.activeElement === input).to.equal(true);
      const closed = new Promise((r) => native.addEventListener('close', r, { once: true }));
      native.close();
      await closed;
    });
  });

  describe('styling (Stage 6)', () => {
    // Nothing is drawn, so Stage 6 checks that the hidden container stays hidden, out of layout,
    // and audible whatever the page, the direction, the width, or the color mode.
    const LONG =
      'Your export of 1,284 records finished and is ready to download from Files. '.repeat(6);

    /** The page's scroll extent, which a stray box would grow. */
    const extent = () =>
      `${document.documentElement.scrollWidth}x${document.documentElement.scrollHeight}`;

    it("page CSS can't hide the regions (which would silence them) or show them", async () => {
      await announce('Saved', { clearAfter: 0 });
      await announce('Failed', { politeness: 'assertive', clearAfter: 0 });
      const sheet = document.createElement('style');
      sheet.textContent = `
        div:empty, [role='status'], [role='alert'], [data-sta-announcer] { display: none; }
        div { visibility: hidden; }`;
      document.head.append(sheet);
      try {
        const shown = [container()!, status(), alert()].map((el) => {
          const style = getComputedStyle(el);
          return `${style.display} ${style.visibility}`;
        });
        await expect(shown.join(',')).to.equal('block visible,block visible,block visible');
      } finally {
        sheet.remove();
      }
    });

    it('a long message adds no scrolling, left-to-right or right-to-left, at 320px', async () => {
      await setViewport({ width: 320, height: 640 });
      const html = document.documentElement;
      try {
        for (const dir of ['ltr', 'rtl']) {
          html.dir = dir;
          clearAnnouncements();
          await frames();
          const before = extent();
          await announce(LONG, { clearAfter: 0 });
          await announce(LONG, { politeness: 'assertive', clearAfter: 0 });
          await expect(`${dir} ${extent()}`).to.equal(`${dir} ${before}`);
        }
      } finally {
        html.removeAttribute('dir');
        await setViewport({ width: 800, height: 600 });
      }
    });

    it("a long message doesn't change a dialog's size or scrolling", async () => {
      const dialog = await fixture<StaDialog>(
        html`<sta-dialog label="Settings"><p>Body</p></sta-dialog>`,
      );
      dialog.show();
      await dialog.updateComplete;
      await frames();
      const native = dialog.shadowRoot!.querySelector('dialog')!;
      const size = () =>
        `${native.offsetWidth}x${native.offsetHeight} ${native.scrollWidth}x${native.scrollHeight}`;
      const before = size();
      await announce(LONG, { clearAfter: 0 });
      await expect(container()!.parentElement === dialog).to.equal(true);
      await expect(size()).to.equal(before);
      dialog.hide();
      await dialog.updateComplete;
    });

    it('stays hidden in forced colors', async () => {
      await emulateMedia({ forcedColors: 'active' });
      try {
        await announce('Saved', { clearAfter: 0 });
        const style = getComputedStyle(container()!);
        await expect(`${style.width} ${style.height} ${style.clipPath}`).to.equal(
          '1px 1px inset(50%)',
        );
      } finally {
        await emulateMedia({ forcedColors: 'none' });
      }
    });
  });

  describe('axe', () => {
    it('passes with both regions holding text', async () => {
      await announce('Saved', { clearAfter: 0 });
      await announce('Failed', { politeness: 'assertive', clearAfter: 0 });
      await expect(document.body).to.be.accessible();
    });

    it('passes inside a modal dialog', async () => {
      const dialog = await fixture<StaDialog>(
        html`<sta-dialog label="Settings"><p>Body</p></sta-dialog>`,
      );
      dialog.show();
      await dialog.updateComplete;
      await announce('Inside', { clearAfter: 0 });
      await expect(dialog).to.be.accessible();
      dialog.hide();
      await dialog.updateComplete;
    });
  });
});
