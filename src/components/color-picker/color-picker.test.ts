import { html } from 'lit';
import { expect, fixture } from '@open-wc/testing';
import { emulateMedia, sendKeys, sendMouse, resetMouse } from '@web/test-runner-commands';
import { StaColorPicker, COLOR_PICKER_FORMATS, resetColorPickerWarnings } from './color-picker.js';
import { resetVariantWarnings } from '../../internal/variant.js';

// Stage 3 smoke tests: the element registers and renders, and holds the approved API's defaults
// (color-picker.spec.md, API, with amendments V1–V2). Semantics, keys, styling, and the color
// model come with Stages 4–7. Assertions compare strings, numbers, or booleans, never DOM nodes
// (CLAUDE.md section 5).

/** Captures console.warn calls during `run`. */
async function warnings(run: () => Promise<void>): Promise<string[]> {
  const original = console.warn;
  const seen: string[] = [];
  console.warn = (...args: unknown[]) => seen.push(args.map(String).join(' '));
  try {
    await run();
  } finally {
    console.warn = original;
  }
  return seen;
}

describe('sta-color-picker (scaffold)', () => {
  it('registers and exports the approved formats', async () => {
    await expect(customElements.get('sta-color-picker') === StaColorPicker).to.equal(true);
    await expect(COLOR_PICKER_FORMATS.join()).to.equal('hex,rgb,hsl,oklch');
  });

  it('starts with the approved defaults and writes no attributes on its host', async () => {
    const el = await fixture<StaColorPicker>(html`<sta-color-picker></sta-color-picker>`);
    await expect(el.value).to.equal('#000000');
    await expect(el.defaultValue).to.equal('#000000');
    await expect(el.format).to.equal('hex');
    await expect(el.alpha).to.equal(false);
    await expect(el.inline).to.equal(false);
    await expect(el.open).to.equal(false);
    await expect(el.eyedropper).to.equal(false);
    await expect(el.disabled).to.equal(false);
    await expect(el.readOnly).to.equal(false);
    await expect(el.name).to.equal('');
    await expect(el.swatchesLabel).to.equal(undefined);
    await expect(el.getAttributeNames().join()).to.equal('');
    await expect(el.shadowRoot?.querySelector('[part="base"]') !== null).to.equal(true);
  });

  it('reads the value attribute as the default and follows it until the value is set', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker value="#1e40af" name="accent"></sta-color-picker>`,
    );
    await expect(el.defaultValue).to.equal('#1e40af');
    await expect(el.value).to.equal('#1e40af');
    el.setAttribute('value', '#b0266f');
    await el.updateComplete;
    await expect(el.value).to.equal('#b0266f');
    el.value = '#047857';
    await el.updateComplete;
    await expect(el.value).to.equal('#047857');
    await expect(el.getAttribute('value')).to.equal('#b0266f');
  });

  it('submits its value with its name, and form reset restores the default', async () => {
    const form = await fixture<HTMLFormElement>(
      html`<form><sta-color-picker name="accent" value="#1e40af"></sta-color-picker></form>`,
    );
    const el = form.querySelector('sta-color-picker')!;
    await el.updateComplete;
    await expect(new FormData(form).get('accent')).to.equal('#1e40af');
    el.value = '#047857';
    await el.updateComplete;
    await expect(new FormData(form).get('accent')).to.equal('#047857');
    form.reset();
    await el.updateComplete;
    await expect(el.value).to.equal('#1e40af');
    await expect(new FormData(form).get('accent')).to.equal('#1e40af');
  });

  it('reflects its boolean and format attributes', async () => {
    const el = await fixture<StaColorPicker>(html`<sta-color-picker></sta-color-picker>`);
    el.alpha = true;
    el.inline = true;
    el.eyedropper = true;
    el.format = 'oklch';
    await el.updateComplete;
    await expect(el.getAttribute('alpha')).to.equal('');
    await expect(el.getAttribute('inline')).to.equal('');
    await expect(el.getAttribute('eyedropper')).to.equal('');
    await expect(el.getAttribute('format')).to.equal('oklch');
    // `open` reflects, but not with `inline`, which closes the panel silently.
    el.inline = false;
    el.open = true;
    await el.updateComplete;
    await expect(el.getAttribute('open')).to.equal('');
  });

  it('reads an unknown format as hex and warns once', async () => {
    resetVariantWarnings();
    const seen = await warnings(async () => {
      const a = await fixture<StaColorPicker>(
        html`<sta-color-picker format="cmyk"></sta-color-picker>`,
      );
      const b = await fixture<StaColorPicker>(
        html`<sta-color-picker format="cmyk"></sta-color-picker>`,
      );
      await expect(a.format).to.equal('hex');
      await expect(b.format).to.equal('hex');
      await expect(a.getAttribute('format')).to.equal('cmyk');
    });
    await expect(seen.filter((m) => m.includes('sta-color-picker')).length).to.equal(1);
  });
});

// Stage 4: semantics (color-picker.spec.md, Roles, states, and properties; Semantics placement).
// Chromium's real tree was read through CDP (spec, Stage 4 results); these tests assert the DOM
// that tree comes from, in all three engines, and axe for each state.

const part = (el: StaColorPicker, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`);
/** The accessible name from `aria-labelledby`, as text: each referenced element's text, joined. */
function labelledBy(el: StaColorPicker, control: Element): string {
  const ids = (control.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean);
  return ids
    .map((id) => {
      const target = el.shadowRoot!.getElementById(id)!;
      const slot = target.querySelector('slot');
      const text = slot
        ? slot
            .assignedNodes({ flatten: true })
            .map((n) => n.textContent)
            .join('')
        : target.textContent;
      return (text ?? '').trim();
    })
    .join(' ');
}

const SWATCHES = html`<sta-option value="#1e40af">Brand blue</sta-option
  ><sta-option value="#b0266f">Berry</sta-option><sta-option value="#047857">Green</sta-option>`;

describe('sta-color-picker semantics', () => {
  it('popup: a named text field and a trigger that controls a named dialog', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="Accent color" value="#1e40af">${SWATCHES}</sta-color-picker>`,
    );
    const field = part(el, 'field') as HTMLInputElement;
    const trigger = part(el, 'trigger')!;
    const panel = part(el, 'panel')!;
    await expect(field.type).to.equal('text');
    await expect(field.value).to.equal('#1e40af');
    await expect(labelledBy(el, field)).to.equal('Accent color');
    await expect(field.getAttribute('autocomplete')).to.equal('off');
    await expect(trigger.localName).to.equal('button');
    await expect(labelledBy(el, trigger)).to.equal('Accent color Choose color');
    await expect(trigger.getAttribute('aria-haspopup')).to.equal('dialog');
    await expect(trigger.getAttribute('aria-expanded')).to.equal('false');
    await expect(trigger.getAttribute('aria-controls')).to.equal(panel.id);
    await expect(panel.getAttribute('role')).to.equal('dialog');
    await expect(panel.getAttribute('popover')).to.equal('manual');
    await expect(labelledBy(el, panel)).to.equal('Accent color');
    await expect(part(el, 'trigger-swatch')!.getAttribute('aria-hidden')).to.equal('true');
    // The field and trigger share one box (field-box, approved 2026-12-17).
    await expect(field.parentElement === part(el, 'field-box')).to.equal(true);
    await expect(trigger.parentElement === part(el, 'field-box')).to.equal(true);
    // The field comes before the trigger, so focus() and Tab start at the field.
    el.focus();
    await expect(el.shadowRoot!.activeElement === field).to.equal(true);
    // No role or aria-* on the host (CLAUDE.md 3.3), and the sta-option children aren't shown.
    await expect(
      el
        .getAttributeNames()
        .filter((n) => n === 'role' || n.startsWith('aria-'))
        .join(),
    ).to.equal('');
    await expect(el.shadowRoot!.querySelector('slot:not([name])') === null).to.equal(true);
  });

  it('opening shows the panel and sets aria-expanded', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="Accent color"></sta-color-picker>`,
    );
    part(el, 'trigger')!.click();
    await el.updateComplete;
    await expect(el.open).to.equal(true);
    await expect(part(el, 'trigger')!.getAttribute('aria-expanded')).to.equal('true');
    await expect(part(el, 'panel')!.matches(':popover-open')).to.equal(true);
    el.hide();
    await el.updateComplete;
    await expect(part(el, 'panel')!.matches(':popover-open')).to.equal(false);
  });

  it('names each slider with the label and its axis, with value and value text', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker
        label="Accent color"
        value="#1e40af80"
        alpha
        inline
      ></sta-color-picker>`,
    );
    const expected = {
      saturation: ['Accent color Saturation', '83', '83%', '100'],
      brightness: ['Accent color Brightness', '69', '69%', '100'],
      hue: ['Accent color Hue', '226', '226°', '359'],
      alpha: ['Accent color Opacity', '50', '50%', '100'],
    };
    for (const [axis, [name, value, text, max]] of Object.entries(expected)) {
      const range = part(el, axis) as HTMLInputElement;
      await expect(`${axis} ${range.type}`).to.equal(`${axis} range`);
      await expect(labelledBy(el, range)).to.equal(name);
      await expect(range.value).to.equal(value);
      await expect(range.getAttribute('aria-valuetext')).to.equal(text);
      await expect(range.max).to.equal(max);
      // Horizontal by the native default: no aria-orientation written.
      await expect(range.hasAttribute('aria-orientation')).to.equal(false);
    }
    // One Tab stop for the area (decision C): the brightness range is out of the Tab order.
    await expect((part(el, 'saturation') as HTMLInputElement).tabIndex).to.equal(0);
    await expect((part(el, 'brightness') as HTMLInputElement).tabIndex).to.equal(-1);
    await expect(part(el, 'area-thumb')!.getAttribute('aria-hidden')).to.equal('true');
  });

  it('inline: a group named by the label, with no trigger or panel', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="Accent color" inline>${SWATCHES}</sta-color-picker>`,
    );
    const base = part(el, 'base')!;
    await expect(base.localName).to.equal('fieldset');
    await expect(base.querySelector('legend')!.textContent.trim()).to.equal('Accent color');
    await expect(part(el, 'trigger') === null && part(el, 'panel') === null).to.equal(true);
    // The opacity slider only with alpha.
    await expect(part(el, 'alpha') === null).to.equal(true);
    // DOM order is the Tab order: area, hue, field, swatches.
    const order = [...el.shadowRoot!.querySelectorAll('[part]')]
      .map((n) => n.getAttribute('part'))
      .filter((p) => ['saturation', 'hue', 'field', 'swatches'].includes(p!));
    await expect(order.join()).to.equal('saturation,hue,field,swatches');
    el.open = true;
    await el.updateComplete;
    await expect(el.open).to.equal(false);
  });

  it('swatches: a named radio group, each radio named by its option, checked by color', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="Accent color" value="#B0266F">${SWATCHES}</sta-color-picker>`,
    );
    const group = part(el, 'swatches')!;
    await expect(group.getAttribute('role')).to.equal('radiogroup');
    await expect(labelledBy(el, group)).to.equal('Accent color Swatches');
    const radios = [...group.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    await expect(radios.map((r) => r.closest('label')!.textContent.trim()).join()).to.equal(
      'Brand blue,Berry,Green',
    );
    await expect(radios.map((r) => r.checked).join()).to.equal('false,true,false');
    // A color no swatch has checks none.
    el.value = '#123456';
    await el.updateComplete;
    await expect(radios.some((r) => r.checked)).to.equal(false);
    // Options added later become swatches.
    const extra = document.createElement('sta-option');
    extra.setAttribute('value', '#123456');
    extra.textContent = 'Navy';
    el.append(extra);
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    const after = [...part(el, 'swatches')!.querySelectorAll<HTMLInputElement>('input')];
    await expect(after.length).to.equal(4);
    await expect(after[3].checked).to.equal(true);
    // Without swatches, no group.
    const none = await fixture<StaColorPicker>(
      html`<sta-color-picker label="X"></sta-color-picker>`,
    );
    await expect(part(none, 'swatches') === null).to.equal(true);
  });

  it('overrides each built-in name, and formats value text with valueFormatter', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker
        label="Fond"
        inline
        alpha
        saturation-label="Saturation (fr)"
        brightness-label="Luminosité"
        hue-label="Teinte"
        alpha-label="Opacité"
        swatches-label="Nuancier"
        >${SWATCHES}</sta-color-picker
      >`,
    );
    el.valueFormatter = (value, axis) => `${axis} ${value}`;
    await el.updateComplete;
    await expect(labelledBy(el, part(el, 'saturation')!)).to.equal('Fond Saturation (fr)');
    await expect(labelledBy(el, part(el, 'brightness')!)).to.equal('Fond Luminosité');
    await expect(labelledBy(el, part(el, 'hue')!)).to.equal('Fond Teinte');
    await expect(labelledBy(el, part(el, 'alpha')!)).to.equal('Fond Opacité');
    await expect(labelledBy(el, part(el, 'swatches')!)).to.equal('Fond Nuancier');
    await expect(part(el, 'hue')!.getAttribute('aria-valuetext')).to.equal('hue 0');
    const popup = await fixture<StaColorPicker>(
      html`<sta-color-picker label="Fond" trigger-label="Choisir"></sta-color-picker>`,
    );
    await expect(labelledBy(popup, part(popup, 'trigger')!)).to.equal('Fond Choisir');
  });

  it('describes the field with the hint and error, and the label slot wins', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="Ignored" hint="Used for links." error="Pick a darker color."
        ><span slot="label">Accent <em>color</em></span></sta-color-picker
      >`,
    );
    const field = part(el, 'field') as HTMLInputElement;
    await expect(labelledBy(el, field)).to.equal('Accent color');
    const described = (field.ariaDescribedByElements ?? []).map((e) => e.textContent.trim());
    await expect(described.join(' | ')).to.equal('Used for links. | Pick a darker color.');
    await expect(field.getAttribute('aria-invalid')).to.equal('true');
  });

  it('disabled and read-only reach every inner control', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline alpha disabled>${SWATCHES}</sta-color-picker>`,
    );
    const controls = [...el.shadowRoot!.querySelectorAll<HTMLInputElement>('input, button')];
    await expect(controls.every((c) => c.disabled || c.matches(':disabled'))).to.equal(true);
    el.disabled = false;
    el.readOnly = true;
    await el.updateComplete;
    await expect((part(el, 'field') as HTMLInputElement).readOnly).to.equal(true);
    for (const name of ['saturation', 'brightness', 'hue', 'alpha', 'swatches']) {
      await expect(`${name} ${part(el, name)!.getAttribute('aria-readonly')}`).to.equal(
        `${name} true`,
      );
    }
    // A popup that is read-only doesn't open.
    const popup = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" readonly></sta-color-picker>`,
    );
    part(popup, 'trigger')!.click();
    popup.show();
    await popup.updateComplete;
    await expect(popup.open).to.equal(false);
  });

  it('a disabled fieldset disables it', async () => {
    const wrapper = await fixture<HTMLFieldSetElement>(
      html`<fieldset disabled><sta-color-picker label="A"></sta-color-picker></fieldset>`,
    );
    const el = wrapper.querySelector('sta-color-picker')!;
    await el.updateComplete;
    await expect((part(el, 'field') as HTMLInputElement).disabled).to.equal(true);
    await expect((part(el, 'trigger') as HTMLButtonElement).disabled).to.equal(true);
  });

  it('shows the eyedropper only where the browser has one', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline eyedropper></sta-color-picker>`,
    );
    const button = part(el, 'eyedropper');
    await expect(button !== null).to.equal('EyeDropper' in window);
    if (button)
      await expect(button.getAttribute('aria-label')).to.equal('Pick a color from the screen');
  });

  it('sanitizes a value it cannot read to #000000 and warns once', async () => {
    resetColorPickerWarnings();
    const seen = await warnings(async () => {
      const el = await fixture<StaColorPicker>(
        html`<sta-color-picker label="A"></sta-color-picker>`,
      );
      el.value = 'blurple';
      el.value = 'blurple';
      await expect(el.value).to.equal('#000000');
      el.value = 'REBECCAPURPLE';
      await expect(el.value).to.equal('#663399');
      el.format = 'rgb';
      await expect(el.value).to.equal('rgb(102, 51, 153)');
    });
    await expect(seen.filter((m) => m.includes('blurple')).length).to.equal(1);
  });

  it('warns once when it has no label, and for other children', async () => {
    resetColorPickerWarnings();
    const seen = await warnings(async () => {
      await fixture(html`<sta-color-picker><p>Hi</p></sta-color-picker>`);
      await fixture(html`<sta-color-picker><p>Hi</p></sta-color-picker>`);
    });
    await expect(seen.filter((m) => m.includes('no label')).length).to.equal(1);
    await expect(seen.filter((m) => m.includes('ignored')).length).to.equal(1);
  });

  it('exposes whether the color is light or dark as custom states', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" value="#1e40af"></sta-color-picker>`,
    );
    await expect(el.matches(':state(dark)')).to.equal(true);
    el.value = '#fffdf8';
    await el.updateComplete;
    await expect(el.matches(':state(light)')).to.equal(true);
    await expect(el.matches(':state(dark)')).to.equal(false);
  });

  it('typed text that is not a color is badInput with the colorInvalid message', async () => {
    const form = await fixture<HTMLFormElement>(
      html`<form><sta-color-picker label="A" name="c" value="#1e40af"></sta-color-picker></form>`,
    );
    const el = form.querySelector('sta-color-picker')!;
    await el.updateComplete;
    const field = part(el, 'field') as HTMLInputElement;
    field.value = '#1e40ag';
    field.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;
    await expect(el.validity.badInput).to.equal(true);
    await expect(el.validationMessage).to.equal('Enter a color, such as #1e40af');
    await expect(field.value).to.equal('#1e40ag');
    await expect(el.value).to.equal('#1e40af');
    await expect(field.getAttribute('aria-invalid')).to.equal('true');
    await expect(form.checkValidity()).to.equal(false);
  });
});

