import { html, type TemplateResult } from 'lit';
import { expect, fixture, oneEvent } from '@open-wc/testing';
import { emulateMedia, sendKeys, sendMouse } from '@web/test-runner-commands';
import { StaButton } from './button.js';
import { addDescription, removeDescription } from '../../internal/describedby-controller.js';

function base(el: StaButton): HTMLButtonElement {
  const button = el.shadowRoot?.querySelector<HTMLButtonElement>('[part="base"]');
  if (!button) throw new Error('part="base" not rendered');
  return button;
}

/** Describes what has focus, as a string, so failed assertions print without serializing DOM. */
function focusOf(el: StaButton): string {
  const inner = el.shadowRoot?.activeElement;
  const outer = document.activeElement;
  if (inner === base(el)) return 'inner button';
  if (outer === el) return 'host only';
  return outer ? `${outer.localName}${outer.id ? '#' + outer.id : ''}` : 'nothing';
}

/** Clicks the center of an element with a real mouse event. */
async function clickCenter(target: Element): Promise<void> {
  const rect = target.getBoundingClientRect();
  await sendMouse({
    type: 'click',
    position: [Math.round(rect.x + rect.width / 2), Math.round(rect.y + rect.height / 2)],
  });
}

type Key = 'Enter' | 'Space';

/** Focuses the button and presses a real key. */
async function press(el: StaButton, key: Key): Promise<void> {
  el.focus();
  await sendKeys({ press: key === 'Space' ? ' ' : key });
}

/** Collects form entries at submit time and cancels navigation. */
function captureSubmit(form: HTMLFormElement) {
  const result = {
    submits: 0,
    entries: [] as [string, FormDataEntryValue][],
    submitter: undefined as HTMLElement | null | undefined,
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    result.submits++;
    result.entries = [...new FormData(form)];
    result.submitter = e.submitter;
  });
  return result;
}

