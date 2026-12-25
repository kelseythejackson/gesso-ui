// The framework suite: one set of tests, run against every app in apps/ (contract.ts). Each test
// drives the app through its framework (App.set) or as a user would (clicks and keys), then reads
// the Staple elements and the framework's state, so it shows whether the framework and the element
// agree. Imports no Staple code: the app's bundle defines the elements, once per page.

// Chai alone: @open-wc/testing loads its own Lit, which would put two Lits on the page.
import { expect } from '@esm-bundle/chai';
import { sendKeys } from '@web/test-runner-commands';
import { formatVolume, type App, type Mount } from './contract.js';

type Updatable = HTMLElement & { updateComplete?: Promise<unknown> };
type Valued = HTMLElement & { value: unknown };

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

/**
 * Runs the suite against the app bundled as .build/<name>.js (scripts/build-framework-tests.mjs).
 * Loaded by name, so this file type-checks before the bundles exist.
 */
export function runSuite(name: string): void {
  describe(`${name}: Staple in a framework`, () => {
    let mount: Mount;
    let container: HTMLElement;
    let app: App;
    let events: string[];
    const errors: string[] = [];

    const $ = <T extends HTMLElement = HTMLElement>(selector: string) => {
      const el = container.querySelector<T>(selector);
      if (!el) throw new Error(`${selector} isn't rendered`);
      return el;
    };
    const shadow = <T extends Element = HTMLElement>(host: Element, selector: string) => {
      const el = host.shadowRoot?.querySelector<T>(selector);
      if (!el) throw new Error(`${host.localName} has no ${selector}`);
      return el;
    };
    /** Lets the framework and every Staple element finish rendering. */
    const settle = async () => {
      await app.flush();
      await nextFrame();
      const hosts = [...container.querySelectorAll<Updatable>('*')].filter((el) =>
        el.localName.startsWith('sta-'),
      );
      await Promise.all(hosts.flatMap((el) => (el.updateComplete ? [el.updateComplete] : [])));
      await nextFrame();
    };
    const set = async (patch: Parameters<App['set']>[0]) => {
      await app.set(patch);
      await settle();
    };

    const onError = (event: ErrorEvent) => errors.push(`error: ${event.message}`);
    const onRejection = (event: PromiseRejectionEvent) =>
      errors.push(`unhandled rejection: ${String(event.reason)}`);
    const consoleError = console.error;

    before(async () => {
      ({ mount } = (await import(`./.build/${name}.js`)) as { mount: Mount });
      window.addEventListener('error', onError);
      window.addEventListener('unhandledrejection', onRejection);
      console.error = (...args: unknown[]) => {
        errors.push(`console.error: ${args.map(String).join(' ')}`);
        consoleError.apply(console, args);
      };
    });

    after(() => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
      console.error = consoleError;
    });

    beforeEach(async () => {
      events = [];
      container = document.createElement('div');
      document.body.append(container);
      app = await mount(container, events);
      await settle();
    });

    afterEach(async () => {
      await app.unmount();
      container.remove();
      // Strings, not nodes (CLAUDE.md section 5: a failed assertion that prints a node stalls).
      expect(errors.join('\n'), 'errors during the test').to.equal('');
    });

    it('renders every element, defined, with its attributes and children', () => {
      for (const tag of ['sta-input', 'sta-checkbox', 'sta-select', 'sta-slider', 'sta-button']) {
        expect($(tag).matches(':defined'), `${tag} is defined`).to.equal(true);
      }
      expect($<HTMLElement & { label: string }>('sta-input').label).to.equal('Email');
      expect($('sta-checkbox').textContent?.trim()).to.equal('Terms');
      const options = [...container.querySelectorAll<Valued>('sta-option')];
      expect(options.map((o) => String(o.value)).join()).to.equal('s,m,l');
      expect(options.map((o) => o.textContent?.trim()).join()).to.equal('S,M,L');
    });

    it('sets strings, numbers, and booleans from state', () => {
      expect($<Valued>('sta-input').value).to.equal('ada@example.com');
      expect($<Valued>('sta-select').value).to.equal('m');
      expect($<Valued>('sta-slider').value).to.equal(40);
      expect($<HTMLElement & { checked: boolean }>('sta-checkbox').checked).to.equal(false);
      expect($<HTMLElement & { disabled: boolean }>('sta-button').disabled).to.equal(false);
      expect($('sta-button').hasAttribute('disabled'), 'no disabled attribute').to.equal(false);
      expect($<HTMLElement & { open: boolean }>('sta-disclosure').open).to.equal(false);
    });

    it('sets a function as a property, not an attribute', () => {
      const slider = $<HTMLElement & { valueFormatter?: unknown }>('sta-slider');
      expect(typeof slider.valueFormatter).to.equal('function');
      expect(shadow(slider, '[part="input"]').getAttribute('aria-valuetext')).to.equal(
        formatVolume(40),
      );
      const attributes = [...slider.attributes].map((a) => a.name);
      expect(attributes.filter((a) => /formatter/i.test(a)).join()).to.equal('');
    });

    it('follows state changes made through the framework', async () => {
      await set({ email: 'grace@example.com', size: 'l', volume: 70, disabled: true });
      expect($<Valued>('sta-input').value).to.equal('grace@example.com');
      expect($<Valued>('sta-select').value).to.equal('l');
      expect($<Valued>('sta-slider').value).to.equal(70);
      expect(shadow($('sta-slider'), '[part="input"]').getAttribute('aria-valuetext')).to.equal(
        formatVolume(70),
      );
      expect($<HTMLElement & { disabled: boolean }>('sta-button').disabled).to.equal(true);

      // false must remove a boolean, not write disabled="false" (which would still disable it).
      await set({ disabled: false });
      expect($<HTMLElement & { disabled: boolean }>('sta-button').disabled).to.equal(false);
      expect($('sta-button').hasAttribute('disabled'), 'no disabled attribute').to.equal(false);
    });

    it('hears sta-open and sta-close when the user toggles a disclosure', async () => {
      const disclosure = $<HTMLElement & { open: boolean }>('sta-disclosure');
      shadow<HTMLButtonElement>(disclosure, '[part="button"]').click();
      await settle();
      expect(events.join()).to.equal('sta-open');
      expect(app.state().open, 'state after sta-open').to.equal(true);
      expect(disclosure.open).to.equal(true);

      shadow<HTMLButtonElement>(disclosure, '[part="button"]').click();
      await settle();
      expect(events.join()).to.equal('sta-open,sta-close');
      expect(app.state().open, 'state after sta-close').to.equal(false);
      expect(disclosure.open).to.equal(false);
    });

    it('opens and closes a disclosure from state, with no events', async () => {
      const disclosure = $<HTMLElement & { open: boolean }>('sta-disclosure');
      await set({ open: true });
      expect(disclosure.open).to.equal(true);
      await set({ open: false });
      expect(disclosure.open).to.equal(false);
      expect(events.join(), 'events from code changes').to.equal('');
    });

    it('hears change from a checkbox click, and state still controls it afterwards', async () => {
      const checkbox = $<HTMLElement & { checked: boolean }>('sta-checkbox');
      checkbox.click();
      await settle();
      expect(events.join()).to.equal('change:terms');
      expect(app.state().terms, 'state after the click').to.equal(true);

      // After a user toggle, the checked attribute is only the default (as natively): a framework
      // that writes the attribute here can't uncheck it.
      await set({ terms: false });
      expect(checkbox.checked, 'unchecked from state after a click').to.equal(false);
      await set({ terms: true });
      expect(checkbox.checked, 'checked from state').to.equal(true);
    });

    it('hears input as the user types', async () => {
      const input = $<Valued>('sta-input');
      input.focus();
      // Chromium selects a text field's content when focus is delegated to it from the host.
      await sendKeys({ press: 'End' });
      await sendKeys({ type: '!' });
      await settle();
      expect(events.includes('input:email'), events.join()).to.equal(true);
      expect(app.state().email).to.equal('ada@example.com!');
      expect(input.value).to.equal('ada@example.com!');

      // State replaces what was typed.
      await set({ email: 'reset@example.com' });
      expect(input.value).to.equal('reset@example.com');
    });

    it('hears change when the user chooses an option', async () => {
      const select = $<Valued & { open: boolean }>('sta-select');
      select.focus();
      await sendKeys({ press: 'ArrowDown' });
      await settle();
      expect(select.open, 'opened').to.equal(true);
      await sendKeys({ press: 'ArrowDown' });
      await sendKeys({ press: 'Enter' });
      await settle();
      expect(events.join()).to.equal('change:size');
      expect(app.state().size).to.equal('l');
      expect(select.value).to.equal('l');
    });

    it("keeps an element's own state through an unrelated re-render", async () => {
      const select = $<Valued & { open: boolean }>('sta-select');
      select.focus();
      await sendKeys({ press: 'ArrowDown' });
      await settle();
      expect(select.open, 'opened').to.equal(true);
      await set({ email: 'other@example.com', volume: 10 });
      expect(select.open, 'still open').to.equal(true);
      await sendKeys({ press: 'Escape' });
      await settle();
      expect(select.open, 'closed').to.equal(false);
    });

    it('follows options added and reordered by the framework', async () => {
      const select = $<Valued>('sta-select');
      await set({ sizes: ['xl', 'l', 'm', 's'] });
      const values = () =>
        [...container.querySelectorAll<Valued>('sta-option')].map((o) => String(o.value)).join();
      expect(values()).to.equal('xl,l,m,s');
      expect(select.value, 'value kept').to.equal('m');
      await set({ size: 'xl' });
      expect(select.value).to.equal('xl');
      await set({ sizes: ['s', 'xl'] });
      expect(values()).to.equal('s,xl');
      expect(select.value).to.equal('xl');
    });

    it('submits its values with the form', async () => {
      await set({ terms: true });
      const form = $<HTMLFormElement>('form');
      const entries = () =>
        [...new FormData(form)]
          .map(([key, value]) => `${key}=${typeof value === 'string' ? value : value.name}`)
          .join('&');
      expect(entries()).to.equal('email=ada@example.com&terms=on&size=m&volume=40');

      let submitted = '';
      form.addEventListener(
        'submit',
        (event) => {
          event.preventDefault();
          submitted = entries();
        },
        { once: true },
      );
      $('sta-button').click();
      await settle();
      expect(submitted).to.equal('email=ada@example.com&terms=on&size=m&volume=40');
    });

    it('opens a dialog it renders, and removes it cleanly', async () => {
      await set({ dialog: true });
      const dialog = $('sta-dialog');
      expect(shadow<HTMLDialogElement>(dialog, 'dialog').open, 'shown').to.equal(true);
      expect(document.querySelector('sta-dialog')?.matches(':defined')).to.equal(true);

      await set({ dialog: false });
      expect(container.querySelector('sta-dialog'), 'removed').to.equal(null);
      expect(document.querySelector(':modal'), 'nothing modal left').to.equal(null);
    });

    it('unmounts and mounts again', async () => {
      await set({ dialog: true, open: true });
      await app.unmount();
      expect(container.querySelectorAll('*').length, 'nothing left in the container').to.equal(0);
      expect(document.querySelector(':modal'), 'nothing modal left').to.equal(null);

      // Mount a fresh app into the same container: the same elements upgrade and render again.
      app = await mount(container, events);
      await settle();
      expect($<Valued>('sta-input').value).to.equal('ada@example.com');
      await set({ disabled: true });
      expect($<HTMLElement & { disabled: boolean }>('sta-button').disabled).to.equal(true);
    });
  });
}
