import { html } from 'lit';
import { expect, fixture } from '@open-wc/testing';
import { emulateMedia, sendKeys, sendMouse, resetMouse } from '@web/test-runner-commands';
import { StaMultiThumbSlider } from './multi-thumb-slider.js';
import { rangeKeyDelta } from '../../internal/range.js';

// Sizes come from tokens (as on a real page): without them the thumbs and the rail have no size
// and pointer tests miss (CLAUDE.md section 5, testing row). Loaded once for the whole file.
before(async () => {
  if (document.querySelector('link[data-test-tokens]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/src/tokens/tokens.css';
  link.dataset.testTokens = '';
  const loaded = new Promise((resolve) => link.addEventListener('load', resolve));
  document.head.append(link);
  await loaded;
});

/** Renders markup in a wrapper and waits for every slider in it. */
async function slider(markup: string): Promise<StaMultiThumbSlider> {
  const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
  wrapper.innerHTML = markup;
  const els = [...wrapper.querySelectorAll('sta-multi-thumb-slider')];
  await Promise.all(els.map((e) => e.updateComplete));
  return els[0];
}

const part = (el: StaMultiThumbSlider, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
const lower = (el: StaMultiThumbSlider) => part(el, 'lower') as HTMLInputElement;
const upper = (el: StaMultiThumbSlider) => part(el, 'upper') as HTMLInputElement;

/** A thumb's native bounds and value, as "min..max=value". */
const thumbState = (input: HTMLInputElement) => `${input.min}..${input.max}=${input.value}`;

/** Text of a node as a name: slots flattened, `aria-hidden` subtrees left out. */
function nameText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  if (!(node instanceof Element)) return '';
  if (node.getAttribute('aria-hidden') === 'true') return '';
  const children =
    node instanceof HTMLSlotElement ? node.assignedNodes({ flatten: true }) : [...node.childNodes];
  return children.map(nameText).join('');
}

/** The name a thumb's `aria-labelledby` resolves to (its referenced elements' text). */
function labelledByText(input: HTMLInputElement): string {
  const root = input.getRootNode() as ShadowRoot;
  return (input.getAttribute('aria-labelledby') ?? '')
    .split(/\s+/)
    .map((id) => {
      const target = root.getElementById(id);
      return target ? nameText(target).replace(/\s+/g, ' ').trim() : '';
    })
    .filter(Boolean)
    .join(' ');
}

/** What describes a thumb, as part names or tag names. */
const describedBy = (input: HTMLInputElement) =>
  (input.ariaDescribedByElements ?? []).map((e) => e.getAttribute('part') ?? e.localName).join(',');

describe('sta-multi-thumb-slider', () => {
  it('registers, renders its group, and starts with the whole range selected', async () => {
    const el = await fixture<StaMultiThumbSlider>(
      html`<sta-multi-thumb-slider></sta-multi-thumb-slider>`,
    );
    await expect(el instanceof StaMultiThumbSlider).to.equal(true);
    await expect(customElements.get('sta-multi-thumb-slider') === StaMultiThumbSlider).to.equal(
      true,
    );
    await expect(el.shadowRoot?.querySelector('fieldset[part="base"]') !== null).to.equal(true);
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('0,100');
  });
});

describe('sta-multi-thumb-slider semantics', () => {
  it('groups the thumbs in a fieldset named by the label slot in its legend', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider><span slot="label">Price</span></sta-multi-thumb-slider>`,
    );
    const base = part(el, 'base');
    const legend = part(el, 'label');
    await expect(
      [base.localName, legend.localName, base.firstElementChild?.localName].join(),
    ).to.equal('fieldset,legend,legend');
    await expect(legend.hidden).to.equal(false);
    await expect(legend.classList.contains('visually-hidden')).to.equal(false);
  });

  it('two native ranges, each named by the label and its own word', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider><span slot="label">Price</span></sta-multi-thumb-slider>`,
    );
    await expect([lower(el).type, upper(el).type].join()).to.equal('range,range');
    await expect([labelledByText(lower(el)), labelledByText(upper(el))].join('|')).to.equal(
      'Price Minimum|Price Maximum',
    );
  });

  it('lower-label and upper-label change the thumbs’ words', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider lower-label="Check-in" upper-label="Check-out"><span slot="label">Stay</span></sta-multi-thumb-slider>`,
    );
    await expect([labelledByText(lower(el)), labelledByText(upper(el))].join('|')).to.equal(
      'Stay Check-in|Stay Check-out',
    );
    el.upperLabel = 'Leave';
    await el.updateComplete;
    await expect(labelledByText(upper(el))).to.equal('Stay Leave');
  });

  it('the label attribute is the visible legend text; the label slot wins over it', async () => {
    const el = await slider(`<sta-multi-thumb-slider label="Nights"></sta-multi-thumb-slider>`);
    await expect([part(el, 'label').hidden, labelledByText(lower(el))].join()).to.equal(
      'false,Nights Minimum',
    );
    const slotted = await slider(
      `<sta-multi-thumb-slider label="Ignored"><span slot="label">Stay</span></sta-multi-thumb-slider>`,
    );
    await expect(labelledByText(upper(slotted))).to.equal('Stay Maximum');
  });

  it('hide-label hides the label text, not the values; it still names the group and thumbs', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="Price" hide-label></sta-multi-thumb-slider>`,
    );
    const text = el.shadowRoot!.querySelector('.label-text')!.getBoundingClientRect();
    const value = part(el, 'value').getBoundingClientRect();
    await expect(
      [text.width <= 1 && text.height <= 1, value.width > 1, labelledByText(lower(el))].join(),
    ).to.equal('true,true,Price Minimum');
  });

  it('without any label, the legend holds only the values; hidden too with hide-value', async () => {
    const el = await slider(`<sta-multi-thumb-slider></sta-multi-thumb-slider>`);
    await expect([part(el, 'label').hidden, labelledByText(upper(el))].join()).to.equal(
      'false,Maximum',
    );
    el.hideValue = true;
    await el.updateComplete;
    await expect(part(el, 'label').hidden).to.equal(true);
  });

  it('the thumbs’ words are hidden, so they are read only as part of the names', async () => {
    const el = await slider(`<sta-multi-thumb-slider label="A"></sta-multi-thumb-slider>`);
    const words = [...el.shadowRoot!.querySelectorAll<HTMLElement>('#lower-word, #upper-word')];
    await expect(words.map((w) => w.hidden).join()).to.equal('true,true');
  });

  it('dependent bounds: each thumb’s native min and max follow the other thumb', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="Price" min="0" max="400" step="10" lower-value="100" upper-value="250"></sta-multi-thumb-slider>`,
    );
    await expect([thumbState(lower(el)), thumbState(upper(el))].join(' ')).to.equal(
      '0..250=100 100..400=250',
    );
    el.setValues(150, 300);
    await el.updateComplete;
    await expect([thumbState(lower(el)), thumbState(upper(el))].join(' ')).to.equal(
      '0..300=150 150..400=300',
    );
  });

  it('dependent bounds keep the minimum gap', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="Nights" min="1" max="14" min-gap="2" lower-value="3" upper-value="9"></sta-multi-thumb-slider>`,
    );
    await expect([thumbState(lower(el)), thumbState(upper(el))].join(' ')).to.equal(
      '1..7=3 5..14=9',
    );
  });

  it('valueFormatter gives each thumb its aria-valuetext; none without it', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="Price" lower-value="10" upper-value="90"></sta-multi-thumb-slider>`,
    );
    await expect(lower(el).hasAttribute('aria-valuetext')).to.equal(false);
    el.valueFormatter = (value, thumb) => `${thumb} $${value}`;
    await el.updateComplete;
    await expect(
      [lower(el).getAttribute('aria-valuetext'), upper(el).getAttribute('aria-valuetext')].join(
        '|',
      ),
    ).to.equal('lower $10|upper $90');
  });

  it('shows the pair, hidden from screen readers; hide-value hides it', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="Price" lower-value="100" upper-value="250" max="400"></sta-multi-thumb-slider>`,
    );
    const value = part(el, 'value');
    await expect(
      [value.localName, value.getAttribute('aria-hidden'), value.textContent?.trim()].join('|'),
    ).to.equal('output|true|100 – 250');
    el.valueFormatter = (v) => `$${v}`;
    await el.updateComplete;
    await expect(value.textContent?.trim()).to.equal('$100 – $250');
    el.hideValue = true;
    await el.updateComplete;
    await expect(value.hidden).to.equal(true);
  });

  it('the hint describes both thumbs', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider><span slot="label">Price</span><span slot="hint">Per night</span></sta-multi-thumb-slider>`,
    );
    await expect([describedBy(lower(el)), describedBy(upper(el))].join('|')).to.equal('hint|hint');
  });

  it('a tooltip describes both thumbs, after the hint, and lets go of both', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<sta-multi-thumb-slider id="t-mts"><span slot="label">Price</span><span slot="hint">Per night</span></sta-multi-thumb-slider>
      <sta-tooltip for="t-mts">Drag either end</sta-tooltip>`;
    await import('../tooltip/tooltip.js');
    const el = wrapper.querySelector('sta-multi-thumb-slider')!;
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    el.requestUpdate();
    await el.updateComplete;
    await expect([describedBy(lower(el)), describedBy(upper(el))].join('|')).to.equal(
      'hint,sta-tooltip|hint,sta-tooltip',
    );
    wrapper.querySelector('sta-tooltip')!.remove();
    await expect([describedBy(lower(el)), describedBy(upper(el))].join('|')).to.equal('hint|hint');
  });

  it('disabled: both thumbs and the group; a disabled fieldset around it too', async () => {
    const el = await slider(`<sta-multi-thumb-slider disabled label="A"></sta-multi-thumb-slider>`);
    await expect(
      [
        lower(el).disabled,
        upper(el).disabled,
        (part(el, 'base') as HTMLFieldSetElement).disabled,
      ].join(),
    ).to.equal('true,true,true');
    const f = await slider(
      `<fieldset disabled><sta-multi-thumb-slider label="B"></sta-multi-thumb-slider></fieldset>`,
    );
    await expect([lower(f).disabled, upper(f).disabled].join()).to.equal('true,true');
  });

  it('no role or aria on the host', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" disabled hide-value></sta-multi-thumb-slider>`,
    );
    const attrs = el.getAttributeNames().filter((n) => n === 'role' || n.startsWith('aria-'));
    await expect(attrs.join()).to.equal('');
  });
});

