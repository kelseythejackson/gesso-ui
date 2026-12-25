import { html, type TemplateResult } from 'lit';
import { expect, fixture, oneEvent } from '@open-wc/testing';
import { emulateMedia, sendKeys, sendMouse } from '@web/test-runner-commands';
import { StaCheckbox } from './checkbox.js';
import { addDescription, removeDescription } from '../../internal/describedby-controller.js';
import { resetMouse } from '@web/test-runner-commands';

function control(el: StaCheckbox): HTMLInputElement {
  const input = el.shadowRoot?.querySelector<HTMLInputElement>('[part="control"]');
  if (!input) throw new Error('part="control" not rendered');
  return input;
}

/** Describes what has focus, as a string, so failed assertions print without serializing DOM. */
function focusOf(el: StaCheckbox): string {
  const inner = el.shadowRoot?.activeElement;
  const outer = document.activeElement;
  if (inner === control(el)) return 'inner input';
  if (outer === el) return 'host only';
  return outer ? `${outer.localName}${outer.id ? '#' + outer.id : ''}` : 'nothing';
}

/** Clicks the center of an element (or of a text node's box) with a real mouse event. */
async function clickCenter(target: Element | Text): Promise<void> {
  const rect =
    target instanceof Text
      ? (() => {
          const range = document.createRange();
          range.selectNodeContents(target);
          return range.getBoundingClientRect();
        })()
      : target.getBoundingClientRect();
  await sendMouse({
    type: 'click',
    position: [Math.round(rect.x + rect.width / 2), Math.round(rect.y + rect.height / 2)],
  });
}

/** Counts `click`, `input`, and `change` events that reach host listeners. */
function countEvents(el: StaCheckbox) {
  const counts = { click: 0, input: 0, change: 0 };
  for (const type of ['click', 'input', 'change'] as const) {
    el.addEventListener(type, () => counts[type]++);
  }
  return counts;
}

/** Collects form entries at submit time and cancels navigation. */
function captureSubmit(form: HTMLFormElement) {
  const result = { submits: 0, entries: [] as [string, FormDataEntryValue][] };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    result.submits++;
    result.entries = [...new FormData(form)];
  });
  return result;
}

