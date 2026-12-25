import { html, type TemplateResult } from 'lit';
import { expect, fixture } from '@open-wc/testing';
import { emulateMedia, resetMouse, sendKeys, sendMouse } from '@web/test-runner-commands';
import { StaListbox, StaOption, StaOptionGroup } from './listbox.js';
import '../tooltip/tooltip.js';
import '../toolbar/toolbar.js';
import '../button/button.js';

/** Renders markup in a wrapper and returns its first listbox, rendered. */
async function listbox(markup: string): Promise<StaListbox> {
  const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
  wrapper.innerHTML = markup;
  const el = wrapper.querySelector('sta-listbox')!;
  await el.updateComplete;
  return el;
}

const part = (el: StaListbox, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`)!;
const parts = (el: StaListbox, name: string) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>(`[part~="${name}"]`),
];
const values = (options: readonly StaOption[]) => options.map((o) => o.value).join();
const internalsOf = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
/** The text of the elements an IDREF list names, in the same shadow root. */
const idrefText = (el: StaListbox, ids: string | null) =>
  (ids ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => el.shadowRoot!.getElementById(id)?.textContent?.trim() ?? '')
    .join(' ');

const GROUPED = `<sta-listbox label="Toppings" name="toppings" multiple>
  <sta-option value="ch">Cheese</sta-option>
  <sta-option-group label="Vegetables">
    <sta-option value="pep" selected>Peppers</sta-option>
    <sta-option value="oni">Onions</sta-option>
  </sta-option-group>
  <sta-option-group label="Meat">
    <sta-option value="ham" selected>Ham</sta-option>
    <sta-option value="sal" disabled>Salami</sta-option>
  </sta-option-group>
</sta-listbox>`;

/** A single-selection listbox with a label slot and a disabled option. */
const fruits = (attrs = '') =>
  listbox(`<sta-listbox name="fruit" ${attrs}>
  <span slot="label">Fruit</span>
  <sta-option value="apple">Apple</sta-option>
  <sta-option value="banana" selected>Banana</sta-option>
  <sta-option value="cherry" disabled>Cherry</sta-option>
  <sta-option value="date">Date</sta-option>
</sta-listbox>`);

// Sizes come from tokens (the check mark, and later the options): load them for the whole file
// (CLAUDE.md section 5, testing row).
before(async () => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/src/tokens/tokens.css';
  const loaded = new Promise((resolve) => link.addEventListener('load', resolve));
  document.head.append(link);
  await loaded;
});

describe('sta-listbox', () => {
  it('registers, renders its base, finds options in groups, and reads the selection', async () => {
    const el = await listbox(GROUPED);
    await expect(customElements.get('sta-listbox') === StaListbox).to.equal(true);
    await expect(customElements.get('sta-option-group') === StaOptionGroup).to.equal(true);
    await expect(customElements.get('sta-option') === StaOption).to.equal(true);
    await expect(el.shadowRoot!.querySelector('[part="base"]') !== null).to.equal(true);
    await expect(values(el.options)).to.equal('ch,pep,oni,ham,sal');
    await expect(values(el.selectedOptions)).to.equal('pep,ham');
    await expect(el.value).to.equal('pep');
    await expect(el.multiple).to.equal(true);
    await expect(el.activation).to.equal('automatic');
    await expect(el.required).to.equal(false);
    await expect(el.hideLabel).to.equal(false);

    el.value = 'oni';
    await expect(values(el.selectedOptions)).to.equal('oni');
    el.selectAll();
    await expect(values(el.selectedOptions)).to.equal('ch,pep,oni,ham');
    el.deselectAll();
    await expect(el.value).to.equal('');
  });

  describe('axe', () => {
    it('passes axe: single, multiple with groups, disabled, required and user-invalid, hide-label, label attribute, empty', async () => {
      const cases: [string, () => Promise<StaListbox>][] = [
        ['single, label slot, a disabled option', () => fruits()],
        ['multiple with groups', () => listbox(GROUPED)],
        ['disabled', () => fruits('disabled')],
        ['required, nothing selected', () => fruits('required')],
        ['hide-label', () => fruits('hide-label')],
        ['label attribute', () => listbox(GROUPED.replace(' multiple', ''))],
        ['no options', () => listbox('<sta-listbox label="Empty"></sta-listbox>')],
      ];
      for (const [name, make] of cases) {
        const el = await make();
        if (name.startsWith('required')) {
          el.value = '';
          el.reportValidity();
          await el.updateComplete;
        }
        await expect(el.parentElement, name).to.be.accessible();
      }
    });
  });

  // One test per row of the spec's "Roles, states, and properties" table.
  describe('roles, states, and properties table', () => {
    it('Listbox: role listbox on a shadow div with tabindex 0, the only focusable shadow element', async () => {
      const el = await fruits();
      const lb = part(el, 'listbox');
      await expect(lb.getAttribute('role')).to.equal('listbox');
      await expect(lb.getAttribute('tabindex')).to.equal('0');
      const focusable = el.shadowRoot!.querySelectorAll('[tabindex="0"]');
      await expect(focusable.length).to.equal(1);
    });

    it('Name: aria-labelledby to the shadow label, from the label slot (which wins) or the label attribute', async () => {
      const slotted = await fruits('label="Ignored"');
      const lb = part(slotted, 'listbox');
      await expect(lb.getAttribute('aria-labelledby')).to.equal('label');
      const slot = part(slotted, 'label').querySelector('slot')!;
      await expect(
        slot
          .assignedNodes()
          .map((n) => n.textContent)
          .join(),
      ).to.equal('Fruit');

      const attr = await listbox(GROUPED);
      await expect(idrefText(attr, part(attr, 'listbox').getAttribute('aria-labelledby'))).to.equal(
        'Toppings',
      );
      attr.label = 'Pizza toppings';
      await attr.updateComplete;
      await expect(part(attr, 'label').textContent.trim()).to.equal('Pizza toppings');
    });

    it('Name: hide-label keeps the label as the name; no label leaves the label hidden and unreferenced', async () => {
      const hidden = await fruits('hide-label');
      await expect(part(hidden, 'listbox').getAttribute('aria-labelledby')).to.equal('label');
      const none = await listbox('<sta-listbox><sta-option>A</sta-option></sta-listbox>');
      await expect(part(none, 'listbox').hasAttribute('aria-labelledby')).to.equal(false);
      await expect(part(none, 'label').hidden).to.equal(true);
    });

    it('Multiple selection: aria-multiselectable only with multiple, following the property', async () => {
      const el = await listbox(GROUPED);
      await expect(part(el, 'listbox').getAttribute('aria-multiselectable')).to.equal('true');
      el.multiple = false;
      await el.updateComplete;
      await expect(part(el, 'listbox').hasAttribute('aria-multiselectable')).to.equal(false);
    });

    it('Option: one shadow option per sta-option, in order, named by its text, with same-tree ids', async () => {
      const el = await listbox(GROUPED);
      const options = parts(el, 'option');
      await expect(options.map((o) => o.getAttribute('role')).join()).to.equal(
        'option,option,option,option,option',
      );
      await expect(options.map((o) => o.textContent.trim()).join()).to.equal(
        'Cheese,Peppers,Onions,Ham,Salami',
      );
      await expect(options.map((o) => o.id).join()).to.equal(
        'option-0,option-1,option-2,option-3,option-4',
      );
    });

    it('Selected: aria-selected true or false on every option, with a check mark only on selected ones (F)', async () => {
      const el = await listbox(GROUPED);
      const options = parts(el, 'option');
      await expect(options.map((o) => o.getAttribute('aria-selected')).join()).to.equal(
        'false,true,false,true,false',
      );
      await expect(options.map((o) => o.querySelector('[part="check"]') !== null).join()).to.equal(
        'false,true,false,true,false',
      );
      await expect(parts(el, 'option-selected').length).to.equal(2);
      el.options[0].selected = true;
      await el.updateComplete;
      await expect(part(el, 'option').getAttribute('aria-selected')).to.equal('true');
    });

    it('Group: role group labeled by its visible heading, holding its options', async () => {
      const el = await listbox(GROUPED);
      const groups = parts(el, 'group');
      await expect(groups.map((g) => g.getAttribute('role')).join()).to.equal('group,group');
      await expect(
        groups.map((g) => idrefText(el, g.getAttribute('aria-labelledby'))).join(),
      ).to.equal('Vegetables,Meat');
      await expect(groups.map((g) => g.querySelectorAll('[role="option"]').length).join()).to.equal(
        '2,2',
      );
      await expect(parts(el, 'group-label').length).to.equal(2);
    });

    it('Active option: aria-activedescendant names the active option in the same tree', async () => {
      const el = await fruits();
      const lb = part(el, 'listbox');
      await expect(lb.hasAttribute('aria-activedescendant')).to.equal(false);
      (el as unknown as { activeIndex: number }).activeIndex = 1;
      el.requestUpdate();
      await el.updateComplete;
      await expect(lb.getAttribute('aria-activedescendant')).to.equal('option-1');
      await expect(
        el.shadowRoot!.getElementById('option-1')!.matches('[part~="option-active"]'),
      ).to.equal(true);
    });

    it('Disabled option: aria-disabled on the option, and on every option of a disabled group', async () => {
      const el = await listbox(GROUPED);
      const disabledOf = () => parts(el, 'option').map((o) => o.getAttribute('aria-disabled'));
      await expect(disabledOf().join()).to.equal(',,,,true');
      el.querySelector<StaOptionGroup>('sta-option-group')!.disabled = true;
      await el.querySelector<StaOptionGroup>('sta-option-group')!.updateComplete;
      await el.updateComplete;
      await expect(disabledOf().join()).to.equal(',true,true,,true');
      await expect(parts(el, 'option-disabled').length).to.equal(3);
    });

    it('Required: aria-required', async () => {
      const el = await fruits('required');
      await expect(part(el, 'listbox').getAttribute('aria-required')).to.equal('true');
      el.required = false;
      await el.updateComplete;
      await expect(part(el, 'listbox').hasAttribute('aria-required')).to.equal(false);
    });

    it('Invalid: aria-invalid false until user-invalid, on the listbox and the host internals', async () => {
      const el = await fruits('required');
      el.value = '';
      await el.updateComplete;
      await expect(el.validity.valueMissing).to.equal(true);
      await expect(part(el, 'listbox').getAttribute('aria-invalid')).to.equal('false');
      await expect(internalsOf(el).ariaInvalid).to.equal('false');
      el.reportValidity();
      await el.updateComplete;
      await expect(part(el, 'listbox').getAttribute('aria-invalid')).to.equal('true');
      await expect(internalsOf(el).ariaInvalid).to.equal('true');
    });

    it('Disabled listbox: aria-disabled and no tabindex, from the property or a disabled fieldset', async () => {
      const el = await fruits('disabled');
      await expect(part(el, 'listbox').getAttribute('aria-disabled')).to.equal('true');
      await expect(part(el, 'listbox').hasAttribute('tabindex')).to.equal(false);

      const wrapper = await fixture<HTMLFieldSetElement>(html`
        <fieldset disabled>
          <sta-listbox label="L"><sta-option>A</sta-option></sta-listbox>
        </fieldset>
      `);
      const inner = wrapper.querySelector('sta-listbox')!;
      await inner.updateComplete;
      await expect(part(inner, 'listbox').getAttribute('aria-disabled')).to.equal('true');
      wrapper.disabled = false;
      await inner.updateComplete;
      await expect(part(inner, 'listbox').getAttribute('tabindex')).to.equal('0');
    });

    it('Description: a sta-tooltip describes the listbox', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <sta-listbox id="l" label="L"><sta-option>A</sta-option></sta-listbox>
          <sta-tooltip id="tip" for="l">Pick any</sta-tooltip>
        </div>
      `);
      const el = wrapper.querySelector('sta-listbox')!;
      await el.updateComplete;
      await wrapper.querySelector('sta-tooltip')!.updateComplete;
      const target = part(el, 'listbox');
      await expect((target.ariaDescribedByElements ?? []).map((e) => e.id).join()).to.equal('tip');
    });

    it('Host semantics: never sprouts role or aria-* attributes on the host', async () => {
      const el = await fruits('required disabled multiple label="Fruit"');
      const sprouted = el.getAttributeNames().filter((n) => n === 'role' || n.startsWith('aria-'));
      await expect(sprouted.join()).to.equal('');
    });
  });

  describe('selection (decisions E, I)', () => {
    it('single: with no selected attribute nothing is selected (native size > 1)', async () => {
      const el = await listbox(
        '<sta-listbox><sta-option>A</sta-option><sta-option>B</sta-option></sta-listbox>',
      );
      await expect(el.value).to.equal('');
      await expect(el.selectedOptions.length).to.equal(0);
    });

    it('single: the last selected attribute wins; selecting an option deselects the others', async () => {
      const el = await listbox(GROUPED.replace(' multiple', ''));
      await expect(values(el.selectedOptions)).to.equal('ham');
      el.options[0].selected = true;
      await el.updateComplete;
      await expect(values(el.selectedOptions)).to.equal('ch');
      el.options[0].selected = false;
      await el.updateComplete;
      await expect(el.selectedOptions.length).to.equal(0);
    });

    it('multiple: every selected attribute counts, and option.selected leaves the others', async () => {
      const el = await listbox(GROUPED);
      el.options[2].selected = true;
      await el.updateComplete;
      await expect(values(el.selectedOptions)).to.equal('pep,oni,ham');
    });

    it('turning multiple off keeps only the last selected option', async () => {
      const el = await listbox(GROUPED);
      el.multiple = false;
      await el.updateComplete;
      await expect(values(el.selectedOptions)).to.equal('ham');
    });

    it('selectAll() skips disabled options and does nothing in single mode', async () => {
      const el = await listbox(GROUPED);
      el.querySelectorAll<StaOptionGroup>('sta-option-group')[0].disabled = true;
      el.deselectAll();
      el.selectAll();
      await expect(values(el.selectedOptions)).to.equal('ch,ham');
      const single = await fruits();
      single.selectAll();
      await expect(values(single.selectedOptions)).to.equal('banana');
    });

    it('re-renders when options or groups are added, removed, or changed', async () => {
      const el = await listbox(GROUPED);
      const texts = () =>
        parts(el, 'option')
          .map((o) => o.textContent.trim())
          .join();
      const group = el.querySelector<StaOptionGroup>('sta-option-group')!;
      const added = document.createElement('sta-option');
      added.textContent = 'Olives';
      group.append(added);
      await new Promise((r) => setTimeout(r));
      await el.updateComplete;
      await expect(texts()).to.equal('Cheese,Peppers,Onions,Olives,Ham,Salami');
      el.options[0].textContent = 'Mozzarella';
      await new Promise((r) => setTimeout(r));
      await el.updateComplete;
      await expect(texts().startsWith('Mozzarella')).to.equal(true);
      group.label = 'Veg';
      await group.updateComplete;
      await el.updateComplete;
      await expect(part(el, 'group-label').textContent.trim()).to.equal('Veg');
      group.remove();
      await new Promise((r) => setTimeout(r));
      await el.updateComplete;
      await expect(texts()).to.equal('Mozzarella,Ham,Salami');
    });
  });

  // A value set before its option exists is kept (amendment V1, as Select's): Svelte and Angular
  // set `value` before they render the options (framework-tests/).
  describe('a value set before its option exists (amendment V1)', () => {
    function addOptions(parent: Element, ...items: string[]) {
      for (const value of items) {
        const option = document.createElement('sta-option');
        option.value = value;
        option.textContent = value.toUpperCase();
        parent.append(option);
      }
    }
    const settle = async (el: StaListbox) => {
      await new Promise((r) => setTimeout(r));
      await el.updateComplete;
    };

    it('selects the option when it arrives, with no events', async () => {
      const el = await listbox('<sta-listbox label="Size" name="size"></sta-listbox>');
      let events = 0;
      el.addEventListener('input', () => events++);
      el.addEventListener('change', () => events++);
      el.value = 'm';
      await expect(el.value).to.equal('');
      addOptions(el, 's', 'm', 'l');
      await settle(el);
      await expect(values(el.selectedOptions)).to.equal('m');
      await expect(events).to.equal(0);
    });

    it('selects it when it arrives inside a group', async () => {
      const el = await listbox(
        '<sta-listbox label="Size"><sta-option-group label="Sizes"></sta-option-group></sta-listbox>',
      );
      el.value = 'l';
      addOptions(el.querySelector('sta-option-group')!, 's', 'l');
      await settle(el);
      await expect(values(el.selectedOptions)).to.equal('l');
    });

    it('is forgotten when the user, code, or a form reset chooses', async () => {
      const choices: ((el: StaListbox) => void | Promise<void>)[] = [
        async (el) => {
          // The user: focus the listbox, go to the first option, select it.
          el.focus();
          await sendKeys({ press: 'Home' });
          await sendKeys({ press: ' ' });
        },
        (el) => void (el.value = 's'),
        (el) => el.deselectAll(),
        (el) => void (el.options[1].selected = true),
      ];
      for (const replace of choices) {
        const el = await listbox('<sta-listbox label="Size"></sta-listbox>');
        el.value = 'xl';
        addOptions(el, 's', 'm');
        await settle(el);
        await replace(el);
        await settle(el);
        const before = values(el.selectedOptions);
        addOptions(el, 'xl');
        await settle(el);
        await expect(values(el.selectedOptions), replace.toString()).to.equal(before);
      }
      const form = await fixture<HTMLFormElement>(html`<form></form>`);
      form.innerHTML = '<sta-listbox label="Size" name="size"></sta-listbox>';
      const el = form.querySelector('sta-listbox')!;
      await el.updateComplete;
      el.value = 'xl';
      addOptions(el, 's');
      await settle(el);
      form.reset();
      addOptions(el, 'xl');
      await settle(el);
      await expect(values(el.selectedOptions), 'after reset').to.equal('');
    });
  });

  describe('form (decision I)', () => {
    async function inForm(markup: string) {
      const form = await fixture<HTMLFormElement>(html`<form></form>`);
      form.innerHTML = markup;
      const el = form.querySelector('sta-listbox')!;
      await el.updateComplete;
      return { form, el };
    }

    it('single: submits the selected value; nothing when none is selected', async () => {
      const { form, el } = await inForm(
        '<sta-listbox name="f"><sta-option>A</sta-option><sta-option selected>B</sta-option></sta-listbox>',
      );
      await expect(new FormData(form).getAll('f').map(String).join()).to.equal('B');
      el.value = '';
      await el.updateComplete;
      await expect(new FormData(form).has('f')).to.equal(false);
    });

    it('multiple: one entry per selected option; nothing without a name or while disabled', async () => {
      const { form, el } = await inForm(GROUPED);
      await expect(new FormData(form).getAll('toppings').map(String).join()).to.equal('pep,ham');
      el.name = '';
      await el.updateComplete;
      await expect([...new FormData(form).keys()].join()).to.equal('');
      el.name = 'toppings';
      el.disabled = true;
      await el.updateComplete;
      await expect([...new FormData(form).keys()].join()).to.equal('');
    });

    it('required: valueMissing with nothing selected, in both modes; valid once something is', async () => {
      const { el } = await inForm(GROUPED.replace('multiple', 'multiple required'));
      await expect(el.validity.valid).to.equal(true);
      el.deselectAll();
      await el.updateComplete;
      await expect(el.validity.valueMissing).to.equal(true);
      el.multiple = false;
      await el.updateComplete;
      await expect(el.validity.valueMissing).to.equal(true);
      el.value = 'ch';
      await el.updateComplete;
      await expect(el.validity.valid).to.equal(true);
    });

    it('reset restores the default selection and clears user validity', async () => {
      const { form, el } = await inForm(GROUPED.replace('multiple', 'multiple required'));
      el.deselectAll();
      await el.updateComplete;
      el.reportValidity();
      await el.updateComplete;
      await expect(part(el, 'listbox').getAttribute('aria-invalid')).to.equal('true');
      form.reset();
      await el.updateComplete;
      await expect(values(el.selectedOptions)).to.equal('pep,ham');
      await expect(part(el, 'listbox').getAttribute('aria-invalid')).to.equal('false');
    });

    it('restores a saved state: a value (single) or the values (multiple)', async () => {
      const { el } = await inForm(GROUPED);
      const data = new FormData();
      data.append('toppings', 'ch');
      data.append('toppings', 'oni');
      el.formStateRestoreCallback(data);
      await expect(values(el.selectedOptions)).to.equal('ch,oni');
      el.multiple = false;
      el.formStateRestoreCallback('ham');
      await expect(values(el.selectedOptions)).to.equal('ham');
      el.formStateRestoreCallback('nothing-has-this');
      await expect(values(el.selectedOptions)).to.equal('ham');
    });
  });
});