describe('sta-multi-thumb-slider values', () => {
  it('sanitizes like a native range and orders the pair', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" step="5" lower-value="83" upper-value="12"></sta-multi-thumb-slider>`,
    );
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('10,85');
  });

  it('defaults to the whole range; a max off the step stops at the last step', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" min="0" max="99" step="10"></sta-multi-thumb-slider>`,
    );
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('0,90');
  });

  it('setting one value stops it at the other (and at the gap)', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" lower-value="20" upper-value="60" min-gap="5"></sta-multi-thumb-slider>`,
    );
    el.lowerValue = 90;
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('55,60');
    el.upperValue = 0;
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('55,60');
    el.upperValue = 80;
    el.lowerValue = 10;
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('10,80');
  });

  it('setValues sets both first, so a new pair isn’t clamped against the old one', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" max="400" lower-value="0" upper-value="100"></sta-multi-thumb-slider>`,
    );
    el.setValues(200, 300);
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('200,300');
  });

  it('min-gap is snapped up to whole steps and never wider than the range', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" step="10" min-gap="15"></sta-multi-thumb-slider>`,
    );
    await expect(el.effectiveGap).to.equal(20);
    el.minGap = 500;
    await expect(el.effectiveGap).to.equal(100);
    el.minGap = -3;
    await expect(el.effectiveGap).to.equal(0);
  });

  it('a gap the values don’t meet moves the high value up, or both down at the top', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" lower-value="40" upper-value="42" min-gap="10"></sta-multi-thumb-slider>`,
    );
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('40,50');
    el.setValues(98, 100);
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('90,100');
  });

  it('stepUp and stepDown move one thumb by steps, clamped, without events', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" step="5" lower-value="20" upper-value="40"></sta-multi-thumb-slider>`,
    );
    let events = 0;
    el.addEventListener('input', () => events++);
    el.addEventListener('change', () => events++);
    el.stepUp('lower', 10); // 70, stopped at the high value: 40
    el.stepDown('upper'); // 35, stopped at the low value: 40
    el.stepUp('upper', 2); // 50
    await expect([el.lowerValue, el.upperValue, events].join()).to.equal('40,50,0');
  });
});

