import { html, type TemplateResult } from 'lit';
import { expect, fixture, oneEvent } from '@open-wc/testing';
import { emulateMedia, sendKeys, sendMouse } from '@web/test-runner-commands';
import { StaSwitch } from './switch.js';

/** The host's ElementInternals, where the role and states live (protected in the class). */
function internalsOf(el: StaSwitch): ElementInternals {
  return (el as unknown as { internals: ElementInternals }).internals;
}

function part(el: StaSwitch, name: string): HTMLElement {
  const found = el.shadowRoot?.querySelector<HTMLElement>(`[part="${name}"]`);
  if (!found) throw new Error(`part="${name}" not rendered`);
  return found;
}

/** WebKit focuses tabindex elements on click but not native checkboxes (spec: documented). */
const isWebKit =
  /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Firefox/.test(navigator.userAgent);

/** Describes what has focus, as a string, so failed assertions print without serializing DOM. */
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

function focusOf(): string {
  const el = document.activeElement;
  return el ? `${el.localName}${el.id ? '#' + el.id : ''}` : 'nothing';
}

/** Clicks the center of an element with a real mouse event. */
async function clickCenter(target: Element): Promise<void> {
  const rect = target.getBoundingClientRect();
  await sendMouse({
    type: 'click',
    position: [Math.round(rect.x + rect.width / 2), Math.round(rect.y + rect.height / 2)],
  });
}

/**
 * Records `click`, `input`, and `change` reaching host listeners, with `checked` at the time.
 * Approved order (spec, decision C follow-up): the host's own click listener runs first,
 * toggles, and dispatches `input` then `change`; listeners added later see the `click` after.
 */
function recordEvents(el: StaSwitch) {
  const log: string[] = [];
  for (const type of ['click', 'input', 'change'] as const) {
    el.addEventListener(type, () => log.push(`${type}:${el.checked}`));
  }
  return log;
}