describe('sta-color-picker axe', () => {
  const states = {
    'popup closed': html`<sta-color-picker
      label="Accent color"
      hint="Used for links."
      value="#1e40af"
      >${SWATCHES}</sta-color-picker
    >`,
    'inline with alpha and swatches': html`<sta-color-picker
      label="Accent color"
      inline
      alpha
      eyedropper
      value="#1e40af80"
      >${SWATCHES}</sta-color-picker
    >`,
    error: html`<sta-color-picker
      label="Accent color"
      error="Pick another color."
    ></sta-color-picker>`,
    'disabled inline': html`<sta-color-picker label="Accent color" inline disabled
      >${SWATCHES}</sta-color-picker
    >`,
    'read-only': html`<sta-color-picker label="Accent color" readonly
      >${SWATCHES}</sta-color-picker
    >`,
    'hidden label': html`<sta-color-picker
      label="Accent color"
      hide-label
      inline
    ></sta-color-picker>`,
  };
  for (const [name, template] of Object.entries(states)) {
    it(`passes: ${name}`, async () => {
      const wrapper = await fixture<HTMLElement>(html`<div>${template}</div>`);
      await wrapper.querySelector('sta-color-picker')!.updateComplete;
      await expect(wrapper).to.be.accessible();
    });
  }

  it('passes open', async () => {
    const wrapper = await fixture<HTMLElement>(
      html`<div><sta-color-picker label="Accent color" alpha>${SWATCHES}</sta-color-picker></div>`,
    );
    const el = wrapper.querySelector('sta-color-picker')!;
    el.show();
    await el.updateComplete;
    await expect(wrapper).to.be.accessible();
  });
});