describe('sta-multi-thumb-slider forms', () => {
  async function inForm(markup: string) {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<form>${markup}</form>`;
    const form = wrapper.querySelector('form')!;
    const el = form.querySelector('sta-multi-thumb-slider')!;
    await el.updateComplete;
    return { form, el };
  }
  const entries = (form: HTMLFormElement) =>
    [...new FormData(form).entries()]
      .map(([k, v]) => `${k}=${typeof v === 'string' ? v : v.name}`)
      .join('&');

  it('submits both values under name, low first', async () => {
    const { form, el } = await inForm(
      `<sta-multi-thumb-slider name="price" label="Price" lower-value="10" upper-value="90"></sta-multi-thumb-slider>`,
    );
    await expect(entries(form)).to.equal('price=10&price=90');
    el.setValues(20, 30);
    await el.updateComplete;
    await expect(entries(form)).to.equal('price=20&price=30');
  });

  it('lower-name and upper-name submit separate fields', async () => {
    const { form } = await inForm(
      `<sta-multi-thumb-slider lower-name="min_price" upper-name="max_price" label="Price" lower-value="10" upper-value="90"></sta-multi-thumb-slider>`,
    );
    await expect(entries(form)).to.equal('min_price=10&max_price=90');
  });

  it('submits nothing without a name, or while disabled', async () => {
    const { form, el } = await inForm(
      `<sta-multi-thumb-slider label="A"></sta-multi-thumb-slider>`,
    );
    await expect(entries(form)).to.equal('');
    el.name = 'r';
    el.disabled = true;
    await el.updateComplete;
    await expect(entries(form)).to.equal('');
  });

  it('reset restores the defaults; restore takes a saved pair', async () => {
    const { form, el } = await inForm(
      `<sta-multi-thumb-slider name="r" label="A" lower-value="10" upper-value="90"></sta-multi-thumb-slider>`,
    );
    el.setValues(40, 50);
    await el.updateComplete;
    form.reset();
    await el.updateComplete;
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('10,90');
    el.formStateRestoreCallback('70,30');
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('30,70');
  });
});

describe('sta-multi-thumb-slider axe', () => {
  const variants: Array<[string, string]> = [
    [
      'label slot',
      `<sta-multi-thumb-slider><span slot="label">Price</span></sta-multi-thumb-slider>`,
    ],
    ['label attribute', `<sta-multi-thumb-slider label="Nights"></sta-multi-thumb-slider>`],
    [
      'hint and gap',
      `<sta-multi-thumb-slider min-gap="10"><span slot="label">Price</span><span slot="hint">Per night</span></sta-multi-thumb-slider>`,
    ],
    [
      'thumbs together',
      `<sta-multi-thumb-slider lower-value="50" upper-value="50"><span slot="label">Price</span></sta-multi-thumb-slider>`,
    ],
    [
      'disabled',
      `<sta-multi-thumb-slider disabled><span slot="label">Price</span></sta-multi-thumb-slider>`,
    ],
  ];
  for (const [name, markup] of variants) {
    it(`passes: ${name}`, async () => {
      const el = await slider(markup);
      await expect(el.parentElement).to.be.accessible();
    });
  }
});

/** The deepest focused element's part, id, or tag. */
function focusedPart(): string {
  let a: Element | null = document.activeElement;
  while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
  return a?.getAttribute('part') ?? a?.id ?? a?.localName ?? 'none';
}

const frames = (n = 2) =>
  new Promise<void>((resolve) => {
    const step = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
    step(n);
  });

/** Records the host's input and change events as "i<lo>-<hi>" / "c<lo>-<hi>". */
function record(el: StaMultiThumbSlider): string[] {
  const events: string[] = [];
  el.addEventListener('input', () => events.push(`i${el.lowerValue}-${el.upperValue}`));
  el.addEventListener('change', (e) =>
    events.push(`c${el.lowerValue}-${el.upperValue}${e.composed ? '!' : ''}`),
  );
  return events;
}

/** Focuses a thumb and presses each key, recording the pair after each. */
async function press(el: StaMultiThumbSlider, thumb: 'lower' | 'upper', keys: string[]) {
  (thumb === 'lower' ? lower(el) : upper(el)).focus();
  const pairs: string[] = [];
  for (const key of keys) {
    await sendKeys({ press: key });
    await el.updateComplete;
    pairs.push(`${el.lowerValue}-${el.upperValue}`);
  }
  return pairs.join(' ');
}

/**
 * Whether this engine tabs to a native range (Safari's defaults leave non-text controls out of
 * the Tab order, CLAUDE.md section 5, Button row): the thumbs match it.
 */
async function rangeTabbable(): Promise<boolean> {
  const wrapper = await fixture<HTMLDivElement>(
    html`<div><input id="n0" /><input id="n1" type="range" /></div>`,
  );
  wrapper.querySelector<HTMLInputElement>('#n0')!.focus();
  await sendKeys({ press: 'Tab' });
  const tabbable = document.activeElement?.id === 'n1';
  wrapper.remove();
  return tabbable;
}

describe('sta-multi-thumb-slider keyboard', () => {
  it('shares the key rules with Slider (rangeKeyDelta)', async () => {
    const c = { step: 2, pageStep: 10, rightToLeft: false };
    const keys = ['PageUp', 'PageDown', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'Home'];
    await expect(keys.map((k) => String(rangeKeyDelta(k, c))).join()).to.equal(
      '10,-10,2,-2,null,null',
    );
    await expect(rangeKeyDelta('ArrowRight', { ...c, rightToLeft: true })).to.equal(-2);
  });

  it('Right and Up increase, Left and Down decrease, one step; each fires input then change', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="Price" step="5" lower-value="20" upper-value="80"></sta-multi-thumb-slider>`,
    );
    const events = record(el);
    await expect(
      await press(el, 'lower', ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown']),
    ).to.equal('25-80 30-80 25-80 20-80');
    await expect(await press(el, 'upper', ['ArrowLeft', 'ArrowRight'])).to.equal('20-75 20-80');
    await expect(events.join(' ')).to.equal(
      'i25-80 c25-80 i30-80 c30-80 i25-80 c25-80 i20-80 c20-80 i20-75 c20-75 i20-80 c20-80',
    );
  });

  it('a thumb stops at the other thumb, and a key there changes and fires nothing', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="Price" lower-value="49" upper-value="50"></sta-multi-thumb-slider>`,
    );
    const events = record(el);
    await expect(await press(el, 'lower', ['ArrowRight', 'ArrowRight', 'ArrowUp'])).to.equal(
      '50-50 50-50 50-50',
    );
    await expect(await press(el, 'upper', ['ArrowLeft', 'ArrowDown'])).to.equal('50-50 50-50');
    // Firefox fired a native change for the Up Arrow after Staple set the value (measured).
    await expect(events.join(' ')).to.equal('i50-50 c50-50');
  });

  it('Home and End go to the thumb’s own bounds: the range’s ends or the other thumb', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="Price" lower-value="30" upper-value="70"></sta-multi-thumb-slider>`,
    );
    await expect(await press(el, 'lower', ['End', 'Home'])).to.equal('70-70 0-70');
    await expect(await press(el, 'upper', ['Home', 'End'])).to.equal('0-0 0-100');
  });

  it('Page Up and Page Down move by the page step and stop at the other thumb', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="Price" lower-value="10" upper-value="35"></sta-multi-thumb-slider>`,
    );
    await expect(await press(el, 'lower', ['PageUp', 'PageUp', 'PageUp', 'PageDown'])).to.equal(
      '20-35 30-35 35-35 25-35',
    );
    el.pageStep = 50;
    await el.updateComplete;
    await expect(await press(el, 'upper', ['PageUp', 'PageDown'])).to.equal('25-85 25-35');
  });

  it('the minimum gap holds for keys', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="Nights" min="1" max="14" min-gap="2" lower-value="3" upper-value="6"></sta-multi-thumb-slider>`,
    );
    await expect(await press(el, 'lower', ['ArrowRight', 'ArrowRight', 'End'])).to.equal(
      '4-6 4-6 4-6',
    );
    await expect(await press(el, 'upper', ['Home'])).to.equal('4-6');
  });

  it('right-to-left: Right Arrow decreases, Left increases (they follow the track)', async () => {
    const el = await slider(
      `<div dir="rtl"><sta-multi-thumb-slider label="Price" lower-value="20" upper-value="80"></sta-multi-thumb-slider></div>`,
    );
    await expect(await press(el, 'lower', ['ArrowRight', 'ArrowLeft', 'ArrowLeft'])).to.equal(
      '19-80 20-80 21-80',
    );
  });

  it('modifier keys are left alone', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="Price" lower-value="20" upper-value="80"></sta-multi-thumb-slider>`,
    );
    lower(el).focus();
    const event = new KeyboardEvent('keydown', {
      key: 'PageUp',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    lower(el).dispatchEvent(event);
    await expect([event.defaultPrevented, el.lowerValue].join()).to.equal('false,20');
  });

  it('Tab: the low thumb, then the high thumb, whatever their values (where a range is a stop)', async () => {
    const tabbable = await rangeTabbable();
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<input id="before" /><sta-multi-thumb-slider label="Price" lower-value="50" upper-value="50"></sta-multi-thumb-slider><input id="after" />`;
    const el = wrapper.querySelector('sta-multi-thumb-slider')!;
    await el.updateComplete;
    wrapper.querySelector<HTMLInputElement>('#before')!.focus();
    const stops: string[] = [];
    for (let i = 0; i < (tabbable ? 3 : 1); i++) {
      await sendKeys({ press: 'Tab' });
      stops.push(focusedPart());
    }
    await expect(stops.join()).to.equal(tabbable ? 'lower,upper,after' : 'after');
  });

  it('focus() goes to the low thumb; disabled thumbs are not focusable', async () => {
    const el = await slider(`<sta-multi-thumb-slider label="Price"></sta-multi-thumb-slider>`);
    el.focus();
    await expect(focusedPart()).to.equal('lower');
    el.disabled = true;
    await el.updateComplete;
    await expect([lower(el).disabled, upper(el).disabled].join()).to.equal('true,true');
  });
});