describe('sta-button', () => {
  describe('registration', () => {
    it('registers and renders', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Save</sta-button>`);
      expect(el).to.be.instanceOf(StaButton);
      // @open-wc/semantic-dom-diff types `.equal()` as returning a Promise, so await it.
      await expect(customElements.get('sta-button')).to.equal(StaButton);
      await expect(el.shadowRoot).to.not.equal(null);
    });
  });

  describe('axe', () => {
    const states: [string, TemplateResult][] = [
      ['default', html`<sta-button>Save</sta-button>`],
      ['type="submit"', html`<form><sta-button type="submit">Save</sta-button></form>`],
      ['type="reset"', html`<form><sta-button type="reset">Reset</sta-button></form>`],
      ['disabled', html`<sta-button disabled>Save</sta-button>`],
      ['variant="primary"', html`<sta-button variant="primary">Save</sta-button>`],
      ['variant="success"', html`<sta-button variant="success">Save</sta-button>`],
      ['variant="warning"', html`<sta-button variant="warning">Save</sta-button>`],
      ['variant="danger"', html`<sta-button variant="danger">Delete</sta-button>`],
      ['size="xs"', html`<sta-button size="xs">Save</sta-button>`],
      ['size="xl"', html`<sta-button size="xl">Save</sta-button>`],
      ['pill', html`<sta-button pill>Save</sta-button>`],
      [
        'disabled by fieldset',
        html`<form>
          <fieldset disabled>
            <legend>Group</legend>
            <sta-button>Save</sta-button>
          </fieldset>
        </form>`,
      ],
      [
        'icon-only with label',
        html`<sta-button label="Close"><span aria-hidden="true">×</span></sta-button>`,
      ],
      ['toggle, not pressed', html`<sta-button toggle>Mute</sta-button>`],
      ['toggle, pressed', html`<sta-button toggle pressed>Mute</sta-button>`],
      ['toggle, pressed, disabled', html`<sta-button toggle pressed disabled>Mute</sta-button>`],
      [
        'with start and end slots',
        html`<sta-button
          ><span slot="start" aria-hidden="true">+</span>Add<span slot="end">3</span></sta-button
        >`,
      ],
      ['right-to-left', html`<div dir="rtl"><sta-button>حفظ</sta-button></div>`],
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
    it('Role: renders a native type="button" <button> as part="base"', async () => {
      const el = await fixture<StaButton>(html`<sta-button type="submit">Save</sta-button>`);
      const button = base(el);
      await expect(button.localName).to.equal('button');
      await expect(button.type).to.equal('button');
    });

    it('Accessible name: slotted content names the button; label overrides via aria-label', async () => {
      const el = await fixture<StaButton>(
        html`<sta-button><span slot="start">+</span>Save<span slot="end">3</span></sta-button>`,
      );
      // Slotted content is rendered inside the inner <button>, so it is the button's content.
      const slots = [...base(el).querySelectorAll('slot')];
      const assigned = slots.flatMap((s) => s.assignedNodes()).map((n) => n.textContent);
      await expect(assigned).to.deep.equal(['+', 'Save', '3']);
      await expect(base(el).hasAttribute('aria-label')).to.equal(false);

      el.label = 'Close';
      await el.updateComplete;
      await expect(base(el).getAttribute('aria-label')).to.equal('Close');

      el.label = '';
      await el.updateComplete;
      await expect(base(el).hasAttribute('aria-label')).to.equal(false);
    });

    it('Description: nothing is set on the inner button until something describes it', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Save</sta-button>`);
      await expect(base(el).hasAttribute('aria-describedby')).to.equal(false);
      const described = (base(el) as Element & { ariaDescribedByElements?: Element[] | null })
        .ariaDescribedByElements;
      await expect(described == null || described.length === 0).to.equal(true);
    });

    it('Disabled: native disabled from the property or a disabled fieldset', async () => {
      const el = await fixture<StaButton>(html`<sta-button disabled>Save</sta-button>`);
      await expect(base(el).disabled).to.equal(true);
      el.disabled = false;
      await el.updateComplete;
      await expect(base(el).disabled).to.equal(false);

      const form = await fixture<HTMLFormElement>(
        html`<form>
          <fieldset disabled><sta-button>Save</sta-button></fieldset>
        </form>`,
      );
      const inFieldset = form.querySelector('sta-button')!;
      await inFieldset.updateComplete;
      await expect(base(inFieldset).disabled).to.equal(true);
      await expect(inFieldset.disabled).to.equal(false);

      form.querySelector('fieldset')!.disabled = false;
      await inFieldset.updateComplete;
      await expect(base(inFieldset).disabled).to.equal(false);
    });

    it('Pressed: aria-pressed only when toggle is set, true/false from pressed', async () => {
      const plain = await fixture<StaButton>(html`<sta-button pressed>Mute</sta-button>`);
      await expect(base(plain).hasAttribute('aria-pressed')).to.equal(false);

      const el = await fixture<StaButton>(html`<sta-button toggle>Mute</sta-button>`);
      await expect(base(el).getAttribute('aria-pressed')).to.equal('false');

      el.pressed = true;
      await el.updateComplete;
      await expect(base(el).getAttribute('aria-pressed')).to.equal('true');

      el.toggle = false;
      await el.updateComplete;
      await expect(base(el).hasAttribute('aria-pressed')).to.equal(false);
    });

    it('Hidden icons: an aria-hidden icon gives no name, so icon-only buttons need label', async () => {
      const unlabeled = await fixture<StaButton>(
        html`<sta-button><span aria-hidden="true">×</span></sta-button>`,
      );
      await expect(unlabeled).not.to.be.accessible();

      const labeled = await fixture<StaButton>(
        html`<sta-button label="Close"><span aria-hidden="true">×</span></sta-button>`,
      );
      await expect(labeled).to.be.accessible();
    });

    it('Host semantics: never sprouts role or aria-* attributes on the host', async () => {
      const el = await fixture<StaButton>(
        html`<sta-button toggle pressed disabled label="Mute">M</sta-button>`,
      );
      const sprouted = () =>
        el.getAttributeNames().filter((n) => n === 'role' || n.startsWith('aria-'));
      await expect(sprouted()).to.deep.equal([]);

      el.disabled = false;
      el.pressed = false;
      el.label = 'Unmute';
      await el.updateComplete;
      await expect(sprouted()).to.deep.equal([]);
    });
  });

  // One test per row of the spec's keyboard table, with real key events.
  describe('keyboard table', () => {
    async function activatesFor(key: Key): Promise<void> {
      // type="button" (default): click fires once, no submission.
      const form1 = await fixture<HTMLFormElement>(html`<form><sta-button>Act</sta-button></form>`);
      const act = form1.querySelector('sta-button')!;
      let clicks = 0;
      act.addEventListener('click', () => clicks++);
      const submit1 = captureSubmit(form1);
      await press(act, key);
      await expect(clicks).to.equal(1);
      await expect(submit1.submits).to.equal(0);

      // type="submit": submits with name=value, only for that submission.
      const form2 = await fixture<HTMLFormElement>(html`
        <form>
          <sta-button type="submit" name="action" value="save">Save</sta-button>
        </form>
      `);
      const submit2 = captureSubmit(form2);
      await press(form2.querySelector('sta-button')!, key);
      await expect(submit2.entries).to.deep.equal([['action', 'save']]);
      await expect([...new FormData(form2)]).to.deep.equal([]);

      // type="reset": resets the form.
      const form3 = await fixture<HTMLFormElement>(html`
        <form>
          <input name="q" value="initial" />
          <sta-button type="reset">Reset</sta-button>
        </form>
      `);
      const input = form3.querySelector('input')!;
      input.value = 'changed';
      await press(form3.querySelector('sta-button')!, key);
      await expect(input.value).to.equal('initial');

      // toggle: flips pressed and fires sta-toggle.
      const toggle = await fixture<StaButton>(html`<sta-button toggle>Mute</sta-button>`);
      const toggled = oneEvent(toggle, 'sta-toggle');
      await press(toggle, key);
      const event = await toggled;
      await expect(toggle.pressed).to.equal(true);
      await expect(event.detail).to.deep.equal({ pressed: true });
      await expect(event.bubbles && event.composed).to.equal(true);
      await press(toggle, key);
      await expect(toggle.pressed).to.equal(false);

      // disabled: nothing happens.
      const disabled = await fixture<StaButton>(
        html`<sta-button toggle disabled>Mute</sta-button>`,
      );
      let disabledClicks = 0;
      disabled.addEventListener('click', () => disabledClicks++);
      await press(disabled, key);
      await expect(disabledClicks).to.equal(0);
      await expect(disabled.pressed).to.equal(false);
    }

    it('Enter activates the button for each type and for toggle', async () => {
      await activatesFor('Enter');
    });

    it('Space activates the button for each type and for toggle, without scrolling', async () => {
      await activatesFor('Space');

      const wrapper = await fixture<HTMLDivElement>(html`
        <div style="block-size: 300vh"><sta-button>Act</sta-button></div>
      `);
      const el = wrapper.querySelector('sta-button')!;
      el.focus();
      const before = window.scrollY;
      await sendKeys({ press: ' ' });
      await expect(window.scrollY).to.equal(before);
    });
  });

  describe('properties', () => {
    it('type defaults to "button" and reflects each value', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Act</sta-button>`);
      await expect(el.type).to.equal('button');
      for (const type of ['submit', 'reset', 'button'] as const) {
        el.type = type;
        await el.updateComplete;
        await expect(el.getAttribute('type')).to.equal(type);
      }
      el.setAttribute('type', 'submit');
      await expect(el.type).to.equal('submit');
    });

    it('type ignores case and reads an unknown value as "button", as native does', async () => {
      const el = await fixture<StaButton>(html`<sta-button type="SUBMIT">Act</sta-button>`);
      await expect(el.type).to.equal('submit');
      await expect(el.getAttribute('type')).to.equal('SUBMIT');
      el.setAttribute('type', 'bogus');
      await expect(el.type).to.equal('button');
      el.type = 'Reset' as StaButton['type'];
      await expect(el.type).to.equal('reset');

      const form = await fixture<HTMLFormElement>(
        html`<form><sta-button type="Submit">Go</sta-button></form>`,
      );
      const result = captureSubmit(form);
      const button = form.querySelector<StaButton>('sta-button')!;
      await button.updateComplete;
      button.click();
      await expect(result.submits).to.equal(1);
    });

    it("writes no default attributes onto the host and keeps the author's values", async () => {
      const el = await fixture<StaButton>(html`<sta-button>Act</sta-button>`);
      await expect(el.getAttributeNames().join()).to.equal('');
      await expect([el.type, el.name, el.value, el.variant, el.size].join()).to.equal(
        'button,,,default,m',
      );

      const warn = console.warn;
      console.warn = () => {};
      try {
        const authored = await fixture<StaButton>(
          html`<sta-button variant="ghost" size="huge">Act</sta-button>`,
        );
        await expect(
          [authored.getAttribute('variant'), authored.getAttribute('size')].join(),
        ).to.equal('ghost,huge');
        await expect([authored.variant, authored.size].join()).to.equal('default,m');
      } finally {
        console.warn = warn;
      }
    });

    it('disabled defaults to false and reflects', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Act</sta-button>`);
      await expect(el.disabled).to.equal(false);
      el.disabled = true;
      await el.updateComplete;
      await expect(el.hasAttribute('disabled')).to.equal(true);
      el.removeAttribute('disabled');
      await expect(el.disabled).to.equal(false);
    });

    it('name and value default to empty strings and reflect', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Act</sta-button>`);
      await expect([el.name, el.value]).to.deep.equal(['', '']);
      el.name = 'action';
      el.value = 'save';
      await el.updateComplete;
      await expect([el.getAttribute('name'), el.getAttribute('value')]).to.deep.equal([
        'action',
        'save',
      ]);
    });

    it('label defaults to undefined and does not reflect', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Act</sta-button>`);
      await expect(el.label).to.equal(undefined);
      el.label = 'Close';
      await el.updateComplete;
      await expect(el.hasAttribute('label')).to.equal(false);
      el.setAttribute('label', 'Open');
      await expect(el.label).to.equal('Open');
    });

    it('toggle and pressed default to false and reflect', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Act</sta-button>`);
      await expect([el.toggle, el.pressed]).to.deep.equal([false, false]);
      el.toggle = true;
      el.pressed = true;
      await el.updateComplete;
      await expect([el.hasAttribute('toggle'), el.hasAttribute('pressed')]).to.deep.equal([
        true,
        true,
      ]);
    });

    it('pressed is ignored unless toggle is set: activation does not flip it', async () => {
      const el = await fixture<StaButton>(html`<sta-button pressed>Act</sta-button>`);
      let events = 0;
      el.addEventListener('sta-toggle', () => events++);
      await clickCenter(el);
      await expect(el.pressed).to.equal(true);
      await expect(events).to.equal(0);
    });

    it('form is the owning form, or null', async () => {
      const loose = await fixture<StaButton>(html`<sta-button>Act</sta-button>`);
      await expect(loose.form).to.equal(null);

      const form = await fixture<HTMLFormElement>(html`<form><sta-button>Save</sta-button></form>`);
      await expect(form.querySelector('sta-button')!.form).to.equal(form);
    });
  });

  describe('events', () => {
    it('sta-toggle fires on a user click with pressed already updated', async () => {
      const el = await fixture<StaButton>(html`<sta-button toggle>Mute</sta-button>`);
      let seenPressed: boolean | undefined;
      el.addEventListener('sta-toggle', () => (seenPressed = el.pressed));
      const toggled = oneEvent(el, 'sta-toggle');
      await clickCenter(el);
      const event = await toggled;
      await expect(event.detail).to.deep.equal({ pressed: true });
      await expect(seenPressed).to.equal(true);
      await expect([event.bubbles, event.composed, event.cancelable]).to.deep.equal([
        true,
        true,
        false,
      ]);
    });

    it('sta-toggle does not fire on programmatic changes', async () => {
      const el = await fixture<StaButton>(html`<sta-button toggle>Mute</sta-button>`);
      let events = 0;
      el.addEventListener('sta-toggle', () => events++);
      el.pressed = true;
      await el.updateComplete;
      el.toggle = false;
      el.toggle = true;
      await el.updateComplete;
      await expect(events).to.equal(0);
    });

    it('sta-toggle does not fire while disabled', async () => {
      const el = await fixture<StaButton>(html`<sta-button toggle disabled>Mute</sta-button>`);
      let events = 0;
      el.addEventListener('sta-toggle', () => events++);
      await clickCenter(el);
      await expect(events).to.equal(0);
    });

    it('native click passes through once and is not re-emitted', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Act</sta-button>`);
      const clicks: EventTarget[] = [];
      el.addEventListener('click', (e) => clicks.push(e.target!));
      await clickCenter(el);
      await expect(clicks.length).to.equal(1);
      await expect(clicks[0] === el).to.equal(true);
    });

    it('stops clicks on slotted content while disabled', async () => {
      const el = await fixture<StaButton>(
        html`<sta-button disabled><span id="text">Act</span></sta-button>`,
      );
      let clicks = 0;
      el.addEventListener('click', () => clicks++);
      el.querySelector<HTMLSpanElement>('#text')!.click();
      await expect(clicks).to.equal(0);
    });

    it('a click canceled by a page listener neither toggles nor submits (as native)', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-button toggle id="t">Mute</sta-button>
          <sta-button type="submit" id="s">Save</sta-button>
        </form>
      `);
      const submit = captureSubmit(form);
      const toggle = form.querySelector<StaButton>('#t')!;
      const save = form.querySelector<StaButton>('#s')!;
      let toggles = 0;
      toggle.addEventListener('sta-toggle', () => toggles++);
      for (const el of [toggle, save]) el.addEventListener('click', (e) => e.preventDefault());
      await clickCenter(toggle);
      await clickCenter(save);
      await press(toggle, 'Space');
      await press(save, 'Enter');
      await new Promise((r) => setTimeout(r, 20));
      await expect(`${toggle.pressed} ${toggles} ${submit.submits}`).to.equal('false 0 0');
    });

    it('a canceled click on an ancestor cancels too; a stopped click still acts', async () => {
      const wrapper = await fixture<HTMLDivElement>(
        html`<div>
          <sta-button toggle id="a">A</sta-button><sta-button toggle id="b">B</sta-button>
        </div>`,
      );
      const [a, b] = [...wrapper.querySelectorAll<StaButton>('sta-button')];
      a.addEventListener('click', (e) => e.stopPropagation());
      wrapper.addEventListener('click', (e) => e.preventDefault());
      await clickCenter(a);
      await clickCenter(b);
      await new Promise((r) => setTimeout(r, 20));
      await expect(`${a.pressed} ${b.pressed}`).to.equal('true false');
    });

    it('page click listeners see the state before the action; sta-toggle after', async () => {
      const el = await fixture<StaButton>(html`<sta-button toggle>Mute</sta-button>`);
      const seen: string[] = [];
      el.addEventListener('click', () => seen.push(`click ${el.pressed}`));
      el.addEventListener('sta-toggle', () => seen.push(`toggle ${el.pressed}`));
      await clickCenter(el);
      await expect(seen.join(', ')).to.equal('click false, toggle true');
    });

    it('el.click() activates like a native button, synchronously, with one click event', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-button toggle id="t">Mute</sta-button>
          <sta-button type="submit" name="action" value="save" id="s">Save</sta-button>
        </form>
      `);
      const submit = captureSubmit(form);
      const toggle = form.querySelector<StaButton>('#t')!;
      const save = form.querySelector<StaButton>('#s')!;
      const clicks: boolean[] = [];
      toggle.addEventListener('click', (e) => clicks.push(e.target === toggle));
      toggle.click();
      await expect(`${toggle.pressed} ${clicks.join()}`).to.equal('true true');
      save.click();
      await expect(submit.submits).to.equal(1);
      await expect(submit.entries).to.deep.equal([['action', 'save']]);
    });

    it('el.click() does nothing while disabled, and a canceled el.click() does nothing', async () => {
      const el = await fixture<StaButton>(html`<sta-button toggle disabled>Mute</sta-button>`);
      el.click();
      await expect(el.pressed).to.equal(false);
      el.disabled = false;
      await el.updateComplete;
      el.addEventListener('click', (e) => e.preventDefault(), { once: true });
      el.click();
      await expect(el.pressed).to.equal(false);
      el.click();
      await expect(el.pressed).to.equal(true);
    });

    it('an external <label for> activates it', async () => {
      const wrapper = await fixture<HTMLDivElement>(
        html`<div><label for="lb">Mute</label><sta-button toggle id="lb">M</sta-button></div>`,
      );
      wrapper.querySelector('label')!.click();
      await expect(wrapper.querySelector<StaButton>('#lb')!.pressed).to.equal(true);
    });

    it('focus, blur, and keydown pass through to the host once', async () => {
      const wrapper = await fixture<HTMLDivElement>(
        html`<div><sta-button>Act</sta-button><input /></div>`,
      );
      const el = wrapper.querySelector('sta-button')!;
      const seen: string[] = [];
      for (const type of ['focus', 'blur', 'keydown']) {
        el.addEventListener(type, () => seen.push(type));
      }
      el.focus();
      await sendKeys({ press: 'a' });
      wrapper.querySelector('input')!.focus();
      await expect(seen).to.deep.equal(['focus', 'keydown', 'blur']);
    });
  });

  describe('form behavior', () => {
    it('submits name=value in the form data only for that submission; submitter is null', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <input name="q" value="x" />
          <sta-button type="submit" name="action" value="save">Save</sta-button>
        </form>
      `);
      const submit = captureSubmit(form);
      await clickCenter(form.querySelector('sta-button')!);
      await expect(submit.submits).to.equal(1);
      await expect(submit.entries).to.deep.equal([
        ['q', 'x'],
        ['action', 'save'],
      ]);
      await expect(submit.submitter).to.equal(null);
      await expect([...new FormData(form)]).to.deep.equal([['q', 'x']]);
    });

    it('includes name=value in a real (navigating) submission', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <iframe name="sta-sink"></iframe>
          <form action="/src/tokens/tokens.css" method="get" target="sta-sink">
            <sta-button type="submit" name="action" value="save">Save</sta-button>
          </form>
        </div>
      `);
      const frame = wrapper.querySelector('iframe')!;
      const loaded = oneEvent(frame, 'load');
      await clickCenter(wrapper.querySelector('sta-button')!);
      await loaded;
      await expect(frame.contentWindow!.location.search).to.equal('?action=save');
    });

    it('clears the value when the submit event is canceled', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form><sta-button type="submit" name="action" value="save">Save</sta-button></form>
      `);
      form.addEventListener('submit', (e) => e.preventDefault());
      await clickCenter(form.querySelector('sta-button')!);
      await expect([...new FormData(form)]).to.deep.equal([]);
    });

    it('clears the value and does not submit when validation fails', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <input name="q" required />
          <sta-button type="submit" name="action" value="save">Save</sta-button>
        </form>
      `);
      const submit = captureSubmit(form);
      await clickCenter(form.querySelector('sta-button')!);
      await expect(submit.submits).to.equal(0);
      await expect([...new FormData(form)]).to.deep.equal([['q', '']]);
    });

    it('with two submit buttons, only the activated one is included', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-button type="submit" name="action" value="save">Save</sta-button>
          <sta-button type="submit" name="action" value="delete">Delete</sta-button>
        </form>
      `);
      const submit = captureSubmit(form);
      await clickCenter(form.querySelectorAll('sta-button')[1]);
      await expect(submit.entries).to.deep.equal([['action', 'delete']]);
    });

    it('submits without an entry when name is empty', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form><sta-button type="submit" value="save">Save</sta-button></form>
      `);
      const submit = captureSubmit(form);
      await clickCenter(form.querySelector('sta-button')!);
      await expect(submit.submits).to.equal(1);
      await expect(submit.entries).to.deep.equal([]);
    });

    it('does not submit when disabled, directly or via a disabled fieldset', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <sta-button id="own" type="submit" disabled>Own</sta-button>
          <fieldset disabled>
            <sta-button id="inherited" type="submit">Fs</sta-button>
          </fieldset>
        </form>
      `);
      const submit = captureSubmit(form);
      await clickCenter(form.querySelector('#own')!);
      await clickCenter(form.querySelector('#inherited')!);
      await expect(submit.submits).to.equal(0);
    });

    it('is not disabled inside the first legend of a disabled fieldset (HTML rule)', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <fieldset disabled>
            <legend><sta-button id="in-legend">L</sta-button></legend>
            <sta-button id="in-body">B</sta-button>
          </fieldset>
        </form>
      `);
      const inLegend = form.querySelector<StaButton>('#in-legend')!;
      const inBody = form.querySelector<StaButton>('#in-body')!;
      await inLegend.updateComplete;
      await inBody.updateComplete;
      await expect(base(inLegend).disabled).to.equal(false);
      await expect(base(inBody).disabled).to.equal(true);
    });

    it('combines its own disabled with a fieldset in either order', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <fieldset><sta-button disabled>Save</sta-button></fieldset>
        </form>
      `);
      const fieldset = form.querySelector('fieldset')!;
      const el = form.querySelector('sta-button')!;

      fieldset.disabled = true;
      el.disabled = false;
      await el.updateComplete;
      await expect(base(el).disabled).to.equal(true);

      fieldset.disabled = false;
      await el.updateComplete;
      await expect(base(el).disabled).to.equal(false);

      el.disabled = true;
      fieldset.disabled = true;
      await el.updateComplete;
      fieldset.disabled = false;
      await el.updateComplete;
      await expect(base(el).disabled).to.equal(true);
      el.disabled = false;
      await el.updateComplete;
      await expect(base(el).disabled).to.equal(false);
    });

    it('resets the form; a toggle keeps pressed across reset', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <input name="q" value="initial" />
          <sta-button toggle pressed>Bold</sta-button>
          <sta-button type="reset">Reset</sta-button>
        </form>
      `);
      const input = form.querySelector('input')!;
      input.value = 'changed';
      await clickCenter(form.querySelector('sta-button[type="reset"]')!);
      await expect(input.value).to.equal('initial');
      await expect(form.querySelector('sta-button')!.pressed).to.equal(true);
    });

    it('associates with a form by the host form attribute', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <form id="f"></form>
          <sta-button form="f" type="submit" name="action" value="go">Go</sta-button>
        </div>
      `);
      const form = wrapper.querySelector('form')!;
      const el = wrapper.querySelector('sta-button')!;
      await expect(el.form === form).to.equal(true);
      const submit = captureSubmit(form);
      await clickCenter(el);
      await expect(submit.entries).to.deep.equal([['action', 'go']]);
    });

    it('does nothing outside a form for type="submit" and type="reset"', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <sta-button type="submit" name="a" value="b">Submit</sta-button>
          <sta-button type="reset">Reset</sta-button>
        </div>
      `);
      const errors: unknown[] = [];
      const onError = (e: ErrorEvent) => errors.push(e.error);
      window.addEventListener('error', onError);
      for (const el of wrapper.querySelectorAll('sta-button')) await clickCenter(el);
      window.removeEventListener('error', onError);
      await expect(errors.length).to.equal(0);
    });
  });

  // Tab order and focus-on-click for buttons are platform behavior: WebKit (Safari defaults)
  // leaves native buttons out of the Tab order and does not focus them on click or label
  // activation. Those tests assert parity with a native <button> in the same engine.
  describe('focus rules', () => {
    it('host.focus() focuses the inner button', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Act</sta-button>`);
      el.focus();
      await expect(focusOf(el)).to.equal('inner button');
    });

    it('focus stays on the button after activation', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Act</sta-button>`);
      el.focus();
      await sendKeys({ press: 'Enter' });
      await expect(focusOf(el)).to.equal('inner button');
    });

    it('is one tab stop with no host tabindex, like a native button', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <input id="a" /><button id="native">Native</button><input id="b" />
          <sta-button>Act</sta-button><input id="after" />
        </div>
      `);
      const el = wrapper.querySelector('sta-button')!;
      await expect(el.hasAttribute('tabindex')).to.equal(false);

      wrapper.querySelector<HTMLInputElement>('#a')!.focus();
      await sendKeys({ press: 'Tab' });
      const nativeIsTabbable = document.activeElement?.id === 'native';

      wrapper.querySelector<HTMLInputElement>('#b')!.focus();
      await sendKeys({ press: 'Tab' });
      await expect(focusOf(el)).to.equal(nativeIsTabbable ? 'inner button' : 'input#after');
      if (nativeIsTabbable) {
        await sendKeys({ press: 'Tab' });
        await expect(focusOf(el)).to.equal('input#after');
      }
    });

    it('is skipped by Tab while disabled', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <input id="before" />
          <sta-button disabled>Act</sta-button>
          <input id="after" />
        </div>
      `);
      wrapper.querySelector<HTMLInputElement>('#before')!.focus();
      await sendKeys({ press: 'Tab' });
      await expect(document.activeElement?.id).to.equal('after');
    });

    it('a click on the host focuses the inner button exactly when a native click would', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div><button id="native">Native</button> <sta-button>Act</sta-button></div>
      `);
      const el = wrapper.querySelector('sta-button')!;
      await clickCenter(wrapper.querySelector('#native')!);
      const nativeFocusesOnClick = document.activeElement?.id === 'native';
      (document.activeElement as HTMLElement | null)?.blur();

      await clickCenter(el);
      await expect(focusOf(el) === 'inner button').to.equal(nativeFocusesOnClick);
    });

    it('a <label for> focuses the inner button exactly when it would focus a native button', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <label for="native">L1</label><button id="native">Native</button> <label for="b">L2</label
          ><sta-button id="b">Act</sta-button>
        </div>
      `);
      const el = wrapper.querySelector('sta-button')!;
      const [nativeLabel, staLabel] = wrapper.querySelectorAll('label');
      await clickCenter(nativeLabel);
      const nativeFocusesFromLabel = document.activeElement?.id === 'native';
      (document.activeElement as HTMLElement | null)?.blur();

      await clickCenter(staLabel);
      await expect(focusOf(el) === 'inner button').to.equal(nativeFocusesFromLabel);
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

    const styleOf = (el: StaButton) => getComputedStyle(base(el));

    it('meets the 24×24 CSS px minimum target size', async () => {
      const el = await fixture<StaButton>(
        html`<sta-button label="Close"><span aria-hidden="true">x</span></sta-button>`,
      );
      el.style.setProperty('--sta-button-padding-block', '0px');
      el.style.setProperty('--sta-button-padding-inline', '0px');
      const rect = base(el).getBoundingClientRect();
      await expect(rect.width >= 24 && rect.height >= 24).to.equal(true);
    });

    it('reads component tokens before semantic fallbacks', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Save</sta-button>`);
      await expect(styleOf(el).backgroundColor).to.equal('rgb(31, 33, 37)');
      el.style.setProperty('--sta-button-bg', 'rgb(1, 2, 3)');
      await expect(styleOf(el).backgroundColor).to.equal('rgb(1, 2, 3)');
    });

    it('default text meets 4.5:1 against the background', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Save</sta-button>`);
      const s = styleOf(el);
      await expect(contrast(s.color, s.backgroundColor) >= 4.5).to.equal(true);
    });

    it('has 6px corners from --sta-radius-button', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Save</sta-button>`);
      await expect(styleOf(el).borderTopLeftRadius).to.equal('6px');
    });

    it('has no shadow by default; a theme can add one', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Save</sta-button>`);
      await expect(styleOf(el).boxShadow).to.equal('none');
      el.style.setProperty('--sta-button-shadow', '0 1px 0 rgb(1, 2, 3)');
      await expect(styleOf(el).boxShadow).to.equal('rgb(1, 2, 3) 0px 1px 0px 0px');
    });

    it('pill: fully rounded ends, over the radius token; reflects', async () => {
      const el = await fixture<StaButton>(
        html`<sta-button style="--sta-button-radius: 2px">Save</sta-button>`,
      );
      await expect(styleOf(el).borderTopLeftRadius).to.equal('2px');
      el.pill = true;
      await el.updateComplete;
      await expect(el.hasAttribute('pill')).to.equal(true);
      await expect(styleOf(el).borderTopLeftRadius).to.equal('9999px');
    });

    it('pressed toggle has the pressed background and an inner ring', async () => {
      const el = await fixture<StaButton>(html`<sta-button toggle pressed>Bold</sta-button>`);
      const s = styleOf(el);
      await expect(s.backgroundColor).to.equal('rgb(90, 93, 100)');
      await expect(s.boxShadow).to.equal('none');
      await expect(s.borderTopColor).to.equal(s.color);
      await expect(s.borderTopWidth).to.equal('1px');
      await expect(contrast(s.color, s.backgroundColor) >= 4.5).to.equal(true);
    });

    it('disabled pressed toggle looks disabled and keeps its ring in the disabled text color', async () => {
      const el = await fixture<StaButton>(
        html`<sta-button toggle pressed disabled>Bold</sta-button>`,
      );
      const s = styleOf(el);
      await expect(s.backgroundColor).to.equal(resolveColor('var(--sta-color-disabled-bg)'));
      await expect(s.color).to.equal(resolveColor('var(--sta-color-disabled-fg)'));
      await expect(s.borderTopColor).to.equal(s.color);
      await expect(contrast(s.color, s.backgroundColor) >= 4.5).to.equal(true);
      // The same toggle enabled shows the pressed fill: the two states differ.
      el.disabled = false;
      await el.updateComplete;
      await expect(styleOf(el).backgroundColor).to.equal('rgb(90, 93, 100)');
    });

    it('variant: default is dark, primary the action color, the rest their solid tones; 4.5:1 text', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Save</sta-button>`);
      await expect([el.variant, el.getAttribute('variant')].join()).to.equal('default,');
      const seen: string[] = [];
      for (const [variant, token] of [
        ['default', 'neutral-solid'],
        ['primary', 'action'],
        ['success', 'success-solid'],
        ['warning', 'warning-solid'],
        ['danger', 'danger-solid'],
      ]) {
        el.variant = variant as StaButton['variant'];
        await el.updateComplete;
        const s = styleOf(el);
        seen.push(
          `${variant} ${s.backgroundColor === resolveColor(`var(--sta-color-${token}-bg)`)} ${
            s.color === resolveColor(`var(--sta-color-${token}-fg)`)
          } ${contrast(s.color, s.backgroundColor) >= 4.5}`,
        );
      }
      await expect(seen).to.deep.equal([
        'default true true true',
        'primary true true true',
        'success true true true',
        'warning true true true',
        'danger true true true',
      ]);
    });

    it('variant: component tokens still win; an unknown value shows default', async () => {
      const el = await fixture<StaButton>(
        html`<sta-button variant="danger" style="--sta-button-bg: rgb(1, 2, 3)"
          >Delete</sta-button
        >`,
      );
      await expect(styleOf(el).backgroundColor).to.equal('rgb(1, 2, 3)');
      const warn = console.warn;
      const warnings: string[] = [];
      console.warn = (m: string) => warnings.push(m);
      try {
        el.setAttribute('variant', 'loud');
        el.style.removeProperty('--sta-button-bg');
        await el.updateComplete;
      } finally {
        console.warn = warn;
      }
      await expect(el.variant).to.equal('default');
      await expect(styleOf(el).backgroundColor).to.equal(
        resolveColor('var(--sta-color-neutral-solid-bg)'),
      );
      await expect(warnings.length <= 1).to.equal(true);
    });

    it('size: block size, padding, and text size per step; aliases match', async () => {
      const el = await fixture<StaButton>(html`<sta-button>Save</sta-button>`);
      const measure = async (size: string) => {
        el.setAttribute('size', size);
        await el.updateComplete;
        const s = styleOf(el);
        return `${s.minBlockSize} ${s.paddingInlineStart} ${s.fontSize}`;
      };
      const pageFont = getComputedStyle(el).fontSize;
      await expect([el.size, el.getAttribute('size')].join()).to.equal('m,');
      const rows = [];
      for (const size of ['xs', 's', 'm', 'l', 'xl']) rows.push(`${size} ${await measure(size)}`);
      await expect(rows).to.deep.equal([
        'xs 24px 8px 12px',
        's 32px 12px 14px',
        `m 40px 16px ${pageFont}`,
        'l 48px 20px 18px',
        'xl 56px 24px 20px',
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
    });

    it('size: each step keeps its height under a tall page line height; the token can change it', async () => {
      const wrapper = await fixture<HTMLDivElement>(
        html`<div style="line-height: 2; font-size: 16px">
          <sta-button size="xs">Extra small</sta-button>
          <sta-button size="s">Small</sta-button>
          <sta-button>Medium</sta-button>
          <sta-button size="l">Large</sta-button>
          <sta-button size="xl">Extra large</sta-button>
          <sta-button size="xs"
            ><span slot="start" style="display:inline-block;inline-size:12px;block-size:12px"></span
            >Icon</sta-button
          >
        </div>`,
      );
      const buttons = [...wrapper.querySelectorAll('sta-button')];
      await Promise.all(buttons.map((b) => b.updateComplete));
      const heights = buttons.map((b) => base(b).getBoundingClientRect().height);
      await expect(heights).to.deep.equal([24, 32, 40, 48, 56, 24]);
      await expect(styleOf(buttons[0]).lineHeight).to.equal('15px');
      buttons[2].style.setProperty('--sta-button-line-height', '3');
      await expect(base(buttons[2]).getBoundingClientRect().height > 40).to.equal(true);
    });

    it('size: xs keeps the 24px target; an unknown value shows m', async () => {
      const el = await fixture<StaButton>(html`<sta-button size="xs">+</sta-button>`);
      const rect = base(el).getBoundingClientRect();
      await expect(rect.width >= 24 && rect.height >= 24).to.equal(true);
      const warn = console.warn;
      console.warn = () => {};
      try {
        el.setAttribute('size', 'huge');
        await el.updateComplete;
      } finally {
        console.warn = warn;
      }
      await expect(`${el.size} ${styleOf(el).minBlockSize}`).to.equal('m 40px');
      // The author's attribute is left as written (CLAUDE.md section 5, reflected properties).
      await expect(el.getAttribute('size')).to.equal('huge');
    });

    it('disabled uses the disabled tokens', async () => {
      const el = await fixture<StaButton>(html`<sta-button disabled>Save</sta-button>`);
      const s = styleOf(el);
      await expect(s.backgroundColor).to.equal('rgb(233, 233, 236)');
      await expect(s.color).to.equal('rgb(98, 101, 108)');
      await expect(s.cursor).to.equal('not-allowed');
    });

    it('draws a focus-visible outline with at least 3:1 against the page', async () => {
      const wrapper = await fixture<HTMLDivElement>(
        html`<div><input /><sta-button>Save</sta-button></div>`,
      );
      const el = wrapper.querySelector('sta-button')!;
      // Reach the button by keyboard. WebKit leaves buttons out of the Tab order, so there a
      // key press followed by programmatic focus is what counts as keyboard focus.
      wrapper.querySelector('input')!.focus();
      await sendKeys({ press: 'Tab' });
      if (focusOf(el) !== 'inner button') {
        await sendKeys({ press: 'Shift' });
        el.focus();
      }
      const s = styleOf(el);
      await expect(base(el).matches(':focus-visible')).to.equal(true);
      await expect(s.outlineStyle).to.equal('solid');
      await expect(s.outlineWidth).to.equal('2px');
      await expect(s.outlineOffset).to.equal('2px');
      const page = getComputedStyle(document.body).backgroundColor;
      const surface = page === 'rgba(0, 0, 0, 0)' ? 'rgb(255, 255, 255)' : page;
      await expect(contrast(s.outlineColor, surface) >= 3).to.equal(true);
    });

    it('honors [hidden] on the host', async () => {
      const el = await fixture<StaButton>(html`<sta-button hidden>Save</sta-button>`);
      await expect(getComputedStyle(el).display).to.equal('none');
    });

    it('hides empty start and end containers and shows filled ones', async () => {
      const el = await fixture<StaButton>(
        html`<sta-button><span slot="end">3</span>Inbox</sta-button>`,
      );
      await el.updateComplete;
      const part = (name: string) => el.shadowRoot!.querySelector(`[part="${name}"]`)!;
      await expect(getComputedStyle(part('start')).display).to.equal('none');
      await expect(getComputedStyle(part('end')).display).to.not.equal('none');
    });

    it('places start and end by reading direction (RTL)', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div dir="rtl">
          <sta-button><span slot="start">S</span>Label<span slot="end">E</span></sta-button>
        </div>
      `);
      const el = wrapper.querySelector('sta-button')!;
      await el.updateComplete;
      const x = (name: string) =>
        el.shadowRoot!.querySelector(`[part="${name}"]`)!.getBoundingClientRect().x;
      await expect(x('start') > x('end')).to.equal(true);
    });

    it('eases colors over the motion token, which reduced motion makes 0s', async () => {
      await emulateMedia({ reducedMotion: 'reduce' });
      const el = await fixture<StaButton>(html`<sta-button>Save</sta-button>`);
      const s = styleOf(el);
      await expect(s.transitionDuration).to.equal('0s');
      await expect(s.animationName).to.equal('none');
    });

    describe('forced colors', () => {
      beforeEach(async function () {
        await emulateMedia({ forcedColors: 'active' }).catch(() => undefined);
        // Skip if the engine cannot emulate forced colors.
        if (!matchMedia('(forced-colors: active)').matches) this.skip();
      });

      it('gives the button a visible ButtonBorder edge', async () => {
        const el = await fixture<StaButton>(html`<sta-button>Save</sta-button>`);
        await expect(styleOf(el).borderTopColor).to.equal(resolveColor('ButtonBorder'));
        await expect(styleOf(el).borderTopStyle).to.equal('solid');
      });

      it('shows a pressed toggle with Highlight / HighlightText', async () => {
        const el = await fixture<StaButton>(html`<sta-button toggle pressed>Bold</sta-button>`);
        await expect(styleOf(el).backgroundColor).to.equal(resolveColor('Highlight'));
        await expect(styleOf(el).color).to.equal(resolveColor('HighlightText'));
      });

      it('shows disabled text in GrayText', async () => {
        const el = await fixture<StaButton>(html`<sta-button disabled>Save</sta-button>`);
        await expect(styleOf(el).color).to.equal(resolveColor('GrayText'));
      });

      it('shows a disabled pressed toggle in GrayText on ButtonFace with a GrayText ring', async () => {
        const el = await fixture<StaButton>(
          html`<sta-button toggle pressed disabled>Bold</sta-button>`,
        );
        const s = styleOf(el);
        await expect(
          [
            s.color === resolveColor('GrayText'),
            s.borderTopColor === resolveColor('GrayText'),
            s.backgroundColor === resolveColor('ButtonFace'),
          ].join(),
        ).to.equal('true,true,true');
      });
    });
  });

  // Package-internal description hook added for Tooltip (tooltip.spec.md decision I).
  describe('description target', () => {
    it('a description added to the host lands on the inner <button>', async () => {
      const wrapper = await fixture<HTMLDivElement>(html`
        <div>
          <sta-button>Save</sta-button>
          <p id="desc">Saves the draft</p>
        </div>
      `);
      const el = wrapper.querySelector<StaButton>('sta-button')!;
      await el.updateComplete;
      const desc = wrapper.querySelector('#desc')!;
      const inner = el.shadowRoot!.querySelector('[part="base"]')!;
      await expect(addDescription(el, desc) === inner).to.equal(true);
      await expect((inner.ariaDescribedByElements ?? []).map((e) => e.id)).to.deep.equal(['desc']);
      await expect(el.getAttributeNames().filter((n) => n.startsWith('aria-'))).to.deep.equal([]);
      removeDescription(inner, desc);
      await expect(inner.ariaDescribedByElements).to.equal(null);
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

describe('sta-button inserted and painted (slotchange audit)', () => {
  it('shows its start and end adornments in the first paint', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML =
      '<sta-button><span slot="start" aria-hidden="true">*</span>Save<span slot="end">(3)</span></sta-button>';
    const el = wrapper.querySelector('sta-button')!;
    const hidden = await beforeFirstPaint(() =>
      ['start', 'end'].map((p) =>
        String(el.shadowRoot!.querySelector<HTMLElement>(`[part="${p}"]`)!.hidden),
      ),
    );
    await expect(hidden.join()).to.equal('false,false');
  });
});