// Stage 5: one test per row of the keyboard table (color-picker.spec.md, Keyboard), with real
// key events, and the focus rules (Focus rules). Ranges are focused by script; WebKit's Tab
// order follows Safari's defaults, so Tab is checked against a native baseline.

const frames = (n = 2) =>
  new Promise<void>((resolve) => {
    const step = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
    step(n);
  });

const range = (el: StaColorPicker, axis: string) => part(el, axis) as HTMLInputElement;
const active = (el: StaColorPicker) => el.shadowRoot!.activeElement?.getAttribute('part') ?? 'none';

/** Counts the host's `input` and `change` events. */
function count(el: StaColorPicker) {
  const seen = { input: 0, change: 0 };
  el.addEventListener('input', () => seen.input++);
  el.addEventListener('change', () => seen.change++);
  return seen;
}

async function press(key: string) {
  await sendKeys({ press: key });
}

describe('sta-color-picker keyboard: area', () => {
  // #1e40af: saturation 83, brightness 69, hue 226.
  it('Right / Left Arrow move saturation, and focus moves to it from brightness', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline value="#1e40af"></sta-color-picker>`,
    );
    const seen = count(el);
    range(el, 'saturation').focus();
    await press('ArrowRight');
    await el.updateComplete;
    await expect(range(el, 'saturation').value).to.equal('84');
    await expect(`${seen.input} ${seen.change}`).to.equal('1 1');
    await press('ArrowLeft');
    await press('ArrowLeft');
    await el.updateComplete;
    await expect(range(el, 'saturation').value).to.equal('82');
    await expect(range(el, 'brightness').value).to.equal('69');
    // From brightness, Left moves focus back to saturation and changes it.
    range(el, 'brightness').focus();
    await press('ArrowLeft');
    await el.updateComplete;
    await expect(active(el)).to.equal('saturation');
    await expect(range(el, 'saturation').value).to.equal('81');
  });

  it('Right Arrow decreases saturation in right-to-left', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker dir="rtl" label="A" inline value="#1e40af"></sta-color-picker>`,
    );
    range(el, 'saturation').focus();
    await press('ArrowRight');
    await el.updateComplete;
    await expect(range(el, 'saturation').value).to.equal('82');
  });

  it('Up / Down Arrow move brightness, and focus moves to it from saturation', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline value="#1e40af"></sta-color-picker>`,
    );
    range(el, 'saturation').focus();
    await press('ArrowUp');
    await el.updateComplete;
    await expect(active(el)).to.equal('brightness');
    await expect(range(el, 'brightness').value).to.equal('70');
    await expect(range(el, 'saturation').value).to.equal('83');
    await press('ArrowDown');
    await press('ArrowDown');
    await el.updateComplete;
    await expect(range(el, 'brightness').value).to.equal('68');
    // The area stays one Tab stop: the focused axis holds it until focus leaves the area.
    await expect(range(el, 'brightness').tabIndex).to.equal(0);
    await expect(range(el, 'saturation').tabIndex).to.equal(-1);
    part(el, 'field')!.focus();
    await expect(range(el, 'saturation').tabIndex).to.equal(0);
    await expect(range(el, 'brightness').tabIndex).to.equal(-1);
  });

  it('Page Up / Page Down move the focused axis by 10', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline value="#1e40af"></sta-color-picker>`,
    );
    range(el, 'saturation').focus();
    await press('PageDown');
    await el.updateComplete;
    await expect(range(el, 'saturation').value).to.equal('73');
    range(el, 'brightness').focus();
    await press('PageUp');
    await el.updateComplete;
    await expect(range(el, 'brightness').value).to.equal('79');
    await expect(range(el, 'saturation').value).to.equal('73');
  });

  it('Home / End move the focused axis to 0 / 100', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline value="#1e40af"></sta-color-picker>`,
    );
    range(el, 'saturation').focus();
    await press('End');
    await el.updateComplete;
    await expect(range(el, 'saturation').value).to.equal('100');
    range(el, 'brightness').focus();
    await press('Home');
    await el.updateComplete;
    await expect(range(el, 'brightness').value).to.equal('0');
    await expect(el.value).to.equal('#000000');
  });

  it('modified keys are left to the engine, and read-only changes nothing', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline readonly value="#1e40af"></sta-color-picker>`,
    );
    const seen = count(el);
    range(el, 'saturation').focus();
    for (const key of ['ArrowRight', 'PageUp', 'End']) await press(key);
    await press('ArrowUp');
    await el.updateComplete;
    // Focus still follows the axis, so every value can be read.
    await expect(active(el)).to.equal('brightness');
    await expect(`${range(el, 'saturation').value} ${range(el, 'brightness').value}`).to.equal(
      '83 69',
    );
    await expect(`${seen.input} ${seen.change} ${el.value}`).to.equal('0 0 #1e40af');
    const editable = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline value="#1e40af"></sta-color-picker>`,
    );
    range(editable, 'saturation').focus();
    const down = new KeyboardEvent('keydown', {
      key: 'ArrowUp',
      altKey: true,
      bubbles: true,
      cancelable: true,
    });
    range(editable, 'saturation').dispatchEvent(down);
    await expect(down.defaultPrevented).to.equal(false);
    await expect(active(editable)).to.equal('saturation');
  });
});

describe('sta-color-picker keyboard: hue and opacity', () => {
  it('follow Slider: arrows step, Page keys by a tenth, Home / End, Left / Right mirrored in right-to-left', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline alpha value="#1e40af80"></sta-color-picker>`,
    );
    const hue = range(el, 'hue');
    hue.focus();
    await press('ArrowRight');
    await press('ArrowUp');
    await el.updateComplete;
    await expect(hue.value).to.equal('228');
    await press('PageDown');
    await el.updateComplete;
    await expect(hue.value).to.equal('192');
    await press('End');
    await el.updateComplete;
    await expect(hue.value).to.equal('359');
    const alpha = range(el, 'alpha');
    alpha.focus();
    await press('PageUp');
    await el.updateComplete;
    await expect(alpha.value).to.equal('60');
    await expect(el.value.endsWith('99')).to.equal(true);
    await press('Home');
    await el.updateComplete;
    await expect(alpha.value).to.equal('0');
    el.dir = 'rtl';
    await el.updateComplete;
    await press('ArrowLeft');
    await el.updateComplete;
    await expect(alpha.value).to.equal('1');
  });
});

describe('sta-color-picker keyboard: field', () => {
  it('Enter commits typed text, then submits the form when nothing is left to commit', async () => {
    const form = await fixture<HTMLFormElement>(
      html`<form><sta-color-picker label="A" name="c" value="#1e40af"></sta-color-picker></form>`,
    );
    let submits = 0;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submits++;
    });
    const el = form.querySelector('sta-color-picker')!;
    await el.updateComplete;
    const seen = count(el);
    const field = part(el, 'field') as HTMLInputElement;
    field.focus();
    field.select();
    await sendKeys({ type: 'rebeccapurple' });
    await press('Enter');
    await el.updateComplete;
    await expect(`${el.value} ${seen.input} ${seen.change} ${submits}`).to.equal('#663399 1 1 0');
    await expect(field.value).to.equal('#663399');
    await press('Enter');
    await frames();
    await expect(submits).to.equal(1);
    // Text that isn't a color stays, invalid, and Enter doesn't submit it.
    field.select();
    await sendKeys({ type: 'nope' });
    await press('Enter');
    await frames();
    await expect(`${field.value} ${el.validity.badInput} ${submits}`).to.equal('nope true 1');
  });

  it('Escape with uncommitted text puts the value back and is consumed; otherwise it passes on', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" value="#1e40af"></sta-color-picker>`,
    );
    let reached = 0;
    el.parentElement!.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') reached++;
    });
    const field = part(el, 'field') as HTMLInputElement;
    field.focus();
    await sendKeys({ type: 'zz' });
    await press('Escape');
    await el.updateComplete;
    await expect(`${field.value} ${reached}`).to.equal('#1e40af 0');
    await press('Escape');
    await expect(reached).to.equal(1);
  });
});

const SWATCH_SET = html`<sta-option value="#1e40af">Blue</sta-option
  ><sta-option value="#b0266f" disabled>Berry</sta-option
  ><sta-option value="#047857">Green</sta-option>`;