/** Where a value's thumb center is on the rail, in viewport pixels. */
function thumbPoint(el: StaMultiThumbSlider, value: number): [number, number] {
  const rail = part(el, 'rail').getBoundingClientRect();
  const thumb = el.shadowRoot!.querySelector('.thumb-size')!.getBoundingClientRect().width;
  const rtl = getComputedStyle(part(el, 'rail')).direction === 'rtl';
  const f = (value - el.min) / (el.max - el.min);
  const offset = thumb / 2 + (rail.width - thumb) * f;
  const x = rtl ? rail.right - offset : rail.left + offset;
  return [Math.round(x), Math.round(rail.top + rail.height / 2)];
}

/** Presses at `from`, moves through `to` in steps, and lets go. Returns whether pointerdown reached the thumbs or rail. */
async function drag(el: StaMultiThumbSlider, from: [number, number], to: [number, number]) {
  let down = false;
  part(el, 'rail').addEventListener('pointerdown', () => (down = true), { once: true });
  await sendMouse({ type: 'move', position: from });
  await sendMouse({ type: 'down' });
  await frames();
  for (let i = 1; i <= 4; i++) {
    const x = Math.round(from[0] + ((to[0] - from[0]) * i) / 4);
    await sendMouse({ type: 'move', position: [x, to[1]] });
    await frames(1);
  }
  await sendMouse({ type: 'up' });
  await frames();
  await el.updateComplete;
  return down;
}

