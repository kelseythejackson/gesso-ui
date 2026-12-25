import { html, type TemplateResult } from 'lit';
import { expect, fixture, waitUntil } from '@open-wc/testing';
import { emulateMedia, resetMouse, sendKeys, sendMouse } from '@web/test-runner-commands';
import { StaOption, StaSelect } from './select.js';
import '../tooltip/tooltip.js';

/** An element in the select's shadow root by part name. */
function part(el: StaSelect, name: string): HTMLElement {
  const found = el.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`);
  if (!found) throw new Error(`part="${name}" not rendered`);
  return found;
}

/** The shadow options, in order. */
const shadowOptions = (el: StaSelect) =>
  Array.from(el.shadowRoot!.querySelectorAll<HTMLElement>('[role="option"]'));

/** A select of fruits with a visible label. */
async function fruits(attrs = '') {
  const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
  wrapper.innerHTML = `
    <sta-select name="fruit" ${attrs}>
      <span slot="label">Favorite fruit</span>
      <sta-option value="">Choose a fruit</sta-option>
      <sta-option value="apple">Apple</sta-option>
      <sta-option value="banana" selected>Banana</sta-option>
      <sta-option value="cherry" disabled>Cherry</sta-option>
      <sta-option>Blueberry</sta-option>
    </sta-select>`;
  const el = wrapper.querySelector('sta-select')!;
  await el.updateComplete;
  return el;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The text of the active option, or null when there is none. */
function activeText(el: StaSelect): string | null {
  const id = part(el, 'trigger').getAttribute('aria-activedescendant');
  return id ? el.shadowRoot!.getElementById(id)!.textContent.trim() : null;
}

/** What has focus, as a string: the trigger, another element's id, or the body. */
function focusOf(el: StaSelect): string {
  if (document.activeElement === el) {
    return el.shadowRoot!.activeElement === part(el, 'trigger') ? 'trigger' : 'host';
  }
  const active = document.activeElement;
  return active?.id || active?.localName || 'none';
}

/** Records the open-contract and value events, with before-events' cancelability. */
function recordEvents(el: StaSelect) {
  const log: string[] = [];
  for (const type of ['sta-before-open', 'sta-before-close', 'sta-open', 'sta-close']) {
    el.addEventListener(type, (e) =>
      log.push(`${type}${type.includes('before') && !e.cancelable ? '(not cancelable)' : ''}`),
    );
  }
  for (const type of ['input', 'change']) el.addEventListener(type, () => log.push(type));
  return log;
}

/** Clicks the center of an element with the real mouse. */
async function click(target: Element): Promise<void> {
  const r = target.getBoundingClientRect();
  await sendMouse({
    type: 'click',
    position: [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)],
  });
}

/** A focusable input before and after a select of berries (keyboard and focus tests). */
async function berries(count = 0) {
  const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
  const extra = Array.from({ length: count }, (_, i) => `<sta-option>Item ${i + 1}</sta-option>`);
  wrapper.innerHTML = `
    <input id="before" />
    <sta-select name="berry">
      <span slot="label">Berry</span>
      <sta-option>Apple</sta-option>
      <sta-option selected>Banana</sta-option>
      <sta-option>Blackberry</sta-option>
      <sta-option disabled>Blood orange</sta-option>
      <sta-option>Blueberry</sta-option>
      <sta-option>Cherry</sta-option>
      ${extra.join('')}
    </sta-select>
    <input id="after" />`;
  const el = wrapper.querySelector('sta-select')!;
  await el.updateComplete;
  return {
    wrapper,
    el,
    before: wrapper.querySelector<HTMLInputElement>('#before')!,
    after: wrapper.querySelector<HTMLInputElement>('#after')!,
  };
}

/** The host's ElementInternals (private in the class). */
const internalsOf = (el: StaSelect) => (el as unknown as { internals: ElementInternals }).internals;

/**
 * Focus parity: performs `action` on a native `<select>` and on the Staple select in the same
 * engine, and returns whether each ended up focused (CLAUDE.md 5: compare with native instead
 * of asserting focus outright).
 */
async function focusParity(
  action: (target: HTMLElement, isNative: boolean) => Promise<void>,
): Promise<{ native: boolean; staple: boolean; staOpen: boolean }> {
  const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
  wrapper.innerHTML = `
    <input id="start" />
    <select id="native-select"><option>A</option></select>
    <sta-select id="sta-select"><sta-option>A</sta-option></sta-select>`;
  const native = wrapper.querySelector<HTMLSelectElement>('#native-select')!;
  const el = wrapper.querySelector('sta-select')!;
  await el.updateComplete;
  await action(native, true);
  const nativeFocused = document.activeElement === native;
  (document.activeElement as HTMLElement | null)?.blur();
  await action(el, false);
  const staFocused = focusOf(el) === 'trigger';
  return { native: nativeFocused, staple: staFocused, staOpen: el.open };
}

/** Focuses the select and presses keys. */
async function press(el: StaSelect, ...keys: string[]): Promise<void> {
  if (focusOf(el) !== 'trigger') el.focus();
  for (const key of keys) await sendKeys({ press: key });
  await el.updateComplete;
}

describe('sta-select', () => {
  afterEach(async () => {
    await resetMouse();
  });

  describe('registration', () => {
    it('registers sta-select and sta-option and renders', async () => {
      const el = await fixture<StaSelect>(html`
        <sta-select><sta-option>Apple</sta-option></sta-select>
      `);
      expect(el).to.be.instanceOf(StaSelect);
      await expect(customElements.get('sta-select')).to.equal(StaSelect);
      await expect(customElements.get('sta-option')).to.equal(StaOption);
      await expect(el.shadowRoot!.querySelector('[part="base"]')).to.not.equal(null);
    });
  });

  describe('axe', () => {
    // fruits() has a label slot and a disabled option (Cherry) in every state below.
    it('passes axe in every state: closed, open, disabled, required, a disabled option, label slot, label property', async () => {
      const states: [string, string][] = [
        ['closed, label slot, a disabled option', ''],
        ['open', 'open'],
        ['disabled', 'disabled'],
        ['required', 'required'],
        ['required and user-invalid', 'required'],
        ['label property, no label slot', 'label="Fruit"'],
      ];
      for (const [state, attrs] of states) {
        const el = await fruits(attrs);
        if (state.startsWith('label property')) el.querySelector('[slot="label"]')!.remove();
        if (state === 'required and user-invalid') {
          el.value = '';
          el.reportValidity();
        }
        await el.updateComplete;
        await expect(el.parentElement, state).to.be.accessible();
      }
      const open = await fruits('open');
      await expect(open.open && part(open, 'listbox').matches(':popover-open')).to.equal(true);
    });
  });

  // One test per row of the spec's "Roles, states, and properties" table.
  describe('roles, states, and properties table', () => {
    it('Role: combobox on a shadow div with tabindex 0 (decision A)', async () => {
      const el = await fruits();
      const trigger = part(el, 'trigger');
      await expect([
        trigger.localName,
        trigger.getAttribute('role'),
        trigger.tabIndex,
      ]).to.deep.equal(['div', 'combobox', 0]);
    });

    it('Accessible name: aria-labelledby to the shadow label, from the slot or the label attribute', async () => {
      const el = await fruits();
      const trigger = part(el, 'trigger');
      const label = el.shadowRoot!.getElementById(trigger.getAttribute('aria-labelledby')!)!;
      await expect(label.getAttribute('part')).to.equal('label');
      const slot = label.querySelector('slot')!;
      await expect(slot.assignedNodes().map((n) => n.textContent)).to.deep.equal([
        'Favorite fruit',
      ]);
      await expect(trigger.hasAttribute('aria-label')).to.equal(false);
      const byAttribute = await fixture<StaSelect>(html`
        <sta-select label="Fruit"><sta-option>Apple</sta-option></sta-select>
      `);
      const t = part(byAttribute, 'trigger');
      await expect([
        t.getAttribute('aria-labelledby'),
        t.hasAttribute('aria-label'),
        part(byAttribute, 'label').textContent?.trim(),
        part(byAttribute, 'listbox').getAttribute('aria-labelledby'),
      ]).to.deep.equal(['label', false, 'Fruit', 'label']);
    });

    it('Value: the trigger shows the text of the selected option', async () => {
      const el = await fruits();
      await expect(part(el, 'value').textContent).to.equal('Banana');
      el.value = 'apple';
      await el.updateComplete;
      await expect(part(el, 'value').textContent).to.equal('Apple');
    });

    it('Popup relationship: aria-controls names the listbox in the same tree, while closed too', async () => {
      const el = await fruits();
      const id = part(el, 'trigger').getAttribute('aria-controls')!;
      await expect(el.shadowRoot!.getElementById(id) === part(el, 'listbox')).to.equal(true);
    });

    it('Expanded: aria-expanded follows open', async () => {
      const el = await fruits();
      await expect(part(el, 'trigger').getAttribute('aria-expanded')).to.equal('false');
      el.show();
      await el.updateComplete;
      await expect(part(el, 'trigger').getAttribute('aria-expanded')).to.equal('true');
    });

    it('Active option: aria-activedescendant names the active option while open; removed when closed', async () => {
      const el = await fruits();
      const trigger = part(el, 'trigger');
      await expect(trigger.hasAttribute('aria-activedescendant')).to.equal(false);
      el.show();
      await el.updateComplete;
      const active = el.shadowRoot!.getElementById(trigger.getAttribute('aria-activedescendant')!)!;
      await expect(active.textContent.trim()).to.equal('Banana'); // the current value
      el.hide();
      await el.updateComplete;
      await expect(trigger.hasAttribute('aria-activedescendant')).to.equal(false);
    });

    it('Popup type: aria-haspopup="listbox"; Autocomplete: none', async () => {
      const el = await fruits();
      const trigger = part(el, 'trigger');
      await expect([
        trigger.getAttribute('aria-haspopup'),
        trigger.hasAttribute('aria-autocomplete'),
      ]).to.deep.equal(['listbox', false]);
    });

    it('Popup role and name: listbox labeled by the same label, with no tabindex', async () => {
      const el = await fruits();
      const listbox = part(el, 'listbox');
      await expect([
        listbox.getAttribute('role'),
        listbox.getAttribute('aria-labelledby'),
        listbox.hasAttribute('tabindex'),
      ]).to.deep.equal(['listbox', 'label', false]);
      const label = el.shadowRoot!.getElementById(listbox.getAttribute('aria-labelledby')!);
      await expect(label === part(el, 'label')).to.equal(true);
    });

    it('Option role: one shadow option per sta-option, named by its text, with same-tree ids', async () => {
      const el = await fruits();
      const options = shadowOptions(el);
      await expect(
        options.map((o) => [o.getAttribute('role'), o.textContent.trim()]),
      ).to.deep.equal([
        ['option', 'Choose a fruit'],
        ['option', 'Apple'],
        ['option', 'Banana'],
        ['option', 'Cherry'],
        ['option', 'Blueberry'],
      ]);
      await expect(new Set(options.map((o) => o.id)).size).to.equal(5);
    });

    it('Selected: aria-selected is true on the active option only', async () => {
      const el = await fruits();
      el.show();
      await el.updateComplete;
      await expect(shadowOptions(el).map((o) => o.getAttribute('aria-selected'))).to.deep.equal([
        'false',
        'false',
        'true',
        'false',
        'false',
      ]);
    });

    it('Option disabled: aria-disabled on the shadow option', async () => {
      const el = await fruits();
      await expect(shadowOptions(el).map((o) => o.getAttribute('aria-disabled'))).to.deep.equal([
        null,
        null,
        null,
        'true',
        null,
      ]);
    });

    it('Disabled: aria-disabled and no tabindex, from the property or a disabled fieldset', async () => {
      const el = await fruits('disabled');
      const trigger = part(el, 'trigger');
      await expect([
        trigger.getAttribute('aria-disabled'),
        trigger.hasAttribute('tabindex'),
      ]).to.deep.equal(['true', false]);
      const fieldset = document.createElement('fieldset');
      el.before(fieldset);
      el.disabled = false;
      fieldset.append(el);
      fieldset.disabled = true;
      await el.updateComplete;
      await expect(trigger.getAttribute('aria-disabled')).to.equal('true');
    });

    it('Required: aria-required', async () => {
      const el = await fruits('required');
      await expect(part(el, 'trigger').getAttribute('aria-required')).to.equal('true');
    });

    it('Invalid: aria-invalid false until user-invalid; true after a validity report', async () => {
      const el = await fruits('required');
      el.value = '';
      await el.updateComplete;
      await expect(el.validity.valueMissing).to.equal(true);
      await expect(part(el, 'trigger').getAttribute('aria-invalid')).to.equal('false');
      el.reportValidity();
      await el.updateComplete;
      await expect(part(el, 'trigger').getAttribute('aria-invalid')).to.equal('true');
    });

    it("Invalid: the host's internals say aria-invalid false until user-invalid (Chromium, CLAUDE.md 5)", async () => {
      const el = await fruits('required');
      el.value = '';
      await el.updateComplete;
      const internals = (el as unknown as { internals: ElementInternals }).internals;
      await expect(internals.ariaInvalid).to.equal('false');
      el.reportValidity();
      await el.updateComplete;
      await expect(internals.ariaInvalid).to.equal('true');
    });

    it('Description: a sta-tooltip describes the combobox (decision R)', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <sta-select id="s"><sta-option>Apple</sta-option></sta-select>
          <sta-tooltip id="tip" for="s">Pick one</sta-tooltip>
        </div>
      `);
      const el = wrapper.querySelector('sta-select')!;
      await el.updateComplete;
      await wrapper.querySelector('sta-tooltip')!.updateComplete;
      const target = part(el, 'trigger');
      await expect((target.ariaDescribedByElements ?? []).map((e) => e.id)).to.deep.equal(['tip']);
    });

    it('Host semantics: never sprouts role or aria-* attributes on the host', async () => {
      const el = await fruits('required disabled label="Fruit"');
      el.show();
      await el.updateComplete;
      const sprouted = el.getAttributeNames().filter((n) => n === 'role' || n.startsWith('aria-'));
      await expect(sprouted).to.deep.equal([]);
    });
  });

  describe('value and selection (decision D)', () => {
    it('defaults to the last option with the selected attribute', async () => {
      const el = await fixture<StaSelect>(html`
        <sta-select>
          <sta-option selected>A</sta-option><sta-option selected>B</sta-option
          ><sta-option>C</sta-option>
        </sta-select>
      `);
      await expect(el.value).to.equal('B');
    });

    it('with no selected attribute, selects the first enabled option', async () => {
      const el = await fixture<StaSelect>(html`
        <sta-select> <sta-option disabled>A</sta-option><sta-option>B</sta-option> </sta-select>
      `);
      await expect(el.value).to.equal('B');
    });

    it('value setter: selects the first match; no match selects nothing and reads back ""', async () => {
      const el = await fruits();
      el.value = 'apple';
      await expect(el.value).to.equal('apple');
      el.value = 'kiwi';
      await expect(el.value).to.equal('');
      await el.updateComplete;
      await expect(part(el, 'value').textContent).to.equal('');
    });

    it('option.selected selects it and deselects the others; option value falls back to collapsed text', async () => {
      const el = await fruits();
      const [, apple, banana, , blueberry] = Array.from(el.querySelectorAll('sta-option'));
      apple.selected = true;
      await expect([el.value, banana.selected]).to.deep.equal(['apple', false]);
      await expect(blueberry.value).to.equal('Blueberry');
      await expect(blueberry.hasAttribute('value')).to.equal(false); // text fallback not written back
    });

    it('the selected attribute follows defaultSelected until the option is dirty', async () => {
      const el = await fruits();
      const apple = el.querySelector<StaOption>('sta-option[value="apple"]')!;
      apple.setAttribute('selected', '');
      await expect(el.value).to.equal('apple');
      apple.selected = false; // dirty now; the reset picks the first enabled option
      await expect(el.value).to.equal('');
      apple.removeAttribute('selected');
      apple.setAttribute('selected', '');
      await expect(apple.selected).to.equal(false);
    });

    it('re-renders when an option text, value, or disabled changes', async () => {
      const el = await fruits();
      const banana = el.querySelector<StaOption>('sta-option[value="banana"]')!;
      banana.textContent = 'Plantain';
      banana.disabled = true;
      await new Promise((r) => setTimeout(r));
      await el.updateComplete;
      await expect(part(el, 'value').textContent).to.equal('Plantain');
      await expect(shadowOptions(el)[2].getAttribute('aria-disabled')).to.equal('true');
    });
  });

  // A value set before its option exists is kept (amendment V1): Svelte and Angular set `value`
  // before they render the options (framework-tests/).
  describe('a value set before its option exists (amendment V1)', () => {
    /** An empty select, as a framework creates it before its options. */
    async function empty() {
      const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
      wrapper.innerHTML = '<sta-select name="size" label="Size"></sta-select>';
      const el = wrapper.querySelector('sta-select')!;
      await el.updateComplete;
      return el;
    }
    /** Appends options one at a time, as a framework renders a list. */
    function addOptions(el: StaSelect, ...values: string[]) {
      for (const value of values) {
        const option = document.createElement('sta-option');
        option.value = value;
        option.textContent = value.toUpperCase();
        el.append(option);
      }
    }
    const settle = async (el: StaSelect) => {
      await wait(0);
      await el.updateComplete;
    };

    it('selects the option when it arrives, after the options before it', async () => {
      const el = await empty();
      let events = 0;
      el.addEventListener('input', () => events++);
      el.addEventListener('change', () => events++);
      el.value = 'm';
      await expect(el.value, 'nothing to select yet').to.equal('');
      addOptions(el, 's', 'm', 'l');
      await settle(el);
      await expect(el.value).to.equal('m');
      await expect(part(el, 'value').textContent).to.equal('M');
      await expect(new FormData(wrapperForm(el)).get('size')).to.equal('m');
      await expect(events, 'no events for a code change').to.equal(0);
    });

    it('shows the first option until a later one has the value', async () => {
      const el = await empty();
      el.value = 'l';
      addOptions(el, 's');
      await settle(el);
      await expect(el.value, 'the usual rule meanwhile').to.equal('s');
      addOptions(el, 'm', 'l');
      await settle(el);
      await expect(el.value).to.equal('l');
    });

    it('selects an option whose value changes to the kept value', async () => {
      const el = await fruits();
      el.value = 'kiwi';
      await expect(el.value).to.equal('');
      el.querySelector<StaOption>('sta-option[value="apple"]')!.value = 'kiwi';
      await settle(el);
      await expect(el.value).to.equal('kiwi');
    });

    it('is forgotten once the user chooses', async () => {
      const el = await empty();
      el.value = 'xl';
      addOptions(el, 's', 'm');
      await settle(el);
      await press(el, 'ArrowDown', 'ArrowDown', 'Enter');
      await expect(el.value).to.equal('m');
      addOptions(el, 'xl');
      await settle(el);
      await expect(el.value, 'the user choice stays').to.equal('m');
    });

    it('is forgotten when code sets value or an option, or the form resets', async () => {
      for (const replace of [
        (el: StaSelect) => (el.value = 's'),
        (el: StaSelect) => (el.querySelector<StaOption>('sta-option[value="m"]')!.selected = true),
        (el: StaSelect) => wrapperForm(el).reset(),
      ]) {
        const el = await empty();
        el.value = 'xl';
        addOptions(el, 's', 'm');
        await settle(el);
        replace(el);
        const before = el.value;
        addOptions(el, 'xl');
        await settle(el);
        await expect(el.value, replace.toString()).to.equal(before);
      }
    });

    /** Wraps the select in a form (once) and returns it. */
    function wrapperForm(el: StaSelect): HTMLFormElement {
      if (el.parentElement instanceof HTMLFormElement) return el.parentElement;
      const form = document.createElement('form');
      el.before(form);
      form.append(el);
      return form;
    }
  });

  // One test per row of the spec's keyboard tables, with real key events.
  describe('keyboard table: closed', () => {
    it('Tab: the select is one stop, like a native select in the same engine; the list and options are not', async () => {
      const { el, before, after } = await berries();
      const native = document.createElement('select');
      native.append(new Option('A'));
      before.after(native); // order: #before, native, sta-select, #after
      before.focus();
      await sendKeys({ press: 'Tab' });
      const nativeStop = document.activeElement === native;
      await sendKeys({ press: 'Tab' });
      const staStop = focusOf(el) === 'trigger';
      await sendKeys({ press: 'Tab' });
      // One stop each: the next Tab leaves the select (no stop on the listbox or an option).
      await expect([staStop, document.activeElement === after]).to.deep.equal([nativeStop, true]);
      await expect(el.open).to.equal(false);
    });

    it('Down Arrow: opens with the current value active; value unchanged', async () => {
      const { el } = await berries();
      await press(el, 'ArrowDown');
      await expect([el.open, activeText(el), el.value]).to.deep.equal([true, 'Banana', 'Banana']);
    });

    it('Alt + Down Arrow: opens with the current value active; value unchanged', async () => {
      const { el } = await berries();
      await press(el, 'Alt+ArrowDown');
      await expect([el.open, activeText(el), el.value]).to.deep.equal([true, 'Banana', 'Banana']);
    });

    it('Up Arrow: opens with the first option active (decision L)', async () => {
      const { el } = await berries();
      await press(el, 'ArrowUp');
      await expect([el.open, activeText(el), el.value]).to.deep.equal([true, 'Apple', 'Banana']);
    });

    it('Enter: opens; value unchanged; no change event; does not submit the form', async () => {
      const wrapper = await fixture<HTMLFormElement>(html`
        <form>
          <sta-select name="b"><sta-option>A</sta-option><sta-option>B</sta-option></sta-select>
        </form>
      `);
      const el = wrapper.querySelector('sta-select')!;
      let submitted = false;
      wrapper.addEventListener('submit', (e) => {
        e.preventDefault();
        submitted = true;
      });
      const log = recordEvents(el);
      await press(el, 'Enter');
      await expect([el.open, el.value, submitted, log.includes('change')]).to.deep.equal([
        true,
        'A',
        false,
        false,
      ]);
    });

    it('Space: opens; value unchanged; the page does not scroll', async () => {
      const { el, wrapper } = await berries();
      wrapper.style.paddingBlockEnd = '3000px';
      const y = window.scrollY;
      await press(el, ' ');
      await expect([el.open, el.value, window.scrollY]).to.deep.equal([true, 'Banana', y]);
    });

    it('Home: opens with the first option active', async () => {
      const { el } = await berries();
      await press(el, 'Home');
      await expect([el.open, activeText(el)]).to.deep.equal([true, 'Apple']);
    });

    it('End: opens with the last option active', async () => {
      const { el } = await berries();
      await press(el, 'End');
      await expect([el.open, activeText(el)]).to.deep.equal([true, 'Cherry']);
    });

    it('Printable characters: open with the first match; repeat cycles; a quick string matches; skips disabled', async () => {
      const { el } = await berries();
      await press(el, 'c');
      await expect([el.open, activeText(el)]).to.deep.equal([true, 'Cherry']);
      await wait(600);
      await press(el, 'b');
      await expect(activeText(el)).to.equal('Banana');
      await press(el, 'b');
      await expect(activeText(el)).to.equal('Blackberry');
      await press(el, 'b');
      await expect(activeText(el)).to.equal('Blueberry'); // Blood orange is disabled
      await wait(600);
      await press(el, 'b', 'l', 'a');
      await expect(activeText(el)).to.equal('Blackberry');
      await expect(el.value).to.equal('Banana'); // typing never commits
    });
  });

  describe('keyboard table: open', () => {
    it('Enter: commits the active option, closes, focus stays; input then change once', async () => {
      const { el } = await berries();
      const log = recordEvents(el);
      await press(el, 'ArrowDown', 'ArrowDown', 'Enter');
      await expect([el.open, el.value, focusOf(el)]).to.deep.equal([
        false,
        'Blackberry',
        'trigger',
      ]);
      await expect(log.filter((e) => e === 'input' || e === 'change')).to.deep.equal([
        'input',
        'change',
      ]);
    });

    it('Space: same as Enter; the page does not scroll', async () => {
      const { el, wrapper } = await berries();
      wrapper.style.paddingBlockEnd = '3000px';
      await press(el, 'ArrowDown', 'ArrowUp');
      const y = window.scrollY;
      await press(el, ' ');
      await expect([el.open, el.value, window.scrollY]).to.deep.equal([false, 'Apple', y]);
    });

    it('Tab: commits, closes, and focus moves to the next element', async () => {
      const { el, after } = await berries();
      await press(el, 'ArrowDown', 'End', 'Tab');
      await expect([el.open, el.value, document.activeElement === after]).to.deep.equal([
        false,
        'Cherry',
        true,
      ]);
    });

    it('Escape: closes; value unchanged; focus stays; no change event', async () => {
      const { el } = await berries();
      const log = recordEvents(el);
      await press(el, 'ArrowDown', 'End', 'Escape');
      await expect([el.open, el.value, focusOf(el), log.includes('change')]).to.deep.equal([
        false,
        'Banana',
        'trigger',
        false,
      ]);
    });

    it('Escape inside a modal dialog closes the list but not the dialog; the next Escape closes the dialog', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <dialog>
            <sta-select><sta-option>A</sta-option><sta-option>B</sta-option></sta-select>
          </dialog>
        </div>
      `);
      const dialog = wrapper.querySelector('dialog')!;
      dialog.showModal();
      const el = wrapper.querySelector('sta-select')!;
      await press(el, 'ArrowDown', 'Escape');
      await expect([el.open, dialog.open]).to.deep.equal([false, true]);
      await sendKeys({ press: 'Escape' });
      await expect(dialog.open).to.equal(false);
    });

    it('Down Arrow: next option; skips disabled; stays on the last', async () => {
      const { el } = await berries();
      await press(el, 'ArrowDown', 'ArrowDown');
      await expect(activeText(el)).to.equal('Blackberry');
      await press(el, 'ArrowDown');
      await expect(activeText(el)).to.equal('Blueberry');
      await press(el, 'ArrowDown', 'ArrowDown', 'ArrowDown');
      await expect([activeText(el), el.value]).to.deep.equal(['Cherry', 'Banana']);
    });

    it('Up Arrow: previous option; skips disabled; stays on the first', async () => {
      const { el } = await berries();
      await press(el, 'End', 'ArrowUp', 'ArrowUp');
      await expect(activeText(el)).to.equal('Blackberry');
      await press(el, 'ArrowUp', 'ArrowUp', 'ArrowUp');
      await expect([activeText(el), el.value]).to.deep.equal(['Apple', 'Banana']);
    });

    it('Alt + Up Arrow: commits the active option and closes', async () => {
      const { el } = await berries();
      await press(el, 'ArrowDown', 'ArrowDown', 'Alt+ArrowUp');
      await expect([el.open, el.value]).to.deep.equal([false, 'Blackberry']);
    });

    it('Home: first option', async () => {
      const { el } = await berries();
      await press(el, 'ArrowDown', 'Home');
      await expect(activeText(el)).to.equal('Apple');
    });

    it('End: last option', async () => {
      const { el } = await berries();
      await press(el, 'ArrowDown', 'End');
      await expect(activeText(el)).to.equal('Cherry');
    });

    it('PageUp: up 10 options, or to the first (25 options)', async () => {
      const { el } = await berries(19);
      await press(el, 'End', 'PageUp');
      await expect(activeText(el)).to.equal('Item 9');
      await press(el, 'PageUp', 'PageUp');
      await expect(activeText(el)).to.equal('Apple');
    });

    it('PageDown: down 10 options, or to the last (25 options)', async () => {
      const { el } = await berries(19);
      await press(el, 'ArrowUp', 'PageDown');
      await expect(activeText(el)).to.equal('Item 5'); // Apple + 10, counting the disabled option
      await press(el, 'PageDown', 'PageDown');
      await expect(activeText(el)).to.equal('Item 19');
    });

    it('Printable characters: move the active option; value unchanged', async () => {
      const { el } = await berries();
      await press(el, 'ArrowDown', 'c');
      await expect([el.open, activeText(el), el.value]).to.deep.equal([true, 'Cherry', 'Banana']);
    });
  });

  describe('focus rules and pointer', () => {
    it('DOM focus stays on the trigger while open; the listbox and options are never focused', async () => {
      const { el } = await berries();
      await press(el, 'ArrowDown', 'ArrowDown');
      await expect(focusOf(el)).to.equal('trigger');
      await expect(part(el, 'listbox').tabIndex).to.equal(-1);
      await expect(shadowOptions(el).some((o) => o.tabIndex >= 0)).to.equal(false);
    });

    it('scrolls the active option into view', async () => {
      const { el, wrapper } = await berries(19);
      const style = document.createElement('style');
      style.textContent = 'sta-select::part(listbox) { max-block-size: 80px; overflow: auto; }';
      wrapper.append(style);
      await press(el, 'ArrowDown', 'End');
      const listbox = part(el, 'listbox').getBoundingClientRect();
      const last = shadowOptions(el).at(-1)!.getBoundingClientRect();
      await expect(last.bottom <= listbox.bottom + 1 && last.top >= listbox.top - 1).to.equal(true);
    });

    it('clicking an option commits it and keeps focus on the trigger; a disabled option does nothing', async () => {
      const { el } = await berries();
      const log = recordEvents(el);
      await press(el, 'ArrowDown');
      await click(shadowOptions(el)[3]); // Blood orange, disabled
      await expect([el.open, el.value]).to.deep.equal([true, 'Banana']);
      await click(shadowOptions(el)[5]);
      await el.updateComplete;
      await expect([el.open, el.value, focusOf(el)]).to.deep.equal([false, 'Cherry', 'trigger']);
      await expect(log.filter((e) => e === 'input' || e === 'change')).to.deep.equal([
        'input',
        'change',
      ]);
    });

    it('clicking the trigger opens on the current value; clicking again closes without committing', async () => {
      const { el } = await berries();
      await click(part(el, 'trigger'));
      await expect([el.open, activeText(el)]).to.deep.equal([true, 'Banana']);
      await press(el, 'End');
      await click(part(el, 'trigger'));
      await expect([el.open, el.value]).to.deep.equal([false, 'Banana']);
    });

    it('an external <label for>: focuses like a native select in the same engine, without opening', async () => {
      const result = await focusParity(async (target) => {
        const label = document.createElement('label');
        label.htmlFor = target.id;
        label.textContent = 'Label';
        target.before(label);
        await click(label);
        label.remove();
      });
      await expect([result.staple, result.staOpen]).to.deep.equal([result.native, false]);
    });

    it('the visible label: focuses like a label wrapping a native select, without opening', async () => {
      const result = await focusParity(async (target, isNative) => {
        if (isNative) {
          const label = document.createElement('label');
          const text = document.createElement('span');
          text.textContent = 'Label';
          label.append(text);
          target.before(label);
          label.append(target);
          await click(text);
          return;
        }
        const slotted = document.createElement('span');
        slotted.slot = 'label';
        slotted.textContent = 'Label';
        target.append(slotted);
        await new Promise((r) => setTimeout(r)); // slotchange shows the label part
        await (target as StaSelect).updateComplete;
        await click(slotted);
      });
      await expect([result.staple, result.staOpen]).to.deep.equal([result.native, false]);
    });

    it('focus() from script: focuses like a native select, without opening', async () => {
      const result = await focusParity((target) => {
        target.focus();
        return Promise.resolve();
      });
      await expect([result.staple, result.staOpen]).to.deep.equal([result.native, false]);
    });

    it('focus leaving while open commits the active option (decision K)', async () => {
      const { el, after } = await berries();
      await press(el, 'ArrowDown', 'ArrowDown');
      after.focus();
      await el.updateComplete;
      await expect([el.open, el.value]).to.deep.equal([false, 'Blackberry']);
    });

    it('disabled while focused: focus leaves the trigger (match native); while open: closes without events (N)', async () => {
      const { el } = await berries();
      const log = recordEvents(el);
      await press(el, 'ArrowDown');
      log.length = 0;
      el.disabled = true;
      await el.updateComplete;
      await expect([el.open, focusOf(el) === 'trigger', log]).to.deep.equal([false, false, []]);
    });
  });

  describe('open contract and commit events', () => {
    it('order on a commit: before-close, input, change, close (decision O)', async () => {
      const { el } = await berries();
      const log = recordEvents(el);
      await press(el, 'ArrowDown', 'ArrowDown', 'Enter');
      await expect(log).to.deep.equal([
        'sta-before-open',
        'sta-open',
        'sta-before-close',
        'input',
        'change',
        'sta-close',
      ]);
    });

    it('sta-open fires once the list is shown, with the active option set', async () => {
      const { el } = await berries();
      const seen: unknown[] = [];
      el.addEventListener('sta-open', (e) =>
        seen.push(
          (e as CustomEvent).detail,
          part(el, 'listbox').matches(':popover-open'),
          activeText(el),
        ),
      );
      await press(el, 'ArrowDown');
      await expect(seen).to.deep.equal([{ open: true }, true, 'Banana']);
    });

    it('re-picking the current option fires no input or change', async () => {
      const { el } = await berries();
      const log = recordEvents(el);
      await press(el, 'ArrowDown', 'Enter');
      await expect(log).to.deep.equal([
        'sta-before-open',
        'sta-open',
        'sta-before-close',
        'sta-close',
      ]);
    });

    it('canceling sta-before-open keeps it closed, and the key does nothing else', async () => {
      const { el } = await berries();
      el.addEventListener('sta-before-open', (e) => e.preventDefault());
      await press(el, 'c');
      await expect([el.open, el.value]).to.deep.equal([false, 'Banana']);
      await press(el, 'ArrowDown');
      await expect(el.open).to.equal(false);
    });

    it('canceling sta-before-close keeps it open and commits nothing (Enter, Escape)', async () => {
      const { el } = await berries();
      el.addEventListener('sta-before-close', (e) => e.preventDefault());
      await press(el, 'ArrowDown', 'End', 'Enter');
      await expect([el.open, el.value]).to.deep.equal([true, 'Banana']);
      await press(el, 'Escape');
      await expect(el.open).to.equal(true);
    });

    it('Tab and focus loss: sta-before-close is not cancelable (decision O)', async () => {
      const { el, after } = await berries();
      const log = recordEvents(el);
      el.addEventListener('sta-before-close', (e) => e.preventDefault());
      await press(el, 'ArrowDown', 'End', 'Tab');
      await expect([el.open, el.value]).to.deep.equal([false, 'Cherry']);
      expect(log).to.include('sta-before-close(not cancelable)');
      log.length = 0;
      await press(el, 'ArrowDown', 'Home');
      after.focus();
      await el.updateComplete;
      await expect([
        el.open,
        el.value,
        log.includes('sta-before-close(not cancelable)'),
      ]).to.deep.equal([false, 'Apple', true]);
    });

    it('open in code and the methods fire nothing; disabled keeps it closed (N)', async () => {
      const { el } = await berries();
      const log = recordEvents(el);
      el.show();
      await el.updateComplete;
      await expect(part(el, 'listbox').matches(':popover-open')).to.equal(true);
      el.hide();
      el.toggle(true);
      el.open = false;
      await el.updateComplete;
      await expect(log).to.deep.equal([]);
      el.disabled = true;
      await expect([el.toggle(true), el.toggle()]).to.deep.equal([false, false]);
      el.show();
      el.open = true;
      await el.updateComplete;
      await expect([el.open, el.hasAttribute('open')]).to.deep.equal([false, false]);
    });

    it('with a sta-tooltip on the select, the first Escape closes the tooltip, the second the list (R)', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div style="padding: 80px">
          <sta-select id="tts"><sta-option>A</sta-option><sta-option>B</sta-option></sta-select>
          <sta-tooltip for="tts">Pick one</sta-tooltip>
        </div>
      `);
      const el = wrapper.querySelector('sta-select')!;
      const tip = wrapper.querySelector('sta-tooltip')!;
      await el.updateComplete;
      await sendKeys({ press: 'Shift' });
      const sentinel = document.createElement('input');
      el.before(sentinel);
      sentinel.focus();
      await sendKeys({ press: 'Tab' });
      sentinel.remove();
      await press(el, 'ArrowDown');
      await tip.updateComplete;
      const both = [tip.open, el.open];
      await sendKeys({ press: 'Escape' });
      const afterFirst = [tip.open, el.open];
      await sendKeys({ press: 'Escape' });
      await expect([both, afterFirst, [tip.open, el.open]]).to.deep.equal([
        [true, true],
        [false, true],
        [false, false],
      ]);
    });
  });

  describe('commit rules', () => {
    it('moving the active option changes nothing: keys, type-ahead, and hover leave value and events alone', async () => {
      const { el } = await berries(19);
      const log = recordEvents(el);
      await press(el, 'ArrowDown', 'ArrowDown', 'End', 'Home', 'PageDown', 'PageUp', 'c');
      await sendMouse({
        type: 'move',
        position: (() => {
          const r = shadowOptions(el)[0].getBoundingClientRect();
          return [Math.round(r.x + 5), Math.round(r.y + 5)] as [number, number];
        })(),
      });
      await expect([el.value, el.open]).to.deep.equal(['Banana', true]);
      await expect(log).to.deep.equal(['sta-before-open', 'sta-open']);
    });

    it('each commit path changes the value once: Enter, Space, Alt+Up, Tab, option click, focus loss', async () => {
      const results: Record<string, unknown> = {};
      for (const path of ['Enter', 'Space', 'Alt+Up', 'Tab', 'click', 'focus loss']) {
        const { el, after } = await berries();
        const log = recordEvents(el);
        await press(el, 'ArrowDown', 'End'); // Cherry active
        if (path === 'Enter') await press(el, 'Enter');
        if (path === 'Space') await press(el, ' ');
        if (path === 'Alt+Up') await press(el, 'Alt+ArrowUp');
        if (path === 'Tab') await press(el, 'Tab');
        if (path === 'click') await click(shadowOptions(el)[5]);
        if (path === 'focus loss') after.focus();
        await el.updateComplete;
        results[path] = [el.value, el.open, log.filter((e) => e === 'input' || e === 'change')];
      }
      const once = ['Cherry', false, ['input', 'change']];
      await expect(results).to.deep.equal({
        Enter: once,
        Space: once,
        'Alt+Up': once,
        Tab: once,
        click: once,
        'focus loss': once,
      });
    });

    it('Escape and clicking the trigger close without committing', async () => {
      for (const path of ['Escape', 'trigger click']) {
        const { el } = await berries();
        const log = recordEvents(el);
        await press(el, 'ArrowDown', 'End');
        if (path === 'Escape') await press(el, 'Escape');
        else await click(part(el, 'trigger'));
        await expect([
          path,
          el.value,
          el.open,
          log.includes('input') || log.includes('change'),
        ]).to.deep.equal([path, 'Banana', false, false]);
      }
    });
  });

  describe('events', () => {
    it('input then change: native-shaped Events with the spec flags, once per user commit', async () => {
      const { el, wrapper } = await berries();
      const seen: string[] = [];
      for (const type of ['input', 'change']) {
        wrapper.addEventListener(type, (e) =>
          seen.push(
            [
              e.type,
              e.constructor.name,
              `bubbles=${e.bubbles}`,
              `composed=${e.composed}`,
              `cancelable=${e.cancelable}`,
              `target=${(e.target as Element).localName}`,
            ].join(' '),
          ),
        );
      }
      await press(el, 'ArrowDown', 'ArrowDown', 'Enter');
      await expect(seen).to.deep.equal([
        'input Event bubbles=true composed=true cancelable=false target=sta-select',
        'change Event bubbles=true composed=false cancelable=false target=sta-select',
      ]);
    });

    it('nothing fires for programmatic changes: value, option.selected, the selected attribute, methods, reset, restore', async () => {
      const wrapper = await fixture<HTMLFormElement>(html`<form></form>`);
      wrapper.innerHTML = `<sta-select name="b"><sta-option>A</sta-option><sta-option value="b">B</sta-option></sta-select>`;
      const el = wrapper.querySelector('sta-select')!;
      await el.updateComplete;
      const log = recordEvents(el);
      el.value = 'b';
      el.querySelector('sta-option')!.selected = true;
      el.querySelectorAll('sta-option')[1].setAttribute('selected', '');
      el.show();
      el.toggle();
      el.open = true;
      el.hide();
      wrapper.reset();
      el.formStateRestoreCallback('b');
      await el.updateComplete;
      await expect(log).to.deep.equal([]);
    });

    it('choosing the current option again fires no input or change (Enter and click)', async () => {
      const { el } = await berries();
      const log = recordEvents(el);
      await press(el, 'ArrowDown', 'Enter');
      await press(el, 'ArrowDown');
      await click(shadowOptions(el)[1]); // Banana, the current value
      await el.updateComplete;
      await expect([el.value, log.filter((e) => e === 'input' || e === 'change')]).to.deep.equal([
        'Banana',
        [],
      ]);
    });
  });

  describe('open contract (rules)', () => {
    it('Rule 1: open is a boolean property and attribute, default false, reflected both ways', async () => {
      const { el } = await berries();
      await expect([el.open, el.hasAttribute('open')]).to.deep.equal([false, false]);
      el.setAttribute('open', '');
      await el.updateComplete;
      await expect([el.open, part(el, 'listbox').matches(':popover-open')]).to.deep.equal([
        true,
        true,
      ]);
      el.open = false;
      await el.updateComplete;
      await expect(el.hasAttribute('open')).to.equal(false);
    });

    it('Rule 2: sta-open / sta-close are composed CustomEvents with detail { open }, after render', async () => {
      const { el, wrapper } = await berries();
      const seen: unknown[] = [];
      for (const type of ['sta-open', 'sta-close']) {
        wrapper.addEventListener(type, (e) =>
          seen.push([
            e.type,
            e instanceof CustomEvent,
            e.bubbles,
            e.composed,
            e.cancelable,
            (e as CustomEvent).detail,
            part(el, 'listbox').matches(':popover-open'),
            part(el, 'trigger').getAttribute('aria-expanded'),
          ]),
        );
      }
      await press(el, 'ArrowDown', 'Escape');
      await expect(seen).to.deep.equal([
        ['sta-open', true, true, true, false, { open: true }, true, 'true'],
        ['sta-close', true, true, true, false, { open: false }, false, 'false'],
      ]);
    });

    it('Rule 4: sta-before-open / sta-before-close are cancelable CustomEvents with detail { open }', async () => {
      const { el } = await berries();
      const seen: unknown[] = [];
      for (const type of ['sta-before-open', 'sta-before-close']) {
        el.addEventListener(type, (e) =>
          seen.push([
            e.type,
            e.bubbles,
            e.composed,
            e.cancelable,
            (e as CustomEvent).detail,
            el.open,
          ]),
        );
      }
      await press(el, 'ArrowDown', 'Escape');
      await expect(seen).to.deep.equal([
        ['sta-before-open', true, true, true, { open: true }, false],
        ['sta-before-close', true, true, true, { open: false }, true],
      ]);
    });

    it('Rule 5: closing never moves focus: it stays on the trigger after Escape, Enter, and a click', async () => {
      const { el } = await berries();
      await press(el, 'ArrowDown', 'Escape');
      const afterEscape = focusOf(el);
      await press(el, 'ArrowDown', 'Enter');
      const afterEnter = focusOf(el);
      await press(el, 'ArrowDown');
      await click(shadowOptions(el)[0]);
      await expect([afterEscape, afterEnter, focusOf(el)]).to.deep.equal([
        'trigger',
        'trigger',
        'trigger',
      ]);
    });

    it('Rule 6: show(), hide(), and toggle(force?) set open without events; toggle returns the new state', async () => {
      const { el } = await berries();
      const log = recordEvents(el);
      el.show();
      const shown = el.open;
      el.hide();
      const hidden = el.open;
      await expect([
        shown,
        hidden,
        el.toggle(),
        el.toggle(),
        el.toggle(true),
        el.toggle(false),
      ]).to.deep.equal([true, false, true, false, true, false]);
      await el.updateComplete;
      await expect(log).to.deep.equal([]);
    });
  });

  describe('options', () => {
    it('adding an option after first render adds it to the listbox; a selected one becomes the value', async () => {
      const { el } = await berries();
      const kiwi = document.createElement('sta-option');
      kiwi.textContent = 'Kiwi';
      kiwi.setAttribute('selected', '');
      el.append(kiwi);
      await new Promise((r) => setTimeout(r));
      await el.updateComplete;
      await expect([
        shadowOptions(el).at(-1)!.textContent.trim(),
        el.value,
        part(el, 'value').textContent,
      ]).to.deep.equal(['Kiwi', 'Kiwi', 'Kiwi']);
    });

    it('removing options updates the listbox; removing the selected one selects the first enabled option', async () => {
      const { el } = await berries();
      el.querySelector('sta-option:last-of-type')!.remove(); // Cherry
      el.querySelector('sta-option[selected]')!.remove(); // Banana, the value
      await new Promise((r) => setTimeout(r));
      await el.updateComplete;
      await expect(shadowOptions(el).map((o) => o.textContent.trim())).to.deep.equal([
        'Apple',
        'Blackberry',
        'Blood orange',
        'Blueberry',
      ]);
      await expect(el.value).to.equal('Apple');
    });

    it('options changed while open update the open listbox and keep the active option in range', async () => {
      const { el } = await berries();
      await press(el, 'ArrowDown', 'End'); // Cherry
      el.querySelector('sta-option:first-of-type')!.textContent = 'Apricot';
      await new Promise((r) => setTimeout(r));
      await el.updateComplete;
      await expect([shadowOptions(el)[0].textContent.trim(), activeText(el)]).to.deep.equal([
        'Apricot',
        'Cherry',
      ]);
    });

    it('disabled options cannot be chosen: skipped by arrows and type-ahead, ignored on click', async () => {
      const { el } = await berries();
      await press(el, 'ArrowDown', 'ArrowDown', 'ArrowDown'); // Blackberry → skips Blood orange
      const byArrow = activeText(el);
      await press(el, 'Home', 'b', 'l', 'o');
      // "b" → Banana, "bl" → Blackberry; "blo" matches only the disabled option, so no move.
      const byTyping = activeText(el);
      await click(shadowOptions(el)[3]);
      await expect([byArrow, byTyping, el.open, el.value]).to.deep.equal([
        'Blueberry',
        'Blackberry',
        true,
        'Banana',
      ]);
    });
  });

  describe('form behavior', () => {
    /** A form with a select of fruits; returns the form and the select. */
    async function form(attrs = '') {
      const wrapper = await fixture<HTMLFormElement>(html`<form></form>`);
      wrapper.innerHTML = `
        <sta-select name="fruit" ${attrs}>
          <span slot="label">Fruit</span>
          <sta-option value="">Choose a fruit</sta-option>
          <sta-option value="apple">Apple</sta-option>
          <sta-option value="banana" selected>Banana</sta-option>
        </sta-select>`;
      const el = wrapper.querySelector('sta-select')!;
      await el.updateComplete;
      return { form: wrapper, el };
    }

    it('submits name=value for the selected option; nothing without a name or a selected option', async () => {
      const { form: f, el } = await form();
      await expect(new FormData(f).get('fruit')).to.equal('banana');
      el.value = 'none-such';
      await el.updateComplete;
      await expect(new FormData(f).has('fruit')).to.equal(false);
      el.value = 'apple';
      el.name = '';
      await el.updateComplete;
      await expect([...new FormData(f).keys()]).to.deep.equal([]);
    });

    it('required: the placeholder option is valueMissing with a message; the form does not submit', async () => {
      const { form: f, el } = await form('required');
      el.value = '';
      await el.updateComplete;
      let submitted = false;
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        submitted = true;
      });
      let invalidFired = false;
      el.addEventListener('invalid', () => (invalidFired = true));
      f.requestSubmit();
      await expect([
        el.validity.valueMissing,
        el.validationMessage.length > 0,
        submitted,
        invalidFired,
      ]).to.deep.equal([true, true, false, true]);
      el.value = 'apple';
      await expect([el.validity.valid, el.checkValidity()]).to.deep.equal([true, true]);
    });

    it('the validation message is anchored to the combobox (validationAnchor, decision F)', async () => {
      const { el } = await form('required');
      const internals = internalsOf(el);
      const original = internals.setValidity.bind(internals);
      let anchor: HTMLElement | undefined;
      internals.setValidity = (flags?: ValidityStateFlags, message?: string, a?: HTMLElement) => {
        // ValidityState flags are prototype getters, so test the message, set only when invalid.
        if (message) anchor = a;
        original(flags, message, a);
      };
      el.value = '';
      el.checkValidity();
      await expect(anchor === part(el, 'trigger')).to.equal(true);
    });

    it('setCustomValidity: customError with the message', async () => {
      const { el } = await form();
      el.setCustomValidity('Pick a ripe one');
      await expect([el.validity.customError, el.validationMessage]).to.deep.equal([
        true,
        'Pick a ripe one',
      ]);
      el.setCustomValidity('');
      await expect(el.validity.valid).to.equal(true);
    });

    it('reset restores the default selection, clears dirtiness and user validity', async () => {
      const { form: f, el } = await form('required');
      await press(el, 'ArrowDown', 'Home', 'Enter'); // the placeholder: user-invalid
      await expect(part(el, 'trigger').getAttribute('aria-invalid')).to.equal('true');
      f.reset();
      await el.updateComplete;
      await expect([el.value, part(el, 'trigger').getAttribute('aria-invalid')]).to.deep.equal([
        'banana',
        'false',
      ]);
      // Not dirty any more: the selected attribute applies again.
      el.querySelector('sta-option[value="apple"]')!.setAttribute('selected', '');
      await expect(el.value).to.equal('apple');
    });

    it('state restore sets a saved value only when an option has it', async () => {
      const { el } = await form();
      el.formStateRestoreCallback('apple');
      await expect(el.value).to.equal('apple');
      el.formStateRestoreCallback('kiwi');
      await expect(el.value).to.equal('apple');
    });

    it('disabled by a fieldset: not submitted, not validated, not focusable, does not open', async () => {
      const { form: f, el } = await form('required');
      const fieldset = document.createElement('fieldset');
      f.append(fieldset);
      fieldset.append(el);
      fieldset.disabled = true;
      await el.updateComplete;
      await click(part(el, 'trigger'));
      await expect([
        new FormData(f).has('fruit'),
        el.willValidate,
        part(el, 'trigger').hasAttribute('tabindex'),
        el.open,
      ]).to.deep.equal([false, false, false, false]);
    });
  });

  describe('positioning', () => {
    it('the listbox is in the top layer: above a maximum z-index overlay and not clipped by overflow', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
      wrapper.innerHTML = `
        <div style="overflow: hidden; block-size: 60px; margin: 80px">
          <sta-select><sta-option>Apple</sta-option><sta-option>Banana</sta-option
          ><sta-option>Cherry</sta-option></sta-select>
        </div>
        <div style="position: fixed; inset: 0; z-index: 2147483647"></div>`;
      const el = wrapper.querySelector('sta-select')!;
      await el.updateComplete;
      el.show();
      await el.updateComplete;
      const listbox = part(el, 'listbox');
      const last = shadowOptions(el).at(-1)!.getBoundingClientRect();
      await expect(listbox.matches(':popover-open')).to.equal(true);
      // The last option is below the clipping box (80 + 60 px) and still hit-testable.
      await expect([
        last.top > 140,
        document.elementFromPoint(last.x + 5, last.y + last.height / 2) === el,
      ]).to.deep.equal([true, true]);
    });
  });

  describe('styling', () => {
    // Components read semantic tokens as fallbacks, so the test page needs the token sheet.
    before(async () => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = '/src/tokens/tokens.css';
      const loaded = new Promise((resolve) => link.addEventListener('load', resolve));
      document.head.append(link);
      await loaded;
      // Transitions would make color reads depend on timing; the reduced-motion tests check
      // the real token values through prefers-reduced-motion.
      const still = document.createElement('style');
      still.textContent =
        ':root { --sta-motion-duration-short: 0s; --sta-motion-duration-medium: 0s; }';
      document.head.append(still);
    });

    afterEach(async () => {
      await emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' }).catch(
        () => undefined,
      );
    });

    /** WCAG 2.x contrast ratio between two computed colors. */
    function contrast(a: string, b: string): number {
      const lum = (c: string) => {
        const [r, g, bl] = (c.match(/[\d.]+/g) ?? [])
          .slice(0, 3)
          .map(Number)
          .map((v) => {
            const x = v / 255;
            return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
          });
        return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
      };
      const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    }

    const styleOf = (el: StaSelect, name: string) => getComputedStyle(part(el, name));
    const rect = (e: Element) => e.getBoundingClientRect();

    /** A select fixed at a point of the viewport, opened in code. */
    async function placed(top: string, count = 0, dir = 'ltr') {
      const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
      const extra = Array.from(
        { length: count },
        (_, i) => `<sta-option>Item ${i + 1}</sta-option>`,
      );
      wrapper.innerHTML = `
        <div dir="${dir}" style="position: fixed; inset-block-start: ${top}; inset-inline-start: 200px">
          <sta-select style="inline-size: 180px">
            <span slot="label">Size</span>
            <sta-option>S</sta-option><sta-option selected>M</sta-option>
            ${extra.join('')}
          </sta-select>
        </div>`;
      const el = wrapper.querySelector('sta-select')!;
      await el.updateComplete;
      el.show();
      await el.updateComplete;
      return el;
    }

    it('reads its tokens with semantic fallbacks', async () => {
      const el = await placed('100px');
      const t = styleOf(el, 'trigger');
      const l = styleOf(el, 'listbox');
      await expect([
        t.backgroundColor,
        t.color,
        t.borderTopColor,
        t.borderTopWidth,
        t.borderTopLeftRadius,
        t.paddingTop,
        t.paddingLeft,
        l.backgroundColor,
        l.marginTop,
        l.maxHeight,
      ]).to.deep.equal([
        'rgb(255, 255, 255)',
        'rgb(28, 29, 32)',
        'rgb(31, 95, 191)', // open: the hover / open border color
        '1px',
        '6px',
        '4px', // the trigger's height comes from --sta-size-control-min
        '12px',
        'rgb(255, 255, 255)',
        '4px',
        'min(320px, 100%)',
      ]);
      await expect(l.boxShadow).to.not.equal('none');
      const active = getComputedStyle(part(el, 'option-active'));
      await expect([active.backgroundColor, active.color]).to.deep.equal([
        'rgb(31, 95, 191)', // a solid highlight in the action color, 3:1 or more on the list
        'rgb(255, 255, 255)',
      ]);
      await expect(getComputedStyle(part(el, 'option-active'), '::before').content).to.equal(
        'none',
      );
    });

    it('component tokens override the defaults', async () => {
      const el = await placed('100px');
      el.style.setProperty('--sta-select-bg', 'rgb(1, 2, 3)');
      el.style.setProperty('--sta-select-listbox-max-block-size', '100px');
      await expect(styleOf(el, 'trigger').backgroundColor).to.equal('rgb(1, 2, 3)');
      await expect(styleOf(el, 'listbox').maxHeight).to.equal('min(100px, 100%)');
    });

    it('contrast: text 4.5:1 on trigger, listbox, and active option; borders 3:1', async () => {
      const el = await placed('100px');
      // getComputedStyle is live: copy the open-state colors before closing.
      const copy = (cs: CSSStyleDeclaration) => ({
        color: cs.color,
        backgroundColor: cs.backgroundColor,
      });
      const t = copy(styleOf(el, 'trigger'));
      const l = copy(styleOf(el, 'listbox'));
      const a = copy(getComputedStyle(part(el, 'option-active')));
      el.hide();
      await el.updateComplete;
      const closed = styleOf(el, 'trigger');
      expect(contrast(t.color, t.backgroundColor)).to.be.at.least(4.5);
      expect(contrast(l.color, l.backgroundColor)).to.be.at.least(4.5);
      expect(contrast(a.color, a.backgroundColor)).to.be.at.least(4.5);
      expect(contrast(closed.borderTopColor, 'rgb(255, 255, 255)')).to.be.at.least(3);
    });

    it('target size: trigger and each option at least 24×24 CSS px', async () => {
      const el = await placed('100px');
      const sizes = [part(el, 'trigger'), ...shadowOptions(el)].map((e) => rect(e));
      await expect(sizes.every((r) => r.width >= 24 && r.height >= 24)).to.equal(true);
    });

    it('listbox: below the trigger by the offset, start-aligned, at least as wide (decision P)', async () => {
      const el = await placed('100px');
      const [t, l] = [rect(part(el, 'trigger')), rect(part(el, 'listbox'))];
      await expect([
        Math.round(l.top - t.bottom),
        Math.round(l.left - t.left),
        l.width >= t.width - 0.5,
      ]).to.deep.equal([4, 0, true]);
    });

    it('the offset keeps the focus ring visible while open', async () => {
      const el = await placed('100px');
      const ring = styleOf(el, 'trigger');
      const ringReach = parseFloat(ring.outlineOffset) + parseFloat(ring.outlineWidth);
      const [t, l] = [rect(part(el, 'trigger')), rect(part(el, 'listbox'))];
      await expect(l.top - t.bottom >= ringReach).to.equal(true);
    });

    it('a long list scrolls within the maximum height', async () => {
      const el = await placed('20px', 40);
      const l = part(el, 'listbox');
      await expect([
        Math.round(rect(l).height) <= 320,
        l.scrollHeight > l.clientHeight,
      ]).to.deep.equal([true, true]);
    });

    it('flips above the trigger when there is no room below, and never exceeds the viewport', async () => {
      const el = await placed(`${innerHeight - 60}px`, 10);
      const [t, l] = [rect(part(el, 'trigger')), rect(part(el, 'listbox'))];
      await expect([Math.round(t.top - l.bottom), l.top >= 0]).to.deep.equal([4, true]);
    });

    it("RTL page: the listbox is aligned with the trigger's inline-start (right) edge", async () => {
      document.documentElement.dir = 'rtl';
      try {
        const el = await placed('100px', 0, 'rtl');
        const [t, l] = [rect(part(el, 'trigger')), rect(part(el, 'listbox'))];
        await expect(Math.round(t.right - l.right)).to.equal(0);
      } finally {
        document.documentElement.removeAttribute('dir');
      }
    });

    it('focus-visible: an outline in the focus ring tokens on the trigger; none after a click', async () => {
      const el = await placed('100px');
      el.hide();
      await el.updateComplete;
      await click(part(el, 'trigger'));
      await click(part(el, 'trigger')); // opens, then closes; focus stays from the pointer
      await expect([focusOf(el), styleOf(el, 'trigger').outlineStyle]).to.deep.equal([
        'trigger',
        'none',
      ]);
      const input = document.createElement('input');
      el.before(input);
      input.focus();
      await sendKeys({ press: 'Tab' });
      const t = styleOf(el, 'trigger');
      await expect([focusOf(el), t.outlineStyle, t.outlineColor, t.outlineWidth]).to.deep.equal([
        'trigger',
        'solid',
        'rgb(31, 95, 191)',
        '2px',
      ]);
      input.remove();
    });

    it('disabled: disabled colors on the trigger and the label', async () => {
      const el = await placed('100px');
      el.disabled = true;
      await el.updateComplete;
      const t = styleOf(el, 'trigger');
      await expect([
        t.backgroundColor,
        t.color,
        t.borderTopColor,
        styleOf(el, 'label').color,
      ]).to.deep.equal([
        'rgb(233, 233, 236)',
        'rgb(98, 101, 108)',
        'rgb(98, 101, 108)',
        'rgb(98, 101, 108)',
      ]);
    });

    it('the committed option shows a check mark that is not text (empty alternative)', async () => {
      const el = await placed('100px');
      const after = getComputedStyle(part(el, 'option-selected'), '::after').content;
      await expect(after.startsWith('"✓"')).to.equal(true);
      await expect(after.includes('/')).to.equal(true);
    });

    it('with no label at all, the label takes no space', async () => {
      const el = await fixture<StaSelect>(html`
        <sta-select aria-label="Size"><sta-option>S</sta-option></sta-select>
      `);
      await expect(styleOf(el, 'label').display).to.equal('none');
    });

    it('RTL: the icon sits at inline-end, so it mirrors to the left of the value', async () => {
      const ltr = await placed('100px');
      const rtl = await placed('200px', 0, 'rtl');
      const side = (el: StaSelect) =>
        rect(part(el, 'icon')).left > rect(part(el, 'value')).left ? 'right' : 'left';
      await expect([side(ltr), side(rtl)]).to.deep.equal(['right', 'left']);
    });

    it('reduced motion: no transitions or animations', async () => {
      await emulateMedia({ reducedMotion: 'reduce' });
      const el = await placed('100px');
      for (const name of ['trigger', 'listbox', 'option']) {
        const cs = styleOf(el, name);
        await expect([cs.transitionDuration, cs.animationName]).to.deep.equal(['0s', 'none']);
      }
    });

    it('forced colors: active and selected options stay distinguishable', async () => {
      const supported = await emulateMedia({ forcedColors: 'active' }).then(
        () => true,
        () => false,
      );
      if (!supported || !matchMedia('(forced-colors: active)').matches) return;
      const el = await placed('100px');
      await press(el, 'Home'); // active: S; selected (the value): M
      const active = getComputedStyle(part(el, 'option-active'));
      const selected = part(el, 'option-selected');
      const selectedStyle = getComputedStyle(selected);
      const plainBg = getComputedStyle(part(el, 'listbox')).backgroundColor;
      await expect([
        active.backgroundColor !== plainBg, // active: Highlight fill
        selectedStyle.backgroundColor !== active.backgroundColor, // selected, not active: no Highlight...
        getComputedStyle(selected, '::after').content.startsWith('"✓"'), // ...and a check mark
        getComputedStyle(selected, '::after').color === selectedStyle.color, // in currentColor
      ]).to.deep.equal([true, true, true, true]);
    });

    it('forced colors: system colors for borders and the active option; no shadow', async () => {
      const supported = await emulateMedia({ forcedColors: 'active' }).then(
        () => true,
        () => false,
      );
      if (!supported || !matchMedia('(forced-colors: active)').matches) return;
      const el = await placed('100px');
      const l = styleOf(el, 'listbox');
      const a = getComputedStyle(part(el, 'option-active'));
      const probe = document.createElement('div');
      document.body.append(probe);
      const sys = (c: string) => {
        probe.style.color = c;
        return getComputedStyle(probe).color;
      };
      const expected = [sys('CanvasText'), sys('Highlight'), sys('HighlightText')];
      probe.remove();
      await expect([l.boxShadow, l.borderTopColor, a.backgroundColor, a.color]).to.deep.equal([
        'none',
        ...expected,
      ]);
    });
  });
});