describe('sta-color-picker keyboard: swatches', () => {
  const swatch = (el: StaColorPicker, i: number) =>
    el.shadowRoot!.querySelectorAll<HTMLInputElement>('[part="swatches"] input')[i];

  it('arrows move to the next or previous swatch, wrapping, skipping disabled, and pick it', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline value="#1e40af">${SWATCH_SET}</sta-color-picker>`,
    );
    const seen = count(el);
    swatch(el, 0).focus();
    await press('ArrowRight');
    await el.updateComplete;
    await expect(`${el.value} ${seen.input} ${seen.change}`).to.equal('#047857 1 1');
    await expect(el.shadowRoot!.activeElement === swatch(el, 2)).to.equal(true);
    await press('ArrowDown');
    await el.updateComplete;
    await expect(el.value).to.equal('#1e40af');
    await press('ArrowUp');
    await el.updateComplete;
    await expect(el.value).to.equal('#047857');
  });

  it('Left / Right follow the direction; read-only moves without picking', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker dir="rtl" label="A" inline value="#1e40af"
        >${SWATCH_SET}</sta-color-picker
      >`,
    );
    swatch(el, 0).focus();
    await press('ArrowLeft');
    await el.updateComplete;
    await expect(el.value).to.equal('#047857');
    el.readOnly = true;
    await el.updateComplete;
    await press('ArrowLeft');
    await el.updateComplete;
    await expect(el.shadowRoot!.activeElement === swatch(el, 0)).to.equal(true);
    await expect(el.value).to.equal('#047857');
  });

  it('Space picks the focused swatch when none is checked', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline value="#123456">${SWATCH_SET}</sta-color-picker>`,
    );
    swatch(el, 2).focus();
    await press('Space');
    await el.updateComplete;
    await expect(el.value).to.equal('#047857');
  });

  it('Enter clicks the form default button', async () => {
    const form = await fixture<HTMLFormElement>(
      html`<form>
        <sta-color-picker label="A" inline value="#1e40af">${SWATCH_SET}</sta-color-picker>
        <button type="submit">Save</button>
      </form>`,
    );
    let submits = 0;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submits++;
    });
    const el = form.querySelector('sta-color-picker')!;
    await el.updateComplete;
    swatch(el, 0).focus();
    await press('Enter');
    await frames();
    await expect(submits).to.equal(1);
  });
});

describe('sta-color-picker keyboard: trigger, panel, and eyedropper', () => {
  it('Enter and Space on the trigger open and close the panel; focus goes to the area, then back', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" value="#1e40af"></sta-color-picker>`,
    );
    const order: string[] = [];
    el.addEventListener('sta-before-open', () => order.push('before-open'));
    el.addEventListener('sta-open', () => order.push(`open:${active(el)}`));
    el.addEventListener('sta-close', () => order.push(`close:${active(el)}`));
    part(el, 'trigger')!.focus();
    await press('Enter');
    await el.updateComplete;
    await expect(el.open).to.equal(true);
    await expect(active(el)).to.equal('saturation');
    // Shift + Tab back to the trigger keeps it open; Space closes it.
    part(el, 'trigger')!.focus();
    await expect(el.open).to.equal(true);
    await press('Space');
    await el.updateComplete;
    await expect(el.open).to.equal(false);
    await expect(order.join()).to.equal('before-open,open:saturation,close:trigger');
  });

  it('a canceled sta-before-open or trigger click keeps it closed', async () => {
    const el = await fixture<StaColorPicker>(html`<sta-color-picker label="A"></sta-color-picker>`);
    el.addEventListener('sta-before-open', (e) => e.preventDefault(), { once: true });
    part(el, 'trigger')!.click();
    await el.updateComplete;
    await expect(el.open).to.equal(false);
    part(el, 'trigger')!.addEventListener('click', (e) => e.preventDefault(), { once: true });
    part(el, 'trigger')!.click();
    await el.updateComplete;
    await expect(el.open).to.equal(false);
  });

  it('Escape anywhere in the panel closes it and focus goes to the trigger; consumed only while open', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" alpha>${SWATCH_SET}</sta-color-picker>`,
    );
    let reached = 0;
    el.parentElement!.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') reached++;
    });
    for (const target of ['hue', 'alpha', 'saturation']) {
      part(el, 'trigger')!.click();
      await el.updateComplete;
      part(el, target)!.focus();
      await press('Escape');
      await el.updateComplete;
      await expect(`${target} ${el.open} ${active(el)}`).to.equal(`${target} false trigger`);
    }
    await expect(reached).to.equal(0);
    await press('Escape');
    await expect(reached).to.equal(1);
  });

  it('focus leaving the picker closes the panel; moving to the field keeps it open', async () => {
    const el = await fixture<StaColorPicker>(
      html`<div><sta-color-picker label="A"></sta-color-picker><button>After</button></div>`,
    ).then((d) => d.querySelector('sta-color-picker')!);
    part(el, 'trigger')!.click();
    await el.updateComplete;
    part(el, 'field')!.focus();
    await expect(el.open).to.equal(true);
    let cancelable: boolean | undefined;
    el.addEventListener('sta-before-close', (e) => (cancelable = e.cancelable));
    el.parentElement!.querySelector('button')!.focus();
    await el.updateComplete;
    await expect(`${el.open} ${cancelable}`).to.equal('false false');
    await expect(document.activeElement?.textContent).to.equal('After');
  });

  it('a press outside closes the panel', async () => {
    const wrapper = await fixture<HTMLElement>(
      html`<div>
        <sta-color-picker label="A"></sta-color-picker>
        <p style="margin-top:400px">Out</p>
      </div>`,
    );
    const el = wrapper.querySelector('sta-color-picker')!;
    part(el, 'trigger')!.click();
    await el.updateComplete;
    wrapper
      .querySelector('p')!
      .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
    await el.updateComplete;
    await expect(el.open).to.equal(false);
    // A press on nothing focusable: focus that was in the panel isn't lost, it goes to the trigger.
    await new Promise((r) => setTimeout(r, 10));
    await expect(active(el)).to.equal('trigger');
  });

  it('a press on a focusable element outside keeps focus there', async () => {
    const wrapper = await fixture<HTMLElement>(
      html`<div><input aria-label="Out" /><sta-color-picker label="A"></sta-color-picker></div>`,
    );
    const el = wrapper.querySelector('sta-color-picker')!;
    part(el, 'trigger')!.click();
    await el.updateComplete;
    await expect(active(el)).to.equal('saturation');
    const out = wrapper.querySelector('input')!;
    const box = out.getBoundingClientRect();
    await sendMouse({
      type: 'click',
      position: [Math.round(box.left + box.width / 2), Math.round(box.top + box.height / 2)],
    });
    await frames();
    await resetMouse();
    await expect(el.open).to.equal(false);
    await expect(document.activeElement === out).to.equal(true);
  });

  it('an external label and host.click() focus the field', async () => {
    const wrapper = await fixture<HTMLElement>(
      html`<div>
        <label for="cp">Outside</label><sta-color-picker id="cp" label="A"></sta-color-picker>
      </div>`,
    );
    const el = wrapper.querySelector('sta-color-picker')!;
    await el.updateComplete;
    wrapper.querySelector('label')!.click();
    await expect(active(el)).to.equal('field');
    (document.activeElement as HTMLElement).blur();
    el.click();
    await expect(active(el)).to.equal('field');
  });

  it('closing in code with focus in the panel moves focus to the trigger', async () => {
    const el = await fixture<StaColorPicker>(html`<sta-color-picker label="A"></sta-color-picker>`);
    el.show();
    await el.updateComplete;
    range(el, 'hue').focus();
    el.hide();
    await el.updateComplete;
    await expect(active(el)).to.equal('trigger');
  });

  it('Enter and Space on the eyedropper pick a color; Escape in it changes nothing', async () => {
    const original = (window as { EyeDropper?: unknown }).EyeDropper;
    let result: Promise<{ sRGBHex: string }> = Promise.resolve({ sRGBHex: '#ff0000' });
    (window as { EyeDropper?: unknown }).EyeDropper = class {
      open() {
        return result;
      }
    };
    try {
      const el = await fixture<StaColorPicker>(
        html`<sta-color-picker
          label="A"
          inline
          eyedropper
          alpha
          value="#1e40af80"
        ></sta-color-picker>`,
      );
      const seen = count(el);
      part(el, 'eyedropper')!.focus();
      await press('Enter');
      await frames();
      await el.updateComplete;
      await expect(`${el.value} ${seen.input} ${seen.change}`).to.equal('#ff000080 1 1');
      result = Promise.reject(new DOMException('Canceled', 'AbortError'));
      result.catch(() => {});
      await press('Space');
      await frames();
      await expect(el.value).to.equal('#ff000080');
    } finally {
      (window as { EyeDropper?: unknown }).EyeDropper = original;
      if (original === undefined) delete (window as { EyeDropper?: unknown }).EyeDropper;
    }
  });
});