describe('sta-multi-thumb-slider pointer', () => {
  afterEach(async () => {
    await resetMouse();
  });

  async function wide(markup: string) {
    const el = await slider(markup);
    el.style.inlineSize = '400px';
    await el.updateComplete;
    // In the viewport, or the pointer misses it (fixtures pile up in a full run).
    el.scrollIntoView({ block: 'center' });
    await frames();
    return el;
  }

  it('pressing the track moves the nearer thumb there, focuses it, and fires input and change', async () => {
    const el = await wide(
      `<sta-multi-thumb-slider label="Price" lower-value="20" upper-value="60"></sta-multi-thumb-slider>`,
    );
    const events = record(el);
    await sendMouse({ type: 'click', position: thumbPoint(el, 90) });
    await frames();
    await el.updateComplete;
    await expect(
      [el.lowerValue, Math.abs(el.upperValue - 90) <= 1, focusedPart(), events.at(-1)?.[0]].join(),
    ).to.equal('20,true,upper,c');
    await sendMouse({ type: 'click', position: thumbPoint(el, 30) });
    await frames();
    await el.updateComplete;
    await expect([Math.abs(el.lowerValue - 30) <= 1, focusedPart()].join()).to.equal('true,lower');
  });

  it('a thumb pressed on its own drags natively: input as it moves, change once', async function () {
    const el = await wide(
      `<sta-multi-thumb-slider label="Price" lower-value="20" upper-value="80"></sta-multi-thumb-slider>`,
    );
    const events = record(el);
    await drag(el, thumbPoint(el, 20), thumbPoint(el, 45));
    // Firefox doesn't move a native range by dragging in a background tab, where a test file
    // runs when files run side by side (CLAUDE.md section 5, testing row; as Slider's test).
    // There the drag never commits, and sometimes even the pointerdown doesn't arrive.
    if (navigator.userAgent.includes('Firefox') && !events.some((e) => e.startsWith('c'))) {
      console.warn('sta-multi-thumb-slider drag test skipped: background tab (runner concurrency)');
      this.skip();
    }
    await expect(
      [
        Math.abs(el.lowerValue - 45) <= 1,
        el.upperValue,
        events.filter((e) => e.startsWith('i')).length >= 2,
        events.filter((e) => e.startsWith('c')).length,
      ].join(),
    ).to.equal('true,80,true,1');
  });

  it('a press on the track keeps dragging that thumb, and fires change once at the end', async () => {
    const el = await wide(
      `<sta-multi-thumb-slider label="Price" lower-value="20" upper-value="60"></sta-multi-thumb-slider>`,
    );
    const events = record(el);
    await drag(el, thumbPoint(el, 80), thumbPoint(el, 95));
    await expect(
      [
        Math.abs(el.upperValue - 95) <= 1,
        events.filter((e) => e.startsWith('i')).length >= 2,
        events.filter((e) => e.startsWith('c')).length,
      ].join(),
    ).to.equal('true,true,1');
  });

  it('a thumb dragged toward the other stops at it', async () => {
    const el = await wide(
      `<sta-multi-thumb-slider label="Price" lower-value="70" upper-value="80"></sta-multi-thumb-slider>`,
    );
    await drag(el, thumbPoint(el, 72), thumbPoint(el, 30)); // grabs the track near 72: low thumb
    await drag(el, thumbPoint(el, 50), thumbPoint(el, 98)); // the low thumb, toward the high one
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('80,80');
  });

  it('thumbs together: dragging toward the minimum moves the low thumb', async () => {
    const el = await wide(
      `<sta-multi-thumb-slider label="Price" lower-value="50" upper-value="50"></sta-multi-thumb-slider>`,
    );
    await drag(el, thumbPoint(el, 50), thumbPoint(el, 30));
    await expect([Math.abs(el.lowerValue - 30) <= 1, el.upperValue, focusedPart()].join()).to.equal(
      'true,50,lower',
    );
  });

  it('thumbs together: dragging toward the maximum moves the high thumb', async () => {
    const el = await wide(
      `<sta-multi-thumb-slider label="Price" lower-value="50" upper-value="50"></sta-multi-thumb-slider>`,
    );
    await drag(el, thumbPoint(el, 50), thumbPoint(el, 70));
    await expect([el.lowerValue, Math.abs(el.upperValue - 70) <= 1, focusedPart()].join()).to.equal(
      '50,true,upper',
    );
  });

  it('thumbs together at the top of the range: dragging down moves the low thumb', async () => {
    const el = await wide(
      `<sta-multi-thumb-slider label="Price" lower-value="100" upper-value="100"></sta-multi-thumb-slider>`,
    );
    await drag(el, thumbPoint(el, 100), thumbPoint(el, 80));
    await expect([Math.abs(el.lowerValue - 80) <= 1, el.upperValue].join()).to.equal('true,100');
  });

  it('right-to-left: the track runs from the right, and the nearer thumb moves', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div dir="rtl"></div>`);
    wrapper.innerHTML = `<sta-multi-thumb-slider label="Price" lower-value="20" upper-value="60" style="inline-size: 400px"></sta-multi-thumb-slider>`;
    const el = wrapper.querySelector('sta-multi-thumb-slider')!;
    await el.updateComplete;
    el.scrollIntoView({ block: 'center' });
    await frames();
    const [x90] = thumbPoint(el, 90);
    const [x10] = thumbPoint(el, 10);
    await sendMouse({ type: 'click', position: thumbPoint(el, 90) });
    await frames();
    await el.updateComplete;
    await expect([x90 < x10, Math.abs(el.upperValue - 90) <= 1].join()).to.equal('true,true');
  });

  it('a disabled slider ignores the pointer', async () => {
    const el = await wide(
      `<sta-multi-thumb-slider label="Price" disabled lower-value="20" upper-value="60"></sta-multi-thumb-slider>`,
    );
    await sendMouse({ type: 'click', position: thumbPoint(el, 90) });
    await frames();
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('20,60');
  });
});

describe('sta-multi-thumb-slider styling', () => {
  afterEach(async () => {
    document.documentElement.removeAttribute('data-sta-theme');
    await emulateMedia({ forcedColors: 'none' }).catch(() => undefined);
  });

  function rgb(color: string): [number, number, number] {
    const [r, g, b] = (color.match(/[\d.]+/g) ?? []).map(Number);
    return [r, g, b];
  }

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

  function resolve(value: string): string {
    const probe = document.createElement('div');
    probe.style.color = value;
    document.body.append(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    return computed;
  }

  /** A private custom property on the host, resolved to rgb(). */
  const hostColor = (el: StaMultiThumbSlider, name: string) =>
    resolve(getComputedStyle(el).getPropertyValue(name).trim());

  it('meets contrast in light and dark: fill on track, edges and thumbs on the page, text', async () => {
    const results: string[] = [];
    for (const theme of ['light', 'dark']) {
      document.documentElement.setAttribute('data-sta-theme', theme);
      const el = await slider(
        `<sta-multi-thumb-slider lower-value="20" upper-value="70"><span slot="label">Price</span><span slot="hint">Per night</span></sta-multi-thumb-slider>`,
      );
      const page = resolve('var(--sta-color-surface)');
      const track = hostColor(el, '--_track-color');
      const check = (name: string, fg: string, bg: string, min: number) =>
        results.push(`${theme} ${name} ${contrast(fg, bg).toFixed(2)}/${min}`);
      check('fill on track', hostColor(el, '--_fill-color'), track, 3);
      check('fill on page', hostColor(el, '--_fill-color'), page, 3);
      check('track edge', hostColor(el, '--_edge'), page, 3);
      check('thumb edge', hostColor(el, '--_thumb-edge'), page, 3);
      check(
        'thumb edge on its fill',
        hostColor(el, '--_thumb-edge'),
        hostColor(el, '--_thumb-bg'),
        3,
      );
      check('label', getComputedStyle(part(el, 'label')).color, page, 4.5);
      check('value', getComputedStyle(part(el, 'value')).color, page, 4.5);
      check('hint', getComputedStyle(part(el, 'hint')).color, page, 4.5);
      check('focus ring', resolve('var(--sta-focus-ring-color)'), page, 3);
    }
    const failing = results.filter((r) => {
      const [value, min] = r.split(' ').pop()!.split('/').map(Number);
      return value < min;
    });
    await expect(failing.join(' | ')).to.equal('');
  });

  it('the values sit at the end of the label row', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider lower-value="20" upper-value="70" style="inline-size: 400px"><span slot="label">Price</span></sta-multi-thumb-slider>`,
    );
    const label = el.shadowRoot!.querySelector('.label-text')!.getBoundingClientRect();
    const value = part(el, 'value').getBoundingClientRect();
    const base = part(el, 'base').getBoundingClientRect();
    await expect(
      [
        Math.abs(label.top - value.top) < 4,
        Math.round(base.right - value.right) <= 1,
        value.left > label.right,
      ].join(),
    ).to.equal('true,true,true');
  });

  it('is a 24px target, and keeps a minimum width in a shrink-to-fit row', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div style="display: inline-flex"></div>`);
    wrapper.innerHTML = `<sta-multi-thumb-slider label="Price" hide-value></sta-multi-thumb-slider>`;
    const el = wrapper.querySelector('sta-multi-thumb-slider')!;
    await el.updateComplete;
    const r = part(el, 'rail').getBoundingClientRect();
    const thumb = el.shadowRoot!.querySelector('.thumb-size')!.getBoundingClientRect().width;
    await expect([r.height >= 24, r.width >= 160, thumb >= 16].join()).to.equal('true,true,true');
  });

  it('each input covers its own sub-range, so its thumb sits on the whole rail', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="Price" min="0" max="200" lower-value="50" upper-value="150" min-gap="20" style="inline-size: 420px"></sta-multi-thumb-slider>`,
    );
    const rail = part(el, 'rail').getBoundingClientRect();
    const thumb = el.shadowRoot!.querySelector('.thumb-size')!.getBoundingClientRect().width;
    const travel = rail.width - thumb;
    const lo = lower(el).getBoundingClientRect();
    const up = upper(el).getBoundingClientRect();
    const near = (a: number, b: number) => Math.abs(a - b) < 1;
    await expect(
      [
        near(lo.left, rail.left),
        near(lo.width, thumb + travel * (130 / 200)), // low max: 150 − 20
        near(up.left, rail.left + travel * (70 / 200)), // high min: 50 + 20
        near(up.right, rail.right),
      ].join(),
    ).to.equal('true,true,true,true');
    await expect(
      ['--_lo', '--_hi', '--_lo-max', '--_up-min']
        .map((n) => part(el, 'base').style.getPropertyValue(n))
        .join(),
    ).to.equal('0.25,0.75,0.65,0.35');
  });

  it('draws a focus ring on the keyboard-focused thumb and raises it', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<input id="before" /><sta-multi-thumb-slider label="Price" lower-value="50" upper-value="50"></sta-multi-thumb-slider>`;
    const el = wrapper.querySelector('sta-multi-thumb-slider')!;
    await el.updateComplete;
    wrapper.querySelector<HTMLInputElement>('#before')!.focus();
    await sendKeys({ press: 'Tab' });
    if (focusedPart() !== 'lower') lower(el).focus(); // Safari's defaults: not a Tab stop
    await expect(
      [getComputedStyle(lower(el)).zIndex, lower(el).matches(':focus-visible')].join(),
    ).to.equal('1,true');
    // The ring is drawn on the thumb's engine pseudo-element, which getComputedStyle() can't
    // read; the ring is checked in the browser (spec, Stage 6) and in Stage 9. Here: keyboard
    // focus is visible focus, and the input itself draws no ring around its whole sub-range.
    await expect(getComputedStyle(lower(el)).outlineStyle).to.equal('none');
  });

  it('disabled: the fill, edges, and text take the disabled color', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider disabled><span slot="label">Price</span></sta-multi-thumb-slider>`,
    );
    const disabled = resolve('var(--sta-color-disabled-fg)');
    await expect(
      [
        hostColor(el, '--_fill-color'),
        hostColor(el, '--_edge'),
        hostColor(el, '--_thumb-edge'),
        getComputedStyle(part(el, 'label')).color,
        getComputedStyle(part(el, 'value')).color,
      ].join('|'),
    ).to.equal([disabled, disabled, disabled, disabled, disabled].join('|'));
  });

  it('right-to-left: the fill and the low thumb start from the right', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div dir="rtl"></div>`);
    wrapper.innerHTML = `<sta-multi-thumb-slider label="A" lower-value="20" upper-value="60" style="inline-size: 400px"></sta-multi-thumb-slider>`;
    const el = wrapper.querySelector('sta-multi-thumb-slider')!;
    await el.updateComplete;
    const rail = part(el, 'rail').getBoundingClientRect();
    await expect(
      [
        getComputedStyle(el).getPropertyValue('--_fill-direction').trim(),
        Math.abs(lower(el).getBoundingClientRect().right - rail.right) < 1,
      ].join(),
    ).to.equal('to left,true');
  });

  it('takes its colors from its tokens, then from Slider’s (decision L)', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" style="--sta-slider-fill: rgb(1, 2, 3); --sta-slider-thumb-border-color: rgb(4, 5, 6); --sta-multi-thumb-slider-thumb-border-color: rgb(7, 8, 9)"></sta-multi-thumb-slider>`,
    );
    await expect([hostColor(el, '--_fill-color'), hostColor(el, '--_thumb-edge')].join()).to.equal(
      'rgb(1, 2, 3),rgb(7, 8, 9)',
    );
  });

  it('forced colors: Highlight fill and thumbs, ButtonText edge, no forced adjustment on the rail and inputs', async () => {
    const supported = await emulateMedia({ forcedColors: 'active' }).then(
      () => true,
      () => false,
    );
    if (!supported || !matchMedia('(forced-colors: active)').matches) return;
    const el = await slider(`<sta-multi-thumb-slider label="A"></sta-multi-thumb-slider>`);
    const adjust = CSS.supports('forced-color-adjust', 'none') ? 'none' : '';
    await expect(
      [
        hostColor(el, '--_fill-color'),
        hostColor(el, '--_thumb-bg'),
        hostColor(el, '--_edge'),
        getComputedStyle(part(el, 'rail')).forcedColorAdjust,
        getComputedStyle(lower(el)).forcedColorAdjust,
      ].join('|'),
    ).to.equal(
      // WebKit has no forced-color-adjust property (computed ''; CLAUDE.md section 5).
      [resolve('Highlight'), resolve('Highlight'), resolve('ButtonText'), adjust, adjust].join('|'),
    );
  });
});