describe('sta-switch', () => {
  describe('registration', () => {
    it('registers and renders', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      expect(el).to.be.instanceOf(StaSwitch);
      // @open-wc/semantic-dom-diff types `.equal()` as returning a Promise, so await it.
      await expect(customElements.get('sta-switch')).to.equal(StaSwitch);
      await expect(el.shadowRoot).to.not.equal(null);
    });
  });

  describe('axe', () => {
    const states: [string, TemplateResult][] = [
      ['off', html`<sta-switch>Notifications</sta-switch>`],
      ['on', html`<sta-switch checked>Notifications</sta-switch>`],
      ['disabled', html`<sta-switch disabled>Notifications</sta-switch>`],
      ['on, disabled', html`<sta-switch checked disabled>Notifications</sta-switch>`],
      ['required', html`<form><sta-switch required>Accept updates</sta-switch></form>`],
      ['label prop, no visible text', html`<sta-switch label="Wi-Fi"></sta-switch>`],
      [
        'external label for',
        html`<div><label for="sw">Bluetooth</label><sta-switch id="sw"></sta-switch></div>`,
      ],
      [
        'author aria-describedby',
        html`<div>
          <sta-switch aria-describedby="hint">Dark mode</sta-switch>
          <p id="hint">Applies to every page.</p>
        </div>`,
      ],
      [
        'group, disabled by fieldset',
        html`<form>
          <fieldset disabled>
            <legend>Environmental controls</legend>
            <sta-switch name="lights" value="living">Living room lights</sta-switch>
            <sta-switch name="lights" value="outdoor" checked>Outdoor lights</sta-switch>
          </fieldset>
        </form>`,
      ],
      ['right-to-left', html`<div dir="rtl"><sta-switch>الإشعارات</sta-switch></div>`],
    ];

    it('passes axe in every state and variant', async () => {
      for (const [, template] of states) {
        const el = await fixture<HTMLElement>(template);
        await expect(el).to.be.accessible();
      }
    });
  });

  // One test per row of the spec's "Roles, states, and properties" table.
  describe('roles, states, and properties table', () => {
    it('Role: switch on the host through ElementInternals', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      await expect(internalsOf(el).role).to.equal('switch');
    });

    it('Accessible name: the content, from the default slot or the label attribute as its fallback', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      const slot = part(el, 'label').querySelector('slot')!;
      const text = () =>
        slot
          .assignedNodes({ flatten: true })
          .map((n) => n.textContent)
          .join('')
          .trim();
      await expect(text()).to.equal('Notifications');
      el.label = 'Push notifications';
      await el.updateComplete;
      await expect(text()).to.equal('Notifications'); // the slot wins
      el.textContent = '';
      await el.updateComplete;
      await expect([text(), internalsOf(el).ariaLabel].join()).to.equal('Push notifications,');
    });

    it('hide-label hides the label visually', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch label="Wi-Fi" hide-label></sta-switch>`);
      const r = part(el, 'label').getBoundingClientRect();
      await expect(r.width <= 1 && r.height <= 1).to.equal(true);
    });

    it('axe cannot see ElementInternals roles: a nameless switch passes (testing limit)', async () => {
      // axe reads role attributes only, so it does not check the switch's name, role, or state.
      // Names are checked in Chromium's accessibility tree (Stage 4, CDP) and by screen readers
      // (Stage 9). If this starts failing, axe has learned ElementInternals: replace it with a
      // real check that a nameless switch fails and a named one passes.
      const wrapper = await fixture<HTMLDivElement>(html`<div><sta-switch></sta-switch></div>`);
      await expect(wrapper).to.be.accessible();
      await expect(internalsOf(wrapper.querySelector('sta-switch')!).ariaLabel).to.equal(null);
    });

    it('Accessible name: an external <label for> is associated with the host', async () => {
      const wrapper = await fixture<HTMLDivElement>(
        html`<div><label for="sw">Bluetooth</label><sta-switch id="sw"></sta-switch></div>`,
      );
      const el = wrapper.querySelector('sta-switch')!;
      await expect(el.labels.length).to.equal(1);
      await expect(wrapper).to.be.accessible();
    });

    it('Checked: internals.ariaChecked follows checked', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      await expect(internalsOf(el).ariaChecked).to.equal('false');
      el.checked = true;
      await el.updateComplete;
      await expect(internalsOf(el).ariaChecked).to.equal('true');
      el.checked = false;
      await el.updateComplete;
      await expect(internalsOf(el).ariaChecked).to.equal('false');
    });

    it('Disabled: ariaDisabled and no tabindex, from the property or a disabled fieldset', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch disabled>Notifications</sta-switch>`);
      await expect(internalsOf(el).ariaDisabled).to.equal('true');
      await expect(el.hasAttribute('tabindex')).to.equal(false);
      el.disabled = false;
      await el.updateComplete;
      await expect(internalsOf(el).ariaDisabled).to.equal(null);
      await expect(el.getAttribute('tabindex')).to.equal('0');

      const form = await fixture<HTMLFormElement>(
        html`<form>
          <fieldset disabled><sta-switch>Lights</sta-switch></fieldset>
        </form>`,
      );
      const inFieldset = form.querySelector('sta-switch')!;
      await inFieldset.updateComplete;
      await expect(internalsOf(inFieldset).ariaDisabled).to.equal('true');
      await expect(inFieldset.hasAttribute('tabindex')).to.equal(false);
      await expect(inFieldset.disabled).to.equal(false);

      form.querySelector('fieldset')!.disabled = false;
      await inFieldset.updateComplete;
      await expect(internalsOf(inFieldset).ariaDisabled).to.equal(null);
      await expect(inFieldset.getAttribute('tabindex')).to.equal('0');
    });

    it('Required: internals.ariaRequired follows required', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch required>Accept updates</sta-switch>`);
      await expect(internalsOf(el).ariaRequired).to.equal('true');
      el.required = false;
      await el.updateComplete;
      await expect(internalsOf(el).ariaRequired).to.equal(null);
    });

    it('Invalid: valueMissing when required and off; ariaInvalid only once user-invalid', async () => {
      const form = await fixture<HTMLFormElement>(
        html`<form><sta-switch required>Accept updates</sta-switch></form>`,
      );
      const el = form.querySelector('sta-switch')!;
      await el.updateComplete;
      await expect(el.validity.valueMissing).to.equal(true);
      await expect(el.validationMessage).to.not.equal('');
      await expect(internalsOf(el).ariaInvalid).to.equal('false'); // not before interaction

      form.requestSubmit(); // a submit attempt makes it user-invalid
      await el.updateComplete;
      await expect(internalsOf(el).ariaInvalid).to.equal('true');

      el.checked = true;
      await el.updateComplete;
      await expect(el.validity.valid).to.equal(true);
      await expect(internalsOf(el).ariaInvalid).to.equal('false');

      form.reset();
      await el.updateComplete;
      await expect(el.validity.valueMissing).to.equal(true);
      await expect(internalsOf(el).ariaInvalid).to.equal('false'); // reset clears user validity
    });

    it('Hidden state graphic: the track is aria-hidden; the validation input is hidden', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      await expect(part(el, 'track').getAttribute('aria-hidden')).to.equal('true');
      const input = el.shadowRoot!.querySelector('input')!;
      await expect(input.hidden).to.equal(true);
      await expect(getComputedStyle(input).display).to.equal('none');
    });

    it('Group: a fieldset and legend group the switches (author markup)', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <fieldset>
            <legend>Environmental controls</legend>
            <sta-switch>Living room lights</sta-switch>
          </fieldset>
        </form>
      `);
      const el = form.querySelector('sta-switch')!;
      await expect(form.querySelector('fieldset')!.elements[0] === el).to.equal(true);
    });

    it('Description: the author aria-describedby on the host is left in place', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <sta-switch aria-describedby="hint">Dark mode</sta-switch>
          <p id="hint">Applies to every page.</p>
        </div>
      `);
      const el = wrapper.querySelector('sta-switch')!;
      el.checked = true;
      await el.updateComplete;
      await expect(el.getAttribute('aria-describedby')).to.equal('hint');
    });

    it('Host semantics: never sprouts role or aria-* attributes on the host', async () => {
      const el = await fixture<StaSwitch>(
        html`<sta-switch checked disabled required label="Wi-Fi">Wi-Fi</sta-switch>`,
      );
      const sprouted = () =>
        el.getAttributeNames().filter((n) => n === 'role' || n.startsWith('aria-'));
      await expect(sprouted()).to.deep.equal([]);

      el.checked = false;
      el.disabled = false;
      el.required = false;
      el.label = 'Bluetooth';
      await el.updateComplete;
      await expect(sprouted()).to.deep.equal([]);
    });
  });

  // One test per row of the spec's keyboard table, with real key events.
  describe('keyboard table', () => {
    it('Tab: one tab stop on the host; skipped while disabled', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <input id="before" />
          <sta-switch id="sw">Notifications</sta-switch>
          <sta-switch id="off" disabled>Airplane mode</sta-switch>
          <input id="after" />
        </div>
      `);
      wrapper.querySelector<HTMLInputElement>('#before')!.focus();
      await sendKeys({ press: 'Tab' });
      await expect(focusOf()).to.equal('sta-switch#sw');
      await sendKeys({ press: 'Tab' });
      await expect(focusOf()).to.equal('input#after');
      await sendKeys({ press: 'Shift+Tab' });
      await expect(focusOf()).to.equal('sta-switch#sw');
    });

    it('Tab: in the Tab order as a native checkbox is, except in WebKit (always reachable)', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <input id="a" /><input type="checkbox" id="native" /><input id="b" />
          <sta-switch id="sw">Notifications</sta-switch><input id="after" />
        </div>
      `);
      wrapper.querySelector<HTMLInputElement>('#a')!.focus();
      await sendKeys({ press: 'Tab' });
      const nativeIsTabbable = focusOf() === 'input#native';
      wrapper.querySelector<HTMLInputElement>('#b')!.focus();
      await sendKeys({ press: 'Tab' });
      const switchIsTabbable = focusOf() === 'sta-switch#sw';
      // WebKit: Safari's defaults skip a native checkbox, but the switch stays reachable so
      // keyboard users always have a route (decided 2026-11-12; spec Focus rules).
      await expect(switchIsTabbable).to.equal(isWebKit ? true : nativeIsTabbable);
    });

    it('Tab: skipped while disabled, as a disabled native checkbox is', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <input id="a" /><input type="checkbox" disabled /><input id="b" />
          <input id="c" /><sta-switch disabled>Airplane mode</sta-switch><input id="d" />
        </div>
      `);
      wrapper.querySelector<HTMLInputElement>('#a')!.focus();
      await sendKeys({ press: 'Tab' });
      const nativeSkipped = focusOf() === 'input#b';
      wrapper.querySelector<HTMLInputElement>('#c')!.focus();
      await sendKeys({ press: 'Tab' });
      await expect(focusOf() === 'input#d').to.equal(nativeSkipped);
    });

    it('Tab: a switch that becomes disabled leaves the Tab order, directly or by a fieldset', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <input id="before" />
          <fieldset><sta-switch id="sw">Notifications</sta-switch></fieldset>
          <input id="after" />
        </div>
      `);
      const el = wrapper.querySelector('sta-switch')!;
      const tabFromBefore = async () => {
        wrapper.querySelector<HTMLInputElement>('#before')!.focus();
        await sendKeys({ press: 'Tab' });
        return focusOf();
      };
      await expect(await tabFromBefore()).to.equal('sta-switch#sw');

      el.disabled = true;
      await el.updateComplete;
      await expect(el.hasAttribute('tabindex')).to.equal(false);
      await expect(await tabFromBefore()).to.equal('input#after');

      el.disabled = false;
      wrapper.querySelector('fieldset')!.disabled = true;
      await el.updateComplete;
      await expect(el.hasAttribute('tabindex')).to.equal(false);
      await expect(await tabFromBefore()).to.equal('input#after');

      wrapper.querySelector('fieldset')!.disabled = false;
      await el.updateComplete;
      await expect(await tabFromBefore()).to.equal('sta-switch#sw');
    });

    it('keys the pattern does not define do nothing', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      const log = recordEvents(el);
      el.focus();
      for (const key of [
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
        'Home',
        'End',
        'PageUp',
        'PageDown',
        'Escape',
        // Not Backspace: WebKit navigates back on it outside text fields (browser behavior).
        'Delete',
        'a',
        '1',
      ]) {
        await sendKeys({ press: key });
      }
      await expect(el.checked).to.equal(false);
      await expect(log).to.deep.equal([]);
    });

    it('Space toggles on keyup with one click, input, and change; the page does not scroll', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div style="block-size: 300vh"><sta-switch>Notifications</sta-switch></div>
      `);
      const el = wrapper.querySelector('sta-switch')!;
      const log = recordEvents(el);
      el.focus();
      const before = window.scrollY;

      await sendKeys({ down: ' ' });
      await expect(el.checked).to.equal(false); // not until keyup
      await sendKeys({ up: ' ' });
      await expect(el.checked).to.equal(true);
      await expect(log).to.deep.equal(['input:true', 'change:true', 'click:true']);
      await expect(window.scrollY).to.equal(before);

      await sendKeys({ press: ' ' });
      await expect(el.checked).to.equal(false);
    });

    it('Enter toggles at once with one click, input, and change, and does not submit (decision B)', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form><sta-switch name="n">Notifications</sta-switch><input name="q" /></form>
      `);
      let submits = 0;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        submits++;
      });
      const el = form.querySelector('sta-switch')!;
      const log = recordEvents(el);
      el.focus();
      await sendKeys({ press: 'Enter' });
      await expect(el.checked).to.equal(true);
      await expect(log).to.deep.equal(['input:true', 'change:true', 'click:true']);
      await sendKeys({ press: 'Enter' });
      await expect(el.checked).to.equal(false);
      await expect(submits).to.equal(0);
    });

    it('Space and Enter do nothing while disabled or with a modifier key', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      const log = recordEvents(el);
      el.focus();
      for (const key of ['Control+ ', 'Alt+Enter', 'Meta+Enter', 'Control+Enter']) {
        await sendKeys({ press: key });
      }
      await expect(el.checked).to.equal(false);
      await expect(log).to.deep.equal([]);

      el.disabled = true;
      await el.updateComplete;
      el.focus(); // not focusable while disabled; dispatch keys at it anyway
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      el.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      el.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
      await expect(el.checked).to.equal(false);
      await expect(log).to.deep.equal([]);
    });

    it('moving focus away between Space down and up cancels the activation', async () => {
      const wrapper = await fixture<HTMLDivElement>(
        html`<div><sta-switch>Notifications</sta-switch><input /></div>`,
      );
      const el = wrapper.querySelector('sta-switch')!;
      el.focus();
      await sendKeys({ down: ' ' });
      wrapper.querySelector('input')!.focus();
      await sendKeys({ up: ' ' });
      await expect(el.checked).to.equal(false);
    });
  });

  describe('activation', () => {
    it('a click on the track toggles once', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      const log = recordEvents(el);
      await clickCenter(part(el, 'track'));
      await expect(el.checked).to.equal(true);
      await expect(log).to.deep.equal(['input:true', 'change:true', 'click:true']);
    });

    it('a click on the label text toggles once', async () => {
      const el = await fixture<StaSwitch>(
        html`<sta-switch><span>Notifications</span></sta-switch>`,
      );
      const log = recordEvents(el);
      await clickCenter(el.querySelector('span')!);
      await expect(el.checked).to.equal(true);
      await expect(log).to.deep.equal(['input:true', 'change:true', 'click:true']);
    });

    it('an external <label for> toggles once (no forwarding needed)', async () => {
      const wrapper = await fixture<HTMLDivElement>(
        html`<div><label for="sw">Bluetooth</label> <sta-switch id="sw"></sta-switch></div>`,
      );
      const el = wrapper.querySelector('sta-switch')!;
      const log = recordEvents(el);
      await clickCenter(wrapper.querySelector('label')!);
      await expect(el.checked).to.equal(true);
      await expect(log).to.deep.equal(['input:true', 'change:true', 'click:true']);
    });

    it('a wrapping <label> toggles once', async () => {
      const label = await fixture<HTMLLabelElement>(
        html`<label><span id="text">Bluetooth</span> <sta-switch></sta-switch></label>`,
      );
      const el = label.querySelector('sta-switch')!;
      const log = recordEvents(el);
      await clickCenter(label.querySelector('#text')!);
      await expect(el.checked).to.equal(true);
      await expect(log).to.deep.equal(['input:true', 'change:true', 'click:true']);
    });

    it('host.click() toggles', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      const log = recordEvents(el);
      el.click();
      await expect(el.checked).to.equal(true);
      await expect(log).to.deep.equal(['input:true', 'change:true', 'click:true']);
    });

    it('a click canceled before the host listener does not toggle (decision C)', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      const log = recordEvents(el);
      const cancel = (e: Event) => e.preventDefault();
      document.addEventListener('click', cancel, { capture: true });
      try {
        await clickCenter(el);
        el.focus();
        await sendKeys({ press: 'Enter' });
      } finally {
        document.removeEventListener('click', cancel, { capture: true });
      }
      await expect(el.checked).to.equal(false);
      await expect(log).to.deep.equal(['click:false', 'click:false']);
    });

    it('a click canceled after the host listener still toggles (documented limit)', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      el.addEventListener('click', (e) => e.preventDefault());
      el.click();
      await expect(el.checked).to.equal(true);
    });

    it('does not toggle or fire events while disabled, by any route', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <label for="sw">Bluetooth</label>
          <sta-switch id="sw" disabled>Bluetooth</sta-switch>
        </div>
      `);
      const el = wrapper.querySelector('sta-switch')!;
      const log = recordEvents(el);
      await clickCenter(part(el, 'track'));
      await clickCenter(wrapper.querySelector('label')!);
      el.click();
      await expect(el.checked).to.equal(false);
      await expect(log).to.deep.equal([]);
    });

    it('input is composed and change is not; both are plain Events that bubble', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      const input = oneEvent(el, 'input');
      const change = oneEvent(el, 'change');
      el.click();
      const [i, c] = [await input, await change];
      await expect([i.constructor.name, i.bubbles, i.composed]).to.deep.equal([
        'Event',
        true,
        true,
      ]);
      await expect([c.constructor.name, c.bubbles, c.composed]).to.deep.equal([
        'Event',
        true,
        false,
      ]);
    });

    it('fires no events for programmatic changes', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      const log = recordEvents(el);
      el.checked = true;
      el.defaultChecked = true;
      await el.updateComplete;
      await expect(log).to.deep.equal([]);
    });

    it('fires no events for the checked attribute, form reset, or state restore', async () => {
      const form = await fixture<HTMLFormElement>(
        html`<form><sta-switch name="n">Notifications</sta-switch></form>`,
      );
      const el = form.querySelector('sta-switch')!;
      const log = recordEvents(el);
      el.setAttribute('checked', '');
      await el.updateComplete;
      form.reset();
      el.formStateRestoreCallback('off');
      await el.updateComplete;
      await expect(log).to.deep.equal([]);
    });

    it('change fires exactly once per user toggle', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      let changes = 0;
      el.addEventListener('change', () => changes++);
      el.focus();
      await sendKeys({ press: ' ' });
      await sendKeys({ press: 'Enter' });
      await clickCenter(part(el, 'track'));
      el.click();
      await expect(changes).to.equal(4);
      await expect(el.checked).to.equal(false);
    });
  });

  describe('properties', () => {
    it('checked defaults to false and has no attribute', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      await expect(el.checked).to.equal(false);
      el.checked = true;
      await el.updateComplete;
      await expect(el.hasAttribute('checked')).to.equal(false);
      await expect(el.defaultChecked).to.equal(false);
    });

    it('defaultChecked reflects to the checked attribute; checked follows it at once until dirty', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      el.setAttribute('checked', '');
      await expect(el.checked).to.equal(true); // no await: as natively
      el.defaultChecked = false;
      await el.updateComplete;
      await expect(el.hasAttribute('checked')).to.equal(false);
      await expect(el.checked).to.equal(false);

      el.checked = false; // a change by script makes it dirty, even to the same value
      el.setAttribute('checked', '');
      await el.updateComplete;
      await expect([el.defaultChecked, el.checked]).to.deep.equal([true, false]);

      const parsed = document.createElement('div');
      parsed.innerHTML = '<sta-switch checked>Upgraded</sta-switch>';
      await expect((parsed.firstElementChild as StaSwitch).checked).to.equal(true);
    });

    it('disabled and required default to false and reflect', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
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
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      await expect([el.name, el.value]).to.deep.equal(['', 'on']);
      el.name = 'alerts';
      el.value = 'enabled';
      await el.updateComplete;
      await expect([el.getAttribute('name'), el.getAttribute('value')]).to.deep.equal([
        'alerts',
        'enabled',
      ]);
    });

    it('label defaults to undefined and does not reflect', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch></sta-switch>`);
      await expect(el.label).to.equal(undefined);
      el.label = 'Wi-Fi';
      await el.updateComplete;
      await expect(el.hasAttribute('label')).to.equal(false);
      el.setAttribute('label', 'Bluetooth');
      await expect(el.label).to.equal('Bluetooth');
    });

    it('form is the owning form, or null; labels lists associated labels', async () => {
      const loose = await fixture<StaSwitch>(html`<sta-switch>A</sta-switch>`);
      await expect(loose.form === null).to.equal(true);
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <label for="sw">For</label>
          <label>Wrapping <sta-switch id="sw">A</sta-switch></label>
        </form>
      `);
      const el = form.querySelector('sta-switch')!;
      await expect(el.form === form).to.equal(true);
      const texts = [...el.labels].map((l) => (l.textContent ?? '').trim().split(/\s+/)[0]);
      await expect(texts).to.deep.equal(['For', 'Wrapping']);
    });

    it('willValidate is false while disabled, directly or by a fieldset', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-switch id="a">A</sta-switch>
          <sta-switch id="b" disabled>B</sta-switch>
          <fieldset disabled><sta-switch id="c">C</sta-switch></fieldset>
        </form>
      `);
      const will = (id: string) => form.querySelector<StaSwitch>(`#${id}`)!.willValidate;
      await expect([will('a'), will('b'), will('c')]).to.deep.equal([true, false, false]);
    });

    it('checkValidity() and reportValidity() fire invalid; validity is current without awaiting', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch required>Accept</sta-switch>`);
      let invalid = 0;
      el.addEventListener('invalid', () => invalid++);
      await expect(el.checkValidity()).to.equal(false);
      await expect(el.reportValidity()).to.equal(false);
      await expect(invalid).to.equal(2);
      el.checked = true;
      await expect(el.validity.valid).to.equal(true);
      await expect(el.checkValidity()).to.equal(true);
      await expect(invalid).to.equal(2);
    });

    it('setCustomValidity() sets customError with the message; an empty string clears it', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Accept</sta-switch>`);
      el.setCustomValidity('Turn this on to continue');
      await expect(el.validity.customError).to.equal(true);
      await expect(el.validationMessage).to.equal('Turn this on to continue');
      el.setCustomValidity('');
      await expect(el.validity.valid).to.equal(true);
    });
  });

  describe('form behavior', () => {
    it('submits name=value only when on, with the default value "on"', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-switch name="wifi">Wi-Fi</sta-switch>
          <sta-switch name="mode" value="dark" checked>Dark mode</sta-switch>
          <sta-switch name="off">Off</sta-switch>
        </form>
      `);
      const submit = captureSubmit(form);
      form.querySelector('sta-switch')!.click();
      form.requestSubmit();
      await expect(submit.entries).to.deep.equal([
        ['wifi', 'on'],
        ['mode', 'dark'],
      ]);
    });

    it('includes the value right after checked is set in code; nothing without a name', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-switch name="a">A</sta-switch>
          <sta-switch checked>No name</sta-switch>
        </form>
      `);
      const submit = captureSubmit(form);
      form.querySelector('sta-switch')!.checked = true;
      form.requestSubmit();
      await expect(submit.entries).to.deep.equal([['a', 'on']]);
    });

    it('a required switch that is off blocks submission until it is turned on', async () => {
      const form = await fixture<HTMLFormElement>(
        html`<form><sta-switch name="terms" required>Accept</sta-switch></form>`,
      );
      const el = form.querySelector('sta-switch')!;
      const submit = captureSubmit(form);
      let invalid = 0;
      el.addEventListener('invalid', () => invalid++);
      form.requestSubmit();
      await expect([submit.submits, invalid]).to.deep.equal([0, 1]);
      el.focus();
      await sendKeys({ press: ' ' });
      form.requestSubmit();
      await expect(submit.entries).to.deep.equal([['terms', 'on']]);
    });

    it('reset restores the checked attribute state, the form data, and validity', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-switch name="a" required>A</sta-switch>
          <sta-switch name="b" checked>B</sta-switch>
        </form>
      `);
      const [a, b] = [...form.querySelectorAll('sta-switch')];
      a.click();
      b.click();
      await expect([...new FormData(form)]).to.deep.equal([['a', 'on']]);
      form.reset();
      await expect([a.checked, b.checked]).to.deep.equal([false, true]);
      await expect([...new FormData(form)]).to.deep.equal([['b', 'on']]);
      await expect(a.validity.valueMissing).to.equal(true);

      a.removeAttribute('checked');
      a.setAttribute('checked', ''); // not dirty after reset, so the attribute applies again
      await expect(a.checked).to.equal(true);
    });

    it('formStateRestoreCallback restores the saved state', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch checked>A</sta-switch>`);
      el.formStateRestoreCallback('off');
      await expect(el.checked).to.equal(false);
      el.formStateRestoreCallback('on');
      await expect(el.checked).to.equal(true);
    });

    it('is left out of the form data when disabled, directly or by a fieldset', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-switch name="a" checked disabled>A</sta-switch>
          <fieldset disabled>
            <legend><sta-switch name="l" checked>In legend</sta-switch></legend>
            <sta-switch name="b" checked>B</sta-switch>
          </fieldset>
          <sta-switch name="c" checked>C</sta-switch>
        </form>
      `);
      await Promise.all([...form.querySelectorAll('sta-switch')].map((s) => s.updateComplete));
      // The first legend's content stays enabled (HTML rule).
      await expect([...new FormData(form)]).to.deep.equal([
        ['l', 'on'],
        ['c', 'on'],
      ]);
      form.querySelector('fieldset')!.disabled = false;
      await form.querySelector<StaSwitch>('[name="b"]')!.updateComplete;
      await expect([...new FormData(form)]).to.deep.equal([
        ['l', 'on'],
        ['b', 'on'],
        ['c', 'on'],
      ]);
    });

    it('associates with a form by the host form attribute', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <form id="sw-form"></form>
          <sta-switch form="sw-form" name="a" checked>A</sta-switch>
        </div>
      `);
      const form = wrapper.querySelector('form')!;
      await expect(wrapper.querySelector('sta-switch')!.form === form).to.equal(true);
      await expect([...new FormData(form)]).to.deep.equal([['a', 'on']]);
    });
  });

  describe('focus rules', () => {
    it('host.focus() focuses the host; the shadow root has nothing focusable', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch id="sw">Notifications</sta-switch>`);
      el.focus();
      await expect(focusOf()).to.equal('sta-switch#sw');
      await expect(el.shadowRoot!.activeElement === null).to.equal(true);
    });

    it('focus stays on the switch after activation', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch id="sw">Notifications</sta-switch>`);
      el.focus();
      await sendKeys({ press: ' ' });
      await sendKeys({ press: 'Enter' });
      await expect(focusOf()).to.equal('sta-switch#sw');
    });

    it('a click focuses it as a native checkbox would, except in WebKit (documented)', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <input type="checkbox" id="native" />
          <sta-switch id="sw">Notifications</sta-switch>
        </div>
      `);
      await clickCenter(wrapper.querySelector('#native')!);
      const nativeFocuses = focusOf() === 'input#native';
      (document.activeElement as HTMLElement | null)?.blur();
      await clickCenter(wrapper.querySelector('sta-switch')!);
      // Chromium and Firefox: same as native. WebKit: the switch is focused although a native
      // checkbox is not (documented difference, spec Focus rules).
      await expect(focusOf() === 'sta-switch#sw').to.equal(isWebKit ? true : nativeFocuses);
    });

    it('a <label for> focuses it as for a native checkbox, except in WebKit (documented)', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <label for="native">L1</label><input type="checkbox" id="native" />
          <label for="sw">L2</label><sta-switch id="sw"></sta-switch>
        </div>
      `);
      const [nativeLabel, switchLabel] = wrapper.querySelectorAll('label');
      await clickCenter(nativeLabel);
      const nativeFocuses = focusOf() === 'input#native';
      (document.activeElement as HTMLElement | null)?.blur();
      await clickCenter(switchLabel);
      // Chromium and Firefox: same as native. WebKit: the switch is focused although a native
      // checkbox is not (documented difference, spec Focus rules).
      await expect(focusOf() === 'sta-switch#sw').to.equal(isWebKit ? true : nativeFocuses);
    });

    it('disabling a focused switch moves focus exactly as for a native checkbox (decision G)', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <input type="checkbox" id="native" />
          <sta-switch id="sw">Notifications</sta-switch>
        </div>
      `);
      const native = wrapper.querySelector<HTMLInputElement>('#native')!;
      native.focus();
      native.disabled = true;
      await new Promise((r) => setTimeout(r, 50));
      const nativeResult = focusOf();

      const el = wrapper.querySelector('sta-switch')!;
      el.focus();
      el.disabled = true;
      await el.updateComplete;
      await new Promise((r) => setTimeout(r, 50));
      const switchResult = focusOf();
      await expect(switchResult === 'sta-switch#sw' ? 'kept' : switchResult).to.equal(
        nativeResult === 'input#native' ? 'kept' : nativeResult,
      );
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

    const styleOf = (el: StaSwitch, name: string) => getComputedStyle(part(el, name));
    const surface = () => {
      const page = getComputedStyle(document.body).backgroundColor;
      return page === 'rgba(0, 0, 0, 0)' ? 'rgb(255, 255, 255)' : page;
    };
    /** Where the thumb sits in the track: 'inline-start' or 'inline-end', by reading direction. */
    const thumbSide = (el: StaSwitch) => {
      const track = part(el, 'track').getBoundingClientRect();
      const thumb = part(el, 'thumb').getBoundingClientRect();
      const nearLeft = thumb.left - track.left < track.right - thumb.right;
      const rtl = getComputedStyle(el).direction === 'rtl';
      return nearLeft !== rtl ? 'inline-start' : 'inline-end';
    };

    it('meets the 24×24 CSS px minimum target size with no visible label', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch label="Wi-Fi"></sta-switch>`);
      const rect = part(el, 'base').getBoundingClientRect();
      await expect(rect.width >= 24 && rect.height >= 24).to.equal(true);
    });

    it('draws the track and thumb at the token sizes and reads component tokens first', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      const track = part(el, 'track').getBoundingClientRect();
      const thumb = part(el, 'thumb').getBoundingClientRect();
      await expect([track.width, track.height]).to.deep.equal([40, 22]);
      await expect([thumb.width, thumb.height]).to.deep.equal([16, 16]);
      el.style.setProperty('--sta-switch-track-bg', 'rgb(1, 2, 3)');
      await expect(styleOf(el, 'track').backgroundColor).to.equal('rgb(1, 2, 3)');
    });

    it('off: thumb at inline-start; border and thumb at least 3:1; label at least 4.5:1', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      await expect(thumbSide(el)).to.equal('inline-start');
      const track = styleOf(el, 'track');
      await expect(contrast(track.borderTopColor, surface()) >= 3).to.equal(true);
      await expect(
        contrast(styleOf(el, 'thumb').backgroundColor, track.backgroundColor) >= 3,
      ).to.equal(true);
      await expect(contrast(styleOf(el, 'base').color, surface()) >= 4.5).to.equal(true);
    });

    it('on: thumb at inline-end and the track fills, so state is not shown by color alone', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch checked>Notifications</sta-switch>`);
      await expect(thumbSide(el)).to.equal('inline-end');
      const track = styleOf(el, 'track');
      await expect(track.backgroundColor).to.equal('rgb(31, 95, 191)');
      await expect(contrast(track.backgroundColor, surface()) >= 3).to.equal(true);
      await expect(
        contrast(styleOf(el, 'thumb').backgroundColor, track.backgroundColor) >= 3,
      ).to.equal(true);
    });

    it('RTL: the thumb moves to the opposite physical side', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <sta-switch id="ltr" checked>On</sta-switch>
          <div dir="rtl"><sta-switch id="rtl" checked>تشغيل</sta-switch></div>
        </div>
      `);
      const physical = (id: string) => {
        const el = wrapper.querySelector<StaSwitch>(`#${id}`)!;
        const track = part(el, 'track').getBoundingClientRect();
        const thumb = part(el, 'thumb').getBoundingClientRect();
        return thumb.left - track.left < track.right - thumb.right ? 'left' : 'right';
      };
      await expect([physical('ltr'), physical('rtl')]).to.deep.equal(['right', 'left']);
      const x = (id: string, name: string) =>
        part(wrapper.querySelector<StaSwitch>(`#${id}`)!, name).getBoundingClientRect().x;
      await expect(x('ltr', 'track') < x('ltr', 'label')).to.equal(true);
      await expect(x('rtl', 'track') > x('rtl', 'label')).to.equal(true);
    });

    it('hover changes the track border when off and the fill when on', async () => {
      if (!matchMedia('(hover: hover)').matches) return;
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <sta-switch id="off">Off</sta-switch>
          <sta-switch id="on" checked>On</sta-switch>
        </div>
      `);
      const hover = async (el: StaSwitch) => {
        const r = part(el, 'base').getBoundingClientRect();
        await sendMouse({ type: 'move', position: [Math.round(r.x + 2), Math.round(r.y + 2)] });
      };
      const off = wrapper.querySelector<StaSwitch>('#off')!;
      const on = wrapper.querySelector<StaSwitch>('#on')!;
      await hover(off);
      await expect(styleOf(off, 'track').borderTopColor).to.equal('rgb(31, 95, 191)');
      await hover(on);
      await expect(styleOf(on, 'track').backgroundColor).to.equal('rgb(25, 78, 157)');
    });

    it('disabled uses the disabled tokens, directly or via a fieldset, on or off', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-switch disabled>A</sta-switch>
          <sta-switch disabled checked>B</sta-switch>
          <fieldset disabled><sta-switch>C</sta-switch></fieldset>
        </form>
      `);
      const all = [...form.querySelectorAll('sta-switch')];
      await Promise.all(all.map((el) => el.updateComplete));
      for (const el of all) {
        await expect(styleOf(el, 'track').backgroundColor).to.equal('rgb(233, 233, 236)');
        await expect(styleOf(el, 'track').borderTopColor).to.equal('rgb(98, 101, 108)');
        await expect(styleOf(el, 'thumb').backgroundColor).to.equal('rgb(98, 101, 108)');
        await expect(styleOf(el, 'base').color).to.equal('rgb(98, 101, 108)');
        await expect(styleOf(el, 'base').cursor).to.equal('not-allowed');
      }
      await expect(thumbSide(all[1])).to.equal('inline-end'); // state still shown by position
    });

    it('draws a focus-visible outline on the host with at least 3:1 against the page', async () => {
      const wrapper = await fixture<HTMLDivElement>(
        html`<div><input /><sta-switch>Notifications</sta-switch></div>`,
      );
      const el = wrapper.querySelector('sta-switch')!;
      wrapper.querySelector('input')!.focus();
      await sendKeys({ press: 'Tab' });
      await expect(el.matches(':focus-visible')).to.equal(true);
      const s = getComputedStyle(el);
      await expect(s.outlineStyle).to.equal('solid');
      await expect(s.outlineWidth).to.equal('2px');
      await expect(s.outlineOffset).to.equal('2px');
      await expect(contrast(s.outlineColor, surface()) >= 3).to.equal(true);
    });

    it('a mouse click does not draw the focus outline', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      await clickCenter(el);
      await expect(getComputedStyle(el).outlineStyle).to.equal('none');
    });

    it('honors [hidden] on the host', async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch hidden>Notifications</sta-switch>`);
      await expect(getComputedStyle(el).display).to.equal('none');
    });

    it('has no motion, so reduced motion needs no override', async () => {
      await emulateMedia({ reducedMotion: 'reduce' });
      const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
      for (const name of ['base', 'track', 'thumb']) {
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

      it('off: ButtonText track edge and thumb on Canvas', async () => {
        const el = await fixture<StaSwitch>(html`<sta-switch>Notifications</sta-switch>`);
        await expect(styleOf(el, 'track').borderTopColor).to.equal(resolveColor('ButtonText'));
        await expect(styleOf(el, 'track').backgroundColor).to.equal(resolveColor('Canvas'));
        await expect(styleOf(el, 'thumb').backgroundColor).to.equal(resolveColor('ButtonText'));
      });

      it('on: HighlightText thumb on a Highlight track, at inline-end', async () => {
        const el = await fixture<StaSwitch>(html`<sta-switch checked>Notifications</sta-switch>`);
        await expect(styleOf(el, 'track').backgroundColor).to.equal(resolveColor('Highlight'));
        await expect(styleOf(el, 'thumb').backgroundColor).to.equal(resolveColor('HighlightText'));
        await expect(thumbSide(el)).to.equal('inline-end');
      });

      it('disabled: GrayText border, thumb, and label', async () => {
        for (const template of [
          html`<sta-switch disabled>A</sta-switch>`,
          html`<sta-switch disabled checked>B</sta-switch>`,
        ]) {
          const el = await fixture<StaSwitch>(template);
          await expect(styleOf(el, 'track').borderTopColor).to.equal(resolveColor('GrayText'));
          await expect(styleOf(el, 'thumb').backgroundColor).to.equal(resolveColor('GrayText'));
          await expect(styleOf(el, 'base').color).to.equal(resolveColor('GrayText'));
        }
      });
    });
  });
});

// Field parity (field-parity.spec.md), Stage 3: the shared field API is present. Behavior is
// tested from Stage 4 on.
describe('sta-switch field parity: API', () => {
  it('has hint, error, and readonly, with their defaults', async () => {
    const el = await fixture<StaSwitch>(html`<sta-switch></sta-switch>`);
    await expect(el.hint === undefined).to.equal(true);
    await expect(el.error).to.equal('');
    await expect(el.readOnly).to.equal(false);
    await expect(el.hasAttribute('error')).to.equal(false);
  });

  it('reads them from attributes; error and readonly reflect, hint does not', async () => {
    const el = await fixture<StaSwitch>(
      html`<sta-switch hint="Help" error="Wrong" readonly></sta-switch>`,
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
const fpInternals = (el: Element): ElementInternals =>
  (el as unknown as { internals: ElementInternals }).internals;

/**
 * WebKit's getters for internals' element references leave out elements in the host's own shadow
 * root (they return []), where Chromium and Firefox return them (measured 2026-12-14). Whether
 * WebKit still uses them in its accessibility tree is a Stage 9 check (field-parity.spec.md,
 * flagged risks). Tests expect what each engine returns, so a change in WebKit is noticed.
 */
const fpShadowRefsHidden = (() => {
  class Probe extends HTMLElement {
    internals = this.attachInternals();
  }
  customElements.define('fp-internals-probe', Probe);
  const probe = new Probe();
  const target = probe.attachShadow({ mode: 'open' }).appendChild(document.createElement('span'));
  document.body.append(probe);
  probe.internals.ariaLabelledByElements = [target];
  const hidden = (probe.internals.ariaLabelledByElements?.length ?? 0) === 0;
  probe.remove();
  return hidden;
})();
const fpRefs = (text: string): string => (fpShadowRefsHidden ? '' : text);

describe('sta-switch field parity: semantics', () => {
  it('Description: the hint, then the error; nothing without them', async () => {
    const el = await fixture<StaSwitch>(html`<sta-switch label="Alerts"></sta-switch>`);
    await expect(fpTexts(fpInternals(el).ariaDescribedByElements)).to.equal('');
    el.hint = 'Help text';
    await el.updateComplete;
    await expect(fpTexts(fpInternals(el).ariaDescribedByElements)).to.equal(fpRefs('Help text'));
    el.error = 'Something is wrong';
    await el.updateComplete;
    await expect(fpTexts(fpInternals(el).ariaDescribedByElements)).to.equal(
      fpRefs('Help text | Something is wrong'),
    );
  });

  it('The hint slot wins over the attribute and describes the control', async () => {
    const el = await fixture<StaSwitch>(
      html`<sta-switch label="Alerts" hint="Plain"
        ><span slot="hint">Rich <a href="#x">hint</a></span></sta-switch
      >`,
    );
    await expect(fpTexts(fpInternals(el).ariaDescribedByElements)).to.equal(fpRefs('Rich hint'));
  });

  it('Invalid: false until there is an error, then true; the user-invalid state follows', async () => {
    const el = await fixture<StaSwitch>(html`<sta-switch label="Alerts"></sta-switch>`);
    await expect(fpInternals(el).ariaInvalid).to.equal('false');
    await expect(el.matches(':state(user-invalid)')).to.equal(false);
    el.error = 'Something is wrong';
    await el.updateComplete;
    await expect(fpInternals(el).ariaInvalid).to.equal('true');
    await expect(el.matches(':state(user-invalid)')).to.equal(true);
  });

  it('The error is shown with its icon, and hidden without one', async () => {
    const el = await fixture<StaSwitch>(html`<sta-switch label="Alerts"></sta-switch>`);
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
    const el = await fixture<StaSwitch>(
      html`<sta-switch label="Alerts" hint="Help text" error="Something is wrong"></sta-switch>`,
    );
    await expect(el).to.be.accessible();
  });

  it('Read-only: aria-readonly on the role element; none while disabled (decision G)', async () => {
    const el = await fixture<StaSwitch>(html`<sta-switch label="Alerts" readonly></sta-switch>`);
    await expect(fpInternals(el).ariaReadOnly).to.equal('true');
    el.disabled = true;
    await el.updateComplete;
    await expect(fpInternals(el).ariaReadOnly === null).to.equal(true);
    el.disabled = false;
    el.readOnly = false;
    await el.updateComplete;
    await expect(fpInternals(el).ariaReadOnly === null).to.equal(true);
  });

  it('axe: read-only, with a hint', async () => {
    const el = await fixture<StaSwitch>(
      html`<sta-switch label="Alerts" hint="Set by your plan." readonly></sta-switch>`,
    );
    await expect(el).to.be.accessible();
  });
});

describe('sta-switch field parity: name and host attributes', () => {
  it('Name: the label part alone, through internals; the hint stays out of it (decision C)', async () => {
    const el = await fixture<StaSwitch>(
      html`<sta-switch
        label="Alerts"
        hint="Sent when an order ships."
        error="Required"
      ></sta-switch>`,
    );
    await expect(fpTexts(fpInternals(el).ariaLabelledByElements)).to.equal(fpRefs('Alerts'));
    await expect(
      fpInternals(el).ariaLabelledByElements?.[0]?.getAttribute('part') ?? null,
    ).to.equal(fpShadowRefsHidden ? null : 'label');
  });

  it('Writes no aria-* attribute on the host (CLAUDE.md 3.3)', async () => {
    const el = await fixture<StaSwitch>(
      html`<sta-switch label="Alerts" hint="Help" error="Required" readonly></sta-switch>`,
    );
    await expect(
      el.getAttributeNames().filter((n) => n.startsWith('aria-') || n === 'role'),
    ).to.deep.equal([]);
  });

  it('A click on the hint toggles the switch (decision C)', async () => {
    const el = await fixture<StaSwitch>(html`<sta-switch label="Alerts" hint="Help"></sta-switch>`);
    el.shadowRoot!.querySelector<HTMLElement>('[part="hint"]')!.click();
    await el.updateComplete;
    await expect(el.checked).to.equal(true);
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

describe('sta-switch field parity: read-only keys and clicks', () => {
  for (const key of ['Space', 'Enter']) {
    it(`${key}: nothing, and its default is still canceled`, async () => {
      const el = await fixture<StaSwitch>(html`<sta-switch label="Alerts" readonly></sta-switch>`);
      const events = fpCount(el, ['input', 'change']);
      let prevented = false;
      el.addEventListener('keydown', (e) => queueMicrotask(() => (prevented = e.defaultPrevented)));
      el.focus();
      await sendKeys({ press: key });
      await el.updateComplete;
      await expect([el.checked, events(), prevented]).to.deep.equal([false, '', true]);
    });
  }

  it('Clicks on the host and the hint change nothing', async () => {
    const el = await fixture<StaSwitch>(
      html`<sta-switch label="Alerts" hint="Set by admin." readonly checked></sta-switch>`,
    );
    const events = fpCount(el, ['input', 'change']);
    el.click();
    el.shadowRoot!.querySelector<HTMLElement>('[part="hint"]')!.click();
    await el.updateComplete;
    await expect([el.checked, events()]).to.deep.equal([true, '']);
  });

  it('Tab, Shift + Tab: a read-only switch is a Tab stop exactly as an editable one', async () => {
    const [editable, ro] = await fpTabParity(
      (r) => html`<sta-switch label="Alerts" ?readonly=${r}></sta-switch>`,
    );
    await expect(ro).to.equal(editable);
  });
});

describe('sta-switch field parity: styling', () => {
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
      `<div data-sta-theme="${theme}" dir="${dir}" style="background: var(--sta-color-surface)"><sta-switch label="Field" ${attrs}>${inner}</sta-switch></div>`,
    );
    const el = box.querySelector<StaSwitch>('sta-switch')!;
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
  const showError = async (el: StaSwitch) => {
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

  it('hint: --sta-switch-hint-fg themes it; disabled uses the disabled text color', async () => {
    const el = await make('hint="Help text" style="--sta-switch-hint-fg: rgb(1, 2, 3)"');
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

  it('error: hidden while there is none; --sta-switch-error-fg themes it', async () => {
    const none = await make('');
    await expect(cs(partOf(none, 'error')).display).to.equal('none');
    const el = await make('error="Wrong" style="--sta-switch-error-fg: rgb(1, 2, 3)"');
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
    it(`user-invalid: a danger edge on [part="track"], 3:1 or more (${theme})`, async () => {
      const el = await make('error="Wrong"', theme);
      const plain = cs(partOf(await make('', theme), 'track')).borderTopColor;
      await showError(el);
      const edge = cs(partOf(el, 'track')).borderTopColor;
      await expect([el.matches(':state(user-invalid)'), edge !== plain]).to.deep.equal([
        true,
        true,
      ]);
      await expect(edge).to.equal(resolve(el, 'var(--sta-color-danger-border)'));
      await expect(contrast(edge, resolve(el, 'var(--sta-color-surface)')) >= 3).to.equal(true);
    });
  }

  it('user-invalid: --sta-switch-border-color-invalid themes the edge; CanvasText in forced colors', async () => {
    const el = await make('error="Wrong" style="--sta-switch-border-color-invalid: rgb(1, 2, 3)"');
    await showError(el);
    await expect(cs(partOf(el, 'track')).borderTopColor).to.equal('rgb(1, 2, 3)');
    await emulateMedia({ forcedColors: 'active' });
    const fc = await make('error="Wrong"');
    await showError(fc);
    await expect(cs(partOf(fc, 'track')).borderTopColor).to.equal(resolve(fc, 'CanvasText'));
  });

  for (const theme of ['light', 'dark']) {
    it(`read-only: a raised fill on [part="track"] with a 3:1 edge (${theme})`, async () => {
      const el = await make('readonly', theme);
      const fill = partOf(el, 'track');
      await expect(cs(fill).backgroundColor).to.equal(
        resolve(el, 'var(--sta-color-surface-raised)'),
      );
      await expect(contrast(cs(fill).borderTopColor, cs(fill).backgroundColor) >= 3).to.equal(true);
    });
  }

  it('read-only: --sta-switch-bg-readonly themes it; Canvas in forced colors', async () => {
    const el = await make('readonly style="--sta-switch-bg-readonly: rgb(1, 2, 3)"');
    await expect(cs(partOf(el, 'track')).backgroundColor).to.equal('rgb(1, 2, 3)');
    await emulateMedia({ forcedColors: 'active' });
    const fc = await make('readonly');
    await expect(cs(partOf(fc, 'track')).backgroundColor).to.equal(resolve(fc, 'Canvas'));
  });

  it('read-only: disabled wins, so it looks exactly as a disabled control', async () => {
    const both = await make('readonly disabled');
    const off = await make('disabled');
    await expect(cs(partOf(both, 'track')).backgroundColor).to.equal(
      cs(partOf(off, 'track')).backgroundColor,
    );
    await expect(cs(partOf(both, 'track')).borderTopColor).to.equal(
      cs(partOf(off, 'track')).borderTopColor,
    );
  });

  it('read-only: no hover change, and the default cursor', async () => {
    const el = await make('readonly');
    const fill = partOf(el, 'track');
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
      const fill = cs(partOf(el, 'track')).backgroundColor;
      await expect(fill).to.equal(resolve(el, 'var(--sta-color-text-subtle)'));
      const mark = cs(partOf(el, 'thumb')).backgroundColor;
      await expect(mark).to.equal(resolve(el, 'var(--sta-color-surface)'));
      await expect(contrast(mark, fill) >= 3).to.equal(true);
      await expect(contrast(fill, resolve(el, 'var(--sta-color-surface)')) >= 3).to.equal(true);
    });
  }

  it('read-only checked: --sta-switch-bg-checked-readonly themes it', async () => {
    const el = await make(
      'readonly checked style="--sta-switch-bg-checked-readonly: rgb(1, 2, 3)"',
      'light',
      'ltr',
      INNER,
    );
    await expect(cs(partOf(el, 'track')).backgroundColor).to.equal('rgb(1, 2, 3)');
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
describe('sta-switch field parity: forms, events, and every state', () => {
  const internalsOf = (el: Element): ElementInternals =>
    (el as unknown as { internals: ElementInternals }).internals;
  const inForm = async (attrs: string, inner = '', theme = 'light') => {
    const form = await fixture<HTMLFormElement>(
      `<form data-sta-theme="${theme}" style="background: var(--sta-color-surface); color: var(--sta-color-text)"><sta-switch label="Field" ${attrs}>${inner}</sta-switch></form>`,
    );
    const el = form.querySelector<StaSwitch>('sta-switch')!;
    await el.updateComplete;
    return { form, el };
  };
  const errorText = (el: StaSwitch) =>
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
});

describe('sta-switch field parity: with a tooltip', () => {
  it('Description: the hint, then the error, then the tooltip, all in internals; nothing on the host', async () => {
    await import('../tooltip/tooltip.js');
    const wrap = await fixture<HTMLElement>(
      html`<div>
        <sta-switch id="fp-sw" label="Alerts" hint="Help text" error="Wrong"></sta-switch>
        <sta-tooltip for="fp-sw">Tip text</sta-tooltip>
      </div>`,
    );
    const el = wrap.querySelector<StaSwitch>('sta-switch')!;
    const tip = wrap.querySelector<HTMLElement & { updateComplete: Promise<unknown> }>(
      'sta-tooltip',
    )!;
    await el.updateComplete;
    await tip.updateComplete;
    // WebKit's getter returns only the tooltip, which is in the document tree (fpRefs).
    await expect(fpTexts(fpInternals(el).ariaDescribedByElements)).to.equal(
      fpShadowRefsHidden ? 'Tip text' : 'Help text | Wrong | Tip text',
    );
    await expect([
      el.hasAttribute('aria-describedby'),
      el.ariaDescribedByElements ?? null,
    ]).to.deep.equal([false, null]);
    // Removing the tooltip removes only its entry; a later update keeps the order.
    tip.remove();
    el.hint = 'New help';
    await el.updateComplete;
    await expect(fpTexts(fpInternals(el).ariaDescribedByElements)).to.equal(
      fpRefs('New help | Wrong'),
    );
  });
});