/** Labels of the selected options, or ∅. */
const sel = (el: StaListbox) =>
  el.selectedOptions.map((o) => o.textContent.trim()).join('+') || '∅';
/** The active option's text, or ∅. */
const act = (el: StaListbox) => {
  const id = part(el, 'listbox').getAttribute('aria-activedescendant');
  return id ? el.shadowRoot!.getElementById(id)!.textContent.trim() : '∅';
};
/** Records input / change on the host, as "i" and "c". */
function events(el: StaListbox): string[] {
  const log: string[] = [];
  el.addEventListener('input', (e) => log.push(e.composed ? 'i' : 'i!'));
  el.addEventListener('change', (e) => log.push(e.composed ? 'c!' : 'c'));
  return log;
}
/** Focuses the listbox from script, then presses each key; returns "active/selected" after each. */
async function press(el: StaListbox, keys: string[]): Promise<string> {
  if (el.shadowRoot!.activeElement !== part(el, 'listbox')) el.focus();
  await el.updateComplete;
  const out: string[] = [];
  for (const key of keys) {
    await sendKeys({ press: key });
    await el.updateComplete;
    out.push(`${act(el)}/${sel(el)}`);
  }
  return out.join(' ');
}

const FIVE = (attrs = '') => `<sta-listbox label="Fruit" name="f" ${attrs}>
  <sta-option>Apple</sta-option>
  <sta-option>Banana</sta-option>
  <sta-option disabled>Cherry</sta-option>
  <sta-option>Date</sta-option>
  <sta-option>Elderberry</sta-option>
</sta-listbox>`;