describe('sta-multi-thumb-slider axe, more variants', () => {
  afterEach(() => document.documentElement.removeAttribute('data-sta-theme'));

  const variants: Array<[string, string]> = [
    [
      'dark theme',
      `<div style="background: var(--sta-color-surface); padding: 1rem"><sta-multi-thumb-slider lower-value="20" upper-value="70"><span slot="label">Price</span><span slot="hint">Per night</span></sta-multi-thumb-slider><sta-multi-thumb-slider disabled><span slot="label">Disabled</span></sta-multi-thumb-slider></div>`,
    ],
    [
      'right-to-left',
      `<div dir="rtl" lang="ar"><sta-multi-thumb-slider label="السعر"></sta-multi-thumb-slider></div>`,
    ],
    [
      'adornments and hidden values',
      `<sta-multi-thumb-slider hide-value><span slot="label">Price</span><span slot="start" aria-hidden="true">$</span><span slot="end" aria-hidden="true">$$$</span></sta-multi-thumb-slider>`,
    ],
  ];
  for (const [name, markup] of variants) {
    it(`passes: ${name}`, async () => {
      if (name === 'dark theme') document.documentElement.setAttribute('data-sta-theme', 'dark');
      const el = await slider(markup);
      await expect(el.closest('div')).to.be.accessible();
    });
  }
});