/**
 * Runs `check` in the first animation frame after the caller inserted an element, which is
 * before the first paint: slot content read from `slotchange` must be right by then (the
 * slotchange audit, 2026-11-29; the dialog base's same-task bug).
 */
function beforeFirstPaint<T>(check: () => T): Promise<T> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve(check())));
}

describe('sta-select inserted and painted (slotchange audit)', () => {
  it('shows its label and value in the first paint', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML =
      '<sta-select><span slot="label">Fruit</span><sta-option>Apple</sta-option><sta-option>Pear</sta-option></sta-select>';
    const el = wrapper.querySelector('sta-select')!;
    const state = await beforeFirstPaint(() => {
      const label = el.shadowRoot!.querySelector<HTMLElement>('[part="label"]')!;
      const value = el.shadowRoot!.querySelector('[part="value"]')!.textContent.trim();
      return `${String(label.hidden)},${el.value},${value}`;
    });
    await expect(state).to.equal('false,Apple,Apple');
  });
});

describe('sta-select read right after insertion (slotchange audit)', () => {
  it('has its value and selected index synchronously after the markup is inserted', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML =
      '<sta-select><sta-option>Apple</sta-option><sta-option selected>Pear</sta-option></sta-select>';
    const el = wrapper.querySelector('sta-select')!;
    await expect(el.value).to.equal('Pear');
  });
});