/** 25 options named "Item 1" … "Item 25", in a listbox 100px tall that scrolls. */
const MANY = (
  attrs = '',
) => `<style>sta-listbox::part(listbox) { max-block-size: 100px; overflow: auto; }</style>
<sta-listbox label="Items" ${attrs}>${Array.from(
  { length: 25 },
  (_, i) => `<sta-option>Item ${i + 1}</sta-option>`,
).join('')}</sta-listbox>`;

describe('sta-listbox keyboard', () => {
  it('Tab: one stop; enters on the selected option (single) without changing the selection', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<input id="before" aria-label="before" />${FIVE().replace(
      '<sta-option>Date',
      '<sta-option selected>Date',
    )}<input id="after" aria-label="after" />`;
    const el = wrapper.querySelector('sta-listbox')!;
    await el.updateComplete;
    wrapper.querySelector<HTMLInputElement>('#before')!.focus();
    await sendKeys({ press: 'Tab' });
    await el.updateComplete;
    await expect(`${document.activeElement === el}:${act(el)}/${sel(el)}`).to.equal(
      'true:Date/Date',
    );
    await sendKeys({ press: 'Tab' });
    await expect(document.activeElement!.id).to.equal('after');
    await sendKeys({ press: 'Shift+Tab' });
    await expect(document.activeElement === el).to.equal(true);
  });

  it('Tab: enters on the first enabled option when none is selected, without selecting it (E)', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<input id="before" aria-label="before" />${FIVE().replace(
      '<sta-option>Apple',
      '<sta-option disabled>Apple',
    )}`;
    const el = wrapper.querySelector('sta-listbox')!;
    await el.updateComplete;
    wrapper.querySelector<HTMLInputElement>('#before')!.focus();
    await sendKeys({ press: 'Tab' });
    await el.updateComplete;
    await expect(`${act(el)}/${sel(el)}`).to.equal('Banana/∅');
  });

  it('Tab (multiple): enters on the first selected option; a later entry returns there', async () => {
    const el = await listbox(GROUPED);
    await expect(await press(el, ['ArrowDown'])).to.equal('Onions/Peppers+Ham');
    el.blur();
    el.focus();
    await el.updateComplete;
    await expect(act(el)).to.equal('Peppers');
  });

  it('Down / Up (single, automatic): move and select, skip disabled, stop at the ends; input then change each time', async () => {
    const el = await listbox(FIVE());
    const log = events(el);
    await expect(await press(el, ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown'])).to.equal(
      'Banana/Banana Date/Date Elderberry/Elderberry Elderberry/Elderberry',
    );
    await expect(log.join(' ')).to.equal('i c i c i c');
    await expect(await press(el, ['ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowUp'])).to.equal(
      'Date/Date Banana/Banana Apple/Apple Apple/Apple',
    );
    await expect(log.length).to.equal(12);
  });

  it('Down / Up (single, manual): move without selecting; Space and Enter select (D)', async () => {
    const el = await listbox(FIVE('activation="manual"'));
    const log = events(el);
    await expect(await press(el, ['ArrowDown', 'ArrowDown', ' ', 'ArrowUp', 'Enter'])).to.equal(
      'Banana/∅ Date/∅ Date/Date Banana/Date Banana/Banana',
    );
    await expect(log.join(' ')).to.equal('i c i c');
  });

  it('Down / Up (multiple): move without changing the selection', async () => {
    const el = await listbox(FIVE('multiple'));
    const log = events(el);
    await expect(await press(el, ['ArrowDown', 'ArrowDown', 'ArrowUp'])).to.equal(
      'Banana/∅ Date/∅ Banana/∅',
    );
    await expect(log.length).to.equal(0);
  });

  it('Home / End: first and last enabled options (selecting them in automatic single mode)', async () => {
    const el = await listbox(
      FIVE().replace('<sta-option>Elderberry', '<sta-option disabled>Elderberry'),
    );
    await expect(await press(el, ['End', 'Home'])).to.equal('Date/Date Apple/Apple');
    const multi = await listbox(FIVE('multiple'));
    await expect(await press(multi, ['End', 'Home'])).to.equal('Elderberry/∅ Apple/∅');
  });

  it('Page Down / Page Up: 10 options, clamped to the ends; the active option is scrolled into view', async () => {
    const el = await listbox(MANY('multiple'));
    const lb = part(el, 'listbox');
    await expect(await press(el, ['PageDown', 'PageDown', 'PageDown'])).to.equal(
      'Item 11/∅ Item 21/∅ Item 25/∅',
    );
    const option = el.shadowRoot!.getElementById('option-24')!.getBoundingClientRect();
    const box = lb.getBoundingClientRect();
    await expect(lb.scrollTop > 0 && option.bottom <= box.bottom + 1).to.equal(true);
    await expect(await press(el, ['PageUp', 'Home'])).to.equal('Item 15/∅ Item 1/∅');
    // The first option is in view (the listbox's padding may stay scrolled past).
    const first = el.shadowRoot!.getElementById('option-0')!.getBoundingClientRect();
    await expect(first.top >= lb.getBoundingClientRect().top).to.equal(true);
  });

  it('Type-ahead: the next option starting with the typed text, skipping disabled ones', async () => {
    const el = await listbox(FIVE());
    await expect(await press(el, ['d', 'c'])).to.equal('Date/Date Date/Date');
    await new Promise((r) => setTimeout(r, 600));
    await expect(await press(el, ['b'])).to.equal('Banana/Banana');
    const multi = await listbox(FIVE('multiple'));
    await expect(await press(multi, ['e'])).to.equal('Elderberry/∅');
  });

  it('Space (multiple): toggles the active option; input then change', async () => {
    const el = await listbox(FIVE('multiple'));
    const log = events(el);
    await expect(await press(el, [' ', 'ArrowDown', ' ', ' '])).to.equal(
      'Apple/Apple Banana/Apple Banana/Apple+Banana Banana/Apple',
    );
    await expect(log.join(' ')).to.equal('i c i c i c');
  });

  it('Space (single, automatic): selects the active option when entering left it unselected', async () => {
    const el = await listbox(FIVE());
    await expect(await press(el, [' ', ' '])).to.equal('Apple/Apple Apple/Apple');
  });

  it('Shift + Down / Up (multiple): move and select the target', async () => {
    const el = await listbox(FIVE('multiple'));
    await expect(await press(el, ['Shift+ArrowDown', 'Shift+ArrowDown', 'Shift+ArrowUp'])).to.equal(
      'Banana/Banana Date/Banana+Date Banana/Banana+Date',
    );
  });

  it('Shift + Space (multiple): selects from the most recently selected option to the active one', async () => {
    const el = await listbox(FIVE('multiple'));
    await expect(await press(el, [' ', 'End', 'Shift+Space'])).to.equal(
      'Apple/Apple Elderberry/Apple Elderberry/Apple+Banana+Date+Elderberry',
    );
  });

  it('Control or Meta + Shift + Home / End (multiple): select to the first / last and move there', async () => {
    for (const mod of ['Control', 'Meta']) {
      const el = await listbox(FIVE('multiple'));
      await expect(
        await press(el, ['ArrowDown', `${mod}+Shift+End`, 'ArrowUp', `${mod}+Shift+Home`]),
        mod,
      ).to.equal(
        'Banana/∅ Elderberry/Banana+Date+Elderberry Date/Banana+Date+Elderberry Apple/Apple+Banana+Date+Elderberry',
      );
    }
  });

  it('Control or Meta + A (multiple): selects all enabled options, then unselects all', async () => {
    for (const mod of ['Control', 'Meta']) {
      const el = await listbox(FIVE('multiple'));
      const log = events(el);
      await expect(await press(el, [`${mod}+a`, `${mod}+a`]), mod).to.equal(
        'Apple/Apple+Banana+Date+Elderberry Apple/∅',
      );
      await expect(log.join(' ')).to.equal('i c i c');
    }
    const single = await listbox(FIVE());
    await expect(await press(single, ['Control+a'])).to.equal('Apple/∅');
  });

  it('keys the table leaves to the page: Alt + arrows, Control + Down, Shift + Space in single mode', async () => {
    const el = await listbox(FIVE('multiple'));
    el.focus();
    const lb = part(el, 'listbox');
    const prevented: string[] = [];
    lb.addEventListener('keydown', (e) => prevented.push(`${e.key}:${e.defaultPrevented}`));
    el.shadowRoot!.addEventListener('keydown', (e) =>
      prevented.push(`${(e as KeyboardEvent).key}:${e.defaultPrevented}`),
    );
    await sendKeys({ press: 'Alt+ArrowDown' });
    await sendKeys({ press: 'Control+ArrowDown' });
    await el.updateComplete;
    await expect(`${act(el)}/${sel(el)}`).to.equal('Apple/∅');
    await expect(prevented.filter((p) => p.endsWith(':true')).join()).to.equal('');
  });

  it('Enter: clicks the form default button (native in Chromium and WebKit), unless the page cancels it', async () => {
    const form = await fixture<HTMLFormElement>(html`<form></form>`);
    form.innerHTML = `${FIVE('multiple')}<button>Go</button>`;
    const el = form.querySelector('sta-listbox')!;
    await el.updateComplete;
    let submits = 0;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submits++;
    });
    await press(el, ['Enter']);
    await expect(submits).to.equal(1);
    el.addEventListener('keydown', (e) => e.preventDefault(), { once: true });
    await press(el, ['Enter']);
    await expect(submits).to.equal(1);
    form.querySelector('button')!.remove();
    await press(el, ['Enter']);
    await expect(submits).to.equal(1);
  });

  it('a disabled listbox ignores keys and is not a Tab stop', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<input id="before" aria-label="before" />${FIVE('disabled')}<input id="after" aria-label="after" />`;
    const el = wrapper.querySelector('sta-listbox')!;
    await el.updateComplete;
    wrapper.querySelector<HTMLInputElement>('#before')!.focus();
    await sendKeys({ press: 'Tab' });
    await expect(document.activeElement!.id).to.equal('after');
  });
});

describe('sta-listbox pointer and focus', () => {
  /** Clicks the option with this text, holding the modifiers. */
  async function click(el: StaListbox, text: string, modifiers: string[] = []) {
    const option = parts(el, 'option').find((o) => o.textContent.trim() === text)!;
    option.scrollIntoView({ block: 'nearest' });
    const box = option.getBoundingClientRect();
    for (const m of modifiers) await sendKeys({ down: m });
    await sendMouse({
      type: 'click',
      position: [Math.round(box.left + box.width / 2), Math.round(box.top + box.height / 2)],
    });
    for (const m of modifiers) await sendKeys({ up: m });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await el.updateComplete;
    return `${act(el)}/${sel(el)}`;
  }

  afterEach(async () => {
    await resetMouse();
  });

  it('single: a click selects the option, makes it active, and focuses the listbox; input then change', async () => {
    const el = await listbox(FIVE());
    const log = events(el);
    await expect(await click(el, 'Date')).to.equal('Date/Date');
    await expect(document.activeElement === el).to.equal(true);
    await expect(await click(el, 'Date')).to.equal('Date/Date');
    await expect(log.join(' ')).to.equal('i c');
  });

  it('multiple: a click toggles; Control / Meta + click toggles too; Shift + click selects the range (C)', async () => {
    const el = await listbox(FIVE('multiple'));
    await expect(await click(el, 'Apple')).to.equal('Apple/Apple');
    await expect(await click(el, 'Date', ['Shift'])).to.equal('Date/Apple+Banana+Date');
    await expect(await click(el, 'Banana')).to.equal('Banana/Apple+Date');
    // On macOS, Control + click is a right click (a context menu, no click) in Chromium, so the
    // toggle there is Command (Meta) + click.
    const mac = /Mac/.test(navigator.platform);
    await expect(await click(el, 'Elderberry', [mac ? 'Meta' : 'Control'])).to.equal(
      'Elderberry/Apple+Date+Elderberry',
    );
    await expect(await click(el, 'Apple', ['Meta'])).to.equal('Apple/Date+Elderberry');
  });

  it('a disabled option, or a disabled listbox, does nothing on click', async () => {
    const el = await listbox(FIVE('multiple'));
    const log = events(el);
    await expect(await click(el, 'Cherry')).to.equal('∅/∅');
    const off = await listbox(FIVE('disabled'));
    await expect(await click(off, 'Apple')).to.equal('∅/∅');
    await expect(log.length).to.equal(0);
  });

  it('a click far down a scrolling list keeps the list where it was (no jump to the selected option)', async () => {
    const el = await listbox(MANY().replace('<sta-option>Item 1<', '<sta-option selected>Item 1<'));
    const lb = part(el, 'listbox');
    lb.scrollTop = lb.scrollHeight;
    await new Promise((r) => requestAnimationFrame(r));
    const before = lb.scrollTop;
    await expect(await click(el, 'Item 25')).to.equal('Item 25/Item 25');
    await expect(lb.scrollTop).to.equal(before);
  });

  it('the active option removed: the option now in its place, or the last; disabled: the next enabled', async () => {
    const el = await listbox(FIVE('multiple'));
    await press(el, ['ArrowDown']);
    el.options[1].remove();
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    // Cherry is now in its place but disabled, so the active option moves on to Date.
    await expect(act(el)).to.equal('Date');
    el.options.at(-1)!.disabled = true;
    await press(el, ['End']);
    await expect(act(el)).to.equal('Date');
    el.options.at(-2)!.remove();
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    await expect(act(el)).to.equal('Apple');
    await expect(document.activeElement === el).to.equal(true);
  });

  it('disabling a focused listbox drops focus, as a native control', async () => {
    const el = await listbox(FIVE());
    el.focus();
    el.disabled = true;
    await el.updateComplete;
    await expect(document.activeElement === el).to.equal(false);
  });

  it('a <label for> and focus() reach the listbox', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<label for="l">Outside</label>${FIVE().replace('<sta-listbox', '<sta-listbox id="l"')}`;
    const el = wrapper.querySelector('sta-listbox')!;
    await el.updateComplete;
    wrapper.querySelector('label')!.click();
    await expect(el.shadowRoot!.activeElement === part(el, 'listbox')).to.equal(true);
  });

  it('no events for code changes: value, option.selected, selectAll()', async () => {
    const el = await listbox(FIVE('multiple'));
    const log = events(el);
    el.value = 'Date';
    el.options[0].selected = true;
    el.selectAll();
    await el.updateComplete;
    await expect(log.length).to.equal(0);
  });
});