describe('sta-multi-thumb-slider API (Stage 7)', () => {
  it('number attributes: bad or missing values fall back to the defaults; a max below min is min', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" min="x" max="" step="-1" min-gap="nope"></sta-multi-thumb-slider>`,
    );
    await expect([el.min, el.max, el.step, el.minGap].join()).to.equal('0,100,-1,0');
    await expect([el.lowerValue, el.upperValue, lower(el).step].join()).to.equal('0,100,1');
    el.min = 50;
    el.max = 10;
    await el.updateComplete;
    await expect(
      [el.lowerValue, el.upperValue, thumbState(lower(el)), thumbState(upper(el))].join(' '),
    ).to.equal('50 50 50..50=50 50..50=50');
  });

  it('min, max, and step changes re-sanitize the values and the thumbs’ bounds', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" lower-value="12" upper-value="88"></sta-multi-thumb-slider>`,
    );
    el.step = 10;
    el.max = 60;
    await el.updateComplete;
    await expect(
      [el.lowerValue, el.upperValue, thumbState(lower(el)), thumbState(upper(el))].join(' '),
    ).to.equal('10 60 0..60=10 10..60=60');
  });

  it('lower-value and upper-value reflect the defaults; live values don’t change them', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" lower-value="20" upper-value="80"></sta-multi-thumb-slider>`,
    );
    el.setValues(30, 40);
    el.defaultUpperValue = 90;
    await el.updateComplete;
    await expect(
      [
        el.getAttribute('lower-value'),
        el.getAttribute('upper-value'),
        el.lowerValue,
        el.upperValue,
      ].join(),
    ).to.equal('20,90,30,40');
    el.defaultLowerValue = undefined;
    await el.updateComplete;
    await expect(el.hasAttribute('lower-value')).to.equal(false);
  });

  it('until the user or code sets them, the values follow the defaults', async () => {
    const el = await slider(`<sta-multi-thumb-slider label="A"></sta-multi-thumb-slider>`);
    el.defaultLowerValue = 25;
    el.defaultUpperValue = 75;
    await el.updateComplete;
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('25,75');
  });

  it('min-gap changes move the high value up to keep the gap', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" lower-value="40" upper-value="45"></sta-multi-thumb-slider>`,
    );
    el.minGap = 20;
    await el.updateComplete;
    await expect([el.lowerValue, el.upperValue, thumbState(upper(el))].join(' ')).to.equal(
      '40 60 60..100=60',
    );
  });

  it('page-step: a tenth of the range by default, in whole steps; 0 means the default', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" max="1000" step="25"></sta-multi-thumb-slider>`,
    );
    await expect(el.effectivePageStep).to.equal(100);
    el.pageStep = 7;
    await expect(el.effectivePageStep).to.equal(7);
    el.pageStep = 0;
    await expect(el.effectivePageStep).to.equal(100);
  });

  it('changes made in code fire no events', async () => {
    const el = await slider(`<sta-multi-thumb-slider label="A"></sta-multi-thumb-slider>`);
    const events = record(el);
    el.lowerValue = 10;
    el.upperValue = 20;
    el.setValues(5, 50);
    el.stepUp('lower');
    el.min = 2;
    await el.updateComplete;
    await expect(events.length).to.equal(0);
  });

  it('input is composed and bubbles; change bubbles and isn’t composed (native shapes)', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<sta-multi-thumb-slider label="A" lower-value="10" upper-value="90"></sta-multi-thumb-slider>`;
    const el = wrapper.querySelector('sta-multi-thumb-slider')!;
    await el.updateComplete;
    const seen: string[] = [];
    wrapper.addEventListener('input', (e) =>
      seen.push(`input ${e.composed} ${e.target === el} ${e instanceof CustomEvent}`),
    );
    wrapper.addEventListener('change', (e) =>
      seen.push(`change ${e.composed} ${e.target === el} ${e instanceof CustomEvent}`),
    );
    upper(el).focus();
    await sendKeys({ press: 'PageDown' });
    await expect(seen.join(' | ')).to.equal('input true true false | change false true false');
  });

  it('form and labels; an external <label for> focuses the low thumb where it focuses a native range', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<label for="native">N</label><input id="native" type="range" />
      <form id="f"><label for="mts">Price</label><sta-multi-thumb-slider id="mts"></sta-multi-thumb-slider></form>`;
    const el = wrapper.querySelector('sta-multi-thumb-slider')!;
    await el.updateComplete;
    await expect([el.form?.id, el.labels.length].join()).to.equal('f,1');
    // Safari's defaults don't focus a range from its label (CLAUDE.md section 5, Button row).
    wrapper.querySelector<HTMLLabelElement>('label[for="native"]')!.click();
    const nativeFocuses = document.activeElement?.id === 'native';
    wrapper.querySelector<HTMLLabelElement>('label[for="mts"]')!.click();
    await expect(focusedPart() === 'lower').to.equal(nativeFocuses);
  });

  it('is always valid; setCustomValidity blocks submission and is set on the low thumb', async () => {
    const el = await slider(`<sta-multi-thumb-slider label="A" name="r"></sta-multi-thumb-slider>`);
    await expect([el.checkValidity(), el.validity.valid, el.willValidate].join()).to.equal(
      'true,true,true',
    );
    el.setCustomValidity('Pick a narrower range');
    await expect(
      [el.checkValidity(), el.validationMessage, el.validity.customError].join(),
    ).to.equal('false,Pick a narrower range,true');
    await expect(lower(el).validationMessage).to.equal('Pick a narrower range');
    el.setCustomValidity('');
    await expect(el.checkValidity()).to.equal(true);
  });

  it('restore ignores a state that isn’t a pair of numbers', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" lower-value="10" upper-value="20"></sta-multi-thumb-slider>`,
    );
    el.formStateRestoreCallback('nope');
    el.formStateRestoreCallback('5');
    el.formStateRestoreCallback(null);
    await expect(`${el.lowerValue},${el.upperValue}`).to.equal('10,20');
  });

  it('decimal steps work without floating-point noise, in the values and the form', async () => {
    const wrapper = await fixture<HTMLDivElement>(html`<div></div>`);
    wrapper.innerHTML = `<form><sta-multi-thumb-slider name="g" label="Gain" min="0" max="1" step="0.1" lower-value="0.1" upper-value="0.2"></sta-multi-thumb-slider></form>`;
    const el = wrapper.querySelector('sta-multi-thumb-slider')!;
    await el.updateComplete;
    el.stepUp('upper', 1);
    el.stepUp('lower', 1);
    await el.updateComplete;
    const data = [...new FormData(wrapper.querySelector('form')!).values()]
      .map((v) => (typeof v === 'string' ? v : v.name))
      .join();
    await expect([el.lowerValue, el.upperValue, data].join(' ')).to.equal('0.2 0.3 0.2,0.3');
  });

  it('slots: start, end, and hint show only with content, added later too', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A"><span slot="start" aria-hidden="true">$</span></sta-multi-thumb-slider>`,
    );
    await expect(
      [part(el, 'start').hidden, part(el, 'end').hidden, part(el, 'hint').hidden].join(),
    ).to.equal('false,true,true');
    const hint = document.createElement('span');
    hint.slot = 'hint';
    hint.textContent = 'Per night';
    el.append(hint);
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    await expect([part(el, 'hint').hidden, describedBy(lower(el))].join()).to.equal('false,hint');
  });
});

describe('sta-multi-thumb-slider axe (Stage 7 variants)', () => {
  const variants: Array<[string, string]> = [
    [
      'label attribute with a hint',
      `<sta-multi-thumb-slider label="Nights" min="1" max="14" min-gap="1"><span slot="hint">At least one night</span></sta-multi-thumb-slider>`,
    ],
    [
      'custom thumb words, at the ends of the range',
      `<sta-multi-thumb-slider lower-label="From" upper-label="To" lower-value="0" upper-value="100"><span slot="label">Years</span></sta-multi-thumb-slider>`,
    ],
  ];
  for (const [name, markup] of variants) {
    it(`passes: ${name}`, async () => {
      const el = await slider(markup);
      await expect(el.parentElement).to.be.accessible();
    });
  }

  it('passes with a value formatter and a focused thumb', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider max="400" lower-value="100" upper-value="250"><span slot="label">Price</span></sta-multi-thumb-slider>`,
    );
    el.valueFormatter = (v, thumb) => `${thumb === 'lower' ? 'from' : 'to'} ${v} dollars`;
    await el.updateComplete;
    upper(el).focus();
    await expect(el.parentElement).to.be.accessible();
  });
});

describe('sta-multi-thumb-slider hint attribute', () => {
  it('the hint attribute is the visible hint (the slot’s fallback) and describes the control', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" hint="Use whole numbers"></sta-multi-thumb-slider>`,
    );
    await expect(
      [part(el, 'hint').hidden, part(el, 'hint').textContent?.trim(), describedBy(lower(el))].join(
        '|',
      ),
    ).to.equal('false|Use whole numbers|hint');
  });

  it('the hint slot wins over the attribute; with neither, there is no hint', async () => {
    const el = await slider(
      `<sta-multi-thumb-slider label="A" hint="Ignored"><span slot="hint">From the slot</span></sta-multi-thumb-slider>`,
    );
    const slot = part(el, 'hint').querySelector('slot')!;
    await expect(
      slot
        .assignedNodes()
        .map((n) => n.textContent)
        .join(),
    ).to.equal('From the slot');
    const bare = await slider(`<sta-multi-thumb-slider label="B"></sta-multi-thumb-slider>`);
    await expect([part(bare, 'hint').hidden, describedBy(lower(bare))].join('|')).to.equal('true|');
  });

  it('setting hint later adds the hint and its description; clearing it removes both', async () => {
    const el = await slider(`<sta-multi-thumb-slider label="A"></sta-multi-thumb-slider>`);
    el.hint = 'Later';
    await el.updateComplete;
    const added = [part(el, 'hint').hidden, describedBy(lower(el))].join('|');
    el.hint = undefined;
    await el.updateComplete;
    await expect([added, part(el, 'hint').hidden, describedBy(lower(el))].join('|')).to.equal(
      'false|hint|true|',
    );
  });
});