// Field parity (field-parity.spec.md), Stage 3: the shared field API is present. Behavior is
// tested from Stage 4 on.
describe('sta-select field parity: API', () => {
  it('has hint, error, and readonly, with their defaults', async () => {
    const el = await fixture<StaSelect>(html`<sta-select></sta-select>`);
    await expect(el.hint === undefined).to.equal(true);
    await expect(el.error).to.equal('');
    await expect(el.readOnly).to.equal(false);
    await expect(el.hasAttribute('error')).to.equal(false);
  });

  it('reads them from attributes; error and readonly reflect, hint does not', async () => {
    const el = await fixture<StaSelect>(
      html`<sta-select hint="Help" error="Wrong" readonly></sta-select>`,
    );
    await expect(el.hint).to.equal('Help');
    await expect(el.error).to.equal('Wrong');
    await expect(el.readOnly).to.equal(true);
    el.hint = 'Other';
    el.error = '';
    el.readOnly = false;
    await el.updateComplete;
    await expect(el.getAttribute('hint')).to.equal('Help');
    await expect(el.hasAttribute('error')).to.equal(false);
    await expect(el.hasAttribute('readonly')).to.equal(false);
  });
});

// Field parity (field-parity.spec.md), Stage 4: name, description, invalid, and read-only.
const fpFlat = (node: Node): string => {
  if (node instanceof HTMLSlotElement) {
    const assigned = node.assignedNodes();
    return (assigned.length ? assigned : [...node.childNodes]).map(fpFlat).join('');
  }
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  return [...node.childNodes].map(fpFlat).join('');
};
const fpTexts = (els: readonly Element[] | null | undefined): string =>
  (els ?? []).map((e) => fpFlat(e).replace(/\s+/g, ' ').trim()).join(' | ');