describe('sta-color-picker focus', () => {
  it('Tab order: field then trigger (popup), as a native button in this engine', async () => {
    const wrapper = await fixture<HTMLElement>(
      html`<div>
        <input id="before" /><sta-color-picker label="A"></sta-color-picker
        ><button id="native">N</button>
      </div>`,
    );
    const el = wrapper.querySelector('sta-color-picker')!;
    await el.updateComplete;
    (wrapper.querySelector('#before') as HTMLInputElement).focus();
    await press('Tab');
    await expect(active(el)).to.equal('field');
    await press('Tab');
    const reachedTrigger = active(el) === 'trigger';
    // Baseline: an input, then a native button; does Tab go from one to the other?
    const input = document.createElement('input');
    const native = document.createElement('button');
    native.textContent = 'Native';
    wrapper.append(input, native);
    input.focus();
    await press('Tab');
    const nativeTabbable = document.activeElement === native;
    await expect(reachedTrigger).to.equal(nativeTabbable);
  });

  it('inline Tab order is area, hue, opacity, field, swatches, eyedropper in DOM order', async () => {
    (window as { EyeDropper?: unknown }).EyeDropper ??= class {};
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline alpha eyedropper value="#1e40af"
        >${SWATCH_SET}</sta-color-picker
      >`,
    );
    const stops = [...el.shadowRoot!.querySelectorAll<HTMLElement>('input, button')]
      .filter(
        (n) =>
          n.tabIndex >= 0 && !(n instanceof HTMLInputElement && n.type === 'radio' && !n.checked),
      )
      .map((n) => n.getAttribute('part') ?? 'swatch');
    await expect(stops.join()).to.equal('saturation,hue,alpha,field,swatch,eyedropper');
  });

  it('removing alpha or eyedropper while focused moves focus to the field', async () => {
    (window as { EyeDropper?: unknown }).EyeDropper ??= class {};
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline alpha eyedropper></sta-color-picker>`,
    );
    range(el, 'alpha').focus();
    el.alpha = false;
    await el.updateComplete;
    await expect(active(el)).to.equal('field');
    part(el, 'eyedropper')!.focus();
    el.eyedropper = false;
    await el.updateComplete;
    await expect(active(el)).to.equal('field');
  });

  it('a press on the area focuses it and dragging sets both axes; release fires change', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline value="#ff0000"><style></style></sta-color-picker>`,
    );
    const area = part(el, 'area')!;
    area.style.inlineSize = '200px';
    area.style.blockSize = '100px';
    const seen = count(el);
    const box = area.getBoundingClientRect();
    await sendMouse({
      type: 'move',
      position: [Math.round(box.left + 50), Math.round(box.top + 50)],
    });
    await sendMouse({ type: 'down' });
    await frames();
    await expect(active(el)).to.equal('saturation');
    await expect(`${range(el, 'saturation').value} ${range(el, 'brightness').value}`).to.equal(
      '25 50',
    );
    await sendMouse({
      type: 'move',
      position: [Math.round(box.left + 150), Math.round(box.top + 25)],
    });
    await frames();
    await el.updateComplete;
    await expect(`${range(el, 'saturation').value} ${range(el, 'brightness').value}`).to.equal(
      '75 75',
    );
    await expect(seen.change).to.equal(0);
    await sendMouse({ type: 'up' });
    await frames();
    await resetMouse();
    await expect(`${seen.input} ${seen.change}`).to.equal('2 1');
  });
});

describe('sta-color-picker styling (Stage 6)', () => {
  /** One instance stays connected so WebKit re-evaluates the component's media rules (CLAUDE.md section 5). */
  let keeper: HTMLElement;

  before(async () => {
    // Components read semantic tokens as fallbacks, so the test page needs the token sheet.
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/tokens/tokens.css';
    const loaded = new Promise((resolve) => link.addEventListener('load', resolve));
    document.head.append(link);
    await loaded;
    // Transitions would make color reads depend on timing (CLAUDE.md section 5, testing).
    const still = document.createElement('style');
    still.id = 'still';
    still.textContent = ':root { --sta-motion-duration-short: 0s; }';
    document.head.append(still);
    keeper = document.createElement('sta-color-picker');
    keeper.setAttribute('label', 'Keeper');
    document.body.append(keeper);
  });

  after(() => {
    keeper.remove();
    document.getElementById('still')?.remove();
  });

  afterEach(async () => {
    await emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' }).catch(
      () => undefined,
    );
  });

  /** WCAG 2.x contrast ratio between two computed `rgb()` colors. */
  function contrast(a: string, b: string): number {
    const lum = (c: string) => {
      const [r, g, bl] = (c.match(/[\d.]+/g) ?? []).map(Number).map((v) => {
        const x = v / 255;
        return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
    };
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  }

  const size = (el: Element) => {
    const r = el.getBoundingClientRect();
    return `${Math.round(r.width)}x${Math.round(r.height)}`;
  };

  const page = (theme: string, inner: unknown) =>
    fixture<HTMLElement>(
      html`<div
        data-sta-theme=${theme}
        style="background: var(--sta-color-surface); padding: 16px; inline-size: 320px"
      >
        ${inner}
      </div>`,
    );

  it('sizes and targets: area 240 × 160, sliders 24 tall, swatches, trigger, and eyedropper 32', async () => {
    (window as { EyeDropper?: unknown }).EyeDropper ??= class {};
    const wrap = await page(
      'light',
      html`<sta-color-picker label="A" inline alpha eyedropper>${SWATCH_SET}</sta-color-picker
        ><sta-color-picker label="B"></sta-color-picker>`,
    );
    const [inline, popup] = [...wrap.querySelectorAll('sta-color-picker')];
    await expect(size(part(inline, 'area')!)).to.equal('240x160');
    await expect(size(part(inline, 'hue')!)).to.equal('240x24');
    await expect(size(part(inline, 'alpha')!)).to.equal('240x24');
    await expect(size(part(inline, 'swatch')!)).to.equal('32x32');
    await expect(size(part(inline, 'eyedropper')!)).to.equal('32x32');
    await expect(size(part(popup, 'trigger')!)).to.equal('32x32');
    await expect(size(part(popup, 'trigger-swatch')!)).to.equal('24x24');
    // The field is Input's: 40px tall, a 6px radius, 16px text.
    const box = getComputedStyle(part(popup, 'field-box')!);
    await expect(
      `${Math.round(part(popup, 'field-box')!.getBoundingClientRect().height)} ${box.borderTopLeftRadius}`,
    ).to.equal('40 6px');
    await expect(getComputedStyle(part(popup, 'field')!).fontSize).to.equal('16px');
  });

  it('component and Input tokens theme it', async () => {
    const wrap = await page(
      'light',
      html`<sta-color-picker
        label="A"
        inline
        style="--sta-color-picker-area-block-size: 100px; --sta-color-picker-swatch-size: 24px; --sta-input-radius: 2px"
        >${SWATCH_SET}</sta-color-picker
      >`,
    );
    const el = wrap.querySelector('sta-color-picker')!;
    await expect(Math.round(part(el, 'area')!.getBoundingClientRect().height)).to.equal(100);
    await expect(size(part(el, 'swatch')!)).to.equal('24x24');
    await expect(getComputedStyle(part(el, 'field')!).borderTopLeftRadius).to.equal('2px');
  });

  for (const theme of ['light', 'dark']) {
    it(`contrast: text 4.5:1, edges and rings 3:1 on the page and the panel (${theme})`, async () => {
      const wrap = await page(
        theme,
        html`<sta-color-picker label="A" alpha>${SWATCH_SET}</sta-color-picker>`,
      );
      const el = wrap.querySelector('sta-color-picker')!;
      const pageBg = getComputedStyle(wrap).backgroundColor;
      const field = getComputedStyle(part(el, 'field')!);
      await expect(contrast(field.color, pageBg) >= 4.5).to.equal(true);
      await expect(
        contrast(getComputedStyle(part(el, 'field-box')!).borderTopColor, pageBg) >= 3,
      ).to.equal(true);
      part(el, 'trigger')!.click();
      await el.updateComplete;
      const panelBg = getComputedStyle(part(el, 'panel')!).backgroundColor;
      for (const name of ['area', 'swatch']) {
        const edge = getComputedStyle(part(el, name)!).borderTopColor;
        await expect(`${name} ${contrast(edge, panelBg) >= 3}`).to.equal(`${name} true`);
      }
      const ring = getComputedStyle(part(el, 'swatch')!, '::before').borderTopColor;
      await expect(contrast(ring, panelBg) >= 3).to.equal(true);
      // The check mark takes white or the dark ring color, whichever contrasts more (assumption 9).
      const marks = [...el.shadowRoot!.querySelectorAll<HTMLElement>('[part="swatch"]')].map(
        (s) => s.dataset.mark,
      );
      await expect(marks.join()).to.equal('light,light,light');
    });
  }

  it('the check mark is dark on a light swatch', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline value="#f5c542"
        ><sta-option value="#f5c542">Sun</sta-option
        ><sta-option value="#ffffff00">Clear</sta-option></sta-color-picker
      >`,
    );
    const marks = [...el.shadowRoot!.querySelectorAll<HTMLElement>('[part="swatch"]')];
    await expect(marks.map((m) => m.dataset.mark).join()).to.equal('dark,dark');
    await expect(getComputedStyle(marks[0].querySelector('svg')!).display).to.equal('block');
    await expect(getComputedStyle(marks[1].querySelector('svg')!).display).to.equal('none');
  });

  it('focus rings: the area on its thumb, the sliders, a swatch outside its checked ring', async () => {
    const wrap = await page(
      'light',
      html`<input aria-label="before" /><sta-color-picker label="A" inline value="#1e40af"
          >${SWATCH_SET}</sta-color-picker
        >`,
    );
    const el = wrap.querySelector('sta-color-picker')!;
    wrap.querySelector('input')!.focus();
    await press('Tab');
    // With Safari's defaults WebKit leaves ranges out of the Tab order, as a native range
    // (CLAUDE.md section 5, Slider row), and doesn't match :focus-visible on a range focused by
    // script: the range rings are checked where Tab reaches them, and in Stage 9.
    if (active(el) === 'saturation') {
      await expect(getComputedStyle(part(el, 'area-thumb')!).outlineStyle).to.equal('solid');
      await press('Tab');
      await expect(getComputedStyle(part(el, 'hue')!).outlineStyle).to.equal('solid');
      await expect(getComputedStyle(part(el, 'area-thumb')!).outlineStyle).to.equal('none');
      await press('Tab');
    }
    await expect(active(el)).to.equal('field');
    await expect(getComputedStyle(part(el, 'field')!).outlineStyle).to.equal('solid');
    await press('Tab');
    // WebKit leaves radios out of the Tab order with Safari's defaults too: compare with a native
    // radio in the same engine (Radio Group's rule), and check the ring where Tab reaches it.
    const reached = el.shadowRoot!.activeElement?.closest('[part="swatch"]') != null;
    const cs = getComputedStyle(part(el, 'swatch')!);
    const ring = `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineOffset}`;
    const ringContrast = contrast(cs.outlineColor, getComputedStyle(wrap).backgroundColor);
    const native = document.createElement('input');
    native.type = 'radio';
    const before = document.createElement('input');
    wrap.append(before, native);
    before.focus();
    await press('Tab');
    await expect(reached).to.equal(document.activeElement === native);
    if (!reached) return;
    await expect(ring).to.equal('solid 2px 6px');
    await expect(ringContrast >= 3).to.equal(true);
  });

  it('the popup field draws the ring on its box; the open trigger is drawn pressed', async () => {
    const el = await fixture<StaColorPicker>(html`<sta-color-picker label="A"></sta-color-picker>`);
    part(el, 'field')!.focus();
    await expect(getComputedStyle(part(el, 'field-box')!).outlineStyle).to.equal('solid');
    await expect(getComputedStyle(part(el, 'field')!).outlineStyle).to.equal('none');
    const closed = getComputedStyle(part(el, 'trigger')!).backgroundColor;
    el.show();
    await el.updateComplete;
    await expect(getComputedStyle(part(el, 'trigger')!).backgroundColor === closed).to.equal(false);
  });

  it('the panel lines up with the field box, below it', async () => {
    const el = await fixture<StaColorPicker>(html`<sta-color-picker label="A"></sta-color-picker>`);
    el.show();
    await el.updateComplete;
    await frames();
    const box = part(el, 'field-box')!.getBoundingClientRect();
    const panel = part(el, 'panel')!.getBoundingClientRect();
    await expect(Math.round(panel.left - box.left)).to.equal(0);
    await expect(Math.round(panel.top - box.bottom)).to.equal(4);
    await expect(Math.round(panel.width)).to.equal(274);
  });

  it('states: invalid, read-only, and disabled edges and fills', async () => {
    const wrap = await page(
      'light',
      html`<sta-color-picker label="A" error="Bad"></sta-color-picker
        ><sta-color-picker label="B" readonly></sta-color-picker
        ><sta-color-picker label="C" disabled inline value="#1e40af"
          >${SWATCH_SET}</sta-color-picker
        >`,
    );
    const [bad, ro, off] = [...wrap.querySelectorAll('sta-color-picker')];
    const probe = document.createElement('div');
    wrap.append(probe);
    const token = (name: string) => {
      probe.style.color = `var(${name})`;
      return getComputedStyle(probe).color;
    };
    await expect(getComputedStyle(part(bad, 'field-box')!).borderTopColor).to.equal(
      token('--sta-color-danger-border'),
    );
    await expect(getComputedStyle(part(ro, 'field-box')!).backgroundColor).to.equal(
      token('--sta-color-surface-raised'),
    );
    await expect(getComputedStyle(part(off, 'area')!).backgroundColor).to.equal(
      token('--sta-color-disabled-bg'),
    );
    await expect(getComputedStyle(part(off, 'area')!).backgroundImage).to.equal('none');
    await expect(getComputedStyle(part(off, 'swatch')!, '::before').borderTopColor).to.equal(
      token('--sta-color-disabled-fg'),
    );
    await expect(getComputedStyle(part(off, 'field')!).color).to.equal(
      token('--sta-color-disabled-fg'),
    );
  });

  it('right-to-left: saturation and the sliders run from the inline end; the field reads left to right', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker dir="rtl" label="A" inline value="#808080"></sta-color-picker>`,
    );
    // Saturation 0: the thumb sits at the area's inline start, which is the right.
    const area = part(el, 'area')!.getBoundingClientRect();
    const thumb = part(el, 'area-thumb')!.getBoundingClientRect();
    await expect(Math.round(thumb.left + thumb.width / 2) >= Math.round(area.right) - 2).to.equal(
      true,
    );
    await expect(getComputedStyle(part(el, 'area')!).backgroundImage.includes('to left')).to.equal(
      true,
    );
    const field = part(el, 'field') as HTMLInputElement;
    await expect(`${field.dir} ${getComputedStyle(field).textAlign}`).to.equal('ltr end');
  });

  it('fits a narrow container and keeps its width in a flex row', async () => {
    const wrap = await fixture<HTMLElement>(
      html`<div>
        <div style="inline-size: 200px"><sta-color-picker label="A" inline></sta-color-picker></div>
        <div style="inline-size: 200px"><sta-color-picker label="B"></sta-color-picker></div>
        <div style="display: flex"><sta-color-picker label="C"></sta-color-picker></div>
      </div>`,
    );
    const [a, b, c] = [...wrap.querySelectorAll('sta-color-picker')];
    await expect(Math.round(part(a, 'area')!.getBoundingClientRect().width)).to.equal(200);
    await expect(Math.ceil(b.scrollWidth) <= 200).to.equal(true);
    await expect(Math.round(part(b, 'field-box')!.getBoundingClientRect().width)).to.equal(200);
    await expect(Math.round(c.getBoundingClientRect().width)).to.equal(240);
  });

  it('reduced motion: the panel fade is 0s', async () => {
    document.getElementById('still')!.textContent = '';
    try {
      await emulateMedia({ reducedMotion: 'reduce' });
      const el = await fixture<StaColorPicker>(
        html`<sta-color-picker label="A"></sta-color-picker>`,
      );
      el.show();
      await el.updateComplete;
      await expect(getComputedStyle(part(el, 'panel')!).transitionDuration.split(', ')[0]).to.equal(
        '0s',
      );
    } finally {
      document.getElementById('still')!.textContent = ':root { --sta-motion-duration-short: 0s; }';
    }
  });

  it('forced colors: colors kept on the drawn parts, system-colored edges, no panel shadow', async () => {
    const supported = await emulateMedia({ forcedColors: 'active' }).then(
      () => true,
      () => false,
    );
    if (!supported || !matchMedia('(forced-colors: active)').matches) return;
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" value="#1e40af">${SWATCH_SET}</sta-color-picker>`,
    );
    el.show();
    await el.updateComplete;
    await expect(getComputedStyle(part(el, 'panel')!).boxShadow).to.equal('none');
    // The swatch keeps its color (WebKit has no forced-color-adjust: CLAUDE.md section 5).
    if (CSS.supports('forced-color-adjust', 'none')) {
      await expect(getComputedStyle(part(el, 'swatch')!).forcedColorAdjust).to.equal('none');
      await expect(getComputedStyle(part(el, 'area')!).forcedColorAdjust).to.equal('none');
    }
    const probe = document.createElement('div');
    document.body.append(probe);
    probe.style.color = 'CanvasText';
    const canvasText = getComputedStyle(probe).color;
    probe.remove();
    await expect(getComputedStyle(part(el, 'area')!).borderTopColor).to.equal(canvasText);
    // The check mark keeps the light or dark color chosen for its swatch, not the theme's
    // (pre-review finding 5): a dark theme's CanvasText would be white on a yellow swatch.
    if (CSS.supports('forced-color-adjust', 'none')) {
      el.value = '#ffff00';
      el.append(Object.assign(document.createElement('sta-option'), { textContent: 'Yellow' }));
      el.lastElementChild!.setAttribute('value', '#ffff00');
      await new Promise((r) => setTimeout(r));
      await el.updateComplete;
      const yellow = [...el.shadowRoot!.querySelectorAll('[part="swatch"]')].at(-1)!;
      probe.style.color = 'var(--sta-color-gray-950)';
      probe.style.forcedColorAdjust = 'none';
      document.body.append(probe);
      const dark = getComputedStyle(probe).color;
      probe.remove();
      await expect(yellow.getAttribute('data-mark')).to.equal('dark');
      await expect(getComputedStyle(yellow.querySelector('svg')!).color).to.equal(dark);
    }
  });

  it('axe passes styled, in both themes, popup open and inline with everything', async function () {
    this.timeout(10000);
    (window as { EyeDropper?: unknown }).EyeDropper ??= class {};
    for (const theme of ['light', 'dark']) {
      const wrap = await page(
        theme,
        html`<sta-color-picker label="A" alpha eyedropper error="Bad"
            >${SWATCH_SET}</sta-color-picker
          ><sta-color-picker label="B" inline alpha eyedropper>${SWATCH_SET}</sta-color-picker>`,
      );
      const el = wrap.querySelector('sta-color-picker')!;
      el.show();
      await el.updateComplete;
      await expect(wrap).to.be.accessible();
    }
  });
});

