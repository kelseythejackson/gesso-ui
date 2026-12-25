import { html, type TemplateResult } from 'lit';
import { expect, fixture } from '@open-wc/testing';
import { emulateMedia, resetMouse, sendKeys, sendMouse } from '@web/test-runner-commands';
import { StaRadioGroup, StaRadio, RADIO_GROUP_VARIANTS } from './radio-group.js';
import { resetVariantWarnings } from '../../internal/variant.js';

const frames = (n = 2) =>
  new Promise<void>((resolve) => {
    const step = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
    step(n);
  });

/**
 * The look the keyboard, Enter, and focus suites run in: they run once per look, since V3 keeps
 * every key and focus rule (amendment V1, Stage 5). `look()` writes it into a test's markup.
 */
let LOOK: 'default' | 'segmented' = 'default';
const look = (markup: string) =>
  LOOK === 'segmented'
    ? markup.replaceAll('<sta-radio-group', '<sta-radio-group variant="segmented"')
    : markup;

/** Renders markup in a wrapper and returns its first radio group, rendered. */
async function group(markup: string): Promise<StaRadioGroup> {
  const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
  wrapper.innerHTML = look(markup);
  const el = wrapper.querySelector('sta-radio-group')!;
  await el.updateComplete;
  return el;
}

const part = (el: StaRadioGroup, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
const controls = (el: StaRadioGroup) => [
  ...el.shadowRoot!.querySelectorAll<HTMLInputElement>('[part="control"]'),
];

/** Visible text of a node, following slots to what they show (assigned nodes or fallback). */
function nameText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  if (!(node instanceof Element)) return '';
  if (node.getAttribute('aria-hidden') === 'true') return '';
  const children =
    node instanceof HTMLSlotElement ? node.assignedNodes({ flatten: true }) : [...node.childNodes];
  return children.map(nameText).join('');
}

/** The text an IDREF attribute on a shadow element resolves to. */
function refText(element: Element, attribute: string): string {
  // The group's description is by element reflection (field-parity.spec.md, Stage 7); the
  // getter also resolves the radios' ID references.
  if (attribute === 'aria-describedby') {
    return (element.ariaDescribedByElements ?? [])
      .map((e) => nameText(e).replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .join(' ');
  }
  const root = element.getRootNode() as ShadowRoot;
  return (element.getAttribute(attribute) ?? '')
    .split(/\s+/)
    .map((id) => {
      const target = id ? root.getElementById(id) : null;
      return target ? nameText(target).replace(/\s+/g, ' ').trim() : '';
    })
    .filter(Boolean)
    .join(' ');
}

/** Each radio's name, checked state, and disabled state, as "name:c" / "name:-" (+ "d"). */
const states = (el: StaRadioGroup) =>
  controls(el)
    .map((c) => `${refText(c, 'aria-labelledby')}:${c.checked ? 'c' : '-'}${c.disabled ? 'd' : ''}`)
    .join(' ');

/** Parses a computed `rgb()` / `rgba()` color into channels. */
const rgb = (color: string) => (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);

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

const SIZES = `<sta-radio-group name="size" label="Size">
  <sta-radio value="s">Small</sta-radio>
  <sta-radio value="m" checked>Medium</sta-radio>
  <sta-radio value="l">Large</sta-radio>
</sta-radio-group>`;

describe('sta-radio-group', () => {
  it('registers both elements and renders the base fieldset', async () => {
    const el = await group(SIZES);
    await expect(customElements.get('sta-radio-group') === StaRadioGroup).to.equal(true);
    await expect(customElements.get('sta-radio') === StaRadio).to.equal(true);
    await expect(part(el, 'base').localName).to.equal('fieldset');
    await expect(el.value).to.equal('m');
    await expect(el.orientation).to.equal('vertical');
  });
});

describe('sta-radio-group semantics', () => {
  it('a fieldset with the radiogroup role, its legend first, holding the label', async () => {
    const el = await group(SIZES);
    const base = part(el, 'base');
    await expect(
      [
        base.getAttribute('role'),
        base.firstElementChild?.localName,
        part(el, 'label').localName,
      ].join(),
    ).to.equal('radiogroup,legend,legend');
    await expect(nameText(part(el, 'label')).trim()).to.equal('Size');
  });

  it('one native radio per sta-radio, in one shadow group, named by its content', async () => {
    const el = await group(SIZES);
    const inputs = controls(el);
    await expect(inputs.map((c) => `${c.type}:${c.name}`).join()).to.equal(
      'radio:radio,radio:radio,radio:radio',
    );
    await expect(states(el)).to.equal('Small:- Medium:c Large:-');
  });

  it('each radio sits in its own label, with its sta-radio shown there', async () => {
    const el = await group(SIZES);
    const labels = [...el.shadowRoot!.querySelectorAll('[part="radio"]')];
    await expect(labels.map((l) => l.localName).join()).to.equal('label,label,label');
    const assigned = [
      ...el.shadowRoot!.querySelectorAll<HTMLSlotElement>('[part="radio-label"] slot'),
    ].map((slot) => (slot.assignedElements()[0] as StaRadio | undefined)?.value ?? 'none');
    await expect(assigned.join()).to.equal('s,m,l');
  });

  it('markup in a radio names it; a radio without content shows its label attribute', async () => {
    const el = await group(`<sta-radio-group label="Plan">
      <sta-radio value="a"><strong>Annual</strong> billing</sta-radio>
      <sta-radio value="b" label="Monthly"></sta-radio>
    </sta-radio-group>`);
    await expect(states(el)).to.equal('Annual billing:- Monthly:-');
  });

  it('the label attribute is the legend text; the label slot wins over it', async () => {
    const el = await group(`<sta-radio-group label="Size">
      <span slot="label">Shirt <em>size</em></span>
      <sta-radio value="s">Small</sta-radio>
    </sta-radio-group>`);
    await expect(nameText(part(el, 'label')).trim()).to.equal('Shirt size');
    // The slotted label isn't taken for a radio.
    await expect(controls(el).length).to.equal(1);
  });

  it('hide-label hides the label text visually; the legend stays', async () => {
    const el = await group(`<sta-radio-group label="Size" hide-label>
      <sta-radio value="s">Small</sta-radio>
    </sta-radio-group>`);
    const text = part(el, 'label').firstElementChild!;
    await expect(text.classList.contains('visually-hidden')).to.equal(true);
    await expect(nameText(part(el, 'label')).trim()).to.equal('Size');
  });

  it('the hint (attribute or slot) describes the group; hidden without one', async () => {
    const el = await group(SIZES);
    await expect(part(el, 'hint').hidden).to.equal(true);
    await expect(part(el, 'base').hasAttribute('aria-describedby')).to.equal(false);
    el.hint = 'Fits like your usual size.';
    await el.updateComplete;
    await expect(part(el, 'hint').hidden).to.equal(false);
    await expect(refText(part(el, 'base'), 'aria-describedby')).to.equal(
      'Fits like your usual size.',
    );
    const slotted = await group(`<sta-radio-group label="Size" hint="Plain">
      <span slot="hint">Rich <em>hint</em></span>
      <sta-radio value="s">Small</sta-radio>
    </sta-radio-group>`);
    await expect(refText(part(slotted, 'base'), 'aria-describedby')).to.equal('Rich hint');
  });

  it('a radio’s hint describes that radio only, and is not part of its name', async () => {
    const el = await group(`<sta-radio-group label="Size">
      <sta-radio value="s">Small</sta-radio>
      <sta-radio value="l" hint="Back next week.">Large</sta-radio>
    </sta-radio-group>`);
    const [small, large] = controls(el);
    await expect(small.hasAttribute('aria-describedby')).to.equal(false);
    await expect(refText(large, 'aria-describedby')).to.equal('Back next week.');
    await expect(refText(large, 'aria-labelledby')).to.equal('Large');
    await expect(el.shadowRoot!.querySelectorAll('[part="radio-hint"]').length).to.equal(1);
  });

  it('the dot is decorative', async () => {
    const el = await group(SIZES);
    const dots = [...el.shadowRoot!.querySelectorAll('[part="indicator"]')];
    await expect(dots.map((d) => d.getAttribute('aria-hidden')).join()).to.equal('true,true,true');
  });

  it('none checked: value is empty and no radio is checked', async () => {
    const el = await group(`<sta-radio-group label="Size">
      <sta-radio value="s">Small</sta-radio>
      <sta-radio value="m">Medium</sta-radio>
    </sta-radio-group>`);
    await expect(el.value).to.equal('');
    await expect(states(el)).to.equal('Small:- Medium:-');
  });

  it('the last radio marked checked is the default, as native parsing leaves it', async () => {
    const el = await group(`<sta-radio-group label="Size">
      <sta-radio value="s" checked>Small</sta-radio>
      <sta-radio value="m" checked>Medium</sta-radio>
    </sta-radio-group>`);
    await expect(el.value).to.equal('m');
    await expect(states(el)).to.equal('Small:- Medium:c');
  });

  it('setting value checks that radio, or none; checked on a radio stays the default', async () => {
    const el = await group(SIZES);
    el.value = 'l';
    await el.updateComplete;
    await expect(`${el.value} ${states(el)}`).to.equal('l Small:- Medium:- Large:c');
    el.value = 'nope';
    await el.updateComplete;
    await expect(`[${el.value}] ${states(el)}`).to.equal('[] Small:- Medium:- Large:-');
    await expect(el.querySelector<StaRadio>('[value="m"]')!.checked).to.equal(true);
  });

  it('a click checks the radio and makes it the value', async () => {
    const el = await group(SIZES);
    controls(el)[0].click();
    await el.updateComplete;
    await expect(`${el.value} ${states(el)}`).to.equal('s Small:c Medium:- Large:-');
  });

  it('disabled: every radio and the fieldset; a disabled radio only itself', async () => {
    const el = await group(`<sta-radio-group label="Size">
      <sta-radio value="s">Small</sta-radio>
      <sta-radio value="l" disabled>Large</sta-radio>
    </sta-radio-group>`);
    await expect(states(el)).to.equal('Small:- Large:-d');
    el.disabled = true;
    await el.updateComplete;
    await expect(states(el)).to.equal('Small:-d Large:-d');
    await expect((part(el, 'base') as HTMLFieldSetElement).disabled).to.equal(true);
  });

  it('a disabled fieldset around the group disables its radios', async () => {
    const wrapper = await fixture<HTMLFieldSetElement>(
      html`<fieldset disabled>
        <sta-radio-group label="Size"><sta-radio value="s">Small</sta-radio></sta-radio-group>
      </fieldset>`,
    );
    const el = wrapper.querySelector('sta-radio-group')!;
    await el.updateComplete;
    await expect(states(el)).to.equal('Small:-d');
  });

  it('radios added, removed, relabeled, or changed later are shown', async () => {
    const el = await group(SIZES);
    const extra = document.createElement('sta-radio');
    extra.value = 'xl';
    extra.textContent = 'Extra large';
    el.append(extra);
    el.querySelector('[value="s"]')!.remove();
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    await expect(states(el)).to.equal('Medium:c Large:- Extra large:-');
    el.querySelector('[value="l"]')!.textContent = 'Big';
    el.querySelector<StaRadio>('[value="xl"]')!.disabled = true;
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    await expect(states(el)).to.equal('Medium:c Big:- Extra large:-d');
  });

  it('radios inserted with the group in one go are found at once (upgrade order)', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = SIZES;
    const el = wrapper.querySelector('sta-radio-group')!;
    await expect(el.value).to.equal('m');
  });

  it('no role or aria attributes on the hosts; the host is not invalid before interaction', async () => {
    const el = await group(`<sta-radio-group label="Size" required>
      <sta-radio value="s">Small</sta-radio>
    </sta-radio-group>`);
    const hosts = [el, ...el.querySelectorAll('sta-radio')];
    const attrs = hosts.flatMap((h) =>
      [...h.attributes].map((a) => a.name).filter((n) => n === 'role' || n.startsWith('aria-')),
    );
    await expect(attrs.join()).to.equal('');
    await expect(part(el, 'base').getAttribute('aria-invalid')).to.equal('false');
    await expect(
      controls(el)
        .map((c) => c.getAttribute('aria-invalid'))
        .join(),
    ).to.equal('false');
  });

  it('required: aria-required on the radiogroup and required on each radio', async () => {
    const el = await group(SIZES);
    await expect(part(el, 'base').hasAttribute('aria-required')).to.equal(false);
    el.required = true;
    await el.updateComplete;
    await expect(part(el, 'base').getAttribute('aria-required')).to.equal('true');
    await expect(controls(el).every((c) => c.required)).to.equal(true);
  });
});