describe('sta-select field parity: semantics', () => {
  it('Description: the hint, then the error; nothing without them', async () => {
    const el = await fixture<StaSelect>(
      html`<sta-select label="Fruit"><sta-option>Apple</sta-option></sta-select>`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="trigger"]')!;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('');
    el.hint = 'Help text';
    await el.updateComplete;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('Help text');
    el.error = 'Something is wrong';
    await el.updateComplete;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('Help text | Something is wrong');
  });

  it('The hint slot wins over the attribute and describes the control', async () => {
    const el = await fixture<StaSelect>(
      html`<sta-select label="Fruit" hint="Plain"
        ><sta-option>Apple</sta-option
        ><span slot="hint">Rich <a href="#x">hint</a></span></sta-select
      >`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="trigger"]')!;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('Rich hint');
  });

  it('Invalid: false until there is an error, then true; the user-invalid state follows', async () => {
    const el = await fixture<StaSelect>(
      html`<sta-select label="Fruit"><sta-option>Apple</sta-option></sta-select>`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="trigger"]')!;
    await expect(t.getAttribute('aria-invalid')).to.equal('false');
    await expect(el.matches(':state(user-invalid)')).to.equal(false);
    el.error = 'Something is wrong';
    await el.updateComplete;
    await expect(t.getAttribute('aria-invalid')).to.equal('true');
    await expect(el.matches(':state(user-invalid)')).to.equal(true);
  });

  it('The error is shown with its icon, and hidden without one', async () => {
    const el = await fixture<StaSelect>(
      html`<sta-select label="Fruit"><sta-option>Apple</sta-option></sta-select>`,
    );
    const error = el.shadowRoot!.querySelector<HTMLElement>('[part="error"]')!;
    await expect(error.hidden).to.equal(true);
    el.error = 'Something is wrong';
    await el.updateComplete;
    await expect([error.hidden, error.textContent?.trim()]).to.deep.equal([
      false,
      'Something is wrong',
    ]);
    await expect(error.querySelector('[part="error-icon"]')?.getAttribute('aria-hidden')).to.equal(
      'true',
    );
  });

  it('axe: with a hint and an error', async () => {
    const el = await fixture<StaSelect>(
      html`<sta-select label="Fruit" hint="Help text" error="Something is wrong"
        ><sta-option>Apple</sta-option></sta-select
      >`,
    );
    await expect(el).to.be.accessible();
  });

  it('Read-only: aria-readonly on the role element; none while disabled (decision G)', async () => {
    const el = await fixture<StaSelect>(
      html`<sta-select label="Fruit" readonly><sta-option>Apple</sta-option></sta-select>`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="trigger"]')!;
    await expect(t.getAttribute('aria-readonly')).to.equal('true');
    el.disabled = true;
    await el.updateComplete;
    await expect(t.getAttribute('aria-readonly') === null).to.equal(true);
    el.disabled = false;
    el.readOnly = false;
    await el.updateComplete;
    await expect(t.getAttribute('aria-readonly') === null).to.equal(true);
  });

  it('axe: read-only, with a hint', async () => {
    const el = await fixture<StaSelect>(
      html`<sta-select label="Fruit" hint="Set by your plan." readonly
        ><sta-option>Apple</sta-option></sta-select
      >`,
    );
    await expect(el).to.be.accessible();
  });
});