describe('sta-listbox styling', () => {
  afterEach(async () => {
    await emulateMedia({ forcedColors: 'none', colorScheme: 'light' }).catch(() => undefined);
    await resetMouse();
  });

  /** Resolves a CSS color (a system color, a token) to its computed rgb() value. */
  function resolveColor(value: string): string {
    const probe = document.createElement('span');
    probe.style.color = value;
    document.body.append(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    return computed;
  }

  /** WCAG contrast ratio of two computed rgb() colors. */
  function contrast(a: string, b: string): number {
    const lum = (c: string) => {
      const [r, g, bl] = c
        .match(/[\d.]+/g)!
        .slice(0, 3)
        .map(Number);
      const lin = (v: number) => {
        const x = v / 255;
        return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(bl);
    };
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  }

  it('options are at least 24px tall and as wide as the listbox; text lines up with or without a check', async () => {
    const el = await listbox(GROUPED);
    const options = parts(el, 'option');
    for (const o of options) {
      await expect(o.getBoundingClientRect().height >= 24).to.equal(true);
    }
    const textStart = (o: HTMLElement) =>
      o.querySelector('span:not([part])')!.getBoundingClientRect().left;
    await expect(textStart(options[0])).to.equal(textStart(options[1]));
    await expect(
      options[1].querySelector('[part="check"]')!.getBoundingClientRect().width > 0,
    ).to.equal(true);
  });

  it('scrolls past the max-height token (16rem by default)', async () => {
    const el = await listbox(MANY().replace(/<style>.*<\/style>/, ''));
    const lb = part(el, 'listbox');
    await expect(getComputedStyle(lb).maxHeight).to.equal('256px');
    await expect(lb.scrollHeight > lb.clientHeight).to.equal(true);
    el.style.setProperty('--sta-listbox-max-block-size', '120px');
    await expect(getComputedStyle(lb).maxHeight).to.equal('120px');
  });

  it('selected: the selected tokens, and selected text keeps 4.5:1 in light and dark', async () => {
    for (const scheme of ['light', 'dark'] as const) {
      await emulateMedia({ colorScheme: scheme });
      const el = await listbox(GROUPED);
      const option = parts(el, 'option-selected')[0];
      const cs = getComputedStyle(option);
      await expect(cs.backgroundColor, scheme).to.equal(
        resolveColor('var(--sta-color-selected-bg)'),
      );
      await expect(contrast(cs.color, cs.backgroundColor) >= 4.5, scheme).to.equal(true);
      const border = getComputedStyle(part(el, 'listbox')).borderTopColor;
      const surface = resolveColor('var(--sta-color-surface)');
      await expect(contrast(border, surface) >= 3, `${scheme} border`).to.equal(true);
    }
    const el = await listbox(GROUPED);
    el.style.setProperty('--sta-listbox-option-bg-selected', 'rgb(1, 2, 3)');
    await expect(getComputedStyle(parts(el, 'option-selected')[0]).backgroundColor).to.equal(
      'rgb(1, 2, 3)',
    );
  });

  it('active option: an inset outline in the focus-ring color only while focused, 3:1 on a selected option', async () => {
    const el = await listbox(GROUPED);
    const outline = () => getComputedStyle(parts(el, 'option-active')[0]).outlineStyle;
    (el as unknown as { activeIndex: number }).activeIndex = 1;
    el.requestUpdate();
    await el.updateComplete;
    await expect(outline()).to.equal('none');
    el.focus();
    await el.updateComplete;
    await expect(act(el)).to.equal('Peppers');
    await expect(outline()).to.equal('solid');
    const cs = getComputedStyle(parts(el, 'option-active')[0]);
    await expect(contrast(cs.outlineColor, cs.backgroundColor) >= 3).to.equal(true);
  });

  it('focus ring on the listbox for keyboard focus only', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<input id="before" aria-label="before" />${FIVE()}`;
    const el = wrapper.querySelector('sta-listbox')!;
    await el.updateComplete;
    wrapper.querySelector<HTMLInputElement>('#before')!.focus();
    await sendKeys({ press: 'Tab' });
    const lb = part(el, 'listbox');
    await expect(getComputedStyle(lb).outlineStyle).to.equal('solid');
    await expect(getComputedStyle(lb).outlineColor).to.equal(
      resolveColor('var(--sta-focus-ring-color)'),
    );
    lb.blur();
    const box = lb.getBoundingClientRect();
    await sendMouse({
      type: 'click',
      position: [Math.round(box.left + 20), Math.round(box.top + 10)],
    });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await expect(`${document.activeElement === el}:${getComputedStyle(lb).outlineStyle}`).to.equal(
      'true:none',
    );
  });

  it('hover: an outline in the hover color on enabled options only', async () => {
    const el = await listbox(FIVE());
    const [apple, , cherry] = parts(el, 'option');
    for (const [o, want] of [
      [apple, 'solid'],
      [cherry, 'none'],
    ] as const) {
      const box = o.getBoundingClientRect();
      await sendMouse({
        type: 'move',
        position: [Math.round(box.left + 30), Math.round(box.top + box.height / 2)],
      });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      if (!matchMedia('(hover: hover)').matches) return;
      await expect(getComputedStyle(o).outlineStyle).to.equal(want);
    }
  });

  it('disabled options and a disabled listbox use the disabled color and the default cursor', async () => {
    const el = await listbox(FIVE());
    const disabledFg = resolveColor('var(--sta-color-disabled-fg)');
    const cherry = parts(el, 'option')[2];
    await expect(`${getComputedStyle(cherry).color} ${getComputedStyle(cherry).cursor}`).to.equal(
      `${disabledFg} default`,
    );
    el.disabled = true;
    await el.updateComplete;
    const lb = part(el, 'listbox');
    await expect(getComputedStyle(lb).backgroundColor).to.equal(
      resolveColor('var(--sta-color-disabled-bg)'),
    );
    await expect(getComputedStyle(parts(el, 'option')[0]).color).to.equal(disabledFg);
  });

  it('hide-label: the label is visually hidden (1px) and still names the listbox', async () => {
    const el = await listbox(FIVE('hide-label'));
    const r = part(el, 'label').getBoundingClientRect();
    await expect(r.width <= 1 && r.height <= 1).to.equal(true);
    await expect(part(el, 'listbox').getAttribute('aria-labelledby')).to.equal('label');
  });

  it('right-to-left: the check mark sits at inline-start (the right)', async () => {
    const el = await listbox(GROUPED);
    el.dir = 'rtl';
    const option = parts(el, 'option-selected')[0];
    const check = option.querySelector('[part="check"]')!.getBoundingClientRect();
    const text = option.querySelector('span:not([part])')!.getBoundingClientRect();
    await expect(check.left > text.left).to.equal(true);
  });

  it('no motion: nothing transitions', async () => {
    const el = await listbox(GROUPED);
    for (const node of [part(el, 'listbox'), ...parts(el, 'option')]) {
      await expect(getComputedStyle(node).transitionDuration).to.equal('0s');
    }
  });

  it('forced colors: Highlight for selected, CanvasText border, GrayText disabled', async function () {
    await emulateMedia({ forcedColors: 'active' }).catch(() => undefined);
    if (!matchMedia('(forced-colors: active)').matches) this.skip();
    const el = await listbox(GROUPED);
    const selected = getComputedStyle(parts(el, 'option-selected')[0]);
    await expect(
      [
        selected.backgroundColor,
        selected.color,
        getComputedStyle(part(el, 'listbox')).borderTopColor,
        getComputedStyle(parts(el, 'option-disabled')[0]).color,
      ].join('|'),
    ).to.equal(
      ['Highlight', 'HighlightText', 'CanvasText', 'GrayText'].map(resolveColor).join('|'),
    );
    // The active ring on a selected option: CanvasText, inset inside the Highlight background.
    el.focus();
    await el.updateComplete;
    const active = getComputedStyle(parts(el, 'option-active')[0]);
    await expect(`${active.outlineStyle} ${active.outlineColor}`).to.equal(
      `solid ${resolveColor('CanvasText')}`,
    );
    await expect(
      Number.parseFloat(active.outlineOffset) <= -2 * Number.parseFloat(active.outlineWidth),
    ).to.equal(true);
  });
});

describe('sta-listbox properties, variants, and edges (Stage 7)', () => {
  it('defaults, and which properties reflect (multiple, activation, disabled, required, name, hide-label; not label)', async () => {
    const el = await listbox('<sta-listbox><sta-option>A</sta-option></sta-listbox>');
    await expect(
      [
        el.multiple,
        el.activation,
        el.disabled,
        el.required,
        el.name,
        el.hideLabel,
        el.label,
      ].join(),
    ).to.equal('false,automatic,false,false,,false,');
    el.multiple = true;
    el.activation = 'manual';
    el.disabled = true;
    el.required = true;
    el.name = 'n';
    el.hideLabel = true;
    el.label = 'L';
    await el.updateComplete;
    await expect(
      ['multiple', 'activation', 'disabled', 'required', 'name', 'hide-label', 'label']
        .map((a) => `${a}=${el.getAttribute(a)}`)
        .join(' '),
    ).to.equal('multiple= activation=manual disabled= required= name=n hide-label= label=null');
  });

  it('sta-option-group: label (not reflected) and disabled (reflected)', async () => {
    const el = await listbox(GROUPED);
    const group = el.querySelector<StaOptionGroup>('sta-option-group')!;
    await expect(`${group.label} ${group.disabled}`).to.equal('Vegetables false');
    group.disabled = true;
    group.label = 'Veg';
    await group.updateComplete;
    await expect(`${group.getAttribute('label')} ${group.hasAttribute('disabled')}`).to.equal(
      'Vegetables true',
    );
  });

  it('form-associated API: form, labels, willValidate, checkValidity firing invalid', async () => {
    const form = await fixture<HTMLFormElement>(html`<form id="f"></form>`);
    form.innerHTML = `<label for="l">Outside</label>${FIVE('required').replace(
      '<sta-listbox',
      '<sta-listbox id="l"',
    )}`;
    const el = form.querySelector('sta-listbox')!;
    await el.updateComplete;
    await expect(el.form === form).to.equal(true);
    await expect(
      Array.from(el.labels)
        .map((l) => l.textContent)
        .join(),
    ).to.equal('Outside');
    await expect(el.willValidate).to.equal(true);
    let invalid = 0;
    el.addEventListener('invalid', () => invalid++);
    await expect(el.checkValidity()).to.equal(false);
    await expect(invalid).to.equal(1);
    await expect(el.validationMessage.length > 0).to.equal(true);
    el.disabled = true;
    await el.updateComplete;
    await expect(el.willValidate).to.equal(false);
  });

  it('setCustomValidity: a custom error until cleared', async () => {
    const el = await fruits();
    el.setCustomValidity('Pick another');
    await expect(`${el.validity.customError} ${el.validationMessage}`).to.equal(
      'true Pick another',
    );
    el.setCustomValidity('');
    await expect(el.validity.valid).to.equal(true);
  });

  it('Orientation: no aria-orientation (vertical, the default, decision H)', async () => {
    const el = await listbox(GROUPED);
    await expect(part(el, 'listbox').hasAttribute('aria-orientation')).to.equal(false);
  });

  it('events are plain Events: input bubbles and is composed, change bubbles and is not', async () => {
    const el = await listbox(FIVE());
    const seen: string[] = [];
    for (const type of ['input', 'change']) {
      el.addEventListener(type, (e) =>
        seen.push(
          `${e.type}:${e instanceof CustomEvent}:${e.bubbles}:${e.composed}:${e.cancelable}`,
        ),
      );
    }
    await press(el, ['ArrowDown']);
    await expect(seen.join(' ')).to.equal(
      'input:false:true:true:false change:false:true:false:false',
    );
  });

  it('axe while in use: focused with an active option (single, manual, multiple), a disabled group, scrolled', async () => {
    const cases: [string, () => Promise<StaListbox>, string[]][] = [
      ['single, focused', () => fruits(), ['ArrowDown']],
      ['manual, focused', () => fruits('activation="manual"'), ['ArrowDown']],
      ['multiple with groups, focused', () => listbox(GROUPED), ['ArrowDown', ' ']],
      [
        'disabled group',
        () =>
          listbox(
            GROUPED.replace(
              '<sta-option-group label="Meat"',
              '<sta-option-group label="Meat" disabled',
            ),
          ),
        ['End'],
      ],
      ['scrolled long list', () => listbox(MANY()), ['End']],
    ];
    for (const [name, make, keys] of cases) {
      const el = await make();
      await press(el, keys);
      await expect(el.parentElement, name).to.be.accessible();
    }
  });

  it('keys cross group boundaries; type-ahead finds grouped options', async () => {
    const el = await listbox(GROUPED);
    el.deselectAll();
    await el.updateComplete;
    await expect(await press(el, ['ArrowDown', 'End', 'c'])).to.equal('Peppers/∅ Ham/∅ Cheese/∅');
  });

  it('Escape is left to the page, so an enclosing dialog still closes', async () => {
    const el = await listbox(FIVE());
    el.focus();
    let prevented: boolean | undefined;
    el.addEventListener('keydown', (e) => (prevented = e.defaultPrevented));
    await sendKeys({ press: 'Escape' });
    await expect(prevented).to.equal(false);
  });

  it('in a horizontal toolbar: Up / Down stay in the listbox; Left / Right move between the controls (M)', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<sta-toolbar label="Tools">
      <sta-button id="b1">One</sta-button>
      ${FIVE()}
      <sta-button id="b2">Two</sta-button>
    </sta-toolbar>`;
    const el = wrapper.querySelector('sta-listbox')!;
    await el.updateComplete;
    await wrapper.querySelector('sta-toolbar')!.updateComplete;
    el.focus();
    await el.updateComplete;
    await sendKeys({ press: 'ArrowDown' });
    await el.updateComplete;
    await expect(`${document.activeElement === el} ${act(el)}/${sel(el)}`).to.equal(
      'true Banana/Banana',
    );
    await sendKeys({ press: 'ArrowRight' });
    await expect((document.activeElement as HTMLElement).id).to.equal('b2');
  });

  it('a repeat that changes nothing fires nothing: Space on the selected option (single), Down at the end', async () => {
    const el = await listbox(FIVE());
    const log = events(el);
    await press(el, ['End']);
    await expect(log.length).to.equal(2);
    await press(el, [' ', 'ArrowDown', 'End']);
    await expect(log.length).to.equal(2);
  });

  it('options added while focused keep the active option; an empty listbox has none', async () => {
    const el = await listbox(FIVE('multiple'));
    await press(el, ['ArrowDown']);
    const added = document.createElement('sta-option');
    added.textContent = 'Avocado';
    el.prepend(added);
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    await expect(act(el)).to.equal('Banana');
    const empty = await listbox('<sta-listbox label="E"></sta-listbox>');
    await expect(await press(empty, ['ArrowDown', 'Home', ' '])).to.equal('∅/∅ ∅/∅ ∅/∅');
  });
});

// Field parity (field-parity.spec.md), Stage 3: the shared field API is present. Behavior is
// tested from Stage 4 on.
describe('sta-listbox field parity: API', () => {
  it('has hint, error, and readonly, with their defaults', async () => {
    const el = await fixture<StaListbox>(html`<sta-listbox></sta-listbox>`);
    await expect(el.hint === undefined).to.equal(true);
    await expect(el.error).to.equal('');
    await expect(el.readOnly).to.equal(false);
    await expect(el.hasAttribute('error')).to.equal(false);
  });

  it('reads them from attributes; error and readonly reflect, hint does not', async () => {
    const el = await fixture<StaListbox>(
      html`<sta-listbox hint="Help" error="Wrong" readonly></sta-listbox>`,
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

describe('sta-listbox field parity: semantics', () => {
  it('Description: the hint, then the error; nothing without them', async () => {
    const el = await fixture<StaListbox>(
      html`<sta-listbox label="Fruit"><sta-option>Apple</sta-option></sta-listbox>`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="listbox"]')!;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('');
    el.hint = 'Help text';
    await el.updateComplete;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('Help text');
    el.error = 'Something is wrong';
    await el.updateComplete;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('Help text | Something is wrong');
  });

  it('The hint slot wins over the attribute and describes the control', async () => {
    const el = await fixture<StaListbox>(
      html`<sta-listbox label="Fruit" hint="Plain"
        ><sta-option>Apple</sta-option
        ><span slot="hint">Rich <a href="#x">hint</a></span></sta-listbox
      >`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="listbox"]')!;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('Rich hint');
  });

  it('Invalid: false until there is an error, then true; the user-invalid state follows', async () => {
    const el = await fixture<StaListbox>(
      html`<sta-listbox label="Fruit"><sta-option>Apple</sta-option></sta-listbox>`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="listbox"]')!;
    await expect(t.getAttribute('aria-invalid')).to.equal('false');
    await expect(el.matches(':state(user-invalid)')).to.equal(false);
    el.error = 'Something is wrong';
    await el.updateComplete;
    await expect(t.getAttribute('aria-invalid')).to.equal('true');
    await expect(el.matches(':state(user-invalid)')).to.equal(true);
  });

  it('The error is shown with its icon, and hidden without one', async () => {
    const el = await fixture<StaListbox>(
      html`<sta-listbox label="Fruit"><sta-option>Apple</sta-option></sta-listbox>`,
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
    const el = await fixture<StaListbox>(
      html`<sta-listbox label="Fruit" hint="Help text" error="Something is wrong"
        ><sta-option>Apple</sta-option></sta-listbox
      >`,
    );
    await expect(el).to.be.accessible();
  });

  it('Read-only: aria-readonly on the role element; none while disabled (decision G)', async () => {
    const el = await fixture<StaListbox>(
      html`<sta-listbox label="Fruit" readonly><sta-option>Apple</sta-option></sta-listbox>`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="listbox"]')!;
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
    const el = await fixture<StaListbox>(
      html`<sta-listbox label="Fruit" hint="Set by your plan." readonly
        ><sta-option>Apple</sta-option></sta-listbox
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

describe('sta-listbox field parity: read-only keys and clicks', () => {
  const make = (multiple = false) =>
    fixture<StaListbox>(
      html`<sta-listbox label="Fruit" readonly ?multiple=${multiple}>
        <sta-option value="apple">Apple</sta-option>
        <sta-option value="banana" selected>Banana</sta-option>
        <sta-option value="cherry">Cherry</sta-option>
      </sta-listbox>`,
    );
  const selected = (el: StaListbox) =>
    [...el.querySelectorAll<StaOption>('sta-option')]
      .filter((o) => o.selected)
      .map((o) => o.value)
      .join();
  const active = (el: StaListbox) =>
    el.shadowRoot!.querySelector('[part="listbox"]')!.getAttribute('aria-activedescendant');

  const moves: [string, string][] = [
    ['ArrowDown', 'option-2'],
    ['ArrowUp', 'option-0'],
    ['Home', 'option-0'],
    ['End', 'option-2'],
    ['c', 'option-2'],
  ];
  for (const [key, expected] of moves) {
    it(`${key === 'c' ? 'Type-ahead' : key}: moves the active option; nothing is selected, even in automatic single selection`, async () => {
      const el = await make();
      const events = fpCount(el, ['input', 'change']);
      el.focus();
      await el.updateComplete;
      await sendKeys({ press: key });
      await el.updateComplete;
      await expect([active(el), selected(el), events()]).to.deep.equal([expected, 'banana', '']);
    });
  }

  for (const key of ['Space', 'Shift+ArrowDown', 'Control+a']) {
    it(`${key}: nothing is selected (multiple)`, async () => {
      const el = await make(true);
      const events = fpCount(el, ['input', 'change']);
      el.focus();
      await el.updateComplete;
      await sendKeys({ press: key });
      await el.updateComplete;
      await expect([selected(el), events()]).to.deep.equal(['banana', '']);
    });
  }

  it('A click on an option selects nothing; the option becomes active', async () => {
    const el = await make();
    const events = fpCount(el, ['input', 'change']);
    el.shadowRoot!.getElementById('option-0')!.click();
    await el.updateComplete;
    await expect([active(el), selected(el), events()]).to.deep.equal(['option-0', 'banana', '']);
  });

  it('Tab, Shift + Tab: a read-only listbox is a Tab stop exactly as an editable one', async () => {
    const [editable, ro] = await fpTabParity(
      (r) =>
        html`<sta-listbox label="Fruit" ?readonly=${r}
          ><sta-option value="a">A</sta-option></sta-listbox
        >`,
    );
    await expect(ro).to.equal(editable);
  });
});

describe('sta-listbox field parity: styling', () => {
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

  const INNER = '<sta-option value="a">Apple</sta-option><sta-option value="b">Banana</sta-option>';
  /** Renders the control inside a box with the given theme and direction; returns the control. */
  const make = async (attrs: string, theme = 'light', dir = 'ltr', inner = INNER) => {
    const box = await fixture<HTMLElement>(
      `<div data-sta-theme="${theme}" dir="${dir}" style="background: var(--sta-color-surface)"><sta-listbox label="Field" ${attrs}>${inner}</sta-listbox></div>`,
    );
    const el = box.querySelector<StaListbox>('sta-listbox')!;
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
  const showError = async (el: StaListbox) => {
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

  it('hint: --sta-listbox-hint-fg themes it; disabled uses the disabled text color', async () => {
    const el = await make('hint="Help text" style="--sta-listbox-hint-fg: rgb(1, 2, 3)"');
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

  it('error: hidden while there is none; --sta-listbox-error-fg themes it', async () => {
    const none = await make('');
    await expect(cs(partOf(none, 'error')).display).to.equal('none');
    const el = await make('error="Wrong" style="--sta-listbox-error-fg: rgb(1, 2, 3)"');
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
    it(`user-invalid: a danger edge on [part="listbox"], 3:1 or more (${theme})`, async () => {
      const el = await make('error="Wrong"', theme);
      const plain = cs(partOf(await make('', theme), 'listbox')).borderTopColor;
      await showError(el);
      const edge = cs(partOf(el, 'listbox')).borderTopColor;
      await expect([el.matches(':state(user-invalid)'), edge !== plain]).to.deep.equal([
        true,
        true,
      ]);
      await expect(edge).to.equal(resolve(el, 'var(--sta-color-danger-border)'));
      await expect(contrast(edge, resolve(el, 'var(--sta-color-surface)')) >= 3).to.equal(true);
    });
  }

  it('user-invalid: --sta-listbox-border-color-invalid themes the edge; CanvasText in forced colors', async () => {
    const el = await make('error="Wrong" style="--sta-listbox-border-color-invalid: rgb(1, 2, 3)"');
    await showError(el);
    await expect(cs(partOf(el, 'listbox')).borderTopColor).to.equal('rgb(1, 2, 3)');
    await emulateMedia({ forcedColors: 'active' });
    const fc = await make('error="Wrong"');
    await showError(fc);
    await expect(cs(partOf(fc, 'listbox')).borderTopColor).to.equal(resolve(fc, 'CanvasText'));
  });

  for (const theme of ['light', 'dark']) {
    it(`read-only: a raised fill on [part="listbox"] with a 3:1 edge (${theme})`, async () => {
      const el = await make('readonly', theme);
      const fill = partOf(el, 'listbox');
      await expect(cs(fill).backgroundColor).to.equal(
        resolve(el, 'var(--sta-color-surface-raised)'),
      );
      await expect(contrast(cs(fill).borderTopColor, cs(fill).backgroundColor) >= 3).to.equal(true);
    });
  }

  it('read-only: --sta-listbox-bg-readonly themes it; Canvas in forced colors', async () => {
    const el = await make('readonly style="--sta-listbox-bg-readonly: rgb(1, 2, 3)"');
    await expect(cs(partOf(el, 'listbox')).backgroundColor).to.equal('rgb(1, 2, 3)');
    await emulateMedia({ forcedColors: 'active' });
    const fc = await make('readonly');
    await expect(cs(partOf(fc, 'listbox')).backgroundColor).to.equal(resolve(fc, 'Canvas'));
  });

  it('read-only: disabled wins, so it looks exactly as a disabled control', async () => {
    const both = await make('readonly disabled');
    const off = await make('disabled');
    await expect(cs(partOf(both, 'listbox')).backgroundColor).to.equal(
      cs(partOf(off, 'listbox')).backgroundColor,
    );
    await expect(cs(partOf(both, 'listbox')).borderTopColor).to.equal(
      cs(partOf(off, 'listbox')).borderTopColor,
    );
  });

  it('read-only: no hover change, and the default cursor', async () => {
    const el = await make('readonly');
    const fill = partOf(el, 'listbox');
    const before = [cs(fill).backgroundColor, cs(fill).borderTopColor].join();
    const r = fill.getBoundingClientRect();
    await sendMouse({
      type: 'move',
      position: [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)],
    });
    await frames();
    await expect([cs(fill).backgroundColor, cs(fill).borderTopColor].join()).to.equal(before);
    const option = el.shadowRoot!.querySelector<HTMLElement>('[part~="option"]')!;
    await expect(cs(option).cursor).to.equal('default');
  });

  it('read-only: a selected option keeps the selected colors', async () => {
    const el = await make(
      'readonly',
      'light',
      'ltr',
      INNER.replace('value="a"', 'value="a" selected'),
    );
    const option = el.shadowRoot!.querySelector<HTMLElement>('[part~="option-selected"]')!;
    await expect(cs(option).backgroundColor).to.equal(resolve(el, 'var(--sta-color-selected-bg)'));
    await expect(cs(option).color).to.equal(resolve(el, 'var(--sta-color-selected-fg)'));
  });
});

// Field parity (field-parity.spec.md), Stage 7: forms, events, the tooltip, and axe in every state.
describe('sta-listbox field parity: forms, events, and every state', () => {
  const internalsOf = (el: Element): ElementInternals =>
    (el as unknown as { internals: ElementInternals }).internals;
  const inForm = async (
    attrs: string,
    inner = '<sta-option value="a">Apple</sta-option><sta-option value="b">Banana</sta-option>',
    theme = 'light',
  ) => {
    const form = await fixture<HTMLFormElement>(
      `<form data-sta-theme="${theme}" style="background: var(--sta-color-surface); color: var(--sta-color-text)"><sta-listbox label="Field" ${attrs}>${inner}</sta-listbox></form>`,
    );
    const el = form.querySelector<StaListbox>('sta-listbox')!;
    await el.updateComplete;
    return { form, el };
  };
  const errorText = (el: StaListbox) =>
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
      el.shadowRoot!.querySelector('[part="listbox"]')!.getAttribute('aria-invalid'),
      internalsOf(el).ariaInvalid,
    ]).to.deep.equal(['false', 'false']);
    el.error = 'Wrong';
    await el.updateComplete;
    await expect([
      el.shadowRoot!.querySelector('[part="listbox"]')!.getAttribute('aria-invalid'),
      internalsOf(el).ariaInvalid,
    ]).to.deep.equal(['true', 'true']);
  });

  it('read-only: the value is still submitted (decision G)', async () => {
    const { form } = await inForm(
      'name="n" readonly',
      '<sta-option value="a" selected>Apple</sta-option><sta-option value="b">Banana</sta-option>',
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
      '<sta-option value="a" selected>Apple</sta-option><sta-option value="b">Banana</sta-option>',
    );
    await expect(form).to.be.accessible();
    const both = await inForm(
      'readonly disabled hint="Set by admin." ',
      '<sta-option value="a" selected>Apple</sta-option><sta-option value="b">Banana</sta-option>',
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
      `<div><sta-listbox id="fp-t" label="Field" hint="Help text" error="Wrong"><sta-option value="a" selected>Apple</sta-option><sta-option value="b">Banana</sta-option></sta-listbox><sta-tooltip for="fp-t">Tip text</sta-tooltip></div>`,
    );
    const el = wrap.querySelector<StaListbox>('sta-listbox')!;
    await el.updateComplete;
    await wrap.querySelector<HTMLElement & { updateComplete: Promise<unknown> }>('sta-tooltip')!
      .updateComplete;
    await expect(
      fpTexts(
        el.shadowRoot!.querySelector<HTMLElement>('[part="listbox"]')!.ariaDescribedByElements,
      ),
    ).to.equal('Help text | Wrong | Tip text');
  });
});