describe('sta-radio-group validity and errors', () => {
  it('required with none checked: valueMissing; checking one makes it valid', async () => {
    const el = await group(`<sta-radio-group label="Size" required>
      <sta-radio value="s">Small</sta-radio>
      <sta-radio value="m">Medium</sta-radio>
    </sta-radio-group>`);
    await expect(el.validity.valueMissing).to.equal(true);
    await expect(el.checkValidity()).to.equal(false);
    el.value = 'm';
    await expect(el.validity.valid).to.equal(true);
  });

  it('the browser’s message shows only once user-invalid (a submit attempt)', async () => {
    const el = await group(`<sta-radio-group label="Size" required>
      <sta-radio value="s">Small</sta-radio>
    </sta-radio-group>`);
    await expect(part(el, 'error').hidden).to.equal(true);
    el.checkValidity();
    await el.updateComplete;
    const base = part(el, 'base');
    await expect(part(el, 'error').hidden).to.equal(false);
    await expect(base.getAttribute('aria-invalid')).to.equal('true');
    await expect(
      controls(el)
        .map((c) => c.getAttribute('aria-invalid'))
        .join(),
    ).to.equal('true');
    await expect(refText(base, 'aria-describedby')).to.equal(el.validationMessage);
    await expect(el.matches(':state(user-invalid)')).to.equal(true);
  });

  it('error shows at once, describes the group after the hint, and blocks the form', async () => {
    const el = await group(`<sta-radio-group label="Size" hint="Pick one." error="Sold out">
      <sta-radio value="s" checked>Small</sta-radio>
    </sta-radio-group>`);
    await expect(refText(part(el, 'base'), 'aria-describedby')).to.equal('Pick one. Sold out');
    await expect(part(el, 'error-icon').getAttribute('aria-hidden')).to.equal('true');
    await expect(`${el.validity.customError} ${el.validationMessage}`).to.equal('true Sold out');
    el.error = '';
    await el.updateComplete;
    await expect(el.validity.valid).to.equal(true);
    await expect(part(el, 'error').hidden).to.equal(true);
  });

  it('setCustomValidity works; error wins over it while set', async () => {
    const el = await group(SIZES);
    el.setCustomValidity('Pick another');
    await expect(el.validationMessage).to.equal('Pick another');
    el.error = 'From error';
    await el.updateComplete;
    await expect(el.validationMessage).to.equal('From error');
    el.error = '';
    await el.updateComplete;
    await expect(el.validationMessage).to.equal('Pick another');
  });
});