// Field parity (field-parity.spec.md), Stage 5: read-only keys and clicks.
const fpCount = (el: HTMLElement, names: string[]): (() => string) => {
  const seen: string[] = [];
  for (const name of names) el.addEventListener(name, () => seen.push(name));
  return () => seen.join();
};
const fpTabParity = async (make: (readOnly: boolean) => TemplateResult): Promise<string[]> => {
  const results: string[] = [];
  for (const readOnly of [false, true]) {
    const wrap = await fixture<HTMLElement>(
      html`<div><input aria-label="Before" />${make(readOnly)}</div>`,
    );
    wrap.querySelector('input')!.focus();
    await sendKeys({ press: 'Tab' });
    const active = document.activeElement;
    results.push(active === wrap.querySelector('input') ? 'before' : (active?.localName ?? 'none'));
    wrap.remove();
  }
  return results;
};

describe('sta-select field parity: read-only keys and clicks', () => {
  const readOnly = () =>
    fixture<StaSelect>(
      html`<sta-select label="Fruit" readonly>
        <sta-option value="apple">Apple</sta-option>
        <sta-option value="banana" selected>Banana</sta-option>
        <sta-option value="cherry">Cherry</sta-option>
      </sta-select>`,
    );
  const watched = ['sta-before-open', 'sta-open', 'input', 'change'];

  for (const key of ['Enter', 'Space', 'Alt+ArrowDown', 'ArrowUp', 'ArrowDown', 'Home', 'End']) {
    it(`${key}: nothing; the list stays closed`, async () => {
      const el = await readOnly();
      const events = fpCount(el, watched);
      el.focus();
      await sendKeys({ press: key });
      await el.updateComplete;
      await expect([el.open, el.value, events()]).to.deep.equal([false, 'banana', '']);
    });
  }

  it('Printable characters: nothing (no type-ahead selection)', async () => {
    const el = await readOnly();
    const events = fpCount(el, watched);
    el.focus();
    await sendKeys({ type: 'ch' });
    await el.updateComplete;
    await expect([el.open, el.value, events()]).to.deep.equal([false, 'banana', '']);
  });

  it('A click on the select does not open it; nor do show(), toggle(), or open = true', async () => {
    const el = await readOnly();
    const events = fpCount(el, watched);
    el.shadowRoot!.querySelector<HTMLElement>('[part="trigger"]')!.click();
    await el.updateComplete;
    el.show();
    await expect(el.toggle()).to.equal(false);
    el.open = true;
    await el.updateComplete;
    await expect([el.open, events()]).to.deep.equal([false, '']);
  });

  it('Becoming read-only while open closes the list without events', async () => {
    const el = await readOnly();
    el.readOnly = false;
    el.show();
    await el.updateComplete;
    const events = fpCount(el, watched);
    el.readOnly = true;
    await el.updateComplete;
    await expect([el.open, events()]).to.deep.equal([false, '']);
  });

  it('Tab, Shift + Tab: a read-only select is a Tab stop exactly as an editable one', async () => {
    const [editable, ro] = await fpTabParity(
      (r) =>
        html`<sta-select label="Fruit" ?readonly=${r}
          ><sta-option value="a">A</sta-option></sta-select
        >`,
    );
    await expect(ro).to.equal(editable);
  });
});

