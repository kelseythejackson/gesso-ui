import { html } from 'lit';
import { expect, fixture } from '@open-wc/testing';
import * as root from '../index.js';
import * as entry from '../announce.js';
import { announce, clearAnnouncements } from './announce.js';
import '../components/dialog/dialog.js';
import type { GsDialog } from '../components/dialog/dialog.js';

// docs/format-and-announce.spec.md, Part 2. No test can hear an announcement (CLAUDE.md section 5,
// "All (testing)"): these check the DOM each engine builds its live regions from, plus axe.
// Announcements themselves are confirmed in Stage 9.

const frames = (n = 2) =>
  new Promise<void>((resolve) => {
    const step = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
    step(n);
  });

const container = () => document.querySelector<HTMLElement>('[data-gs-announcer]');
const status = () => container()!.querySelector<HTMLElement>('[role="status"]')!;
const alert = () => container()!.querySelector<HTMLElement>('[role="alert"]')!;

describe('gesso-ui/announce', () => {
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

    it('sets no attributes on the regions beyond the role and lang', async () => {
      await announce('Saved');
      await expect(
        [...status().attributes, ...alert().attributes]
          .map((a) => a.name)
          .filter((n) => n !== 'role' && n !== 'lang')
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
      sheet.textContent = '[data-gs-announcer] { position: static; width: auto; clip-path: none; }';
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
      await expect(document.querySelectorAll('[data-gs-announcer]').length).to.equal(1);
    });

    it('makes a new container when the page removed it', async () => {
      await announce('One');
      container()!.remove();
      await announce('Two');
      await expect(document.querySelectorAll('[data-gs-announcer]').length).to.equal(1);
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
    it('moves into an open Gesso dialog through its layer slot, emptied, and back after', async () => {
      const dialog = await fixture<GsDialog>(
        html`<gs-dialog label="Settings"><p>Body</p></gs-dialog>`,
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
      const dialog = await fixture<GsDialog>(
        html`<gs-dialog label="Settings"><p>Body</p></gs-dialog>`,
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

  describe('axe', () => {
    it('passes with both regions holding text', async () => {
      await announce('Saved', { clearAfter: 0 });
      await announce('Failed', { politeness: 'assertive', clearAfter: 0 });
      await expect(document.body).to.be.accessible();
    });

    it('passes inside a modal dialog', async () => {
      const dialog = await fixture<GsDialog>(
        html`<gs-dialog label="Settings"><p>Body</p></gs-dialog>`,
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