describe('sta-radio-group forms', () => {
  async function inForm(markup: string) {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<form>${markup}</form>`;
    const form = wrapper.querySelector('form')!;
    const el = form.querySelector('sta-radio-group')!;
    await el.updateComplete;
    return { form, el };
  }
  const entries = (form: HTMLFormElement) =>
    [...new FormData(form).entries()]
      .map(([k, v]) => `${k}=${typeof v === 'string' ? v : v.name}`)
      .join('&');

  it('submits name=value of the checked radio', async () => {
    const { form, el } = await inForm(SIZES);
    await expect(entries(form)).to.equal('size=m');
    el.value = 'l';
    await el.updateComplete;
    await expect(entries(form)).to.equal('size=l');
  });

  it('submits nothing with none checked, without a name, or while disabled', async () => {
    const { form, el } = await inForm(`<sta-radio-group label="Size">
      <sta-radio value="s">Small</sta-radio>
    </sta-radio-group>`);
    await expect(entries(form)).to.equal('');
    el.value = 's';
    await el.updateComplete;
    await expect(entries(form)).to.equal('');
    el.name = 'size';
    await el.updateComplete;
    await expect(entries(form)).to.equal('size=s');
    el.disabled = true;
    await el.updateComplete;
    await expect(entries(form)).to.equal('');
  });

  it('the shadow radios are not form fields of the page', async () => {
    const { form } = await inForm(SIZES);
    await expect([...form.elements].map((e) => e.localName).join()).to.equal('sta-radio-group');
  });

  it('reset restores the radio marked checked; restore takes a saved value', async () => {
    const { form, el } = await inForm(SIZES);
    el.value = 's';
    await el.updateComplete;
    form.reset();
    await el.updateComplete;
    await expect(`${el.value} ${states(el)}`).to.equal('m Small:- Medium:c Large:-');
    el.formStateRestoreCallback('l');
    await el.updateComplete;
    await expect(el.value).to.equal('l');
  });
});

describe('sta-radio-group axe', () => {
  const variants: Array<[string, string]> = [
    ['default checked', SIZES],
    [
      'none checked, label slot, hint',
      `<sta-radio-group name="p"><span slot="label">Plan</span><span slot="hint">Change it later.</span>
        <sta-radio value="a">Annual</sta-radio><sta-radio value="b">Monthly</sta-radio>
      </sta-radio-group>`,
    ],
    [
      'radio hints and a disabled radio',
      `<sta-radio-group label="Size"><sta-radio value="s">Small</sta-radio>
        <sta-radio value="l" disabled hint="Back next week.">Large</sta-radio></sta-radio-group>`,
    ],
    [
      'label attributes on radios',
      `<sta-radio-group label="Size"><sta-radio value="s" label="Small"></sta-radio>
        <sta-radio value="m" label="Medium"></sta-radio></sta-radio-group>`,
    ],
    [
      'hide-label, horizontal',
      `<sta-radio-group label="Size" hide-label orientation="horizontal">
        <sta-radio value="s">Small</sta-radio><sta-radio value="m">Medium</sta-radio></sta-radio-group>`,
    ],
    [
      'error',
      `<sta-radio-group label="Size" error="Sold out"><sta-radio value="s">Small</sta-radio></sta-radio-group>`,
    ],
    [
      'disabled',
      `<sta-radio-group label="Size" disabled><sta-radio value="s" checked>Small</sta-radio></sta-radio-group>`,
    ],
  ];
  for (const [name, markup] of variants) {
    it(`passes: ${name}`, async () => {
      const el = await group(markup);
      await expect(el.parentElement).to.be.accessible();
    });
  }

  it('passes when user-invalid (required, none checked)', async () => {
    const el = await group(
      `<sta-radio-group label="Size" required><sta-radio value="s">Small</sta-radio></sta-radio-group>`,
    );
    el.checkValidity();
    await el.updateComplete;
    await expect(el.parentElement).to.be.accessible();
  });
});

/** Which radio has focus, by its name, else the focused element's id or tag. */
function focused(): string {
  const active = document.activeElement;
  const inner = active?.shadowRoot?.activeElement;
  if (inner instanceof HTMLInputElement) return refText(inner, 'aria-labelledby');
  return active?.id || active?.localName || 'none';
}

/** Records the group's click, input, and change events as "k" / "i<value>" / "c<value>". */
function record(el: StaRadioGroup): string[] {
  const events: string[] = [];
  el.addEventListener('click', () => events.push('k'));
  el.addEventListener('input', (e) => events.push(`i${el.value}${e.composed ? '' : '?'}`));
  el.addEventListener('change', (e) => events.push(`c${el.value}${e.composed ? '!' : ''}`));
  return events;
}

/** Focuses the named radio and presses each key, returning the focused radio and value after each. */
async function press(el: StaRadioGroup, from: string, keys: string[]): Promise<string> {
  controls(el)
    .find((c) => refText(c, 'aria-labelledby') === from)!
    .focus();
  const out: string[] = [];
  for (const key of keys) {
    await sendKeys({ press: key });
    await el.updateComplete;
    out.push(`${focused()}=${el.value || '∅'}`);
  }
  return out.join(' ');
}

/** Whether this engine tabs to a native radio (Safari's defaults don't; CLAUDE.md 5, Button row). */
async function radioTabbable(): Promise<boolean> {
  const wrapper = await fixture<HTMLDivElement>(
    html`<div><input id="n0" /><input id="n1" type="radio" name="probe" /></div>`,
  );
  wrapper.querySelector<HTMLInputElement>('#n0')!.focus();
  await sendKeys({ press: 'Tab' });
  const tabbable = document.activeElement?.id === 'n1';
  wrapper.remove();
  return tabbable;
}

const FOUR = `<sta-radio-group name="c" label="Color">
  <sta-radio value="r">Red</sta-radio>
  <sta-radio value="g" disabled>Green</sta-radio>
  <sta-radio value="b">Blue</sta-radio>
  <sta-radio value="y">Yellow</sta-radio>
</sta-radio-group>`;

for (const variant of ['default', 'segmented'] as const) {
  describe(`sta-radio-group keys and focus, ${variant} look`, () => {
    before(() => (LOOK = variant));
    after(() => (LOOK = 'default'));

    it('runs in this look', async () => {
      await expect((await group(SIZES)).variant).to.equal(variant);
    });

    describe(`sta-radio-group keyboard (${variant})`, () => {
      it('Tab: one stop, on the checked radio, from either side (where a radio is a stop)', async () => {
        const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
        wrapper.innerHTML = look(
          `<input id="before" aria-label="before" />${SIZES}<input id="after" aria-label="after" />`,
        );
        const el = wrapper.querySelector('sta-radio-group')!;
        await el.updateComplete;
        const tabbable = await radioTabbable();
        wrapper.querySelector<HTMLInputElement>('#before')!.focus();
        await sendKeys({ press: 'Tab' });
        const first = focused();
        await sendKeys({ press: 'Tab' });
        const second = focused();
        await sendKeys({ press: 'Shift+Tab' });
        const back = focused();
        await expect([first, second, back].join()).to.equal(
          tabbable ? 'Medium,after,Medium' : 'after,body,after',
        );
      });

      it('Tab with none checked: the first enabled radio (where a radio is a stop)', async () => {
        const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
        wrapper.innerHTML =
          look(`<input id="before" aria-label="before" /><sta-radio-group label="Size">
      <sta-radio value="s" disabled>Small</sta-radio>
      <sta-radio value="m">Medium</sta-radio>
      <sta-radio value="l">Large</sta-radio>
    </sta-radio-group>`);
        const el = wrapper.querySelector('sta-radio-group')!;
        await el.updateComplete;
        if (!(await radioTabbable())) return;
        wrapper.querySelector<HTMLInputElement>('#before')!.focus();
        await sendKeys({ press: 'Tab' });
        await expect(focused()).to.equal('Medium');
        await expect(el.value).to.equal('');
      });

      it('Space checks the focused radio and fires click, input, then change', async () => {
        const el = await group(SIZES);
        const events = record(el);
        await expect(await press(el, 'Large', ['Space'])).to.equal('Large=l');
        await expect(events.join()).to.equal('k,il,cl');
      });

      it('Down and Right: the next radio, focused and checked; click, input, change each', async () => {
        const el = await group(SIZES);
        const events = record(el);
        await expect(await press(el, 'Small', ['ArrowDown', 'ArrowRight'])).to.equal(
          'Medium=m Large=l',
        );
        // Small→Medium: Medium was already checked, so only the click (as native).
        await expect(events.join()).to.equal('k,k,il,cl');
      });

      it('Down and Right wrap from the last radio to the first, in every engine', async () => {
        const el = await group(SIZES);
        await expect(await press(el, 'Large', ['ArrowDown'])).to.equal('Small=s');
        await expect(await press(el, 'Large', ['ArrowRight'])).to.equal('Small=s');
      });

      it('Up and Left: the previous radio, wrapping from the first to the last', async () => {
        const el = await group(SIZES);
        await expect(await press(el, 'Medium', ['ArrowUp', 'ArrowLeft', 'ArrowUp'])).to.equal(
          'Small=s Large=l Medium=m',
        );
      });

      it('the arrows skip disabled radios', async () => {
        const el = await group(FOUR);
        await expect(await press(el, 'Red', ['ArrowDown'])).to.equal('Blue=b');
        await expect(await press(el, 'Blue', ['ArrowUp'])).to.equal('Red=r');
      });

      it('with only one enabled radio, the arrows stay there and change nothing', async () => {
        const el = await group(`<sta-radio-group label="Size">
      <sta-radio value="s" disabled>Small</sta-radio>
      <sta-radio value="m" checked>Medium</sta-radio>
    </sta-radio-group>`);
        const events = record(el);
        await expect(await press(el, 'Medium', ['ArrowDown', 'ArrowUp'])).to.equal(
          'Medium=m Medium=m',
        );
        await expect(events.join()).to.equal('');
      });

      it('the arrows cancel their default (the page doesn’t scroll)', async () => {
        const el = await group(SIZES);
        let prevented = '';
        el.addEventListener('keydown', (e) => (prevented += e.defaultPrevented ? 'y' : 'n'));
        // A listener on the host runs after the radio's own (the event comes from inside).
        await press(el, 'Small', ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft']);
        await expect(prevented).to.equal('yyyy');
      });

      it('right-to-left: Right is the previous radio, Left the next', async () => {
        const el = await group(SIZES);
        el.dir = 'rtl';
        await el.updateComplete;
        await expect(await press(el, 'Medium', ['ArrowRight', 'ArrowLeft', 'ArrowLeft'])).to.equal(
          'Small=s Medium=m Large=l',
        );
      });

      it('horizontal: the same keys', async () => {
        const el = await group(SIZES);
        el.orientation = 'horizontal';
        await el.updateComplete;
        await expect(await press(el, 'Small', ['ArrowRight', 'ArrowDown', 'ArrowLeft'])).to.equal(
          'Medium=m Large=l Medium=m',
        );
      });

      it('Control and Alt with an arrow are left to the engine, as a native radio; Shift moves', async () => {
        // Chromium and Firefox ignore them; WebKit moves a native radio with them, without wrapping
        // (measured, Stage 5). Staple leaves them alone, so each engine matches its native radio.
        const wrapper = await fixture<HTMLDivElement>(
          html`<div>
            <input type="radio" name="n" id="n1" /><input type="radio" name="n" id="n2" />
          </div>`,
        );
        const native = async (key: string) => {
          wrapper.querySelector<HTMLInputElement>('#n1')!.focus();
          await sendKeys({ press: key });
          return document.activeElement?.id === 'n2';
        };
        const moves = [await native('Control+ArrowDown'), await native('Alt+ArrowDown')];
        wrapper.remove();
        const el = await group(SIZES);
        for (const [i, key] of ['Control+ArrowDown', 'Alt+ArrowDown'].entries()) {
          await expect(`${key} ${await press(el, 'Small', [key])}`).to.equal(
            `${key} ${moves[i] ? 'Medium=m' : 'Small=m'}`,
          );
        }
        await expect(await press(el, 'Small', ['Shift+ArrowDown'])).to.equal('Medium=m');
      });

      it('Home and End do nothing (not in APG, nor native)', async () => {
        const el = await group(SIZES);
        await expect(await press(el, 'Medium', ['Home', 'End'])).to.equal('Medium=m Medium=m');
      });
    });

    describe(`sta-radio-group Enter (${variant})`, () => {
      async function inForm(markup: string) {
        const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
        wrapper.innerHTML = look(`<form>${markup}</form>`);
        const form = wrapper.querySelector('form')!;
        const el = form.querySelector('sta-radio-group')!;
        await el.updateComplete;
        let submits = 0;
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          submits++;
        });
        return { form, el, submits: () => submits };
      }

      it('clicks the form’s default button, without checking the radio (as native)', async () => {
        const { el, submits } = await inForm(`${SIZES}<button>Go</button>`);
        await expect(await press(el, 'Small', ['Enter'])).to.equal('Small=m');
        await expect(submits()).to.equal(1);
      });

      it('counts a sta-button submit button', async () => {
        await import('../button/button.js');
        const { el, submits } = await inForm(`${SIZES}<sta-button type="submit">Go</sta-button>`);
        await customElements.whenDefined('sta-button');
        await press(el, 'Medium', ['Enter']);
        await expect(submits()).to.equal(1);
      });

      it('without a submit button, or with a disabled one, nothing submits', async () => {
        const plain = await inForm(SIZES);
        await press(plain.el, 'Small', ['Enter']);
        await expect(plain.submits()).to.equal(0);
        const disabled = await inForm(`${SIZES}<button disabled>Go</button>`);
        await press(disabled.el, 'Small', ['Enter']);
        await expect(disabled.submits()).to.equal(0);
      });

      it('a page listener that cancels Enter keeps the form from submitting', async () => {
        const { form, el, submits } = await inForm(`${SIZES}<button>Go</button>`);
        form.addEventListener('keydown', (e) => e.preventDefault());
        await press(el, 'Small', ['Enter']);
        await expect(submits()).to.equal(0);
      });
    });

    describe(`sta-radio-group focus (${variant})`, () => {
      it('focus(): the checked radio; with none, the first enabled one', async () => {
        const el = await group(SIZES);
        el.focus();
        await expect(focused()).to.equal('Medium');
        const none = await group(FOUR);
        const red = none.querySelector<StaRadio>('[value="r"]')!;
        red.disabled = true;
        await red.updateComplete;
        await none.updateComplete;
        none.focus();
        await expect(focused()).to.equal('Blue');
      });

      it('focus(): a disabled checked radio isn’t a target; all disabled, nothing', async () => {
        const el = await group(`<sta-radio-group label="Size">
      <sta-radio value="s">Small</sta-radio>
      <sta-radio value="m" checked disabled>Medium</sta-radio>
    </sta-radio-group>`);
        el.focus();
        await expect(focused()).to.equal('Small');
        el.blur();
        el.disabled = true;
        await el.updateComplete;
        el.focus();
        await expect(focused()).to.equal('body');
      });

      it('an external label focuses the checked radio without checking another', async () => {
        const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
        wrapper.innerHTML = look(`<label for="g">Size</label><sta-radio-group id="g" label="Size">
      <sta-radio value="s">Small</sta-radio>
      <sta-radio value="m" checked>Medium</sta-radio></sta-radio-group>`);
        const el = wrapper.querySelector('sta-radio-group')!;
        await el.updateComplete;
        wrapper.querySelector('label')!.click();
        await expect(`${focused()} ${el.value}`).to.equal('Medium m');
      });

      it('a click on the legend or hint moves no focus, as in a native fieldset', async () => {
        const el = await group(`<sta-radio-group label="Size" hint="Pick one.">
      <sta-radio value="s">Small</sta-radio></sta-radio-group>`);
        for (const name of ['label', 'hint']) {
          const box = part(el, name).getBoundingClientRect();
          await sendMouse({
            type: 'click',
            position: [Math.round(box.left + 2), Math.round(box.top + box.height / 2)],
          });
          await expect(`${name}:${focused()}`).to.equal(`${name}:body`);
        }
        await resetMouse();
      });

      it('a focused radio removed: focus moves to the radio now in its place, or the last', async () => {
        const el = await group(SIZES);
        controls(el)[0].focus();
        el.querySelector('[value="s"]')!.remove();
        await new Promise((r) => setTimeout(r));
        await el.updateComplete;
        await expect(focused()).to.equal('Medium');
        controls(el)[1].focus();
        el.querySelector('[value="l"]')!.remove();
        await new Promise((r) => setTimeout(r));
        await el.updateComplete;
        await expect(focused()).to.equal('Medium');
      });
    });
  });
}

describe('sta-radio-group styling', () => {
  let still: HTMLStyleElement;
  // Sizes and colors come from tokens (CLAUDE.md section 5, testing row).
  before(async () => {
    if (!document.querySelector('link[data-test-tokens]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = '/src/tokens/tokens.css';
      link.dataset.testTokens = '';
      const loaded = new Promise((resolve) => link.addEventListener('load', resolve));
      document.head.append(link);
      await loaded;
    }
    // Transitions would make color reads depend on timing (CLAUDE.md 5, testing row).
    still = document.createElement('style');
    still.textContent = ':root { --sta-motion-duration-short: 0s; }';
    document.head.append(still);
  });

  after(() => still.remove());

  afterEach(async () => {
    await emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' }).catch(
      () => undefined,
    );
    await resetMouse();
  });

  const surface = () => {
    const page = getComputedStyle(document.body).backgroundColor;
    return page === 'rgba(0, 0, 0, 0)' ? 'rgb(255, 255, 255)' : page;
  };
  /** The nth radio's part (row, control, indicator, ...). */
  const nth = (el: StaRadioGroup, name: string, i: number) =>
    el.shadowRoot!.querySelectorAll<HTMLElement>(`[part="${name}"]`)[i];
  const style = (el: StaRadioGroup, name: string, i = 0) => getComputedStyle(nth(el, name, i));

  it('the fieldset is reset: no border, margin, or padding', async () => {
    const el = await group(SIZES);
    const s = getComputedStyle(part(el, 'base'));
    await expect([s.borderTopStyle, s.marginTop, s.paddingTop].join()).to.equal('none,0px,0px');
  });

  it('a circle at the control size, round, with a 3:1 edge; each row a 24px target', async () => {
    const el = await group(SIZES);
    const box = nth(el, 'control', 0).getBoundingClientRect();
    await expect(`${box.width}x${box.height}`).to.equal('18x18');
    const s = style(el, 'control');
    await expect(s.appearance).to.equal('none');
    await expect(Number.parseFloat(s.borderTopLeftRadius) >= 8).to.equal(true);
    await expect(contrast(s.borderTopColor, surface()) >= 3).to.equal(true);
    const row = nth(el, 'radio', 0).getBoundingClientRect();
    await expect(row.height >= 24 && row.width >= 24).to.equal(true);
  });

  it('checked: the circle fills, the dot shows, and the dot contrasts 3:1 with the fill', async () => {
    const el = await group(SIZES);
    await expect([0, 1].map((i) => style(el, 'indicator', i).display).join()).to.equal(
      'none,block',
    );
    const control = style(el, 'control', 1);
    await expect(control.backgroundColor).to.equal(control.borderTopColor);
    await expect(contrast(control.backgroundColor, surface()) >= 3).to.equal(true);
    await expect(
      contrast(style(el, 'indicator', 1).backgroundColor, control.backgroundColor) >= 3,
    ).to.equal(true);
    const dot = nth(el, 'indicator', 1).getBoundingClientRect();
    const circle = nth(el, 'control', 1).getBoundingClientRect();
    // Centered over the circle.
    await expect(Math.abs(dot.x + dot.width / 2 - (circle.x + circle.width / 2)) < 1).to.equal(
      true,
    );
    await expect(Math.abs(dot.y + dot.height / 2 - (circle.y + circle.height / 2)) < 1).to.equal(
      true,
    );
  });

  it('reads radio-group tokens, then Checkbox tokens, then semantic ones', async () => {
    const el = await group(SIZES);
    el.style.setProperty('--sta-checkbox-bg', 'rgb(1, 2, 3)');
    await expect(style(el, 'control').backgroundColor).to.equal('rgb(1, 2, 3)');
    el.style.setProperty('--sta-radio-group-bg', 'rgb(4, 5, 6)');
    await expect(style(el, 'control').backgroundColor).to.equal('rgb(4, 5, 6)');
    el.style.setProperty('--sta-checkbox-bg-checked', 'rgb(7, 8, 9)');
    await expect(style(el, 'control', 1).backgroundColor).to.equal('rgb(7, 8, 9)');
    el.style.setProperty('--sta-radio-group-indicator-size', '6px');
    await expect(nth(el, 'indicator', 1).getBoundingClientRect().width).to.equal(6);
    el.style.setProperty('--sta-radio-group-row-gap', '20px');
    const rows = [0, 1].map((i) => nth(el, 'radio', i).getBoundingClientRect());
    await expect(Math.round(rows[1].top - rows[0].bottom)).to.equal(20);
  });

  it('hover changes the edge (unchecked) or the fill (checked)', async () => {
    const el = await group(SIZES);
    const before = [
      style(el, 'control', 0).borderTopColor,
      style(el, 'control', 1).backgroundColor,
    ];
    for (const i of [0, 1]) {
      const r = nth(el, 'radio', i).getBoundingClientRect();
      await sendMouse({
        type: 'move',
        position: [Math.round(r.x + 30), Math.round(r.y + r.height / 2)],
      });
      await frames();
    }
    // Only the last hovered (checked) row is hovered now; check it, then the unchecked one.
    await expect(style(el, 'control', 1).backgroundColor === before[1]).to.equal(false);
    const r0 = nth(el, 'radio', 0).getBoundingClientRect();
    await sendMouse({
      type: 'move',
      position: [Math.round(r0.x + 30), Math.round(r0.y + r0.height / 2)],
    });
    await frames();
    await expect(style(el, 'control', 0).borderTopColor === before[0]).to.equal(false);
  });

  it('keyboard focus: a ring around the whole row, the UA ring removed from the circle', async () => {
    const el = await group(SIZES);
    // Keyboard modality: Tab from a temporary element (CLAUDE.md 5, testing row).
    const start = document.createElement('input');
    el.before(start);
    start.focus();
    await sendKeys({ press: 'Tab' });
    start.remove();
    if (!nth(el, 'control', 1).matches(':focus-visible')) {
      // Engines that don't Tab to radios (Safari's defaults): focus by script after a key.
      el.focus();
      await sendKeys({ press: 'ArrowDown' });
    }
    const focusedIndex = controls(el).findIndex((c) => c.matches(':focus-visible'));
    await expect(focusedIndex >= 0).to.equal(true);
    const row = style(el, 'radio', focusedIndex);
    await expect(row.outlineStyle).to.equal('solid');
    await expect(contrast(row.outlineColor, surface()) >= 3).to.equal(true);
    await expect(style(el, 'control', focusedIndex).outlineStyle).to.equal('none');
    await expect(style(el, 'radio', focusedIndex === 0 ? 1 : 0).outlineStyle).to.equal('none');
  });

  it('a disabled radio and a disabled group take the disabled colors', async () => {
    const el = await group(`<sta-radio-group label="Size" hint="Pick">
      <sta-radio value="s">Small</sta-radio>
      <sta-radio value="l" disabled hint="Later">Large</sta-radio>
    </sta-radio-group>`);
    const enabled = style(el, 'radio', 0).color;
    await expect(style(el, 'radio', 1).color === enabled).to.equal(false);
    await expect(style(el, 'radio', 1).cursor).to.equal('not-allowed');
    await expect(
      style(el, 'control', 1).backgroundColor === style(el, 'control', 0).backgroundColor,
    ).to.equal(false);
    const labelBefore = getComputedStyle(part(el, 'label')).color;
    el.disabled = true;
    await el.updateComplete;
    await expect(getComputedStyle(part(el, 'label')).color === labelBefore).to.equal(false);
    await expect(getComputedStyle(part(el, 'hint')).color).to.equal(style(el, 'radio', 0).color);
  });

  it('horizontal: one wrapping row; vertical: a column', async () => {
    const el = await group(SIZES);
    const ys = () =>
      [0, 1, 2].map((i) => Math.round(nth(el, 'radio', i).getBoundingClientRect().y));
    await expect(new Set(ys()).size).to.equal(3);
    el.orientation = 'horizontal';
    await el.updateComplete;
    await expect(new Set(ys()).size).to.equal(1);
    await expect(style(el, 'radios').flexWrap).to.equal('wrap');
  });

  it('the circle is at the inline start in both directions (RTL)', async () => {
    const el = await group(SIZES);
    const x = (name: string) => nth(el, name, 0).getBoundingClientRect().x;
    await expect(x('control') < x('radio-label')).to.equal(true);
    el.dir = 'rtl';
    await el.updateComplete;
    await expect(x('control') > x('radio-label')).to.equal(true);
  });

  it('a radio’s hint sits under its label; the error in the error color with its icon', async () => {
    const el = await group(`<sta-radio-group label="Size" error="Sold out">
      <sta-radio value="l" hint="Back next week.">Large</sta-radio></sta-radio-group>`);
    const label = nth(el, 'radio-label', 0).getBoundingClientRect();
    const hint = nth(el, 'radio-hint', 0).getBoundingClientRect();
    await expect(hint.top >= label.bottom - 1 && Math.abs(hint.x - label.x) < 1).to.equal(true);
    await expect(getComputedStyle(part(el, 'error')).display).to.equal('flex');
    await expect(contrast(getComputedStyle(part(el, 'error')).color, surface()) >= 4.5).to.equal(
      true,
    );
  });

  it('hide-label: the legend takes no space', async () => {
    const el = await group(`<sta-radio-group label="Size" hide-label>
      <sta-radio value="s">Small</sta-radio></sta-radio-group>`);
    const base = part(el, 'base').getBoundingClientRect();
    const first = nth(el, 'radio', 0).getBoundingClientRect();
    await expect(Math.round(first.top - base.top)).to.equal(0);
  });

  it('reduced motion: no transition', async () => {
    still.disabled = true;
    await emulateMedia({ reducedMotion: 'reduce' });
    const el = await group(SIZES);
    await expect(style(el, 'control').transitionDuration).to.equal('0s');
    still.disabled = false;
  });

  it('motion: the circle eases its colors otherwise', async () => {
    still.disabled = true;
    const el = await group(SIZES);
    await expect(style(el, 'control').transitionDuration === '0s').to.equal(false);
    still.disabled = false;
  });

  it('honors [hidden] on the host', async () => {
    const el = await group(SIZES);
    el.hidden = true;
    await expect(getComputedStyle(el).display).to.equal('none');
  });

  describe('forced colors', () => {
    beforeEach(async function () {
      await emulateMedia({ forcedColors: 'active' }).catch(() => undefined);
      if (!matchMedia('(forced-colors: active)').matches) this.skip();
    });

    it('circles have a ButtonText edge, checked or not; checked shows a CanvasText dot on Canvas', async () => {
      const el = await group(SIZES);
      await expect(style(el, 'control', 0).borderTopColor).to.equal(resolveColor('ButtonText'));
      await expect(style(el, 'control', 1).borderTopColor).to.equal(resolveColor('ButtonText'));
      await expect(style(el, 'control', 1).backgroundColor).to.equal(resolveColor('Canvas'));
      await expect(style(el, 'indicator', 1).backgroundColor).to.equal(resolveColor('CanvasText'));
    });

    it('disabled in GrayText (the Highlight focus ring is checked in screenshots)', async () => {
      const el = await group(`<sta-radio-group label="Size">
        <sta-radio value="s">Small</sta-radio>
        <sta-radio value="l" disabled checked>Large</sta-radio></sta-radio-group>`);
      await expect(style(el, 'radio', 1).color).to.equal(resolveColor('GrayText'));
      await expect(style(el, 'control', 1).borderTopColor).to.equal(resolveColor('GrayText'));
      await expect(style(el, 'indicator', 1).backgroundColor).to.equal(resolveColor('GrayText'));
    });
  });
});

describe('sta-radio-group properties', () => {
  it('defaults', async () => {
    const el = await group(
      `<sta-radio-group><sta-radio value="s">Small</sta-radio></sta-radio-group>`,
    );
    await expect(
      [
        el.name,
        el.required,
        el.disabled,
        el.orientation,
        el.label,
        el.hint,
        el.hideLabel,
        el.error,
        el.value,
      ].join('|'),
    ).to.equal('|false|false|vertical|||false||');
    const radio = el.querySelector('sta-radio')!;
    await expect(
      [radio.value, radio.checked, radio.disabled, radio.label, radio.hint].join('|'),
    ).to.equal('s|false|false||');
  });

  it('name, required, disabled, orientation, hide-label, and error reflect; error removes its attribute when empty', async () => {
    const el = await group(SIZES);
    el.name = 'n';
    el.required = true;
    el.disabled = true;
    el.orientation = 'horizontal';
    el.hideLabel = true;
    el.error = 'E';
    await el.updateComplete;
    const attrs = ['name', 'required', 'disabled', 'orientation', 'hide-label', 'error'].map(
      (a) => `${a}=${el.getAttribute(a)}`,
    );
    await expect(attrs.join(' ')).to.equal(
      'name=n required= disabled= orientation=horizontal hide-label= error=E',
    );
    el.error = '';
    await el.updateComplete;
    await expect(el.hasAttribute('error')).to.equal(false);
  });

  it('label and hint don’t reflect (plain text, as Input)', async () => {
    const el = await group(SIZES);
    el.label = 'L';
    el.hint = 'H';
    await el.updateComplete;
    await expect(`${el.getAttribute('label')} ${el.hasAttribute('hint')}`).to.equal('Size false');
  });

  it('a radio’s value, checked, and disabled reflect; label and hint don’t', async () => {
    const el = await group(SIZES);
    const radio = el.querySelector<StaRadio>('[value="s"]')!;
    radio.value = 'small';
    radio.checked = true;
    radio.disabled = true;
    radio.label = 'L';
    radio.hint = 'H';
    await radio.updateComplete;
    await expect(
      ['value', 'checked', 'disabled', 'label', 'hint'].map((a) => radio.getAttribute(a)).join('|'),
    ).to.equal('small||||');
    await expect(radio.hasAttribute('label') || radio.hasAttribute('hint')).to.equal(false);
  });

  it('a radio’s properties set later update the group', async () => {
    const el = await group(SIZES);
    const radio = el.querySelector<StaRadio>('[value="l"]')!;
    radio.hint = 'Back next week.';
    radio.value = 'large';
    await radio.updateComplete;
    await el.updateComplete;
    await expect(refText(controls(el)[2], 'aria-describedby')).to.equal('Back next week.');
    el.value = 'large';
    await expect(el.value).to.equal('large');
  });

  it('a radio’s checked set later changes the default only until a radio is checked', async () => {
    const el = await group(SIZES);
    const small = el.querySelector<StaRadio>('[value="s"]')!;
    el.querySelector<StaRadio>('[value="m"]')!.checked = false;
    small.checked = true;
    await small.updateComplete;
    await el.updateComplete;
    await expect(el.value).to.equal('s');
    el.value = 'l';
    small.checked = false;
    await small.updateComplete;
    await expect(el.value).to.equal('l');
  });

  it('two radios with the same value: the first is checked', async () => {
    const el = await group(`<sta-radio-group label="A">
      <sta-radio value="x">One</sta-radio><sta-radio value="x">Two</sta-radio>
    </sta-radio-group>`);
    el.value = 'x';
    await el.updateComplete;
    await expect(states(el)).to.equal('One:c Two:-');
  });

  it('labels lists an external <label for>; form is the owning form', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<form id="f"><label for="g">Size</label>${SIZES.replace('<sta-radio-group', '<sta-radio-group id="g"')}</form>`;
    const el = wrapper.querySelector('sta-radio-group')!;
    await el.updateComplete;
    await expect(el.labels.length).to.equal(1);
    await expect(el.form?.id).to.equal('f');
  });

  it('willValidate is false while disabled; reportValidity fires invalid and shows the error', async () => {
    const el = await group(`<sta-radio-group label="Size" required>
      <sta-radio value="s">Small</sta-radio></sta-radio-group>`);
    let invalid = 0;
    el.addEventListener('invalid', () => invalid++);
    await expect(el.willValidate).to.equal(true);
    await expect(el.reportValidity()).to.equal(false);
    await el.updateComplete;
    await expect(`${invalid} ${part(el, 'error').hidden}`).to.equal('1 false');
    el.disabled = true;
    await el.updateComplete;
    await expect(`${el.willValidate} ${el.checkValidity()}`).to.equal('false true');
    await expect(part(el, 'error').hidden).to.equal(true);
  });

  it('a form reset clears user-invalid', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<form><sta-radio-group label="Size" required>
      <sta-radio value="s">Small</sta-radio></sta-radio-group></form>`;
    const el = wrapper.querySelector('sta-radio-group')!;
    await el.updateComplete;
    el.checkValidity();
    await el.updateComplete;
    await expect(el.matches(':state(user-invalid)')).to.equal(true);
    wrapper.querySelector('form')!.reset();
    await el.updateComplete;
    await expect(el.matches(':state(user-invalid)')).to.equal(false);
    await expect(part(el, 'error').hidden).to.equal(true);
  });

  it('formStateRestoreCallback ignores state that isn’t a string', async () => {
    const el = await group(SIZES);
    el.formStateRestoreCallback(new FormData());
    await expect(el.value).to.equal('m');
  });

  it('a click checking a radio makes the group user-invalid-aware (message shows if invalid)', async () => {
    const el = await group(`<sta-radio-group label="Size" required>
      <sta-radio value="s">Small</sta-radio></sta-radio-group>`);
    el.setCustomValidity('Not this one');
    controls(el)[0].click();
    await el.updateComplete;
    await expect(part(el, 'error').hidden).to.equal(false);
    await expect(el.matches(':state(user-invalid)')).to.equal(true);
  });

  it(':state(disabled) follows disabled and a disabled fieldset', async () => {
    const el = await group(SIZES);
    await expect(el.matches(':state(disabled)')).to.equal(false);
    el.disabled = true;
    await el.updateComplete;
    await expect(el.matches(':state(disabled)')).to.equal(true);
  });
});

describe('sta-radio-group events', () => {
  it('a click: input (composed) then change (bubbles, not composed) on the group', async () => {
    const el = await group(SIZES);
    const seen: string[] = [];
    el.addEventListener('input', (e) => seen.push(`input:${e.bubbles}:${e.composed}:${el.value}`));
    el.addEventListener('change', (e) =>
      seen.push(`change:${e.bubbles}:${e.composed}:${e.target === el}:${el.value}`),
    );
    controls(el)[0].click();
    await expect(seen.join(' ')).to.equal('input:true:true:s change:true:false:true:s');
  });

  it('change reaches a listener on the form (it bubbles from the host)', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<form>${SIZES}</form>`;
    const el = wrapper.querySelector('sta-radio-group')!;
    await el.updateComplete;
    let changes = 0;
    wrapper.querySelector('form')!.addEventListener('change', () => changes++);
    controls(el)[2].click();
    await expect(changes).to.equal(1);
  });

  it('a click on the checked radio fires nothing but the click', async () => {
    const el = await group(SIZES);
    const events = record(el);
    controls(el)[1].click();
    await expect(events.join()).to.equal('k');
  });

  it('no events for changes in code: value, a radio’s checked, reset, restore', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<form>${SIZES}</form>`;
    const el = wrapper.querySelector('sta-radio-group')!;
    await el.updateComplete;
    const events = record(el);
    el.value = 'l';
    el.querySelector<StaRadio>('[value="s"]')!.checked = true;
    await el.updateComplete;
    wrapper.querySelector('form')!.reset();
    el.formStateRestoreCallback('s');
    await el.updateComplete;
    await expect(events.join()).to.equal('');
  });

  it('a page canceling the click keeps the radio unchecked and fires no input or change', async () => {
    const el = await group(SIZES);
    el.addEventListener('click', (e) => e.preventDefault());
    const events: string[] = [];
    el.addEventListener('input', () => events.push('i'));
    el.addEventListener('change', () => events.push('c'));
    await expect(await press(el, 'Medium', ['ArrowDown'])).to.equal('Large=m');
    controls(el)[0].click();
    await el.updateComplete;
    await expect(`${el.value} ${states(el)} ${events.join()}`).to.equal(
      'm Small:- Medium:c Large:- ',
    );
  });

  it('a disabled group fires nothing on clicks, and its radios can’t be checked', async () => {
    const el = await group(SIZES);
    el.disabled = true;
    await el.updateComplete;
    const events = record(el);
    controls(el)[0].click();
    await expect(`${el.value} ${events.join()}`).to.equal('m ');
  });
});

describe('sta-radio-group axe, more variants', () => {
  const variants: Array<[string, string]> = [
    ['required, valid', SIZES.replace('<sta-radio-group', '<sta-radio-group required')],
    ['right-to-left', `<div dir="rtl">${SIZES}</div>`],
    ['inside a disabled fieldset', `<fieldset disabled><legend>Order</legend>${SIZES}</fieldset>`],
    [
      'hint and error together',
      `<sta-radio-group label="Size" hint="Pick one." error="Sold out"><sta-radio value="s">Small</sta-radio></sta-radio-group>`,
    ],
    [
      'markup in radios',
      `<sta-radio-group label="Plan"><sta-radio value="a"><strong>Annual</strong> billing</sta-radio><sta-radio value="m">Monthly</sta-radio></sta-radio-group>`,
    ],
  ];
  for (const [name, markup] of variants) {
    it(`passes: ${name}`, async () => {
      const el = await group(markup);
      await expect(el.closest('div')).to.be.accessible();
    });
  }

  it('passes with a radio focused by the keyboard', async () => {
    const el = await group(SIZES);
    await press(el, 'Small', ['ArrowDown']);
    await expect(el.parentElement).to.be.accessible();
  });
});

// Field parity (field-parity.spec.md), Stage 3: the shared field API is present. Behavior is
// tested from Stage 4 on.
describe('sta-radio-group field parity: API', () => {
  it('has hint, error, and readonly, with their defaults', async () => {
    const el = await fixture<StaRadioGroup>(html`<sta-radio-group></sta-radio-group>`);
    await expect(el.hint === undefined).to.equal(true);
    await expect(el.error).to.equal('');
    await expect(el.readOnly).to.equal(false);
    await expect(el.hasAttribute('error')).to.equal(false);
  });

  it('reads them from attributes; error and readonly reflect, hint does not', async () => {
    const el = await fixture<StaRadioGroup>(
      html`<sta-radio-group hint="Help" error="Wrong" readonly></sta-radio-group>`,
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

describe('sta-radio-group field parity: semantics', () => {
  it('Description: the hint, then the error; nothing without them', async () => {
    const el = await fixture<StaRadioGroup>(
      html`<sta-radio-group label="Plan"
        ><sta-radio value="a">A</sta-radio><sta-radio value="b">B</sta-radio></sta-radio-group
      >`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;
    await expect(
      (t.ariaDescribedByElements ?? [])
        .map((e) => fpFlat(e).replace(/\s+/g, ' ').trim())
        .join(' | '),
    ).to.equal('');
    el.hint = 'Help text';
    await el.updateComplete;
    await expect(
      (t.ariaDescribedByElements ?? [])
        .map((e) => fpFlat(e).replace(/\s+/g, ' ').trim())
        .join(' | '),
    ).to.equal('Help text');
    el.error = 'Something is wrong';
    await el.updateComplete;
    await expect(
      (t.ariaDescribedByElements ?? [])
        .map((e) => fpFlat(e).replace(/\s+/g, ' ').trim())
        .join(' | '),
    ).to.equal('Help text | Something is wrong');
  });

  it('The hint slot wins over the attribute and describes the control', async () => {
    const el = await fixture<StaRadioGroup>(
      html`<sta-radio-group label="Plan" hint="Plain"
        ><sta-radio value="a">A</sta-radio><sta-radio value="b">B</sta-radio
        ><span slot="hint">Rich <a href="#x">hint</a></span></sta-radio-group
      >`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;
    await expect(
      (t.ariaDescribedByElements ?? [])
        .map((e) => fpFlat(e).replace(/\s+/g, ' ').trim())
        .join(' | '),
    ).to.equal('Rich hint');
  });

  it('Invalid: false until there is an error, then true; the user-invalid state follows', async () => {
    const el = await fixture<StaRadioGroup>(
      html`<sta-radio-group label="Plan"
        ><sta-radio value="a">A</sta-radio><sta-radio value="b">B</sta-radio></sta-radio-group
      >`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;
    await expect(t.getAttribute('aria-invalid')).to.equal('false');
    await expect(el.matches(':state(user-invalid)')).to.equal(false);
    el.error = 'Something is wrong';
    await el.updateComplete;
    await expect(t.getAttribute('aria-invalid')).to.equal('true');
    await expect(el.matches(':state(user-invalid)')).to.equal(true);
  });

  it('The error is shown with its icon, and hidden without one', async () => {
    const el = await fixture<StaRadioGroup>(
      html`<sta-radio-group label="Plan"
        ><sta-radio value="a">A</sta-radio><sta-radio value="b">B</sta-radio></sta-radio-group
      >`,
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
    const el = await fixture<StaRadioGroup>(
      html`<sta-radio-group label="Plan" hint="Help text" error="Something is wrong"
        ><sta-radio value="a">A</sta-radio><sta-radio value="b">B</sta-radio></sta-radio-group
      >`,
    );
    await expect(el).to.be.accessible();
  });

  it('Read-only: aria-readonly on the role element; none while disabled (decision G)', async () => {
    const el = await fixture<StaRadioGroup>(
      html`<sta-radio-group label="Plan" readonly
        ><sta-radio value="a">A</sta-radio><sta-radio value="b">B</sta-radio></sta-radio-group
      >`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;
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
    const el = await fixture<StaRadioGroup>(
      html`<sta-radio-group label="Plan" hint="Set by your plan." readonly
        ><sta-radio value="a">A</sta-radio><sta-radio value="b">B</sta-radio></sta-radio-group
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

describe('sta-radio-group field parity: read-only keys and clicks', () => {
  const make = () =>
    fixture<StaRadioGroup>(
      html`<sta-radio-group label="Plan" readonly>
        <sta-radio value="a" checked>Solo</sta-radio>
        <sta-radio value="b">Team</sta-radio>
        <sta-radio value="c">Company</sta-radio>
      </sta-radio-group>`,
    );
  const focused = (el: StaRadioGroup) =>
    controls(el).indexOf(el.shadowRoot!.activeElement as HTMLInputElement);
  const checked = (el: StaRadioGroup) =>
    controls(el)
      .map((c) => c.checked)
      .join();

  for (const [key, index] of [
    ['ArrowDown', 1],
    ['ArrowRight', 1],
    ['ArrowUp', 2],
    ['ArrowLeft', 2],
  ] as const) {
    it(`${key}: moves focus to the next radio without checking it`, async () => {
      const el = await make();
      const events = fpCount(el, ['input', 'change']);
      el.focus();
      await sendKeys({ press: key });
      await el.updateComplete;
      await expect([focused(el), el.value, checked(el), events()]).to.deep.equal([
        index,
        'a',
        'true,false,false',
        '',
      ]);
    });
  }

  it('Space: nothing on a radio that is not checked', async () => {
    const el = await make();
    const events = fpCount(el, ['input', 'change']);
    el.focus();
    await sendKeys({ press: 'ArrowDown' });
    await sendKeys({ press: 'Space' });
    await el.updateComplete;
    await expect([el.value, checked(el), events()]).to.deep.equal(['a', 'true,false,false', '']);
  });

  it('Modified arrows check nothing (WebKit moves and checks with them natively)', async () => {
    const el = await make();
    el.focus();
    await sendKeys({ press: 'Control+ArrowDown' });
    await sendKeys({ press: 'Alt+ArrowDown' });
    await el.updateComplete;
    await expect([el.value, checked(el)]).to.deep.equal(['a', 'true,false,false']);
  });

  it('Clicks on a radio and on its label check nothing', async () => {
    const el = await make();
    const events = fpCount(el, ['input', 'change']);
    controls(el)[1].click();
    el.querySelectorAll<HTMLElement>('sta-radio')[2].click();
    await el.updateComplete;
    await expect([el.value, checked(el), events()]).to.deep.equal(['a', 'true,false,false', '']);
  });

  it('Tab, Shift + Tab: a read-only group is a Tab stop exactly as an editable one', async () => {
    const [editable, ro] = await fpTabParity(
      (r) =>
        html`<sta-radio-group label="Plan" ?readonly=${r}
          ><sta-radio value="a">A</sta-radio></sta-radio-group
        >`,
    );
    await expect(ro).to.equal(editable);
  });
});

describe('sta-radio-group field parity: styling', () => {
  // Removed afterwards, so later suites see the page's own motion and tokens.
  let link: HTMLLinkElement;
  let still: HTMLStyleElement;
  before(async () => {
    link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/tokens/tokens.css';
    const loaded = new Promise((r) => link.addEventListener('load', r));
    document.head.append(link);
    await loaded;
    still = document.createElement('style');
    still.textContent =
      ':root { --sta-motion-duration-short: 0s; --sta-motion-duration-medium: 0s; }';
    document.head.append(still);
  });

  after(() => {
    still.remove();
    link.remove();
  });

  afterEach(async () => {
    await emulateMedia({ forcedColors: 'none' }).catch(() => undefined);
    await sendMouse({ type: 'move', position: [0, 0] });
  });

  const INNER = '<sta-radio value="a">Solo</sta-radio><sta-radio value="b">Team</sta-radio>';
  /** Renders the control inside a box with the given theme and direction; returns the control. */
  const make = async (attrs: string, theme = 'light', dir = 'ltr', inner = INNER) => {
    const box = await fixture<HTMLElement>(
      `<div data-sta-theme="${theme}" dir="${dir}" style="background: var(--sta-color-surface)"><sta-radio-group label="Field" ${attrs}>${inner}</sta-radio-group></div>`,
    );
    const el = box.querySelector<StaRadioGroup>('sta-radio-group')!;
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

  for (const theme of ['light', 'dark']) {
    it(`error: danger text with its icon on the first line, 4.5:1 or more (${theme})`, async () => {
      const el = await make('error="Wrong"', theme);
      const error = partOf(el, 'error');
      await expect(cs(error).display).to.equal('flex');
      await expect(cs(error).color).to.equal(resolve(el, 'var(--sta-color-danger-icon)'));
      await expect(
        contrast(cs(error).color, resolve(el, 'var(--sta-color-surface)')) >= 4.5,
      ).to.equal(true);
      const icon = partOf(el, 'error-icon').querySelector('svg')!;
      // Radio Group's icon is sized as its radios, as before this amendment (visual spec, 3).
      await expect(Math.round(icon.getBoundingClientRect().width)).to.equal(18);
      await expect(icon.getBoundingClientRect().top >= error.getBoundingClientRect().top).to.equal(
        true,
      );
    });
  }

  it('error: hidden while there is none; --sta-radio-group-error-fg themes it', async () => {
    const none = await make('');
    await expect(cs(partOf(none, 'error')).display).to.equal('none');
    const el = await make('error="Wrong" style="--sta-radio-group-error-fg: rgb(1, 2, 3)"');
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
    it(`read-only: a raised fill on [part="control"] with a 3:1 edge (${theme})`, async () => {
      const el = await make('readonly', theme);
      const fill = partOf(el, 'control');
      await expect(cs(fill).backgroundColor).to.equal(
        resolve(el, 'var(--sta-color-surface-raised)'),
      );
      await expect(contrast(cs(fill).borderTopColor, cs(fill).backgroundColor) >= 3).to.equal(true);
    });
  }

  it('read-only: --sta-radio-group-bg-readonly themes it; Canvas in forced colors', async () => {
    const el = await make('readonly style="--sta-radio-group-bg-readonly: rgb(1, 2, 3)"');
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
      const el = await make(
        'readonly',
        theme,
        'ltr',
        INNER.replace('value="a"', 'value="a" checked'),
      );
      const fill = cs(partOf(el, 'control')).backgroundColor;
      await expect(fill).to.equal(resolve(el, 'var(--sta-color-text-subtle)'));
      const mark = cs(
        el.shadowRoot!.querySelector<HTMLElement>('[part="indicator"]')!,
      ).backgroundColor;
      await expect(mark).to.equal(resolve(el, 'var(--sta-color-surface)'));
      await expect(contrast(mark, fill) >= 3).to.equal(true);
      await expect(contrast(fill, resolve(el, 'var(--sta-color-surface)')) >= 3).to.equal(true);
    });
  }

  it('read-only checked: --sta-radio-group-bg-checked-readonly themes it', async () => {
    const el = await make(
      'readonly style="--sta-radio-group-bg-checked-readonly: rgb(1, 2, 3)"',
      'light',
      'ltr',
      INNER.replace('value="a"', 'value="a" checked'),
    );
    await expect(cs(partOf(el, 'control')).backgroundColor).to.equal('rgb(1, 2, 3)');
  });
});

// Field parity (field-parity.spec.md), Stage 7: forms, events, the tooltip, and axe in every state.
describe('sta-radio-group field parity: forms, events, and every state', () => {
  const internalsOf = (el: Element): ElementInternals =>
    (el as unknown as { internals: ElementInternals }).internals;
  const inForm = async (
    attrs: string,
    inner = '<sta-radio value="a">Solo</sta-radio><sta-radio value="b">Team</sta-radio>',
    theme = 'light',
  ) => {
    const form = await fixture<HTMLFormElement>(
      `<form data-sta-theme="${theme}" style="background: var(--sta-color-surface); color: var(--sta-color-text)"><sta-radio-group label="Field" ${attrs}>${inner}</sta-radio-group></form>`,
    );
    const el = form.querySelector<StaRadioGroup>('sta-radio-group')!;
    await el.updateComplete;
    return { form, el };
  };
  const errorText = (el: StaRadioGroup) =>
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
      el.shadowRoot!.querySelector('[part="base"]')!.getAttribute('aria-invalid'),
      internalsOf(el).ariaInvalid,
    ]).to.deep.equal(['false', 'false']);
    el.error = 'Wrong';
    await el.updateComplete;
    await expect([
      el.shadowRoot!.querySelector('[part="base"]')!.getAttribute('aria-invalid'),
      internalsOf(el).ariaInvalid,
    ]).to.deep.equal(['true', 'true']);
  });

  it('read-only: the value is still submitted (decision G)', async () => {
    const { form } = await inForm(
      'name="n" readonly',
      '<sta-radio value="a" checked>Solo</sta-radio><sta-radio value="b">Team</sta-radio>',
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
      '<sta-radio value="a" checked>Solo</sta-radio><sta-radio value="b">Team</sta-radio>',
    );
    await expect(form).to.be.accessible();
    const both = await inForm(
      'readonly disabled hint="Set by admin." ',
      '<sta-radio value="a" checked>Solo</sta-radio><sta-radio value="b">Team</sta-radio>',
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
});

describe('sta-radio-group field parity: with a tooltip', () => {
  it('Description: the hint, then the error, then the tooltip, on the radiogroup', async () => {
    await import('../tooltip/tooltip.js');
    const wrap = await fixture<HTMLElement>(
      html`<div>
        <sta-radio-group id="fp-rg" label="Plan" hint="Help text" error="Wrong">
          <sta-radio value="a">Solo</sta-radio>
        </sta-radio-group>
        <sta-tooltip for="fp-rg">Tip text</sta-tooltip>
      </div>`,
    );
    const el = wrap.querySelector<StaRadioGroup>('sta-radio-group')!;
    const tip = wrap.querySelector<HTMLElement & { updateComplete: Promise<unknown> }>(
      'sta-tooltip',
    )!;
    await el.updateComplete;
    await tip.updateComplete;
    const base = el.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;
    const desc = () =>
      (base.ariaDescribedByElements ?? [])
        .map((e) => fpFlat(e).replace(/\s+/g, ' ').trim())
        .join(' | ');
    await expect(desc()).to.equal('Help text | Wrong | Tip text');
    await expect([
      el.hasAttribute('aria-describedby'),
      el.ariaDescribedByElements ?? null,
    ]).to.deep.equal([false, null]);
    // A later update keeps the tooltip last; removing it removes only its entry.
    el.hint = 'New help';
    await el.updateComplete;
    await expect(desc()).to.equal('New help | Wrong | Tip text');
    tip.remove();
    await expect(desc()).to.equal('New help | Wrong');
  });
});

describe('sta-radio-group variant (amendment V1, Stage 3)', () => {
  const original = console.warn;
  let warnings: string[] = [];

  beforeEach(() => {
    warnings = [];
    console.warn = (...args: unknown[]) => warnings.push(args.join(' '));
    resetVariantWarnings();
  });

  afterEach(() => {
    console.warn = original;
  });

  it('exports its values: default and segmented', async () => {
    await expect(RADIO_GROUP_VARIANTS.join()).to.equal('default,segmented');
  });

  it('defaults to default with no attribute; segmented reflects; removing it restores default', async () => {
    const el = await group(SIZES);
    await expect([el.variant, el.hasAttribute('variant')].join()).to.equal('default,false');
    el.variant = 'segmented';
    await el.updateComplete;
    await expect(el.getAttribute('variant')).to.equal('segmented');
    el.removeAttribute('variant');
    await el.updateComplete;
    await expect([el.variant, el.hasAttribute('variant')].join()).to.equal('default,false');
    await expect(warnings.length).to.equal(0);
  });

  it("keeps an author's attribute as written", async () => {
    const el = await group(
      SIZES.replace('<sta-radio-group ', '<sta-radio-group variant="segmented" '),
    );
    await expect([el.variant, el.getAttribute('variant')].join()).to.equal('segmented,segmented');
  });

  it('an unknown value reads as default and warns once per page', async () => {
    const odd = await group(
      SIZES.replace('<sta-radio-group ', '<sta-radio-group variant="buttons" '),
    );
    await group(SIZES.replace('<sta-radio-group ', '<sta-radio-group variant="pills" '));
    await expect(odd.variant).to.equal('default');
    await expect(warnings.length).to.equal(1);
    await expect(warnings[0].startsWith('<sta-radio-group>: unknown variant "buttons"')).to.equal(
      true,
    );
  });

  it('segmented renders the same radios, checked state, and form value as default', async () => {
    const plain = await group(SIZES);
    const segmented = await group(
      SIZES.replace('<sta-radio-group ', '<sta-radio-group variant="segmented" '),
    );
    await expect(states(segmented)).to.equal(states(plain));
    await expect(segmented.value).to.equal('m');
    const form = document.createElement('form');
    segmented.parentElement!.append(form);
    form.append(segmented);
    await segmented.updateComplete;
    await expect(new FormData(form).get('size')).to.equal('m');
  });
});

describe('sta-radio-group variant: semantics (amendment V2, Stage 4)', () => {
  const segmented = (markup: string) =>
    markup.replace('<sta-radio-group', '<sta-radio-group variant="segmented"');

  /** The group's semantics as text: roles, names, descriptions, and states, for comparison. */
  function semantics(el: StaRadioGroup): string {
    const base = part(el, 'base');
    const indicators = [...el.shadowRoot!.querySelectorAll('[part="indicator"]')];
    return [
      `${base.localName} role=${base.getAttribute('role')} name=${refText(base, 'aria-labelledby') || nameText(base.querySelector('legend')!).trim()}`,
      `described=${refText(base, 'aria-describedby')}`,
      `required=${base.getAttribute('aria-required')} invalid=${base.getAttribute('aria-invalid')} disabled=${(base as HTMLFieldSetElement).disabled}`,
      ...controls(el).map(
        (c) =>
          `${c.type} ${refText(c, 'aria-labelledby')} desc=${refText(c, 'aria-describedby')} ${c.checked ? 'checked' : '-'}${c.disabled ? ' disabled' : ''}${c.required ? ' required' : ''} tab=${c.tabIndex}`,
      ),
      `indicators hidden=${indicators.every((i) => i.getAttribute('aria-hidden') === 'true')}`,
      `host role=${el.getAttribute('role')} aria=${[...el.attributes].filter((a) => a.name.startsWith('aria-')).length}`,
    ].join('\n');
  }

  const cases: Array<[string, string]> = [
    [
      'checked, horizontal',
      SIZES.replace('<sta-radio-group ', '<sta-radio-group orientation="horizontal" '),
    ],
    [
      'none checked, label and hint slots, radio hints',
      `<sta-radio-group name="p"><span slot="label">Plan</span><span slot="hint">Change it later.</span>
        <sta-radio value="a" hint="Save 20%.">Annual</sta-radio><sta-radio value="b">Monthly</sta-radio>
      </sta-radio-group>`,
    ],
    [
      'required, a disabled radio, label attributes',
      `<sta-radio-group label="Size" required><sta-radio value="s" label="Small"></sta-radio>
        <sta-radio value="l" label="Large" disabled></sta-radio></sta-radio-group>`,
    ],
    [
      'error, hide-label',
      `<sta-radio-group label="Size" hide-label error="Sold out"><sta-radio value="s">Small</sta-radio></sta-radio-group>`,
    ],
    [
      'disabled, readonly',
      `<sta-radio-group label="Size" disabled readonly><sta-radio value="s" checked>Small</sta-radio></sta-radio-group>`,
    ],
  ];

  for (const [name, markup] of cases) {
    it(`the same tree as default: ${name}`, async () => {
      const plain = await group(markup);
      const seg = await group(segmented(markup));
      await expect(seg.variant).to.equal('segmented');
      await expect(semantics(seg)).to.equal(semantics(plain));
    });
  }

  it('switching the look keeps the checked radio, value, and focus', async () => {
    const el = await group(SIZES);
    controls(el)[1].focus();
    el.variant = 'segmented';
    await el.updateComplete;
    await expect(
      [el.value, states(el), el.shadowRoot!.activeElement === controls(el)[1]].join('|'),
    ).to.equal('m|Small:- Medium:c Large:-|true');
  });

  for (const [name, markup] of cases) {
    it(`axe passes, segmented: ${name}`, async () => {
      const el = await group(segmented(markup));
      await expect(el.parentElement).to.be.accessible();
    });
  }
});

describe('sta-radio-group segmented styling (amendment V1, Stage 6)', () => {
  let still: HTMLStyleElement;
  let errors: string[] = [];
  const onError = (e: ErrorEvent) => errors.push(e.message);

  before(async () => {
    if (!document.querySelector('link[data-test-tokens]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = '/src/tokens/tokens.css';
      link.dataset.testTokens = '';
      const loaded = new Promise((resolve) => link.addEventListener('load', resolve));
      document.head.append(link);
      await loaded;
    }
    still = document.createElement('style');
    still.textContent = ':root { --sta-motion-duration-short: 0s; }';
    document.head.append(still);
  });

  after(() => still.remove());

  beforeEach(() => {
    errors = [];
    window.addEventListener('error', onError);
  });

  afterEach(async () => {
    window.removeEventListener('error', onError);
    document.documentElement.removeAttribute('data-sta-theme');
    await emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' }).catch(
      () => undefined,
    );
    await resetMouse();
  });

  const ROW = `<sta-radio-group variant="segmented" orientation="horizontal" name="ship" label="Shipping">
    <sta-radio value="std">Standard</sta-radio>
    <sta-radio value="exp" checked>Express</sta-radio>
    <sta-radio value="ovn">Overnight</sta-radio>
  </sta-radio-group>`;

  const seg = (el: StaRadioGroup, i: number) =>
    el.shadowRoot!.querySelectorAll<HTMLElement>('[part="radio"]')[i];
  const cs = (el: Element) => getComputedStyle(el);
  /** A token's computed value, resolved through a probe for the given property. */
  function token(value: string, property = 'color'): string {
    const probe = document.createElement('span');
    probe.style.setProperty(property, value);
    document.body.append(probe);
    const computed = getComputedStyle(probe).getPropertyValue(property);
    probe.remove();
    return computed;
  }
  const stacked = (el: StaRadioGroup) => el.matches(':state(stacked)');
  /** Lets the ResizeObserver report and the measuring frame run. */
  const settle = () => frames(3);

  /** A group in a sized box, so its width can change. */
  async function inBox(width: string, markup = ROW) {
    const box = await fixture<HTMLDivElement>(html`<div></div>`);
    box.style.inlineSize = width;
    // The page behind is the theme's surface, as on a real page (dark text on white fails).
    box.style.backgroundColor = 'var(--sta-color-surface)';
    box.style.color = 'var(--sta-color-text)';
    box.innerHTML = markup;
    const el = box.querySelector('sta-radio-group')!;
    await el.updateComplete;
    await settle();
    return { box, el };
  }

  it('segments: 40px tall, 8px block and 16px inline padding, a 1px border edge, no dot', async () => {
    const { el } = await inBox('40rem');
    const s = cs(seg(el, 0));
    await expect(Math.round(seg(el, 0).getBoundingClientRect().height)).to.equal(
      parseFloat(token('var(--sta-size-control-min)', 'margin-top')),
    );
    await expect(
      [s.paddingTop, s.paddingBottom, s.paddingInlineStart, s.paddingInlineEnd].join(),
    ).to.equal(
      [
        token('var(--sta-space-2)', 'margin-top'),
        token('var(--sta-space-2)', 'margin-top'),
        token('var(--sta-space-4)', 'margin-top'),
        token('var(--sta-space-4)', 'margin-top'),
      ].join(),
    );
    await expect(s.borderTopWidth).to.equal(token('var(--sta-border-width)', 'margin-top'));
    await expect(
      [...el.shadowRoot!.querySelectorAll('[part="indicator"]')].every(
        (i) => cs(i).display === 'none',
      ),
    ).to.equal(true);
  });

  it('a page line height doesn’t make segments taller (label line height)', async () => {
    const { box, el } = await inBox('40rem');
    box.style.lineHeight = '2';
    await expect(Math.round(seg(el, 0).getBoundingClientRect().height)).to.equal(40);
  });

  it('the row: joined (one shared edge), outer corners only, labels on one line', async () => {
    const { el } = await inBox('40rem');
    const [a, b, c] = [0, 1, 2].map((i) => seg(el, i).getBoundingClientRect());
    const edge = parseFloat(cs(seg(el, 0)).borderTopWidth);
    await expect(Math.round(b.left - (a.right - edge))).to.equal(0);
    await expect(Math.round(c.top - a.top)).to.equal(0);
    const r = token('var(--sta-radius-button)', 'margin-top');
    const corners = (i: number) => {
      const s = cs(seg(el, i));
      return [
        s.borderStartStartRadius,
        s.borderStartEndRadius,
        s.borderEndStartRadius,
        s.borderEndEndRadius,
      ].join(' ');
    };
    await expect([corners(0), corners(1), corners(2)].join(' | ')).to.equal(
      `${r} 0px ${r} 0px | 0px 0px 0px 0px | 0px ${r} 0px ${r}`,
    );
    await expect(cs(seg(el, 0)).whiteSpace).to.equal('nowrap');
  });

  it('right-to-left: the row starts at the right, its first segment rounded there', async () => {
    const { el } = await inBox('40rem');
    el.dir = 'rtl';
    await settle();
    const first = seg(el, 0).getBoundingClientRect();
    const last = seg(el, 2).getBoundingClientRect();
    await expect(first.left > last.left).to.equal(true);
    const s = cs(seg(el, 0));
    await expect(s.borderTopRightRadius === '0px').to.equal(false);
    await expect(s.borderTopLeftRadius).to.equal('0px');
  });

  it('vertical: a joined column as wide as the widest segment, top and bottom corners', async () => {
    const { el } = await inBox(
      '40rem',
      ROW.replace(' orientation="horizontal"', '').replace('Overnight', 'Overnight delivery'),
    );
    const [a, b, c] = [0, 1, 2].map((i) => seg(el, i).getBoundingClientRect());
    await expect([Math.round(a.width - c.width), Math.round(b.width - c.width)].join()).to.equal(
      '0,0',
    );
    await expect(c.width < el.getBoundingClientRect().width).to.equal(true);
    await expect(Math.round(b.top - (a.bottom - 1))).to.equal(0);
    const r = token('var(--sta-radius-button)', 'margin-top');
    await expect(
      [cs(seg(el, 0)).borderStartStartRadius, cs(seg(el, 0)).borderEndStartRadius].join(),
    ).to.equal(`${r},0px`);
    await expect(
      [cs(seg(el, 2)).borderStartStartRadius, cs(seg(el, 2)).borderEndEndRadius].join(),
    ).to.equal(`0px,${r}`);
    await expect(stacked(el)).to.equal(false);
  });

  it('a row that doesn’t fit becomes a full-width column; wider again, a row', async () => {
    const { box, el } = await inBox('10rem');
    await expect(stacked(el)).to.equal(true);
    const [a, b] = [0, 1].map((i) => seg(el, i).getBoundingClientRect());
    await expect(Math.round(b.top - (a.bottom - 1))).to.equal(0);
    await expect(Math.round(a.width)).to.equal(Math.round(box.getBoundingClientRect().width));
    box.style.inlineSize = '40rem';
    await settle();
    await expect(stacked(el)).to.equal(false);
    box.style.inlineSize = '10rem';
    await settle();
    await expect(stacked(el)).to.equal(true);
    await expect(errors.join()).to.equal('');
  });

  it('a longer label stacks the row, a shorter one restores it', async () => {
    const { el } = await inBox('22rem');
    await expect(stacked(el)).to.equal(false);
    const radio = el.querySelector('sta-radio')!;
    radio.textContent = 'Standard, five to seven business days';
    await el.updateComplete;
    await settle();
    await expect(stacked(el)).to.equal(true);
    radio.textContent = 'Standard';
    await el.updateComplete;
    await settle();
    await expect(stacked(el)).to.equal(false);
  });

  it('stacked only while segmented and horizontal', async () => {
    const { el } = await inBox('10rem');
    await expect(stacked(el)).to.equal(true);
    el.orientation = 'vertical';
    await el.updateComplete;
    await expect(stacked(el)).to.equal(false);
    el.orientation = 'horizontal';
    await el.updateComplete;
    await settle();
    await expect(stacked(el)).to.equal(true);
    el.variant = 'default';
    await el.updateComplete;
    await expect(stacked(el)).to.equal(false);
  });

  it('measures again when moved to another place', async () => {
    const { box, el } = await inBox('40rem');
    const narrow = document.createElement('div');
    narrow.style.inlineSize = '10rem';
    box.after(narrow);
    narrow.append(el);
    await settle();
    await expect(stacked(el)).to.equal(true);
    narrow.remove();
  });

  it('in a centered flex column, the row keeps its width (CLAUDE.md 5, inline-size containers)', async () => {
    const { box, el } = await inBox('40rem');
    box.style.display = 'flex';
    box.style.flexDirection = 'column';
    box.style.alignItems = 'center';
    await settle();
    await expect(stacked(el)).to.equal(false);
    await expect(seg(el, 0).getBoundingClientRect().width > 40).to.equal(true);
  });

  for (const theme of ['light', 'dark']) {
    it(`colors from tokens (${theme}): unchecked, checked, read-only, disabled`, async () => {
      document.documentElement.dataset.staTheme = theme;
      const { el } = await inBox('40rem');
      const pair = (i: number) => `${cs(seg(el, i)).backgroundColor} ${cs(seg(el, i)).color}`;
      const t = (name: string) => token(`var(--sta-color-${name})`);
      await expect(pair(0)).to.equal(`${t('surface')} ${t('text')}`);
      await expect(pair(1)).to.equal(`${t('action-bg')} ${t('action-fg')}`);
      await expect(cs(seg(el, 1)).borderTopColor).to.equal(t('action-bg'));
      await expect(cs(seg(el, 0)).borderTopColor).to.equal(t('border'));
      await expect(contrast(t('action-bg'), t('surface')) >= 3).to.equal(true);
      el.readOnly = true;
      await el.updateComplete;
      await expect([pair(0), pair(1)].join(' | ')).to.equal(
        `${t('surface-raised')} ${t('text')} | ${t('text-subtle')} ${t('surface')}`,
      );
      el.readOnly = false;
      el.querySelectorAll('sta-radio')[2].disabled = true;
      await el.updateComplete;
      await expect(pair(2)).to.equal(`${t('disabled-bg')} ${t('disabled-fg')}`);
      el.disabled = true;
      await el.updateComplete;
      await expect(pair(1)).to.equal(`${t('disabled-fg')} ${t('disabled-bg')}`);
    });
  }

  it('hints: text-subtle unchecked, the checked text color when checked', async () => {
    const { el } = await inBox(
      '40rem',
      ROW.replace('>Standard<', ' hint="5–7 days">Standard<').replace(
        '>Express<',
        ' hint="2–3 days">Express<',
      ),
    );
    const hints = el.shadowRoot!.querySelectorAll<HTMLElement>('[part="radio-hint"]');
    await expect(cs(hints[0]).color).to.equal(token('var(--sta-color-text-subtle)'));
    await expect(cs(hints[1]).color).to.equal(token('var(--sta-color-action-fg)'));
  });

  it('hover: an unchecked segment rises; a checked one takes the hover fill', async () => {
    const { el } = await inBox('40rem');
    const hover = async (i: number) => {
      const r = seg(el, i).getBoundingClientRect();
      await sendMouse({
        type: 'move',
        position: [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)],
      });
      await frames();
      return cs(seg(el, i)).backgroundColor;
    };
    if (!matchMedia('(hover: hover)').matches) return;
    await expect(await hover(0)).to.equal(token('var(--sta-color-surface-raised)'));
    await expect(await hover(1)).to.equal(token('var(--sta-color-action-bg-hover)'));
  });

  it('a click anywhere on a segment checks it; the radio covers the segment, unseen', async () => {
    const { el } = await inBox('40rem');
    const control = controls(el)[2];
    const a = seg(el, 2).getBoundingClientRect();
    const b = control.getBoundingClientRect();
    await expect(cs(control).opacity).to.equal('0');
    await expect(Math.round(b.width) >= Math.round(a.width) - 2).to.equal(true);
    await sendMouse({ type: 'click', position: [Math.round(a.right - 6), Math.round(a.top + 6)] });
    await expect(el.value).to.equal('ovn');
  });

  it('keyboard focus: a ring outside, a surface halo in its offset, above the neighbors', async () => {
    const { el } = await inBox('40rem');
    const start = document.createElement('input');
    el.before(start);
    start.focus();
    await sendKeys({ press: 'Tab' });
    start.remove();
    if (!controls(el)[1].matches(':focus-visible')) {
      el.focus();
      await sendKeys({ press: 'ArrowLeft' });
    }
    const i = controls(el).findIndex((c) => c.matches(':focus-visible'));
    await expect(i >= 0).to.equal(true);
    const s = cs(seg(el, i));
    await expect([s.outlineStyle, s.outlineWidth, s.outlineOffset, s.outlineColor].join()).to.equal(
      [
        'solid',
        token('var(--sta-focus-ring-width)', 'margin-top'),
        token('var(--sta-focus-ring-offset)', 'margin-top'),
        token('var(--sta-focus-ring-color)'),
      ].join(),
    );
    await expect(s.boxShadow.includes(token('var(--sta-color-surface)'))).to.equal(true);
    await expect(
      s.boxShadow.endsWith(token('var(--sta-focus-ring-offset)', 'margin-top')),
    ).to.equal(true);
    await expect(contrast(s.outlineColor, token('var(--sta-color-surface)')) >= 3).to.equal(true);
    const others = [0, 1, 2].filter((n) => n !== i).map((n) => Number(cs(seg(el, n)).zIndex) || 0);
    await expect(others.every((z) => Number(s.zIndex) > z)).to.equal(true);
  });

  it('segment tokens theme it', async () => {
    const { el } = await inBox('40rem');
    el.style.setProperty('--sta-radio-group-segment-bg', 'rgb(1, 2, 3)');
    el.style.setProperty('--sta-radio-group-segment-fg', 'rgb(250, 250, 250)');
    el.style.setProperty('--sta-radio-group-segment-radius', '12px');
    el.style.setProperty('--sta-radio-group-segment-padding-inline', '20px');
    const s = cs(seg(el, 0));
    await expect(
      [s.backgroundColor, s.color, s.borderStartStartRadius, s.paddingInlineStart].join(),
    ).to.equal('rgb(1, 2, 3),rgb(250, 250, 250),12px,20px');
  });

  it('motion: colors ease; reduced motion: none', async () => {
    still.disabled = true;
    const { el } = await inBox('40rem');
    await expect(cs(seg(el, 0)).transitionDuration === '0s').to.equal(false);
    await emulateMedia({ reducedMotion: 'reduce' });
    const reduced = await inBox('40rem');
    await expect(cs(seg(reduced.el, 0)).transitionDuration).to.equal('0s');
    still.disabled = false;
  });

  it('axe passes: row, stacked, column with hints, read-only, disabled, dark', async function () {
    this.timeout(10000);
    for (const markup of [
      ROW,
      ROW.replace('<sta-radio-group', '<sta-radio-group readonly'),
      ROW.replace('<sta-radio-group', '<sta-radio-group disabled'),
      ROW.replace(' orientation="horizontal"', '').replace(
        '>Standard<',
        ' hint="5–7 days">Standard<',
      ),
    ]) {
      const { box } = await inBox('40rem', markup);
      await expect(box).to.be.accessible();
    }
    const narrow = await inBox('10rem');
    await expect(narrow.box).to.be.accessible();
    document.documentElement.dataset.staTheme = 'dark';
    const dark = await inBox('40rem');
    await expect(dark.box).to.be.accessible();
  });

  describe('forced colors', () => {
    beforeEach(async function () {
      await emulateMedia({ forcedColors: 'active' }).catch(() => undefined);
      if (!matchMedia('(forced-colors: active)').matches) this.skip();
    });

    it('Canvas segments with ButtonText edges; checked Highlight with HighlightText', async () => {
      const { el } = await inBox('40rem');
      const c = (name: string) => resolveColor(name);
      await expect(
        [
          cs(seg(el, 0)).backgroundColor,
          cs(seg(el, 0)).color,
          cs(seg(el, 0)).borderTopColor,
        ].join(),
      ).to.equal([c('Canvas'), c('CanvasText'), c('ButtonText')].join());
      await expect([cs(seg(el, 1)).backgroundColor, cs(seg(el, 1)).color].join()).to.equal(
        [c('Highlight'), c('HighlightText')].join(),
      );
      if (CSS.supports('forced-color-adjust', 'none')) {
        await expect(cs(seg(el, 1)).forcedColorAdjust).to.equal('none');
      }
    });

    it('disabled GrayText; a disabled checked segment a GrayText fill with a Canvas label', async () => {
      const { el } = await inBox('40rem');
      el.disabled = true;
      await el.updateComplete;
      const c = (name: string) => resolveColor(name);
      await expect([cs(seg(el, 0)).color, cs(seg(el, 0)).borderTopColor].join()).to.equal(
        [c('GrayText'), c('GrayText')].join(),
      );
      await expect([cs(seg(el, 1)).backgroundColor, cs(seg(el, 1)).color].join()).to.equal(
        [c('GrayText'), c('Canvas')].join(),
      );
    });

    it('focus: a Highlight ring and no halo', async () => {
      const { el } = await inBox('40rem');
      el.focus();
      await sendKeys({ press: 'ArrowRight' });
      const i = controls(el).findIndex((x) => x.matches(':focus-visible'));
      if (i < 0) return;
      const s = cs(seg(el, i));
      await expect([s.outlineColor, s.boxShadow].join()).to.equal(
        [resolveColor('Highlight'), 'none'].join(),
      );
    });
  });
});