describe('sta-select field parity: styling', () => {
  before(async () => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/tokens/tokens.css';
    const loaded = new Promise((r) => link.addEventListener('load', r));
    document.head.append(link);
    await loaded;
    const still = document.createElement('style');
    still.textContent =
      ':root { --sta-motion-duration-short: 0s; --sta-motion-duration-medium: 0s; }';
    document.head.append(still);
  });

  afterEach(async () => {
    await emulateMedia({ forcedColors: 'none' }).catch(() => undefined);
    await sendMouse({ type: 'move', position: [0, 0] });
  });

  const INNER =
    '<sta-option value="a" selected>Apple</sta-option><sta-option value="b">Banana</sta-option>';
  /** Renders the control inside a box with the given theme and direction; returns the control. */
  const make = async (attrs: string, theme = 'light', dir = 'ltr', inner = INNER) => {
    const box = await fixture<HTMLElement>(
      `<div data-sta-theme="${theme}" dir="${dir}" style="background: var(--sta-color-surface)"><sta-select label="Field" ${attrs}>${inner}</sta-select></div>`,
    );
    const el = box.querySelector<StaSelect>('sta-select')!;
    await el.updateComplete;
    return el;
  };
  const partOf = (el: Element, p: string) =>
    el.shadowRoot!.querySelector<HTMLElement>(`[part="${p}"]`)!;
  const cs = (e: Element) => getComputedStyle(e);
  /** A color value resolved where `el` is, so theme tokens apply. */
  const resolve = (el: Element, value: string) => {
    const probe = document.createElement('span');
    probe.style.color = value;
    el.parentElement!.append(probe);
    const out = cs(probe).color;
    probe.remove();
    return out;
  };
  const lum = (color: string) => {
    const [r, g, b] = (color.match(/[\d.]+/g) ?? []).slice(0, 3).map((v) => {
      const x = Number(v) / 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const showError = async (el: StaSelect) => {
    (el as unknown as { checkValidity(): boolean }).checkValidity();
    await el.updateComplete;
  };

  for (const theme of ['light', 'dark']) {
    it(`hint: subtle text at 4.5:1 or more on the surface (${theme})`, async () => {
      const el = await make('hint="Help text"', theme);
      const hint = partOf(el, 'hint');
      await expect(cs(hint).color).to.equal(resolve(el, 'var(--sta-color-text-subtle)'));
      await expect(
        contrast(cs(hint).color, resolve(el, 'var(--sta-color-surface)')) >= 4.5,
      ).to.equal(true);
    });
  }

  it("hint: the page's type size, not smaller (visual spec, open item 3)", async () => {
    const el = await make('hint="Help text"');
    await expect(cs(partOf(el, 'hint')).fontSize).to.equal(cs(el.parentElement!).fontSize);
  });

  it('hint: --sta-select-hint-fg themes it; disabled uses the disabled text color', async () => {
    const el = await make('hint="Help text" style="--sta-select-hint-fg: rgb(1, 2, 3)"');
    await expect(cs(partOf(el, 'hint')).color).to.equal('rgb(1, 2, 3)');
    const off = await make('hint="Help text" disabled');
    await expect(cs(partOf(off, 'hint')).color).to.equal(
      resolve(off, 'var(--sta-color-disabled-fg)'),
    );
  });

  for (const theme of ['light', 'dark']) {
    it(`error: danger text with a 16px icon on its first line, 4.5:1 or more (${theme})`, async () => {
      const el = await make('error="Wrong"', theme);
      const error = partOf(el, 'error');
      await expect(cs(error).display).to.equal('flex');
      await expect(cs(error).color).to.equal(resolve(el, 'var(--sta-color-danger-icon)'));
      await expect(
        contrast(cs(error).color, resolve(el, 'var(--sta-color-surface)')) >= 4.5,
      ).to.equal(true);
      const icon = partOf(el, 'error-icon').querySelector('svg')!;
      await expect(Math.round(icon.getBoundingClientRect().width)).to.equal(16);
      await expect(icon.getBoundingClientRect().top >= error.getBoundingClientRect().top).to.equal(
        true,
      );
    });
  }

  it('error: hidden while there is none; --sta-select-error-fg themes it', async () => {
    const none = await make('');
    await expect(cs(partOf(none, 'error')).display).to.equal('none');
    const el = await make('error="Wrong" style="--sta-select-error-fg: rgb(1, 2, 3)"');
    await expect(cs(partOf(el, 'error')).color).to.equal('rgb(1, 2, 3)');
  });

  it('error: the icon comes first in reading order, at inline-start in right-to-left too', async () => {
    const el = await make('error="Wrong"', 'light', 'rtl');
    const icon = partOf(el, 'error-icon').getBoundingClientRect();
    const text =
      partOf(el, 'error').querySelector('[data-text]')?.getBoundingClientRect() ??
      partOf(el, 'error').lastElementChild!.getBoundingClientRect();
    await expect(icon.left > text.left).to.equal(true);
  });

  it('forced colors: the hint and error are CanvasText', async () => {
    await emulateMedia({ forcedColors: 'active' });
    const el = await make('hint="Help" error="Wrong"');
    await expect(cs(partOf(el, 'error')).color).to.equal(resolve(el, 'CanvasText'));
    await expect(cs(partOf(el, 'hint')).color).to.equal(resolve(el, 'CanvasText'));
  });

  it('narrow: a long hint and error wrap inside a 200px container; nothing overflows', async () => {
    const long = 'A long message that has to wrap over several lines in a narrow column';
    const el = await make(`hint="${long}" error="${long}"`);
    el.parentElement!.style.inlineSize = '200px';
    await frames();
    for (const p of ['hint', 'error']) {
      const r = partOf(el, p).getBoundingClientRect();
      await expect(r.right <= el.parentElement!.getBoundingClientRect().right + 0.5).to.equal(true);
      await expect(r.height > 30).to.equal(true);
    }
  });

  for (const theme of ['light', 'dark']) {
    it(`user-invalid: a danger edge on [part="trigger"], 3:1 or more (${theme})`, async () => {
      const el = await make('error="Wrong"', theme);
      const plain = cs(partOf(await make('', theme), 'trigger')).borderTopColor;
      await showError(el);
      const edge = cs(partOf(el, 'trigger')).borderTopColor;
      await expect([el.matches(':state(user-invalid)'), edge !== plain]).to.deep.equal([
        true,
        true,
      ]);
      await expect(edge).to.equal(resolve(el, 'var(--sta-color-danger-border)'));
      await expect(contrast(edge, resolve(el, 'var(--sta-color-surface)')) >= 3).to.equal(true);
    });
  }

  it('user-invalid: --sta-select-border-color-invalid themes the edge; CanvasText in forced colors', async () => {
    const el = await make('error="Wrong" style="--sta-select-border-color-invalid: rgb(1, 2, 3)"');
    await showError(el);
    await expect(cs(partOf(el, 'trigger')).borderTopColor).to.equal('rgb(1, 2, 3)');
    await emulateMedia({ forcedColors: 'active' });
    const fc = await make('error="Wrong"');
    await showError(fc);
    await expect(cs(partOf(fc, 'trigger')).borderTopColor).to.equal(resolve(fc, 'CanvasText'));
  });

  for (const theme of ['light', 'dark']) {
    it(`read-only: a raised fill on [part="trigger"] with a 3:1 edge (${theme})`, async () => {
      const el = await make('readonly', theme);
      const fill = partOf(el, 'trigger');
      await expect(cs(fill).backgroundColor).to.equal(
        resolve(el, 'var(--sta-color-surface-raised)'),
      );
      await expect(contrast(cs(fill).borderTopColor, cs(fill).backgroundColor) >= 3).to.equal(true);
    });
  }

  it('read-only: --sta-select-bg-readonly themes it; Canvas in forced colors', async () => {
    const el = await make('readonly style="--sta-select-bg-readonly: rgb(1, 2, 3)"');
    await expect(cs(partOf(el, 'trigger')).backgroundColor).to.equal('rgb(1, 2, 3)');
    await emulateMedia({ forcedColors: 'active' });
    const fc = await make('readonly');
    await expect(cs(partOf(fc, 'trigger')).backgroundColor).to.equal(resolve(fc, 'Canvas'));
  });

  it('read-only: disabled wins, so it looks exactly as a disabled control', async () => {
    const both = await make('readonly disabled');
    const off = await make('disabled');
    await expect(cs(partOf(both, 'trigger')).backgroundColor).to.equal(
      cs(partOf(off, 'trigger')).backgroundColor,
    );
    await expect(cs(partOf(both, 'trigger')).borderTopColor).to.equal(
      cs(partOf(off, 'trigger')).borderTopColor,
    );
  });

  it('read-only: no hover change, and the default cursor', async () => {
    const el = await make('readonly');
    const fill = partOf(el, 'trigger');
    const before = [cs(fill).backgroundColor, cs(fill).borderTopColor].join();
    const r = fill.getBoundingClientRect();
    await sendMouse({
      type: 'move',
      position: [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)],
    });
    await frames();
    await expect([cs(fill).backgroundColor, cs(fill).borderTopColor].join()).to.equal(before);
    await expect(cs(fill).cursor).to.equal('default');
  });

  it('read-only: no chevron (open item 2); a disabled read-only select keeps it', async () => {
    const el = await make('readonly');
    await expect(cs(partOf(el, 'icon')).display).to.equal('none');
    const both = await make('readonly disabled');
    await expect(cs(partOf(both, 'icon')).display !== 'none').to.equal(true);
  });
});

// Field parity (field-parity.spec.md), Stage 7: forms, events, the tooltip, and axe in every state.
describe('sta-select field parity: forms, events, and every state', () => {
  const internalsOf = (el: Element): ElementInternals =>
    (el as unknown as { internals: ElementInternals }).internals;
  const inForm = async (
    attrs: string,
    inner = '<sta-option value="" selected>Choose</sta-option><sta-option value="a">Apple</sta-option>',
    theme = 'light',
  ) => {
    const form = await fixture<HTMLFormElement>(
      `<form data-sta-theme="${theme}" style="background: var(--sta-color-surface); color: var(--sta-color-text)"><sta-select label="Field" ${attrs}>${inner}</sta-select></form>`,
    );
    const el = form.querySelector<StaSelect>('sta-select')!;
    await el.updateComplete;
    return { form, el };
  };
  const errorText = (el: StaSelect) =>
    el.shadowRoot!.querySelector<HTMLElement>('[part="error"]')!.hidden
      ? ''
      : el.shadowRoot!.querySelector('[part="error"]')!.textContent.trim();

  it('custom validity: shown after a failed check; a form reset hides it and clears invalid', async () => {
    const { form, el } = await inForm('');
    el.setCustomValidity('Not allowed');
    await el.updateComplete;
    await expect(errorText(el)).to.equal('');
    await expect(form.checkValidity()).to.equal(false);
    await el.updateComplete;
    await expect([
      errorText(el),
      el.matches(':state(user-invalid)'),
      internalsOf(el).ariaInvalid,
    ]).to.deep.equal(['Not allowed', true, 'true']);
    form.reset();
    await el.updateComplete;
    await expect([
      errorText(el),
      el.matches(':state(user-invalid)'),
      internalsOf(el).ariaInvalid,
    ]).to.deep.equal(['', false, 'false']);
  });

  it("an error from the attribute wins over the browser's message and stays after a reset", async () => {
    const { form, el } = await inForm('error="From the page"');
    el.setCustomValidity('Not allowed');
    form.checkValidity();
    await el.updateComplete;
    await expect(errorText(el)).to.equal('From the page');
    form.reset();
    await el.updateComplete;
    await expect(errorText(el)).to.equal('From the page');
  });

  it('code changes to hint, error, and readonly fire no events', async () => {
    const { el } = await inForm('');
    const seen: string[] = [];
    for (const name of ['input', 'change', 'invalid'])
      el.addEventListener(name, () => seen.push(name));
    el.hint = 'Help';
    el.error = 'Wrong';
    el.readOnly = true;
    await el.updateComplete;
    el.error = '';
    await el.updateComplete;
    await expect(seen.join()).to.equal('');
  });

  it('Invalid on the host: internals.ariaInvalid mirrors the role element', async () => {
    const { el } = await inForm('');
    await expect([
      el.shadowRoot!.querySelector('[part="trigger"]')!.getAttribute('aria-invalid'),
      internalsOf(el).ariaInvalid,
    ]).to.deep.equal(['false', 'false']);
    el.error = 'Wrong';
    await el.updateComplete;
    await expect([
      el.shadowRoot!.querySelector('[part="trigger"]')!.getAttribute('aria-invalid'),
      internalsOf(el).ariaInvalid,
    ]).to.deep.equal(['true', 'true']);
  });

  it('read-only: the value is still submitted (decision G)', async () => {
    const { form } = await inForm(
      'name="n" readonly',
      '<sta-option value="">Choose</sta-option><sta-option value="a" selected>Apple</sta-option>',
    );
    await expect(new FormData(form).get('n')).to.equal('a');
  });

  it('read-only: barred from validation, so required with no value is valid; editable, it is not', async () => {
    const { form, el } = await inForm('name="n" required readonly');
    let invalid = 0;
    el.addEventListener('invalid', () => invalid++);
    await expect([el.checkValidity(), form.checkValidity(), invalid]).to.deep.equal([
      true,
      true,
      0,
    ]);
    el.readOnly = false;
    await el.updateComplete;
    await expect([el.checkValidity(), invalid]).to.deep.equal([false, 1]);
  });

  it('axe: read-only with a value, and read-only while disabled', async () => {
    const { form } = await inForm(
      'readonly hint="Set by admin." ',
      '<sta-option value="">Choose</sta-option><sta-option value="a" selected>Apple</sta-option>',
    );
    await expect(form).to.be.accessible();
    const both = await inForm(
      'readonly disabled hint="Set by admin." ',
      '<sta-option value="">Choose</sta-option><sta-option value="a" selected>Apple</sta-option>',
    );
    await expect(both.form).to.be.accessible();
  });

  it('axe: dark theme with a hint and a shown error', async () => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/tokens/tokens.css';
    const loaded = new Promise((r) => link.addEventListener('load', r));
    document.head.append(link);
    await loaded;
    const { form } = await inForm('hint="Help text" error="Something is wrong"', undefined, 'dark');
    await expect(form).to.be.accessible();
    link.remove();
  });

  it('Description with a tooltip: the hint, then the error, then the tooltip', async () => {
    await import('../tooltip/tooltip.js');
    const wrap = await fixture<HTMLElement>(
      `<div><sta-select id="fp-t" label="Field" hint="Help text" error="Wrong"><sta-option value="">Choose</sta-option><sta-option value="a" selected>Apple</sta-option></sta-select><sta-tooltip for="fp-t">Tip text</sta-tooltip></div>`,
    );
    const el = wrap.querySelector<StaSelect>('sta-select')!;
    await el.updateComplete;
    await wrap.querySelector<HTMLElement & { updateComplete: Promise<unknown> }>('sta-tooltip')!
      .updateComplete;
    await expect(
      fpTexts(
        el.shadowRoot!.querySelector<HTMLElement>('[part="trigger"]')!.ariaDescribedByElements,
      ),
    ).to.equal('Help text | Wrong | Tip text');
  });
});