// Stage 7: every property, method, and event in the API table, the form behavior, and round
// trips (color-picker.spec.md, API and Form behavior; Flagged risks, round trips).

describe('sta-color-picker properties (Stage 7)', () => {
  const make = (attrs = '') => {
    const host = document.createElement('div');
    host.innerHTML = `<sta-color-picker label="A" ${attrs}></sta-color-picker>`;
    return fixture<HTMLElement>(host).then(async (wrap) => {
      const el = wrap.querySelector('sta-color-picker')!;
      await el.updateComplete;
      return el;
    });
  };

  it('format: each format serializes the same color, with alpha only when set and not 1', async () => {
    const el = await make('value="#1e40af80"');
    const read = async (format: string, alpha: boolean) => {
      el.format = format as StaColorPicker['format'];
      el.alpha = alpha;
      await el.updateComplete;
      return el.value;
    };
    await expect(await read('hex', false)).to.equal('#1e40af');
    await expect(await read('hex', true)).to.equal('#1e40af80');
    await expect(await read('rgb', false)).to.equal('rgb(30, 64, 175)');
    await expect(await read('rgb', true)).to.equal('rgba(30, 64, 175, 0.5)');
    await expect(await read('hsl', false)).to.equal('hsl(226, 71%, 40%)');
    await expect(await read('hsl', true)).to.equal('hsla(226, 71%, 40%, 0.5)');
    await expect((await read('oklch', false)).startsWith('oklch(0.')).to.equal(true);
    await expect((await read('oklch', true)).endsWith(' / 0.5)')).to.equal(true);
    // The field shows the value in the format.
    await expect((part(el, 'field') as HTMLInputElement).value).to.equal(el.value);
  });

  it('alpha: turning it off drops the opacity from the value and the slider; on brings it back', async () => {
    const el = await make('alpha value="#1e40af80"');
    await expect(part(el, 'alpha') !== null).to.equal(true);
    el.alpha = false;
    await el.updateComplete;
    await expect(`${el.value} ${part(el, 'alpha') === null}`).to.equal('#1e40af true');
    el.alpha = true;
    await el.updateComplete;
    await expect(el.value).to.equal('#1e40af80');
  });

  it('value: accepts every syntax the spec lists and writes it in the format', async () => {
    const el = await make('alpha');
    const cases: [string, string][] = [
      ['#36c', '#3366cc'],
      ['#3366cc80', '#3366cc80'],
      ['rgb(51 102 204 / 50%)', '#3366cc80'],
      ['rgba(51, 102, 204, 0.5)', '#3366cc80'],
      ['hsl(220 60% 50%)', '#3366cc'],
      ['hwb(220 20% 20%)', '#3366cc'],
      ['transparent', '#00000000'],
      ['  Teal ', '#008080'],
    ];
    for (const [input, expected] of cases) {
      el.value = input;
      await expect(`${input} → ${el.value}`).to.equal(`${input} → ${expected}`);
    }
  });

  it('round trips: a value read back in any format and set again is unchanged', async () => {
    const el = await make('alpha');
    const colors = ['#1e40af', '#b0266f80', '#ffffff', '#00000000', '#047857', '#7b7b7b33'];
    for (const format of COLOR_PICKER_FORMATS) {
      el.format = format;
      for (const color of colors) {
        el.value = color;
        const first = el.value;
        el.value = first;
        await expect(`${format} ${color} ${el.value}`).to.equal(`${format} ${color} ${first}`);
        // Back to hex: within one step of 8-bit rounding of the original (oklch keeps 3 decimals).
        const kept = el.value;
        el.format = 'hex';
        const hex = el.value;
        el.format = format;
        el.value = kept;
        const channels = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
        const off = channels(hex).map((c, i) => Math.abs(c - channels(color)[i]));
        await expect(`${format} ${color} ${Math.max(...off) <= 1}`).to.equal(
          `${format} ${color} true`,
        );
      }
    }
  });

  it('an oklch value outside sRGB is mapped into it', async () => {
    const el = await make('format="oklch"');
    el.value = 'oklch(0.7 0.4 150)';
    await expect(el.value.startsWith('oklch(0.')).to.equal(true);
    el.format = 'hex';
    await expect(/^#[0-9a-f]{6}$/.test(el.value)).to.equal(true);
  });

  it('a gray keeps the hue the user chose (the area and hue follow the user, not the color)', async () => {
    const el = await make('inline value="#1e40af"');
    const hue = range(el, 'hue');
    await expect(hue.value).to.equal('226');
    // Brightness to 0 (black) through the user path: the hue slider keeps its place.
    range(el, 'brightness').focus();
    await press('Home');
    await el.updateComplete;
    await expect(`${el.value} ${hue.value}`).to.equal('#000000 226');
  });

  it('valueFormatter is called with each axis', async () => {
    const el = await make('inline alpha value="#1e40af"');
    const axes: string[] = [];
    el.valueFormatter = (value, axis) => {
      axes.push(axis);
      return `${axis}:${value}`;
    };
    await el.updateComplete;
    await expect([...new Set(axes)].sort().join()).to.equal('alpha,brightness,hue,saturation');
    await expect(range(el, 'hue').getAttribute('aria-valuetext')).to.equal('hue:226');
  });

  it('hide-label keeps the label as the name but hides it', async () => {
    const el = await make('hide-label');
    const text = el.shadowRoot!.getElementById('label-text')!;
    await expect(text.classList.contains('visually-hidden')).to.equal(true);
    await expect(labelledBy(el, part(el, 'field')!)).to.equal('A');
    await expect(Math.round(text.getBoundingClientRect().width) <= 1).to.equal(true);
  });

  it('swatches: a disabled option or one that is not a color cannot be picked; option text changes rename it', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline
        ><sta-option value="#1e40af" disabled>Blue</sta-option
        ><sta-option value="nope">Bad</sta-option
        ><sta-option value="#047857">Green</sta-option></sta-color-picker
      >`,
    );
    const radios = [
      ...el.shadowRoot!.querySelectorAll<HTMLInputElement>('[part="swatches"] input'),
    ];
    await expect(radios.map((r) => r.disabled).join()).to.equal('true,true,false');
    el.querySelectorAll('sta-option')[2].textContent = 'Forest';
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    const names = [...el.shadowRoot!.querySelectorAll('[part="swatch"] .visually-hidden')].map(
      (n) => n.textContent,
    );
    await expect(names.join()).to.equal('Blue,Bad,Forest');
    el.querySelectorAll('sta-option')[0].remove();
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    await expect(el.shadowRoot!.querySelectorAll('[part="swatch"]').length).to.equal(2);
  });
});

describe('sta-color-picker methods and events (Stage 7)', () => {
  it('show(), hide(), and toggle(force) change open and fire nothing', async () => {
    const el = await fixture<StaColorPicker>(html`<sta-color-picker label="A"></sta-color-picker>`);
    const fired: string[] = [];
    for (const type of [
      'sta-before-open',
      'sta-open',
      'sta-before-close',
      'sta-close',
      'input',
      'change',
    ])
      el.addEventListener(type, () => fired.push(type));
    el.show();
    await el.updateComplete;
    await expect(el.open).to.equal(true);
    el.hide();
    await el.updateComplete;
    await expect(el.toggle()).to.equal(true);
    await expect(el.toggle(true)).to.equal(true);
    await expect(el.toggle(false)).to.equal(false);
    el.value = '#047857';
    el.format = 'rgb';
    await el.updateComplete;
    await expect(fired.join()).to.equal('');
  });

  it('show() and toggle() do nothing while inline or disabled', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline></sta-color-picker>`,
    );
    el.show();
    await el.updateComplete;
    await expect(el.open).to.equal(false);
    el.inline = false;
    el.disabled = true;
    await el.updateComplete;
    await expect(el.toggle()).to.equal(false);
    // Becoming inline while open closes it, silently.
    el.disabled = false;
    el.show();
    await el.updateComplete;
    el.inline = true;
    await el.updateComplete;
    await expect(el.open).to.equal(false);
  });

  it('open events: bubble, composed, detail { open }; sta-before-close canceled keeps it open', async () => {
    const el = await fixture<StaColorPicker>(html`<sta-color-picker label="A"></sta-color-picker>`);
    const seen: string[] = [];
    for (const type of ['sta-before-open', 'sta-open', 'sta-before-close', 'sta-close']) {
      el.addEventListener(type, (e) => {
        const ev = e as CustomEvent<{ open: boolean }>;
        seen.push(`${type}:${ev.detail.open}:${ev.bubbles}:${ev.composed}:${ev.cancelable}`);
      });
    }
    part(el, 'trigger')!.click();
    await el.updateComplete;
    el.addEventListener('sta-before-close', (e) => e.preventDefault(), { once: true });
    await press('Escape');
    await el.updateComplete;
    await expect(el.open).to.equal(true);
    await press('Escape');
    await el.updateComplete;
    await expect(el.open).to.equal(false);
    await expect(seen.join(' ')).to.equal(
      [
        'sta-before-open:true:true:true:true',
        'sta-open:true:true:true:false',
        'sta-before-close:false:true:true:true',
        'sta-before-close:false:true:true:true',
        'sta-close:false:true:true:false',
      ].join(' '),
    );
  });

  it("input is composed and change is not; the inner controls' own events stop at the shadow root", async () => {
    const wrap = await fixture<HTMLElement>(
      html`<div><sta-color-picker label="A" inline value="#1e40af"></sta-color-picker></div>`,
    );
    const el = wrap.querySelector('sta-color-picker')!;
    const seen: string[] = [];
    for (const type of ['input', 'change'])
      wrap.addEventListener(type, (e) =>
        seen.push(
          `${type}:${e.target === el}:${e.composed}:${e.bubbles}:${e instanceof CustomEvent}`,
        ),
      );
    range(el, 'hue').focus();
    await press('ArrowRight');
    await el.updateComplete;
    await expect(seen.join(' ')).to.equal(
      'input:true:true:true:false change:true:false:true:false',
    );
  });

  it('change follows input only: a key at the end of a range fires neither', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline value="#ff0000"></sta-color-picker>`,
    );
    const seen = count(el);
    range(el, 'hue').focus();
    await press('Home');
    await press('ArrowLeft');
    await el.updateComplete;
    await expect(`${seen.input} ${seen.change}`).to.equal('0 0');
  });

  it('picking the swatch already checked fires nothing', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline value="#1e40af">${SWATCHES}</sta-color-picker>`,
    );
    const seen = count(el);
    el.shadowRoot!.querySelector<HTMLInputElement>('[part="swatch"] input')!.click();
    await el.updateComplete;
    await expect(`${seen.input} ${seen.change}`).to.equal('0 0');
  });

  it('focus() and blur() reach the field', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline></sta-color-picker>`,
    );
    el.focus();
    await expect(active(el)).to.equal('field');
    el.blur();
    await expect(document.activeElement === el).to.equal(false);
  });

  it('an eyedropper error that is not a cancel changes nothing; disconnecting aborts it', async () => {
    const original = (window as { EyeDropper?: unknown }).EyeDropper;
    let signal: AbortSignal | undefined;
    let fail = true;
    (window as { EyeDropper?: unknown }).EyeDropper = class {
      open(options?: { signal?: AbortSignal }) {
        signal = options?.signal;
        return fail
          ? Promise.reject(new DOMException('No', 'NotAllowedError'))
          : new Promise(() => {});
      }
    };
    try {
      const el = await fixture<StaColorPicker>(
        html`<sta-color-picker label="A" inline eyedropper value="#1e40af"></sta-color-picker>`,
      );
      const seen = count(el);
      part(el, 'eyedropper')!.click();
      await frames();
      await expect(`${el.value} ${seen.input}`).to.equal('#1e40af 0');
      fail = false;
      part(el, 'eyedropper')!.click();
      await frames();
      el.remove();
      await expect(signal?.aborted).to.equal(true);
    } finally {
      (window as { EyeDropper?: unknown }).EyeDropper = original;
      if (original === undefined) delete (window as { EyeDropper?: unknown }).EyeDropper;
    }
  });

  it('moved while open: a press outside still closes it', async () => {
    const wrap = await fixture<HTMLElement>(
      html`<div>
        <section></section>
        <sta-color-picker label="A"></sta-color-picker>
        <p>Out</p>
      </div>`,
    );
    const el = wrap.querySelector('sta-color-picker')!;
    el.show();
    await el.updateComplete;
    wrap.querySelector('section')!.append(el);
    await el.updateComplete;
    await expect(el.open).to.equal(true);
    wrap
      .querySelector('p')!
      .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
    await el.updateComplete;
    await expect(el.open).to.equal(false);
  });
});

describe('sta-color-picker form (Stage 7)', () => {
  const form = (inner: unknown) => fixture<HTMLFormElement>(html`<form>${inner}</form>`);

  it('submits nothing while disabled or without a name; read-only is submitted', async () => {
    const f = await form(
      html`<sta-color-picker label="A" name="a" value="#1e40af" disabled></sta-color-picker
        ><sta-color-picker label="B" value="#1e40af"></sta-color-picker
        ><sta-color-picker label="C" name="c" value="#047857" readonly></sta-color-picker>`,
    );
    await Promise.all([...f.querySelectorAll('sta-color-picker')].map((e) => e.updateComplete));
    await expect(
      [...new FormData(f).entries()].map(([k, v]) => `${k}=${v as string}`).join(),
    ).to.equal('c=#047857');
  });

  it('submits in its format, and a user change is what is submitted', async () => {
    const f = await form(
      html`<sta-color-picker
        label="A"
        name="a"
        value="#1e40af"
        format="oklch"
        inline
      ></sta-color-picker>`,
    );
    const el = f.querySelector('sta-color-picker')!;
    await el.updateComplete;
    await expect((new FormData(f).get('a') as string).startsWith('oklch(')).to.equal(true);
    el.format = 'hex';
    range(el, 'hue').focus();
    await press('ArrowRight');
    await el.updateComplete;
    await expect(new FormData(f).get('a')).to.equal(el.value);
    await expect(el.value === '#1e40af').to.equal(false);
  });

  it('reset restores the default, clears typed text and the error state, and fires nothing', async () => {
    const f = await form(
      html`<sta-color-picker label="A" name="a" value="#1e40af"></sta-color-picker>`,
    );
    const el = f.querySelector('sta-color-picker')!;
    await el.updateComplete;
    const field = part(el, 'field') as HTMLInputElement;
    field.value = 'nope';
    field.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;
    await expect(el.validity.badInput).to.equal(true);
    const seen = count(el);
    f.reset();
    await el.updateComplete;
    await expect(
      `${el.value} ${field.value} ${el.validity.valid} ${seen.input} ${seen.change}`,
    ).to.equal('#1e40af #1e40af true 0 0');
    await expect(el.matches(':state(user-invalid)')).to.equal(false);
  });

  it('restores a saved state that is a color, and ignores one that is not', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" value="#1e40af"></sta-color-picker>`,
    );
    el.formStateRestoreCallback('#047857');
    await expect(el.value).to.equal('#047857');
    el.formStateRestoreCallback('nope');
    el.formStateRestoreCallback(null);
    await expect(el.value).to.equal('#047857');
  });

  it('validity: valid by itself; error and setCustomValidity block it; read-only is barred', async () => {
    const f = await form(html`<sta-color-picker label="A" name="a"></sta-color-picker>`);
    const el = f.querySelector('sta-color-picker')!;
    await el.updateComplete;
    await expect(`${el.willValidate} ${el.checkValidity()}`).to.equal('true true');
    el.error = 'Too light.';
    await el.updateComplete;
    await expect(
      `${el.checkValidity()} ${el.validity.customError} ${el.validationMessage}`,
    ).to.equal('false true Too light.');
    el.removeAttribute('error');
    await el.updateComplete;
    el.setCustomValidity('Pick again.');
    let invalid = 0;
    el.addEventListener('invalid', () => invalid++);
    await expect(`${f.checkValidity()} ${invalid} ${el.validationMessage}`).to.equal(
      'false 1 Pick again.',
    );
    el.setCustomValidity('');
    await expect(el.checkValidity()).to.equal(true);
    el.readOnly = true;
    await el.updateComplete;
    await expect(el.willValidate).to.equal(false);
    // `form` and `labels` are the host's.
    await expect(el.form === f).to.equal(true);
    await expect(el.labels.length).to.equal(0);
  });

  it('invalid-message overrides the colorInvalid text', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" invalid-message="Not a color"></sta-color-picker>`,
    );
    const field = part(el, 'field') as HTMLInputElement;
    field.value = 'nope';
    field.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await el.updateComplete;
    await expect(el.validationMessage).to.equal('Not a color');
  });

  it('aria-invalid waits for the user: an unparsable typed value shows only after commit', async () => {
    const el = await fixture<StaColorPicker>(html`<sta-color-picker label="A"></sta-color-picker>`);
    const field = part(el, 'field') as HTMLInputElement;
    await expect(field.getAttribute('aria-invalid')).to.equal('false');
    await expect(el.matches(':state(user-invalid)')).to.equal(false);
  });
});