describe('sta-checkbox', () => {
  describe('registration', () => {
    it('registers and renders', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      expect(el).to.be.instanceOf(StaCheckbox);
      // @open-wc/semantic-dom-diff types `.equal()` as returning a Promise, so await it.
      await expect(customElements.get('sta-checkbox')).to.equal(StaCheckbox);
      await expect(el.shadowRoot).to.not.equal(null);
    });
  });

  describe('axe', () => {
    const states: [string, TemplateResult][] = [
      ['unchecked', html`<sta-checkbox>Agree</sta-checkbox>`],
      ['checked', html`<sta-checkbox checked>Agree</sta-checkbox>`],
      ['indeterminate', html`<sta-checkbox indeterminate>All condiments</sta-checkbox>`],
      ['disabled', html`<sta-checkbox disabled>Agree</sta-checkbox>`],
      ['checked, disabled', html`<sta-checkbox checked disabled>Agree</sta-checkbox>`],
      ['required', html`<form><sta-checkbox required>Agree</sta-checkbox></form>`],
      ['label prop, no visible text', html`<sta-checkbox label="Select row"></sta-checkbox>`],
      [
        'in a fieldset group, disabled by fieldset',
        html`<form>
          <fieldset disabled>
            <legend>Sandwich condiments</legend>
            <sta-checkbox name="c" value="lettuce">Lettuce</sta-checkbox>
            <sta-checkbox name="c" value="tomato" checked>Tomato</sta-checkbox>
          </fieldset>
        </form>`,
      ],
      ['right-to-left', html`<div dir="rtl"><sta-checkbox>موافق</sta-checkbox></div>`],
      ['indeterminate and checked', html`<sta-checkbox indeterminate checked>All</sta-checkbox>`],
      ['indeterminate, disabled', html`<sta-checkbox indeterminate disabled>All</sta-checkbox>`],
      [
        'wrapped in a native label (label text also in the default slot)',
        html`<label><sta-checkbox>Agree</sta-checkbox></label>`,
      ],
      ['slotted element label text', html`<sta-checkbox><b>Agree</b> to terms</sta-checkbox>`],
    ];

    it('passes axe in every state and variant', async () => {
      for (const [, template] of states) {
        const el = await fixture<HTMLElement>(template);
        await expect(el).to.be.accessible();
      }
    });

    it('passes axe when invalid: required and reported, and with a custom error', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-checkbox id="req" required>Agree</sta-checkbox>
          <sta-checkbox id="custom">Subscribe</sta-checkbox>
        </form>
      `);
      const req = form.querySelector<StaCheckbox>('#req')!;
      const custom = form.querySelector<StaCheckbox>('#custom')!;
      custom.setCustomValidity('Choose at least one list');
      await expect(req.checkValidity() || custom.checkValidity()).to.equal(false);
      await expect(form).to.be.accessible();
    });
  });

  // One test per row of the spec's "Roles, states, and properties" table.
  describe('roles, states, and properties table', () => {
    it('Role: renders a native checkbox input as part="control" inside a label part="base"', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      const input = control(el);
      await expect(input.localName).to.equal('input');
      await expect(input.type).to.equal('checkbox');
      await expect(input.closest('[part="base"]')?.localName).to.equal('label');
      // No name, value, or form owner on the inner input: the host handles the form.
      await expect(input.name).to.equal('');
      await expect(input.form).to.equal(null);
    });

    it('Accessible name: default-slot text, or the label attribute as its fallback, inside the shadow label', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      const input = control(el);
      const slot = input.closest('label')!.querySelector('slot:not([name])') as HTMLSlotElement;
      const text = () =>
        slot
          .assignedNodes({ flatten: true })
          .map((n) => n.textContent)
          .join('')
          .trim();
      await expect(text()).to.equal('Agree');
      await expect(input.labels?.length).to.equal(1);
      // The slot wins over the attribute (CLAUDE.md section 6, Labels).
      el.label = 'Accept terms';
      await el.updateComplete;
      await expect(text()).to.equal('Agree');
      el.textContent = '';
      await el.updateComplete;
      await expect([text(), input.hasAttribute('aria-label')].join()).to.equal(
        'Accept terms,false',
      );
    });

    it('hide-label: the label is visually hidden and still names the checkbox', async () => {
      const el = await fixture<StaCheckbox>(
        html`<sta-checkbox label="Agree" hide-label></sta-checkbox>`,
      );
      const label = el.shadowRoot!.querySelector<HTMLElement>('[part="label"]')!;
      const r = label.getBoundingClientRect();
      await expect([r.width <= 1, r.height <= 1, control(el).labels?.length].join()).to.equal(
        'true,true,1',
      );
    });

    it('Accessible name: an external <label for> does not name it (section 5), so axe fails', async () => {
      // Known limitation until Reference Target ships: the label targets the host, not the
      // inner input. Asserted so a platform change that fixes it is noticed.
      const wrapper = await fixture<HTMLDivElement>(html`
        <div><label for="cb">Agree</label><sta-checkbox id="cb"></sta-checkbox></div>
      `);
      const el = wrapper.querySelector('sta-checkbox')!;
      await expect(el.labels.length).to.equal(1);
      await expect(control(el).labels?.length).to.equal(1); // only the empty shadow <label>
      await expect(wrapper).not.to.be.accessible();
    });

    it('Accessible name: aria-label on the host is not forwarded, so axe reports "label"', async () => {
      // Measured 2026-11-12 in all three engines (spec, Flagged risks). Authors use `label`.
      const wrapper = await fixture<HTMLDivElement>(
        html`<div><sta-checkbox aria-label="Agree"></sta-checkbox></div>`,
      );
      const el = wrapper.querySelector('sta-checkbox')!;
      await expect(control(el).hasAttribute('aria-label')).to.equal(false);
      await expect(wrapper).not.to.be.accessible();
      el.label = 'Agree';
      await el.updateComplete;
      await expect(wrapper).to.be.accessible();
    });

    it('Checked: the inner input follows checked', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      await expect(control(el).checked).to.equal(false);
      el.checked = true;
      await el.updateComplete;
      await expect(control(el).checked).to.equal(true);
      el.checked = false;
      await el.updateComplete;
      await expect(control(el).checked).to.equal(false);
    });

    it('Mixed: the inner input follows indeterminate, independent of checked', async () => {
      const el = await fixture<StaCheckbox>(
        html`<sta-checkbox indeterminate checked>All</sta-checkbox>`,
      );
      await expect(control(el).indeterminate).to.equal(true);
      await expect(control(el).checked).to.equal(true);
      el.indeterminate = false;
      await el.updateComplete;
      await expect(control(el).indeterminate).to.equal(false);
      await expect(control(el).checked).to.equal(true);
    });

    it('Disabled: native disabled from the property or a disabled fieldset', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox disabled>Agree</sta-checkbox>`);
      await expect(control(el).disabled).to.equal(true);
      el.disabled = false;
      await el.updateComplete;
      await expect(control(el).disabled).to.equal(false);

      const form = await fixture<HTMLFormElement>(
        html`<form>
          <fieldset disabled><sta-checkbox>Agree</sta-checkbox></fieldset>
        </form>`,
      );
      const inFieldset = form.querySelector('sta-checkbox')!;
      await inFieldset.updateComplete;
      await expect(control(inFieldset).disabled).to.equal(true);
      await expect(inFieldset.disabled).to.equal(false);

      form.querySelector('fieldset')!.disabled = false;
      await inFieldset.updateComplete;
      await expect(control(inFieldset).disabled).to.equal(false);
    });

    it('Required: native required on the inner input', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox required>Agree</sta-checkbox>`);
      await expect(control(el).required).to.equal(true);
      el.required = false;
      await el.updateComplete;
      await expect(control(el).required).to.equal(false);
    });

    it('Invalid: required and unchecked is valueMissing on the host; checked is valid', async () => {
      const form = await fixture<HTMLFormElement>(
        html`<form><sta-checkbox required>Agree</sta-checkbox></form>`,
      );
      const el = form.querySelector('sta-checkbox')!;
      await el.updateComplete;
      await expect(el.validity.valueMissing).to.equal(true);
      await expect(el.validationMessage).to.not.equal('');
      await expect(form.checkValidity()).to.equal(false);

      el.checked = true;
      await expect(el.validity.valid).to.equal(true);
      await expect(el.validationMessage).to.equal('');
      await expect(form.checkValidity()).to.equal(true);
    });

    it('Group: a fieldset and legend group the checkboxes (author markup)', async () => {
      const form = await fixture<HTMLFormElement>(
        html`<form>
          <fieldset>
            <legend>Sandwich condiments</legend>
            <sta-checkbox>Lettuce</sta-checkbox>
          </fieldset>
        </form>`,
      );
      const el = form.querySelector('sta-checkbox')!;
      await expect(form.querySelector('fieldset')!.elements[0] === el).to.equal(true);
    });

    it('Description: not in this version, so nothing is set on the inner input', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      await expect(control(el).hasAttribute('aria-describedby')).to.equal(false);
      const described = (control(el) as Element & { ariaDescribedByElements?: Element[] | null })
        .ariaDescribedByElements;
      await expect(described == null || described.length === 0).to.equal(true);
    });

    it('Host semantics: never sprouts role or aria-* attributes on the host', async () => {
      const el = await fixture<StaCheckbox>(
        html`<sta-checkbox checked indeterminate disabled required label="Agree"
          >Agree</sta-checkbox
        >`,
      );
      const sprouted = () =>
        el.getAttributeNames().filter((n) => n === 'role' || n.startsWith('aria-'));
      await expect(sprouted()).to.deep.equal([]);

      el.checked = false;
      el.indeterminate = false;
      el.disabled = false;
      el.label = 'Accept';
      await el.updateComplete;
      await expect(sprouted()).to.deep.equal([]);
    });
  });

  // One test per row of the spec's keyboard table, with real key events.
  describe('keyboard table', () => {
    it('Space toggles, clears indeterminate, fires input then change, and does not scroll', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div style="block-size: 300vh"><sta-checkbox>Agree</sta-checkbox></div>
      `);
      const el = wrapper.querySelector('sta-checkbox')!;
      const order: string[] = [];
      el.addEventListener('input', () => order.push(`input:${el.checked}`));
      el.addEventListener('change', () => order.push(`change:${el.checked}`));
      el.focus();
      const before = window.scrollY;

      await sendKeys({ press: ' ' });
      await expect(el.checked).to.equal(true);
      await expect(order).to.deep.equal(['input:true', 'change:true']);
      await expect(window.scrollY).to.equal(before);

      await sendKeys({ press: ' ' });
      await expect(el.checked).to.equal(false);

      el.indeterminate = true;
      await el.updateComplete;
      await sendKeys({ press: ' ' });
      await expect(el.indeterminate).to.equal(false);
      await expect(el.checked).to.equal(true);
      await el.updateComplete;
      await expect(control(el).indeterminate).to.equal(false);
    });

    it('Space does nothing while disabled', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div><input id="before" /><sta-checkbox disabled>Agree</sta-checkbox></div>
      `);
      const el = wrapper.querySelector('sta-checkbox')!;
      const counts = countEvents(el);
      el.focus();
      await sendKeys({ press: ' ' });
      await expect(el.checked).to.equal(false);
      await expect(counts).to.deep.equal({ click: 0, input: 0, change: 0 });
    });

    it('Tab: one tab stop with no host tabindex, like a native checkbox', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <input id="a" /><input type="checkbox" id="native" /><input id="b" />
          <sta-checkbox>Agree</sta-checkbox><input id="after" />
        </div>
      `);
      const el = wrapper.querySelector('sta-checkbox')!;
      await expect(el.hasAttribute('tabindex')).to.equal(false);

      wrapper.querySelector<HTMLInputElement>('#a')!.focus();
      await sendKeys({ press: 'Tab' });
      const nativeIsTabbable = document.activeElement?.id === 'native';

      wrapper.querySelector<HTMLInputElement>('#b')!.focus();
      await sendKeys({ press: 'Tab' });
      await expect(focusOf(el)).to.equal(nativeIsTabbable ? 'inner input' : 'input#after');
      if (nativeIsTabbable) {
        await sendKeys({ press: 'Tab' });
        await expect(focusOf(el)).to.equal('input#after');
        await sendKeys({ press: 'Shift+Tab' });
        await expect(focusOf(el)).to.equal('inner input');
      }
    });

    it('Tab skips the checkbox while disabled', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <input id="before" />
          <sta-checkbox disabled>Agree</sta-checkbox>
          <input id="after" />
        </div>
      `);
      wrapper.querySelector<HTMLInputElement>('#before')!.focus();
      await sendKeys({ press: 'Tab' });
      await expect(document.activeElement?.id).to.equal('after');
    });

    it('Enter has no action (no extra keys, CLAUDE.md 3.4)', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      const counts = countEvents(el);
      el.focus();
      await sendKeys({ press: 'Enter' });
      await expect(el.checked).to.equal(false);
      await expect(counts).to.deep.equal({ click: 0, input: 0, change: 0 });
    });
  });

  describe('activation', () => {
    it('a click on the box toggles once, with one click, input, and change', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      const counts = countEvents(el);
      await clickCenter(control(el));
      await expect(el.checked).to.equal(true);
      await expect(counts).to.deep.equal({ click: 1, input: 1, change: 1 });
    });

    it('a click on bare slotted label text toggles once, with one click', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      const counts = countEvents(el);
      await clickCenter(el.firstChild as Text);
      await expect(el.checked).to.equal(true);
      await expect(counts).to.deep.equal({ click: 1, input: 1, change: 1 });
    });

    it('a click on slotted element label text toggles once, with one click', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox><span>Agree</span></sta-checkbox>`);
      const counts = countEvents(el);
      await clickCenter(el.querySelector('span')!);
      await expect(el.checked).to.equal(true);
      await expect(counts).to.deep.equal({ click: 1, input: 1, change: 1 });
    });

    it('an external <label for> toggles once (decision D)', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div><label for="cb">Agree</label> <sta-checkbox id="cb"></sta-checkbox></div>
      `);
      const el = wrapper.querySelector('sta-checkbox')!;
      const counts = countEvents(el);
      await clickCenter(wrapper.querySelector('label')!);
      await expect(el.checked).to.equal(true);
      await expect(counts).to.deep.equal({ click: 1, input: 1, change: 1 });
    });

    it('a wrapping <label> toggles once', async () => {
      const label = await fixture<HTMLLabelElement>(html`
        <label><span id="text">Agree</span> <sta-checkbox></sta-checkbox></label>
      `);
      const el = label.querySelector('sta-checkbox')!;
      const counts = countEvents(el);
      await clickCenter(label.querySelector('#text')!);
      await expect(el.checked).to.equal(true);
      await expect(counts).to.deep.equal({ click: 1, input: 1, change: 1 });
    });

    it('host.click() toggles like input.click() (decision D)', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      const counts = countEvents(el);
      el.click();
      await expect(el.checked).to.equal(true);
      await expect(counts).to.deep.equal({ click: 1, input: 1, change: 1 });
    });

    it('canceling click reverts the toggle, natively, with no input or change', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      const counts = countEvents(el);
      el.addEventListener('click', (e) => e.preventDefault());
      await clickCenter(control(el));
      await expect(el.checked).to.equal(false);
      await expect(control(el).checked).to.equal(false);
      await expect(counts).to.deep.equal({ click: 1, input: 0, change: 0 });
    });

    it('does not toggle or fire events while disabled, by any route', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div><label for="cb">Agree</label> <sta-checkbox id="cb" disabled>Agree</sta-checkbox></div>
      `);
      const el = wrapper.querySelector('sta-checkbox')!;
      const counts = countEvents(el);
      await clickCenter(control(el));
      await clickCenter(el.firstChild as Text);
      await clickCenter(wrapper.querySelector('label')!);
      el.click();
      await expect(el.checked).to.equal(false);
      await expect(counts).to.deep.equal({ click: 0, input: 0, change: 0 });
    });

    it('change is a plain Event that bubbles and is not composed', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      const changed = oneEvent(el, 'change');
      el.click();
      const event = await changed;
      await expect(event.constructor.name).to.equal('Event');
      await expect(event.bubbles).to.equal(true);
      await expect(event.composed).to.equal(false);
    });

    it('click listeners, even document capture ones, see the toggled state, as natively', async () => {
      // For host.click() (and an external <label for>), capture listeners above the host
      // also see the original click aimed at the host, before it is stopped and forwarded
      // (spec, Flagged risks). That click comes before the toggle.
      const el = await fixture<StaCheckbox>(html`<sta-checkbox indeterminate>Agree</sta-checkbox>`);
      const seen: string[] = [];
      const record = (where: string) => () =>
        seen.push(`${where}:${el.checked}/${el.indeterminate}`);
      const onDocument = record('document-capture');
      document.addEventListener('click', onDocument, { capture: true });
      el.addEventListener('click', record('host'));
      try {
        await clickCenter(control(el));
        el.click();
      } finally {
        document.removeEventListener('click', onDocument, { capture: true });
      }
      await expect(seen).to.deep.equal([
        'document-capture:true/false',
        'host:true/false',
        'document-capture:true/false',
        'document-capture:false/false',
        'host:false/false',
      ]);
    });

    it('a canceled click restores checked and indeterminate on the host', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox indeterminate>Agree</sta-checkbox>`);
      let during = '';
      el.addEventListener('click', (e) => {
        during = `${el.checked}/${el.indeterminate}`;
        e.preventDefault();
      });
      await clickCenter(control(el));
      await expect(during).to.equal('true/false');
      await expect(`${el.checked}/${el.indeterminate}`).to.equal('false/true');
      await el.updateComplete;
      await expect(`${control(el).checked}/${control(el).indeterminate}`).to.equal('false/true');
    });

    it('input reaches the host with checked already updated', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      let seen: boolean | undefined;
      el.addEventListener('input', () => (seen = el.checked));
      el.click();
      await expect(seen).to.equal(true);
    });

    it('fires no events for programmatic changes', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      const counts = countEvents(el);
      el.checked = true;
      el.indeterminate = true;
      await el.updateComplete;
      await expect(counts).to.deep.equal({ click: 0, input: 0, change: 0 });
    });
  });

  describe('properties', () => {
    it('checked defaults to false and has no attribute', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      await expect(el.checked).to.equal(false);
      el.checked = true;
      await el.updateComplete;
      await expect(el.checked).to.equal(true);
      await expect(el.hasAttribute('checked')).to.equal(false);
      await expect(el.defaultChecked).to.equal(false);
    });

    it('defaultChecked defaults to false and reflects to the checked attribute', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      await expect(el.defaultChecked).to.equal(false);
      el.defaultChecked = true;
      await el.updateComplete;
      await expect(el.getAttribute('checked')).to.equal('');
      await expect(el.checked).to.equal(true); // not dirty yet, so it follows the default
      el.removeAttribute('checked');
      await el.updateComplete;
      await expect(el.defaultChecked).to.equal(false);
      await expect(el.checked).to.equal(false);
    });

    it('checked follows the checked attribute synchronously until dirty, as natively', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      el.setAttribute('checked', '');
      await expect(el.checked).to.equal(true); // no await: native checkedness updates at once
      el.removeAttribute('checked');
      await expect(el.checked).to.equal(false);

      // Upgrade: an element parsed with the attribute reports checked as soon as it is defined.
      const host = document.createElement('div');
      host.innerHTML = '<sta-checkbox checked>Upgraded</sta-checkbox>';
      const parsed = host.firstElementChild as StaCheckbox;
      await expect(parsed.checked).to.equal(true);
    });

    it('setting checked in code makes it dirty, so the checked attribute no longer applies', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      el.checked = false; // same value, still a change by script (native)
      el.setAttribute('checked', '');
      await el.updateComplete;
      await expect(el.defaultChecked).to.equal(true);
      await expect(el.checked).to.equal(false);
    });

    it('indeterminate defaults to false; the attribute sets it; it does not reflect', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>All</sta-checkbox>`);
      await expect(el.indeterminate).to.equal(false);
      el.setAttribute('indeterminate', '');
      await el.updateComplete;
      await expect(el.indeterminate).to.equal(true);
      el.removeAttribute('indeterminate');
      await el.updateComplete;
      await expect(el.indeterminate).to.equal(false);
      el.indeterminate = true;
      await el.updateComplete;
      await expect(el.hasAttribute('indeterminate')).to.equal(false);
    });

    it('disabled and required default to false and reflect', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      await expect([el.disabled, el.required]).to.deep.equal([false, false]);
      el.disabled = true;
      el.required = true;
      await el.updateComplete;
      await expect([el.hasAttribute('disabled'), el.hasAttribute('required')]).to.deep.equal([
        true,
        true,
      ]);
      el.removeAttribute('disabled');
      el.removeAttribute('required');
      await expect([el.disabled, el.required]).to.deep.equal([false, false]);
    });

    it('name defaults to an empty string, value to "on"; both reflect', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      await expect([el.name, el.value]).to.deep.equal(['', 'on']);
      el.name = 'terms';
      el.value = 'accepted';
      await el.updateComplete;
      await expect([el.getAttribute('name'), el.getAttribute('value')]).to.deep.equal([
        'terms',
        'accepted',
      ]);
      el.setAttribute('value', 'yes');
      await expect(el.value).to.equal('yes');
    });

    it('label defaults to undefined and does not reflect', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox></sta-checkbox>`);
      await expect(el.label).to.equal(undefined);
      el.label = 'Select row';
      await el.updateComplete;
      await expect(el.hasAttribute('label')).to.equal(false);
      el.setAttribute('label', 'Select all');
      await expect(el.label).to.equal('Select all');
    });

    it('form is the owning form, or null', async () => {
      const loose = await fixture<StaCheckbox>(html`<sta-checkbox>A</sta-checkbox>`);
      await expect(loose.form === null).to.equal(true);
      const form = await fixture<HTMLFormElement>(
        html`<form><sta-checkbox>A</sta-checkbox></form>`,
      );
      await expect(form.querySelector('sta-checkbox')!.form === form).to.equal(true);
    });

    it('labels lists associated external labels', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <label for="cb">For</label>
          <label>Wrapping <sta-checkbox id="cb">Agree</sta-checkbox></label>
        </div>
      `);
      const el = wrapper.querySelector('sta-checkbox')!;
      const texts = [...el.labels].map((l) => (l.textContent ?? '').trim().split(/\s+/)[0]);
      await expect(texts).to.deep.equal(['For', 'Wrapping']);
    });

    it('willValidate is true, and false when disabled directly or by a fieldset', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-checkbox id="a">A</sta-checkbox>
          <sta-checkbox id="b" disabled>B</sta-checkbox>
          <fieldset disabled><sta-checkbox id="c">C</sta-checkbox></fieldset>
        </form>
      `);
      const will = (id: string) => form.querySelector<StaCheckbox>(`#${id}`)!.willValidate;
      await expect([will('a'), will('b'), will('c')]).to.deep.equal([true, false, false]);
    });

    it('validity and validationMessage are current right after a property change', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox required>Agree</sta-checkbox>`);
      await expect(el.validity.valueMissing).to.equal(true);
      el.checked = true; // no await: native validity updates synchronously
      await expect(el.validity.valid).to.equal(true);
      await expect(el.validationMessage).to.equal('');
      el.checked = false;
      await expect(el.validity.valueMissing).to.equal(true);
    });

    it('checkValidity() and reportValidity() return validity and fire invalid on the host', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox required>Agree</sta-checkbox>`);
      let invalid = 0;
      el.addEventListener('invalid', () => invalid++);
      await expect(el.checkValidity()).to.equal(false);
      await expect(el.reportValidity()).to.equal(false);
      await expect(invalid).to.equal(2);
      el.checked = true;
      await expect(el.checkValidity()).to.equal(true);
      await expect(el.reportValidity()).to.equal(true);
      await expect(invalid).to.equal(2);
    });

    it('setCustomValidity() sets customError with the message; an empty string clears it', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      el.setCustomValidity('Pick this one');
      await expect(el.validity.customError).to.equal(true);
      await expect(el.validationMessage).to.equal('Pick this one');
      await expect(el.checkValidity()).to.equal(false);
      el.checked = true;
      await el.updateComplete;
      await expect(el.validity.customError).to.equal(true); // independent of checked (native)
      el.setCustomValidity('');
      await expect(el.validity.valid).to.equal(true);
      await expect(el.validationMessage).to.equal('');
    });
  });

  describe('events', () => {
    it('change and input fire only on user action, never for code, reset, or restore', async () => {
      const form = await fixture<HTMLFormElement>(
        html`<form><sta-checkbox name="a">A</sta-checkbox></form>`,
      );
      const el = form.querySelector('sta-checkbox')!;
      const counts = countEvents(el);
      el.checked = true;
      el.indeterminate = true;
      el.defaultChecked = true;
      el.setAttribute('indeterminate', '');
      await el.updateComplete;
      form.reset();
      el.formStateRestoreCallback('off');
      await el.updateComplete;
      await expect(counts).to.deep.equal({ click: 0, input: 0, change: 0 });

      el.focus();
      await sendKeys({ press: ' ' });
      await expect(counts).to.deep.equal({ click: 1, input: 1, change: 1 });
    });

    it('input passes through composed, once, and is not re-emitted', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      const events: Event[] = [];
      const onInput = (e: Event) => events.push(e);
      document.addEventListener('input', onInput);
      try {
        el.click();
      } finally {
        document.removeEventListener('input', onInput);
      }
      await expect(events.length).to.equal(1);
      await expect(events[0].composed && events[0].bubbles).to.equal(true);
      await expect(events[0].target === el).to.equal(true);
    });

    it('change does not leave the tree the host is in (not composed)', async () => {
      // Native-shaped: bubbles but not composed, like a native checkbox's change.
      const outer = await fixture<HTMLDivElement>(html`<div></div>`);
      const root = outer.attachShadow({ mode: 'open' });
      root.innerHTML = '<sta-checkbox>Agree</sta-checkbox>';
      const el = root.querySelector('sta-checkbox')!;
      await el.updateComplete;
      let inside = 0;
      let outside = 0;
      root.addEventListener('change', () => inside++);
      outer.addEventListener('change', () => outside++);
      el.click();
      await expect([inside, outside]).to.deep.equal([1, 0]);
    });

    it('focus, blur, and keydown pass through to the host once', async () => {
      const wrapper = await fixture<HTMLDivElement>(
        html`<div><sta-checkbox>Agree</sta-checkbox><input /></div>`,
      );
      const el = wrapper.querySelector('sta-checkbox')!;
      const seen: string[] = [];
      for (const type of ['focus', 'blur', 'keydown']) {
        el.addEventListener(type, () => seen.push(type));
      }
      el.focus();
      await sendKeys({ press: 'a' });
      wrapper.querySelector('input')!.focus();
      await expect(seen).to.deep.equal(['focus', 'keydown', 'blur']);
    });

    it('invalid fires on validation only, not on user toggles', async () => {
      const form = await fixture<HTMLFormElement>(
        html`<form><sta-checkbox required>Agree</sta-checkbox></form>`,
      );
      const el = form.querySelector('sta-checkbox')!;
      let invalid = 0;
      el.addEventListener('invalid', () => invalid++);
      el.click();
      el.click();
      await expect(invalid).to.equal(0);
      await expect(form.checkValidity()).to.equal(false);
      await expect(invalid).to.equal(1);
    });
  });

  describe('form behavior', () => {
    it('submits name=value only when checked, with the default value "on"', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-checkbox name="terms">Terms</sta-checkbox>
          <sta-checkbox name="news" value="weekly" checked>News</sta-checkbox>
          <sta-checkbox name="extra">Extra</sta-checkbox>
        </form>
      `);
      const submit = captureSubmit(form);
      const [terms] = form.querySelectorAll('sta-checkbox');
      terms.click();
      form.requestSubmit();
      await expect(submit.entries).to.deep.equal([
        ['terms', 'on'],
        ['news', 'weekly'],
      ]);
    });

    it('submits when checked and indeterminate; not when unchecked and indeterminate', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-checkbox name="a" checked indeterminate>A</sta-checkbox>
          <sta-checkbox name="b" indeterminate>B</sta-checkbox>
        </form>
      `);
      await expect([...new FormData(form)]).to.deep.equal([['a', 'on']]);
    });

    it('includes the value right after checked is set in code, without awaiting', async () => {
      const form = await fixture<HTMLFormElement>(
        html`<form><sta-checkbox name="a">A</sta-checkbox></form>`,
      );
      const submit = captureSubmit(form);
      form.querySelector('sta-checkbox')!.checked = true;
      form.requestSubmit();
      await expect(submit.entries).to.deep.equal([['a', 'on']]);
    });

    it('follows value and name changes', async () => {
      const form = await fixture<HTMLFormElement>(
        html`<form><sta-checkbox name="a" checked>A</sta-checkbox></form>`,
      );
      const el = form.querySelector('sta-checkbox')!;
      el.value = 'yes';
      await el.updateComplete;
      await expect([...new FormData(form)]).to.deep.equal([['a', 'yes']]);
      el.name = 'b';
      await el.updateComplete;
      await expect([...new FormData(form)]).to.deep.equal([['b', 'yes']]);
      el.name = '';
      await el.updateComplete;
      await expect([...new FormData(form)]).to.deep.equal([]);
    });

    it('includes name=value in a real (navigating) submission', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <iframe name="sta-checkbox-sink"></iframe>
          <form action="/src/tokens/tokens.css" method="get" target="sta-checkbox-sink">
            <sta-checkbox name="terms" checked>Terms</sta-checkbox>
          </form>
        </div>
      `);
      const frame = wrapper.querySelector('iframe')!;
      const loaded = oneEvent(frame, 'load');
      wrapper.querySelector('form')!.requestSubmit();
      await loaded;
      await expect(frame.contentWindow!.location.search).to.equal('?terms=on');
    });

    it('is left out of the form data when disabled, directly or via a fieldset', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-checkbox name="a" checked disabled>A</sta-checkbox>
          <fieldset disabled><sta-checkbox name="b" checked>B</sta-checkbox></fieldset>
          <sta-checkbox name="c" checked>C</sta-checkbox>
        </form>
      `);
      await expect([...new FormData(form)]).to.deep.equal([['c', 'on']]);
      form.querySelector('fieldset')!.disabled = false;
      await form.querySelector<StaCheckbox>('[name="b"]')!.updateComplete;
      await expect([...new FormData(form)]).to.deep.equal([
        ['b', 'on'],
        ['c', 'on'],
      ]);
    });

    it('is not disabled inside the first legend of a disabled fieldset (HTML rule)', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <fieldset disabled>
            <legend><sta-checkbox id="in-legend" name="l" checked>L</sta-checkbox></legend>
            <sta-checkbox id="in-body" name="b" checked>B</sta-checkbox>
          </fieldset>
        </form>
      `);
      const inLegend = form.querySelector<StaCheckbox>('#in-legend')!;
      const inBody = form.querySelector<StaCheckbox>('#in-body')!;
      await inLegend.updateComplete;
      await inBody.updateComplete;
      await expect(control(inLegend).disabled).to.equal(false);
      await expect(control(inBody).disabled).to.equal(true);
      await expect([...new FormData(form)]).to.deep.equal([['l', 'on']]);
    });

    it('combines its own disabled with a fieldset in either order', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <fieldset><sta-checkbox disabled>A</sta-checkbox></fieldset>
        </form>
      `);
      const fieldset = form.querySelector('fieldset')!;
      const el = form.querySelector('sta-checkbox')!;

      fieldset.disabled = true;
      el.disabled = false;
      await el.updateComplete;
      await expect(control(el).disabled).to.equal(true);

      fieldset.disabled = false;
      await el.updateComplete;
      await expect(control(el).disabled).to.equal(false);

      el.disabled = true;
      fieldset.disabled = true;
      await el.updateComplete;
      fieldset.disabled = false;
      await el.updateComplete;
      await expect(control(el).disabled).to.equal(true);
    });

    it('a required, unchecked checkbox blocks submission until checked', async () => {
      const form = await fixture<HTMLFormElement>(
        html`<form><sta-checkbox name="terms" required>Terms</sta-checkbox></form>`,
      );
      const el = form.querySelector('sta-checkbox')!;
      const submit = captureSubmit(form);
      let invalid = 0;
      el.addEventListener('invalid', () => invalid++);
      form.requestSubmit();
      await expect([submit.submits, invalid]).to.deep.equal([0, 1]);
      el.focus();
      await sendKeys({ press: ' ' });
      form.requestSubmit();
      await expect(submit.submits).to.equal(1);
      await expect(submit.entries).to.deep.equal([['terms', 'on']]);
    });

    it('reset restores defaultChecked, the form data, and validity', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-checkbox name="a" required>A</sta-checkbox>
          <sta-checkbox name="b" checked>B</sta-checkbox>
        </form>
      `);
      const [a, b] = [...form.querySelectorAll('sta-checkbox')];
      a.click();
      b.click();
      await expect([...new FormData(form)]).to.deep.equal([['a', 'on']]);
      await expect(a.validity.valid).to.equal(true);
      form.reset();
      await expect([...new FormData(form)]).to.deep.equal([['b', 'on']]);
      await expect(a.validity.valueMissing).to.equal(true);
    });

    it('associates with a form by the host form attribute', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <form id="cb-form"></form>
          <sta-checkbox form="cb-form" name="a" checked>A</sta-checkbox>
        </div>
      `);
      const form = wrapper.querySelector('form')!;
      const el = wrapper.querySelector('sta-checkbox')!;
      await expect(el.form === form).to.equal(true);
      await expect([...new FormData(form)]).to.deep.equal([['a', 'on']]);
    });

    it('formStateRestoreCallback receives the state saved with the value', async () => {
      // The browser passes back the state from setFormValue(value, state); check it round-trips
      // through the same values the component saves ("on" / "off").
      const el = await fixture<StaCheckbox>(html`<sta-checkbox checked value="x">A</sta-checkbox>`);
      el.formStateRestoreCallback('off');
      await expect(el.checked).to.equal(false);
      el.formStateRestoreCallback('on');
      await expect(el.checked).to.equal(true);
    });
  });

  describe('focus rules', () => {
    it('host.focus() focuses the inner input', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      el.focus();
      await expect(focusOf(el)).to.equal('inner input');
    });

    it('focus stays on the checkbox after activation', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      el.focus();
      await sendKeys({ press: ' ' });
      await expect(focusOf(el)).to.equal('inner input');
    });

    it('clicking the box or label text focuses it exactly when a native click would', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <label><input type="checkbox" id="native" /><span id="native-text">Native</span></label>
          <sta-checkbox><span>Agree</span></sta-checkbox>
        </div>
      `);
      const el = wrapper.querySelector('sta-checkbox')!;
      const blur = () => (document.activeElement as HTMLElement | null)?.blur();

      await clickCenter(wrapper.querySelector('#native')!);
      const nativeBoxFocuses = document.activeElement?.id === 'native';
      blur();
      await clickCenter(control(el));
      await expect(focusOf(el) === 'inner input').to.equal(nativeBoxFocuses);
      blur();

      await clickCenter(wrapper.querySelector('#native-text')!);
      const nativeTextFocuses = document.activeElement?.id === 'native';
      blur();
      await clickCenter(el.querySelector('span')!);
      await expect(focusOf(el) === 'inner input').to.equal(nativeTextFocuses);
    });

    it('a <label for> focuses it exactly when it would focus a native checkbox', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <label for="native">L1</label><input type="checkbox" id="native" />
          <label for="cb">L2</label><sta-checkbox id="cb"></sta-checkbox>
        </div>
      `);
      const el = wrapper.querySelector('sta-checkbox')!;
      const [nativeLabel, staLabel] = wrapper.querySelectorAll('label');
      await clickCenter(nativeLabel);
      const nativeFocusesFromLabel = document.activeElement?.id === 'native';
      (document.activeElement as HTMLElement | null)?.blur();

      await clickCenter(staLabel);
      await expect(focusOf(el) === 'inner input').to.equal(nativeFocusesFromLabel);
    });
  });

  describe('form reset and restore', () => {
    it('reset restores defaultChecked and leaves indeterminate alone (native)', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-checkbox name="a" checked>A</sta-checkbox>
          <sta-checkbox name="b">B</sta-checkbox>
        </form>
      `);
      const [a, b] = [...form.querySelectorAll('sta-checkbox')];
      a.click();
      b.click();
      b.indeterminate = true;
      await expect([a.checked, b.checked]).to.deep.equal([false, true]);
      form.reset();
      await expect([a.checked, b.checked]).to.deep.equal([true, false]);
      await expect(b.indeterminate).to.equal(true);
      await expect([...new FormData(form)]).to.deep.equal([['a', 'on']]);
      await Promise.all([a.updateComplete, b.updateComplete]);
      await expect([control(a).checked, control(b).checked]).to.deep.equal([true, false]);
    });

    it('the checked attribute applies until the state is dirty, and again after reset', async () => {
      const form = await fixture<HTMLFormElement>(
        html`<form><sta-checkbox>A</sta-checkbox></form>`,
      );
      const el = form.querySelector('sta-checkbox')!;
      el.setAttribute('checked', '');
      await el.updateComplete;
      await expect(el.checked).to.equal(true);

      el.click(); // user change: dirty
      el.removeAttribute('checked');
      el.setAttribute('checked', '');
      await el.updateComplete;
      await expect(el.checked).to.equal(false);

      form.reset();
      el.removeAttribute('checked');
      await el.updateComplete;
      await expect(el.checked).to.equal(false);
      el.setAttribute('checked', '');
      await el.updateComplete;
      await expect(el.checked).to.equal(true);
    });

    it('formStateRestoreCallback restores checkedness from the saved state', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>A</sta-checkbox>`);
      el.formStateRestoreCallback('on');
      await expect(el.checked).to.equal(true);
      el.formStateRestoreCallback('off');
      await expect(el.checked).to.equal(false);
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
      await sendMouse({ type: 'move', position: [0, 0] });
    });

    /** Parses a computed `rgb()` / `rgba()` color into channels. */
    function rgb(color: string): [number, number, number] {
      const [r, g, b] = (color.match(/[\d.]+/g) ?? []).map(Number);
      return [r, g, b];
    }

    /** WCAG 2.x contrast ratio between two computed colors. */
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

    /** Resolves a CSS color keyword (e.g. a system color) to its computed value. */
    function resolveColor(value: string): string {
      const probe = document.createElement('span');
      probe.style.color = value;
      document.body.append(probe);
      const computed = getComputedStyle(probe).color;
      probe.remove();
      return computed;
    }

    const part = (el: StaCheckbox, name: string) =>
      el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
    const styleOf = (el: StaCheckbox, name: string) => getComputedStyle(part(el, name));
    const shown = (el: StaCheckbox, cls: 'check' | 'dash') =>
      getComputedStyle(el.shadowRoot!.querySelector(`.${cls}`)!).display !== 'none';
    const surface = () => {
      const page = getComputedStyle(document.body).backgroundColor;
      return page === 'rgba(0, 0, 0, 0)' ? 'rgb(255, 255, 255)' : page;
    };

    it('meets the 24×24 CSS px minimum target size with no visible label', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox label="Select row"></sta-checkbox>`);
      const rect = part(el, 'base').getBoundingClientRect();
      await expect(rect.width >= 24 && rect.height >= 24).to.equal(true);
    });

    it('draws the box at the control size and reads component tokens first', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      const box = part(el, 'control').getBoundingClientRect();
      await expect([box.width, box.height]).to.deep.equal([18, 18]);
      await expect(styleOf(el, 'control').appearance).to.equal('none');
      el.style.setProperty('--sta-checkbox-bg', 'rgb(1, 2, 3)');
      await expect(styleOf(el, 'control').backgroundColor).to.equal('rgb(1, 2, 3)');
    });

    it('unchecked: visible border with at least 3:1 against the surface; no mark', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      const s = styleOf(el, 'control');
      await expect(s.borderTopStyle).to.equal('solid');
      await expect(s.borderTopColor).to.equal('rgb(133, 136, 143)');
      await expect(contrast(s.borderTopColor, surface()) >= 3).to.equal(true);
      await expect([shown(el, 'check'), shown(el, 'dash')]).to.deep.equal([false, false]);
      const label = styleOf(el, 'base');
      await expect(contrast(label.color, surface()) >= 4.5).to.equal(true);
    });

    it('checked: filled box and checkmark with at least 3:1 contrast', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox checked>Agree</sta-checkbox>`);
      const box = styleOf(el, 'control');
      await expect(box.backgroundColor).to.equal('rgb(31, 95, 191)');
      await expect(contrast(box.backgroundColor, surface()) >= 3).to.equal(true);
      await expect([shown(el, 'check'), shown(el, 'dash')]).to.deep.equal([true, false]);
      const mark = styleOf(el, 'indicator').color;
      await expect(contrast(mark, box.backgroundColor) >= 3).to.equal(true);
    });

    it('indeterminate: dash instead of checkmark, whether or not checked', async () => {
      const el = await fixture<StaCheckbox>(
        html`<sta-checkbox indeterminate checked>All</sta-checkbox>`,
      );
      await expect([shown(el, 'check'), shown(el, 'dash')]).to.deep.equal([false, true]);
      await expect(styleOf(el, 'control').backgroundColor).to.equal('rgb(31, 95, 191)');
      el.checked = false;
      await el.updateComplete;
      await expect([shown(el, 'check'), shown(el, 'dash')]).to.deep.equal([false, true]);
    });

    it('unchecked hover changes the border to the hover token (at least 3:1)', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      if (!matchMedia('(hover: hover)').matches) return;
      const rect = part(el, 'base').getBoundingClientRect();
      await sendMouse({ type: 'move', position: [Math.round(rect.x + 2), Math.round(rect.y + 2)] });
      const border = styleOf(el, 'control').borderTopColor;
      await expect(border).to.equal('rgb(31, 95, 191)');
      await expect(contrast(border, surface()) >= 3).to.equal(true);
    });

    it('checked hover uses the hover token', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox checked>Agree</sta-checkbox>`);
      if (!matchMedia('(hover: hover)').matches) return;
      const rect = part(el, 'base').getBoundingClientRect();
      await sendMouse({ type: 'move', position: [Math.round(rect.x + 2), Math.round(rect.y + 2)] });
      await expect(styleOf(el, 'control').backgroundColor).to.equal('rgb(25, 78, 157)');
    });

    it('disabled uses the disabled tokens, directly or via a fieldset, checked or not', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-checkbox disabled>A</sta-checkbox>
          <sta-checkbox disabled checked>B</sta-checkbox>
          <fieldset disabled><sta-checkbox>C</sta-checkbox></fieldset>
        </form>
      `);
      const boxes = [...form.querySelectorAll('sta-checkbox')];
      await Promise.all(boxes.map((b) => b.updateComplete));
      for (const el of boxes) {
        const box = styleOf(el, 'control');
        await expect(box.backgroundColor).to.equal('rgb(233, 233, 236)');
        await expect(box.borderTopColor).to.equal('rgb(98, 101, 108)');
        await expect(styleOf(el, 'base').color).to.equal('rgb(98, 101, 108)');
        await expect(styleOf(el, 'base').cursor).to.equal('not-allowed');
      }
      await expect(styleOf(boxes[1], 'indicator').color).to.equal('rgb(98, 101, 108)');
      await expect(shown(boxes[1], 'check')).to.equal(true);
    });

    it('draws a focus-visible outline on the box with at least 3:1 against the page', async () => {
      const wrapper = await fixture<HTMLDivElement>(
        html`<div><input /><sta-checkbox>Agree</sta-checkbox></div>`,
      );
      const el = wrapper.querySelector('sta-checkbox')!;
      // Reach it by keyboard. If the engine leaves checkboxes out of the Tab order, a key press
      // followed by programmatic focus is what counts as keyboard focus.
      wrapper.querySelector('input')!.focus();
      await sendKeys({ press: 'Tab' });
      if (focusOf(el) !== 'inner input') {
        await sendKeys({ press: 'Shift' });
        el.focus();
      }
      const s = styleOf(el, 'control');
      await expect(part(el, 'control').matches(':focus-visible')).to.equal(true);
      await expect(s.outlineStyle).to.equal('solid');
      await expect(s.outlineWidth).to.equal('2px');
      await expect(s.outlineOffset).to.equal('2px');
      await expect(contrast(s.outlineColor, surface()) >= 3).to.equal(true);
    });

    it('honors [hidden] on the host', async () => {
      const el = await fixture<StaCheckbox>(html`<sta-checkbox hidden>Agree</sta-checkbox>`);
      await expect(getComputedStyle(el).display).to.equal('none');
    });

    it('places the box at inline-start in both directions (RTL)', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <sta-checkbox id="ltr">Agree</sta-checkbox>
          <div dir="rtl"><sta-checkbox id="rtl">موافق</sta-checkbox></div>
        </div>
      `);
      const x = (id: string, name: string) =>
        part(wrapper.querySelector<StaCheckbox>(`#${id}`)!, name).getBoundingClientRect().x;
      await expect(x('ltr', 'control') < x('ltr', 'label')).to.equal(true);
      await expect(x('rtl', 'control') > x('rtl', 'label')).to.equal(true);
    });

    it('has no motion, so reduced motion needs no override', async () => {
      await emulateMedia({ reducedMotion: 'reduce' });
      const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
      for (const name of ['base', 'control', 'indicator']) {
        const s = styleOf(el, name);
        await expect(s.transitionDuration).to.equal('0s');
        await expect(s.animationName).to.equal('none');
      }
    });

    describe('forced colors', () => {
      beforeEach(async function () {
        await emulateMedia({ forcedColors: 'active' }).catch(() => undefined);
        // Skip if the engine cannot emulate forced colors.
        if (!matchMedia('(forced-colors: active)').matches) this.skip();
      });

      it('gives the box a ButtonText edge, checked or not', async () => {
        const el = await fixture<StaCheckbox>(html`<sta-checkbox>Agree</sta-checkbox>`);
        await expect(styleOf(el, 'control').borderTopColor).to.equal(resolveColor('ButtonText'));
        el.checked = true;
        await el.updateComplete;
        await expect(styleOf(el, 'control').borderTopColor).to.equal(resolveColor('ButtonText'));
      });

      it('shows checked by a CanvasText mark on Canvas', async () => {
        const el = await fixture<StaCheckbox>(html`<sta-checkbox checked>Agree</sta-checkbox>`);
        await expect(shown(el, 'check')).to.equal(true);
        await expect(styleOf(el, 'indicator').color).to.equal(resolveColor('CanvasText'));
        await expect(styleOf(el, 'control').backgroundColor).to.equal(resolveColor('Canvas'));
      });

      it('shows disabled in GrayText, checked or not', async () => {
        for (const template of [
          html`<sta-checkbox disabled>Agree</sta-checkbox>`,
          html`<sta-checkbox disabled checked>Agree</sta-checkbox>`,
        ]) {
          const el = await fixture<StaCheckbox>(template);
          await expect(styleOf(el, 'base').color).to.equal(resolveColor('GrayText'));
          await expect(styleOf(el, 'control').borderTopColor).to.equal(resolveColor('GrayText'));
          await expect(styleOf(el, 'indicator').color).to.equal(resolveColor('GrayText'));
        }
      });
    });
  });

  // Package-internal description hook added for Tooltip (tooltip.spec.md decision I).
  describe('description target', () => {
    it('a description added to the host lands on the inner <input>', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <sta-checkbox>Save</sta-checkbox>
          <p id="desc">Saves the draft</p>
        </div>
      `);
      const el = wrapper.querySelector<StaCheckbox>('sta-checkbox')!;
      await el.updateComplete;
      const desc = wrapper.querySelector('#desc')!;
      const inner = el.shadowRoot!.querySelector('[part="control"]')!;
      await expect(addDescription(el, desc) === inner).to.equal(true);
      await expect((inner.ariaDescribedByElements ?? []).map((e) => e.id)).to.deep.equal(['desc']);
      await expect(el.getAttributeNames().filter((n) => n.startsWith('aria-'))).to.deep.equal([]);
      removeDescription(inner, desc);
      await expect(inner.ariaDescribedByElements).to.equal(null);
    });
  });
});

// Field parity (field-parity.spec.md), Stage 3: the shared field API is present. Behavior is
// tested from Stage 4 on.
describe('sta-checkbox field parity: API', () => {
  it('has hint, error, and readonly, with their defaults', async () => {
    const el = await fixture<StaCheckbox>(html`<sta-checkbox></sta-checkbox>`);
    await expect(el.hint === undefined).to.equal(true);
    await expect(el.error).to.equal('');
    await expect(el.readOnly).to.equal(false);
    await expect(el.hasAttribute('error')).to.equal(false);
  });

  it('reads them from attributes; error and readonly reflect, hint does not', async () => {
    const el = await fixture<StaCheckbox>(
      html`<sta-checkbox hint="Help" error="Wrong" readonly></sta-checkbox>`,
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

describe('sta-checkbox field parity: semantics', () => {
  it('Description: the hint, then the error; nothing without them', async () => {
    const el = await fixture<StaCheckbox>(html`<sta-checkbox label="Agree"></sta-checkbox>`);
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="control"]')!;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('');
    el.hint = 'Help text';
    await el.updateComplete;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('Help text');
    el.error = 'Something is wrong';
    await el.updateComplete;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('Help text | Something is wrong');
  });

  it('The hint slot wins over the attribute and describes the control', async () => {
    const el = await fixture<StaCheckbox>(
      html`<sta-checkbox label="Agree" hint="Plain"
        ><span slot="hint">Rich <a href="#x">hint</a></span></sta-checkbox
      >`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="control"]')!;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('Rich hint');
  });

  it('Invalid: false until there is an error, then true; the user-invalid state follows', async () => {
    const el = await fixture<StaCheckbox>(html`<sta-checkbox label="Agree"></sta-checkbox>`);
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="control"]')!;
    await expect(t.getAttribute('aria-invalid')).to.equal('false');
    await expect(el.matches(':state(user-invalid)')).to.equal(false);
    el.error = 'Something is wrong';
    await el.updateComplete;
    await expect(t.getAttribute('aria-invalid')).to.equal('true');
    await expect(el.matches(':state(user-invalid)')).to.equal(true);
  });

  it('The error is shown with its icon, and hidden without one', async () => {
    const el = await fixture<StaCheckbox>(html`<sta-checkbox label="Agree"></sta-checkbox>`);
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
    const el = await fixture<StaCheckbox>(
      html`<sta-checkbox label="Agree" hint="Help text" error="Something is wrong"></sta-checkbox>`,
    );
    await expect(el).to.be.accessible();
  });

  it('Read-only: aria-readonly on the role element; none while disabled (decision G)', async () => {
    const el = await fixture<StaCheckbox>(
      html`<sta-checkbox label="Agree" readonly></sta-checkbox>`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="control"]')!;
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
    const el = await fixture<StaCheckbox>(
      html`<sta-checkbox label="Agree" hint="Set by your plan." readonly></sta-checkbox>`,
    );
    await expect(el).to.be.accessible();
  });
});

describe('sta-checkbox field parity: name and invalid at load', () => {
  it('Name: the label text alone, by aria-labelledby; the hint and error stay out of it (decision B)', async () => {
    const el = await fixture<StaCheckbox>(
      html`<sta-checkbox label="Agree" hint="Read them first." error="Required"></sta-checkbox>`,
    );
    const input = el.shadowRoot!.querySelector<HTMLInputElement>('[part="control"]')!;
    const id = input.getAttribute('aria-labelledby')!;
    await expect(el.shadowRoot!.getElementById(id)?.textContent?.trim()).to.equal('Agree');
    await expect(el.shadowRoot!.getElementById(id)?.getAttribute('part')).to.equal('label');
  });

  it('Invalid: a required checkbox is not invalid at load; true after a failed check; false once checked (decision E)', async () => {
    const el = await fixture<StaCheckbox>(
      html`<sta-checkbox label="Agree" required></sta-checkbox>`,
    );
    const input = el.shadowRoot!.querySelector<HTMLInputElement>('[part="control"]')!;
    await expect(input.getAttribute('aria-invalid')).to.equal('false');
    el.reportValidity();
    await el.updateComplete;
    await expect(input.getAttribute('aria-invalid')).to.equal('true');
    input.click();
    await el.updateComplete;
    await expect([el.checked, input.getAttribute('aria-invalid')]).to.deep.equal([true, 'false']);
  });

  it('A user toggle makes it user-invalid: unchecking a required box shows the error', async () => {
    const el = await fixture<StaCheckbox>(
      html`<sta-checkbox label="Agree" required checked></sta-checkbox>`,
    );
    const input = el.shadowRoot!.querySelector<HTMLInputElement>('[part="control"]')!;
    input.click();
    await el.updateComplete;
    await expect([el.checked, input.getAttribute('aria-invalid')]).to.deep.equal([false, 'true']);
  });

  it('A click on the hint toggles the box, as text in a native label does (decision B)', async () => {
    const el = await fixture<StaCheckbox>(
      html`<sta-checkbox label="Agree" hint="Read them first."></sta-checkbox>`,
    );
    let changes = 0;
    el.addEventListener('change', () => changes++);
    el.shadowRoot!.querySelector<HTMLElement>('[part="hint"]')!.click();
    await el.updateComplete;
    await expect([el.checked, changes]).to.deep.equal([true, 1]);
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

describe('sta-checkbox field parity: read-only keys and clicks', () => {
  const readOnly = () =>
    fixture<StaCheckbox>(html`<sta-checkbox label="Agree" readonly></sta-checkbox>`);

  it('Space: nothing (the click is canceled, so the box does not flip)', async () => {
    const el = await readOnly();
    const events = fpCount(el, ['input', 'change']);
    el.focus();
    await sendKeys({ press: 'Space' });
    await el.updateComplete;
    const input = el.shadowRoot!.querySelector<HTMLInputElement>('[part="control"]')!;
    await expect([el.checked, input.checked, events()]).to.deep.equal([false, false, '']);
  });

  it('Clicks on the box, the label, the hint, and the host change nothing', async () => {
    const el = await fixture<StaCheckbox>(
      html`<sta-checkbox label="Agree" hint="Set by admin." readonly checked></sta-checkbox>`,
    );
    const events = fpCount(el, ['input', 'change']);
    for (const p of ['control', 'label', 'hint']) {
      el.shadowRoot!.querySelector<HTMLElement>(`[part="${p}"]`)!.click();
    }
    el.click();
    await el.updateComplete;
    await expect([el.checked, events()]).to.deep.equal([true, '']);
  });

  it('Code can still change it (decision G)', async () => {
    const el = await readOnly();
    el.checked = true;
    await el.updateComplete;
    const input = el.shadowRoot!.querySelector<HTMLInputElement>('[part="control"]')!;
    await expect([el.checked, input.checked]).to.deep.equal([true, true]);
  });

  it('Tab, Shift + Tab: a read-only checkbox is a Tab stop exactly as an editable one', async () => {
    const [editable, ro] = await fpTabParity(
      (r) => html`<sta-checkbox label="Agree" ?readonly=${r}></sta-checkbox>`,
    );
    await expect(ro).to.equal(editable);
  });
});

describe('sta-checkbox field parity: styling', () => {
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

  const INNER = '';
  /** Renders the control inside a box with the given theme and direction; returns the control. */
  const make = async (attrs: string, theme = 'light', dir = 'ltr', inner = INNER) => {
    const box = await fixture<HTMLElement>(
      `<div data-sta-theme="${theme}" dir="${dir}" style="background: var(--sta-color-surface)"><sta-checkbox label="Field" ${attrs}>${inner}</sta-checkbox></div>`,
    );
    const el = box.querySelector<StaCheckbox>('sta-checkbox')!;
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
  const showError = async (el: StaCheckbox) => {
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

  it('hint: --sta-checkbox-hint-fg themes it; disabled uses the disabled text color', async () => {
    const el = await make('hint="Help text" style="--sta-checkbox-hint-fg: rgb(1, 2, 3)"');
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

  it('error: hidden while there is none; --sta-checkbox-error-fg themes it', async () => {
    const none = await make('');
    await expect(cs(partOf(none, 'error')).display).to.equal('none');
    const el = await make('error="Wrong" style="--sta-checkbox-error-fg: rgb(1, 2, 3)"');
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
    it(`user-invalid: a danger edge on [part="control"], 3:1 or more (${theme})`, async () => {
      const el = await make('error="Wrong"', theme);
      const plain = cs(partOf(await make('', theme), 'control')).borderTopColor;
      await showError(el);
      const edge = cs(partOf(el, 'control')).borderTopColor;
      await expect([el.matches(':state(user-invalid)'), edge !== plain]).to.deep.equal([
        true,
        true,
      ]);
      await expect(edge).to.equal(resolve(el, 'var(--sta-color-danger-border)'));
      await expect(contrast(edge, resolve(el, 'var(--sta-color-surface)')) >= 3).to.equal(true);
    });
  }

  it('user-invalid: --sta-checkbox-border-color-invalid themes the edge; CanvasText in forced colors', async () => {
    const el = await make(
      'error="Wrong" style="--sta-checkbox-border-color-invalid: rgb(1, 2, 3)"',
    );
    await showError(el);
    await expect(cs(partOf(el, 'control')).borderTopColor).to.equal('rgb(1, 2, 3)');
    await emulateMedia({ forcedColors: 'active' });
    const fc = await make('error="Wrong"');
    await showError(fc);
    await expect(cs(partOf(fc, 'control')).borderTopColor).to.equal(resolve(fc, 'CanvasText'));
  });

  for (const theme of ['light', 'dark']) {
    it(`read-only: a raised fill on [part="control"] with a 3:1 edge (${theme})`, async () => {
      const el = await make('readonly', theme);
      const fill = partOf(el, 'control');
      await expect(cs(fill).backgroundColor).to.equal(
        resolve(el, 'var(--sta-color-surface-raised)'),
      );
      await expect(contrast(cs(fill).borderTopColor, cs(fill).backgroundColor) >= 3).to.equal(true);
    });
  }

  it('read-only: --sta-checkbox-bg-readonly themes it; Canvas in forced colors', async () => {
    const el = await make('readonly style="--sta-checkbox-bg-readonly: rgb(1, 2, 3)"');
    await expect(cs(partOf(el, 'control')).backgroundColor).to.equal('rgb(1, 2, 3)');
    await emulateMedia({ forcedColors: 'active' });
    const fc = await make('readonly');
    await expect(cs(partOf(fc, 'control')).backgroundColor).to.equal(resolve(fc, 'Canvas'));
  });

  it('read-only: disabled wins, so it looks exactly as a disabled control', async () => {
    const both = await make('readonly disabled');
    const off = await make('disabled');
    await expect(cs(partOf(both, 'control')).backgroundColor).to.equal(
      cs(partOf(off, 'control')).backgroundColor,
    );
    await expect(cs(partOf(both, 'control')).borderTopColor).to.equal(
      cs(partOf(off, 'control')).borderTopColor,
    );
  });

  it('read-only: no hover change, and the default cursor', async () => {
    const el = await make('readonly');
    const fill = partOf(el, 'control');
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

  for (const theme of ['light', 'dark']) {
    it(`read-only checked: a neutral fill and a surface mark, 3:1 or more (${theme}; open item 1)`, async () => {
      const el = await make('readonly checked', theme, 'ltr', INNER);
      const fill = cs(partOf(el, 'control')).backgroundColor;
      await expect(fill).to.equal(resolve(el, 'var(--sta-color-text-subtle)'));
      const mark = cs(partOf(el, 'indicator')).color;
      await expect(mark).to.equal(resolve(el, 'var(--sta-color-surface)'));
      await expect(contrast(mark, fill) >= 3).to.equal(true);
      await expect(contrast(fill, resolve(el, 'var(--sta-color-surface)')) >= 3).to.equal(true);
    });
  }

  it('read-only checked: --sta-checkbox-bg-checked-readonly themes it', async () => {
    const el = await make(
      'readonly checked style="--sta-checkbox-bg-checked-readonly: rgb(1, 2, 3)"',
      'light',
      'ltr',
      INNER,
    );
    await expect(cs(partOf(el, 'control')).backgroundColor).to.equal('rgb(1, 2, 3)');
  });

  for (const dir of ['ltr', 'rtl']) {
    it(`layout: the hint and error line up with the label text, under it (${dir})`, async () => {
      const el = await make('hint="Help" error="Wrong"', 'light', dir);
      const [label, hint, error] = ['label', 'hint', 'error'].map((p) =>
        partOf(el, p).getBoundingClientRect(),
      );
      const start = (r: DOMRect) => Math.round(dir === 'ltr' ? r.left : r.right);
      await expect([start(hint), start(error)]).to.deep.equal([start(label), start(label)]);
      await expect(hint.top >= label.bottom - 0.5 && error.top >= hint.bottom - 0.5).to.equal(true);
    });
  }
});

// Field parity (field-parity.spec.md), Stage 7: forms, events, the tooltip, and axe in every state.
describe('sta-checkbox field parity: forms, events, and every state', () => {
  const internalsOf = (el: Element): ElementInternals =>
    (el as unknown as { internals: ElementInternals }).internals;
  const inForm = async (attrs: string, inner = '', theme = 'light') => {
    const form = await fixture<HTMLFormElement>(
      `<form data-sta-theme="${theme}" style="background: var(--sta-color-surface); color: var(--sta-color-text)"><sta-checkbox label="Field" ${attrs}>${inner}</sta-checkbox></form>`,
    );
    const el = form.querySelector<StaCheckbox>('sta-checkbox')!;
    await el.updateComplete;
    return { form, el };
  };
  const errorText = (el: StaCheckbox) =>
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
      el.shadowRoot!.querySelector('[part="control"]')!.getAttribute('aria-invalid'),
      internalsOf(el).ariaInvalid,
    ]).to.deep.equal(['false', 'false']);
    el.error = 'Wrong';
    await el.updateComplete;
    await expect([
      el.shadowRoot!.querySelector('[part="control"]')!.getAttribute('aria-invalid'),
      internalsOf(el).ariaInvalid,
    ]).to.deep.equal(['true', 'true']);
  });

  it('read-only: the value is still submitted (decision G)', async () => {
    const { form } = await inForm('name="n" readonly checked', '');
    await expect(new FormData(form).get('n')).to.equal('on');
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
    const { form } = await inForm('readonly hint="Set by admin." checked', '');
    await expect(form).to.be.accessible();
    const both = await inForm('readonly disabled hint="Set by admin." checked', '');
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
      `<div><sta-checkbox id="fp-t" label="Field" hint="Help text" error="Wrong"></sta-checkbox><sta-tooltip for="fp-t">Tip text</sta-tooltip></div>`,
    );
    const el = wrap.querySelector<StaCheckbox>('sta-checkbox')!;
    await el.updateComplete;
    await wrap.querySelector<HTMLElement & { updateComplete: Promise<unknown> }>('sta-tooltip')!
      .updateComplete;
    await expect(
      fpTexts(
        el.shadowRoot!.querySelector<HTMLElement>('[part="control"]')!.ariaDescribedByElements,
      ),
    ).to.equal('Help text | Wrong | Tip text');
  });
});

describe('sta-checkbox field parity: Stage 10 review', () => {
  it('readonly bars validation at once, in the same task as the property is set', async () => {
    const form = await fixture<HTMLFormElement>(
      html`<form><sta-checkbox name="t" required>Terms</sta-checkbox></form>`,
    );
    const el = form.querySelector<StaCheckbox>('sta-checkbox')!;
    await el.updateComplete;
    el.readOnly = true;
    await expect([
      el.hasAttribute('readonly'),
      el.willValidate,
      form.checkValidity(),
    ]).to.deep.equal([true, false, true]);
    el.readOnly = false;
    await expect([el.hasAttribute('readonly'), el.willValidate]).to.deep.equal([false, true]);
    // The attribute still drives the property, and removing it leaves no stray write.
    el.setAttribute('readonly', '');
    await expect(el.readOnly).to.equal(true);
    el.removeAttribute('readonly');
    await el.updateComplete;
    await expect([el.readOnly, el.hasAttribute('readonly')]).to.deep.equal([false, false]);
  });

  it('forced colors: a checked box keeps its edge while hovered (editable and read-only)', async () => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/tokens/tokens.css';
    const loaded = new Promise((r) => link.addEventListener('load', r));
    document.head.append(link);
    await loaded;
    try {
      await emulateMedia({ forcedColors: 'active' });
      for (const ro of [false, true]) {
        const el = await fixture<StaCheckbox>(
          html`<sta-checkbox checked ?readonly=${ro} style="--sta-motion-duration-short: 0s"
            >Backup</sta-checkbox
          >`,
        );
        const box = el.shadowRoot!.querySelector<HTMLElement>('[part="control"]')!;
        const r = box.getBoundingClientRect();
        await sendMouse({
          type: 'move',
          position: [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)],
        });
        await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
        const cs = getComputedStyle(box);
        await expect(
          `${ro}: ${cs.borderTopColor === cs.backgroundColor ? 'edge lost' : 'edge kept'}`,
        ).to.equal(`${ro}: edge kept`);
      }
    } finally {
      await resetMouse();
      await emulateMedia({ forcedColors: 'none' });
      link.remove();
    }
  });
});