describe('sta-select motion (2026-12-14)', () => {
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

  // Earlier blocks in this file load the token sheet and leave motion at 0s; this block needs
  // the real durations.
  let stills: HTMLStyleElement[] = [];
  before(async () => {
    if (!document.querySelector('link[href="/src/tokens/tokens.css"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = '/src/tokens/tokens.css';
      const loaded = new Promise((resolve) => link.addEventListener('load', resolve));
      document.head.append(link);
      await loaded;
    }
    stills = [...document.querySelectorAll('style')].filter((s) =>
      s.textContent?.includes('--sta-motion-duration-short: 0s'),
    );
    for (const s of stills) s.disabled = true;
  });
  after(() => {
    for (const s of stills) s.disabled = false;
  });

  it('fades and scales in as it opens, and out as it closes where the engine can', async () => {
    try {
      const el = await fixture<StaSelect>(
        html`<sta-select label="Size"
          ><sta-option value="s">Small</sta-option
          ><sta-option value="m">Medium</sta-option></sta-select
        >`,
      );
      const part = el.shadowRoot!.querySelector('[part="listbox"]')!;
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
      /* nothing to restore */
    }
  });

  it('reduced motion: nothing moves', async () => {
    try {
      await emulateMedia({ reducedMotion: 'reduce' });
      const el = await fixture<StaSelect>(
        html`<sta-select label="Size"
          ><sta-option value="s">Small</sta-option
          ><sta-option value="m">Medium</sta-option></sta-select
        >`,
      );
      const part = el.shadowRoot!.querySelector('[part="listbox"]')!;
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
    }
  });
});