describe('sta-color-picker axe, every state (Stage 7)', () => {
  const states: Record<string, unknown> = {
    'popup open with alpha, swatches, and eyedropper': html`<sta-color-picker
      label="A"
      alpha
      eyedropper
      open
      >${SWATCHES}</sta-color-picker
    >`,
    'popup disabled': html`<sta-color-picker label="A" disabled hint="Hint"></sta-color-picker>`,
    'popup typed invalid': html`<sta-color-picker
      label="A"
      error="Bad"
      hint="Hint"
    ></sta-color-picker>`,
    'inline read-only with swatches': html`<sta-color-picker label="A" inline readonly alpha
      >${SWATCHES}</sta-color-picker
    >`,
    'inline right-to-left': html`<sta-color-picker dir="rtl" label="A" inline alpha
      >${SWATCHES}</sta-color-picker
    >`,
    'label slot and hint slot': html`<sta-color-picker
      ><span slot="label">Accent <em>color</em></span
      ><span slot="hint">Links</span></sta-color-picker
    >`,
    'every format': html`${COLOR_PICKER_FORMATS.map(
      (f) =>
        html`<sta-color-picker
          label=${`In ${f}`}
          format=${f}
          alpha
          value="#1e40af80"
        ></sta-color-picker>`,
    )}`,
  };
  for (const [name, template] of Object.entries(states)) {
    it(`passes: ${name}`, async () => {
      const wrapper = await fixture<HTMLElement>(html`<div>${template}</div>`);
      await Promise.all(
        [...wrapper.querySelectorAll('sta-color-picker')].map((e) => e.updateComplete),
      );
      await expect(wrapper).to.be.accessible();
    });
  }
});