describe('sta-radio-group segmented: forms, events, and themes (amendment V1, Stage 7)', () => {
  const SEG = SIZES.replace(
    '<sta-radio-group ',
    '<sta-radio-group variant="segmented" orientation="horizontal" ',
  );

  async function inForm(markup = SEG) {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<form><fieldset>${markup}</fieldset></form>`;
    const form = wrapper.querySelector('form')!;
    const el = form.querySelector('sta-radio-group')!;
    await el.updateComplete;
    return { form, el, fieldset: form.querySelector('fieldset')! };
  }

  it('a pointer click on a segment fires one click, then input and change, and submits its value', async () => {
    const { form, el } = await inForm();
    const events: string[] = [];
    el.addEventListener('click', () => events.push('click'));
    for (const type of ['input', 'change']) {
      el.addEventListener(type, () => events.push(`${type}:${el.value}`));
    }
    // The pointer lands on the radio covering the segment, so there is one click (Stage 6).
    const r = nth0(el, 2).getBoundingClientRect();
    await sendMouse({
      type: 'click',
      position: [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)],
    });
    await resetMouse();
    await el.updateComplete;
    await expect(events.join()).to.equal('click,input:l,change:l');
    await expect(new FormData(form).get('size')).to.equal('l');
  });

  it('a canceled click checks nothing, as a native radio', async () => {
    const { el } = await inForm();
    el.addEventListener('click', (e) => e.preventDefault());
    nth0(el, 0).click();
    await el.updateComplete;
    await expect(el.value).to.equal('m');
  });

  it('reset restores the radio marked checked; a disabled fieldset disables every segment', async () => {
    const { form, el, fieldset } = await inForm();
    nth0(el, 0).click();
    form.reset();
    await el.updateComplete;
    await expect(el.value).to.equal('m');
    fieldset.disabled = true;
    await el.updateComplete;
    await expect(controls(el).every((c) => c.disabled)).to.equal(true);
    await expect(new FormData(form).has('size')).to.equal(false);
  });

  it('required with none checked blocks the form until a segment is checked', async () => {
    const { form, el } = await inForm(
      SEG.replace('<sta-radio-group ', '<sta-radio-group required ').replace(' checked', ''),
    );
    await expect(form.checkValidity()).to.equal(false);
    nth0(el, 1).click();
    await el.updateComplete;
    await expect(form.checkValidity()).to.equal(true);
  });

  it('read-only: a click checks nothing, the value still submits', async () => {
    const { form, el } = await inForm(
      SEG.replace('<sta-radio-group ', '<sta-radio-group readonly '),
    );
    nth0(el, 0).click();
    await el.updateComplete;
    await expect([el.value, new FormData(form).get('size') as string].join()).to.equal('m,m');
  });

  it('a Checkbox theme recolors the checked segment (decision J, V8)', async () => {
    const { el } = await inForm();
    el.style.setProperty('--sta-checkbox-bg-checked', 'rgb(10, 20, 30)');
    el.style.setProperty('--sta-checkbox-indicator-color', 'rgb(240, 230, 220)');
    const s = getComputedStyle(nth0(el, 1));
    await expect([s.backgroundColor, s.color].join()).to.equal(
      'rgb(10, 20, 30),rgb(240, 230, 220)',
    );
  });

  it('a one-character segment is still a 24×24 target at least', async () => {
    const { el } = await inForm(
      `<sta-radio-group variant="segmented" orientation="horizontal" label="Align">
        <sta-radio value="a">A</sta-radio><sta-radio value="b">B</sta-radio></sta-radio-group>`,
    );
    const r = nth0(el, 0).getBoundingClientRect();
    await expect(r.width >= 24 && r.height >= 24).to.equal(true);
  });
});

/** The ith segment (`part="radio"`). */
function nth0(el: StaRadioGroup, i: number): HTMLElement {
  return el.shadowRoot!.querySelectorAll<HTMLElement>('[part="radio"]')[i];
}