// Field parity (field-parity.spec.md), Stage 3: the shared field API is present. Behavior is
// tested from Stage 4 on.
describe('sta-multi-thumb-slider field parity: API', () => {
  it('has hint and error, and no readonly, with their defaults', async () => {
    const el = await fixture<StaMultiThumbSlider>(
      html`<sta-multi-thumb-slider></sta-multi-thumb-slider>`,
    );
    await expect(el.hint === undefined).to.equal(true);
    await expect(el.error).to.equal('');
    await expect('readOnly' in el).to.equal(false);
    await expect(el.hasAttribute('error')).to.equal(false);
  });

  it('reads them from attributes; error reflect, hint does not', async () => {
    const el = await fixture<StaMultiThumbSlider>(
      html`<sta-multi-thumb-slider hint="Help" error="Wrong"></sta-multi-thumb-slider>`,
    );
    await expect(el.hint).to.equal('Help');
    await expect(el.error).to.equal('Wrong');
    el.hint = 'Other';
    el.error = '';
    await el.updateComplete;
    await expect(el.getAttribute('hint')).to.equal('Help');
    await expect(el.hasAttribute('error')).to.equal(false);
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

describe('sta-multi-thumb-slider field parity: semantics', () => {
  it('Description: the hint, then the error; nothing without them', async () => {
    const el = await fixture<StaMultiThumbSlider>(
      html`<sta-multi-thumb-slider label="Price"></sta-multi-thumb-slider>`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="upper"]')!;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('');
    el.hint = 'Help text';
    await el.updateComplete;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('Help text');
    el.error = 'Something is wrong';
    await el.updateComplete;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('Help text | Something is wrong');
  });

  it('The hint slot wins over the attribute and describes the control', async () => {
    const el = await fixture<StaMultiThumbSlider>(
      html`<sta-multi-thumb-slider label="Price" hint="Plain"
        ><span slot="hint">Rich <a href="#x">hint</a></span></sta-multi-thumb-slider
      >`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="upper"]')!;
    await expect(fpTexts(t.ariaDescribedByElements)).to.equal('Rich hint');
  });

  it('Invalid: false until there is an error, then true; the user-invalid state follows', async () => {
    const el = await fixture<StaMultiThumbSlider>(
      html`<sta-multi-thumb-slider label="Price"></sta-multi-thumb-slider>`,
    );
    const t = el.shadowRoot!.querySelector<HTMLElement>('[part="upper"]')!;
    await expect(t.getAttribute('aria-invalid')).to.equal('false');
    await expect(el.matches(':state(user-invalid)')).to.equal(false);
    el.error = 'Something is wrong';
    await el.updateComplete;
    await expect(t.getAttribute('aria-invalid')).to.equal('true');
    await expect(el.matches(':state(user-invalid)')).to.equal(true);
  });

  it('The error is shown with its icon, and hidden without one', async () => {
    const el = await fixture<StaMultiThumbSlider>(
      html`<sta-multi-thumb-slider label="Price"></sta-multi-thumb-slider>`,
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
    const el = await fixture<StaMultiThumbSlider>(
      html`<sta-multi-thumb-slider
        label="Price"
        hint="Help text"
        error="Something is wrong"
      ></sta-multi-thumb-slider>`,
    );
    await expect(el).to.be.accessible();
  });
});

describe('sta-multi-thumb-slider field parity: both thumbs', () => {
  it('Both thumbs are described by the hint and the error, and both are invalid', async () => {
    const el = await fixture<StaMultiThumbSlider>(
      html`<sta-multi-thumb-slider
        label="Price"
        hint="Before taxes."
        error="No rooms"
      ></sta-multi-thumb-slider>`,
    );
    const thumbs = ['lower', 'upper'].map((p) =>
      el.shadowRoot!.querySelector<HTMLElement>(`[part="${p}"]`)!,
    );
    await expect(thumbs.map((t) => fpTexts(t.ariaDescribedByElements))).to.deep.equal([
      'Before taxes. | No rooms',
      'Before taxes. | No rooms',
    ]);
    await expect(thumbs.map((t) => t.getAttribute('aria-invalid'))).to.deep.equal(['true', 'true']);
  });
});

describe('sta-multi-thumb-slider field parity: styling', () => {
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
      `<div data-sta-theme="${theme}" dir="${dir}" style="background: var(--sta-color-surface)"><sta-multi-thumb-slider label="Field" ${attrs}>${inner}</sta-multi-thumb-slider></div>`,
    );
    const el = box.querySelector<StaMultiThumbSlider>('sta-multi-thumb-slider')!;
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

  it('error: hidden while there is none; --sta-multi-thumb-slider-error-fg themes it', async () => {
    const none = await make('');
    await expect(cs(partOf(none, 'error')).display).to.equal('none');
    const el = await make('error="Wrong" style="--sta-multi-thumb-slider-error-fg: rgb(1, 2, 3)"');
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
});

// Field parity (field-parity.spec.md), Stage 7: forms, events, the tooltip, and axe in every state.
describe('sta-multi-thumb-slider field parity: forms, events, and every state', () => {
  const internalsOf = (el: Element): ElementInternals =>
    (el as unknown as { internals: ElementInternals }).internals;
  const inForm = async (attrs: string, inner = '', theme = 'light') => {
    const form = await fixture<HTMLFormElement>(
      `<form data-sta-theme="${theme}" style="background: var(--sta-color-surface); color: var(--sta-color-text)"><sta-multi-thumb-slider label="Field" ${attrs}>${inner}</sta-multi-thumb-slider></form>`,
    );
    const el = form.querySelector<StaMultiThumbSlider>('sta-multi-thumb-slider')!;
    await el.updateComplete;
    return { form, el };
  };
  const errorText = (el: StaMultiThumbSlider) =>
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

  it('code changes to hint, error fire no events', async () => {
    const { el } = await inForm('');
    const seen: string[] = [];
    for (const name of ['input', 'change', 'invalid'])
      el.addEventListener(name, () => seen.push(name));
    el.hint = 'Help';
    el.error = 'Wrong';
    await el.updateComplete;
    el.error = '';
    await el.updateComplete;
    await expect(seen.join()).to.equal('');
  });

  it('Invalid on the host: internals.ariaInvalid mirrors the role element', async () => {
    const { el } = await inForm('');
    await expect([
      el.shadowRoot!.querySelector('[part="upper"]')!.getAttribute('aria-invalid'),
      internalsOf(el).ariaInvalid,
    ]).to.deep.equal(['false', 'false']);
    el.error = 'Wrong';
    await el.updateComplete;
    await expect([
      el.shadowRoot!.querySelector('[part="upper"]')!.getAttribute('aria-invalid'),
      internalsOf(el).ariaInvalid,
    ]).to.deep.equal(['true', 'true']);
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
      `<div><sta-multi-thumb-slider id="fp-t" label="Field" hint="Help text" error="Wrong"></sta-multi-thumb-slider><sta-tooltip for="fp-t">Tip text</sta-tooltip></div>`,
    );
    const el = wrap.querySelector<StaMultiThumbSlider>('sta-multi-thumb-slider')!;
    await el.updateComplete;
    await wrap.querySelector<HTMLElement & { updateComplete: Promise<unknown> }>('sta-tooltip')!
      .updateComplete;
    await expect(
      fpTexts(el.shadowRoot!.querySelector<HTMLElement>('[part="upper"]')!.ariaDescribedByElements),
    ).to.equal('Help text | Wrong | Tip text');
  });
});