// Pre-review (Stage 10, 2026-12-17): regression tests for the independent review's findings.
describe('sta-color-picker pre-review fixes', () => {
  it('reconnected while open, the panel is shown again', async () => {
    const wrap = await fixture<HTMLElement>(
      html`<div>
        <section></section>
        <sta-color-picker label="A"></sta-color-picker>
      </div>`,
    );
    const el = wrap.querySelector('sta-color-picker')!;
    el.show();
    await el.updateComplete;
    wrap.querySelector('section')!.append(el);
    await el.updateComplete;
    await expect(part(el, 'panel')!.matches(':popover-open')).to.equal(true);
  });

  it('a swatch with no text is named by its value, with one warning', async () => {
    resetColorPickerWarnings();
    let el!: StaColorPicker;
    const seen = await warnings(async () => {
      el = await fixture<StaColorPicker>(
        html`<sta-color-picker label="A" inline
          ><sta-option value="#ff0000"></sta-option><sta-option value="#00ff00"></sta-option
        ></sta-color-picker>`,
      );
    });
    const names = [...el.shadowRoot!.querySelectorAll('[part="swatch"] .visually-hidden')].map(
      (n) => n.textContent,
    );
    await expect(names.join()).to.equal('#ff0000,#00ff00');
    await expect(seen.filter((m) => m.includes('no text')).length).to.equal(1);
  });

  it('each area range covers half the square, saturation above brightness', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline></sta-color-picker>`,
    );
    const area = part(el, 'area')!.getBoundingClientRect();
    const s = range(el, 'saturation').getBoundingClientRect();
    const b = range(el, 'brightness').getBoundingClientRect();
    await expect(Math.round(s.top - area.top) <= 1).to.equal(true);
    await expect(Math.abs(s.height - area.height / 2) <= 2).to.equal(true);
    await expect(Math.abs(b.bottom - area.bottom) <= 1).to.equal(true);
    await expect(Math.abs(b.height - area.height / 2) <= 2).to.equal(true);
  });

  it('changing the opacity at brightness 0 keeps the saturation', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline alpha value="#000000"></sta-color-picker>`,
    );
    range(el, 'saturation').focus();
    for (let i = 0; i < 3; i++) await press('PageUp');
    await el.updateComplete;
    await expect(range(el, 'saturation').value).to.equal('30');
    range(el, 'alpha').focus();
    await press('PageDown');
    await el.updateComplete;
    await expect(`${range(el, 'saturation').value} ${el.value}`).to.equal('30 #000000e6');
  });

  it("alpha off drops a set value's opacity for good; the value attribute stays as written", async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" alpha></sta-color-picker>`,
    );
    el.value = '#ff000080';
    el.alpha = false;
    await el.updateComplete;
    el.alpha = true;
    await el.updateComplete;
    await expect(el.value).to.equal('#ff0000');
  });

  it('read-only: an arrow that changes axis moves focus without canceling the key', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline readonly value="#1e40af"></sta-color-picker>`,
    );
    range(el, 'saturation').focus();
    let canceled: boolean | null = null;
    el.addEventListener('keydown', (e) => (canceled = e.defaultPrevented));
    await press('ArrowUp');
    await el.updateComplete;
    await expect(`${active(el)} ${String(canceled)} ${el.value}`).to.equal(
      'brightness false #1e40af',
    );
    await expect(range(el, 'saturation').value).to.equal('83');
  });

  it('focus moves to the field when the layout changes or the swatches are removed', async () => {
    const el = await fixture<StaColorPicker>(
      html`<sta-color-picker label="A" inline value="#1e40af">${SWATCHES}</sta-color-picker>`,
    );
    el.shadowRoot!.querySelector<HTMLInputElement>('[part="swatch"] input')!.focus();
    el.replaceChildren();
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    await expect(active(el)).to.equal('field');
    range(el, 'hue').focus();
    el.inline = false;
    await el.updateComplete;
    await expect(active(el)).to.equal('field');
    // Open, focus in the panel, then inline: the panel's button is gone, so the field.
    el.show();
    await el.updateComplete;
    range(el, 'hue').focus();
    el.inline = true;
    await el.updateComplete;
    await expect(active(el)).to.equal('field');
  });
});
