import { html } from 'lit';
import { expect, fixture, nextFrame } from '@open-wc/testing';
import { emulateMedia, sendKeys, sendMouse } from '@web/test-runner-commands';
import { deepActiveElement } from '../../internal/roving-tabindex.js';
import {
  StaStep,
  StaSteps,
  STEP_STATUSES,
  STEPS_ORIENTATIONS,
  resetStepsWarnings,
  type StaStepsSelectEventDetail,
} from './steps.js';
import { resetStepWarnings } from './step.js';
import { resetVariantWarnings } from '../../internal/variant.js';

// Stage 3 smoke tests: both elements register and render, and hold the approved API's defaults
// (steps.spec.md, API, with the Stage 2b token amendments). Semantics, keys, styling, and the
// compact form come with Stages 4–7. Assertions compare strings, numbers, or booleans, never DOM
// nodes (CLAUDE.md section 5).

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

/** Waits for the child observer's update. */
async function settle(el: StaSteps): Promise<void> {
  await new Promise((r) => setTimeout(r));
  await el.updateComplete;
}

describe('sta-steps (scaffold)', () => {
  it('registers both elements and exports the approved values', async () => {
    await expect(customElements.get('sta-steps') === StaSteps).to.equal(true);
    await expect(customElements.get('sta-step') === StaStep).to.equal(true);
    await expect(STEPS_ORIENTATIONS.join()).to.equal('horizontal,vertical');
    await expect(STEP_STATUSES.join()).to.equal('complete,incomplete,error');
  });

  it('starts with the approved defaults and writes no attributes on its hosts', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps>
        <sta-step>Cart</sta-step>
      </sta-steps>
    `);
    const step = el.querySelector('sta-step')!;
    await step.updateComplete;

    await expect(el.current).to.equal(0);
    await expect(el.label).to.equal(undefined);
    await expect(el.orientation).to.equal('horizontal');
    await expect(el.selectable).to.equal(false);
    await expect(el.nonlinear).to.equal(false);
    await expect(el.compact).to.equal(false);
    await expect(el.quiet).to.equal(false);
    await expect(el.statusFormatter).to.equal(undefined);
    await expect(el.summaryFormatter).to.equal(undefined);
    await expect(step.href).to.equal(undefined);
    await expect(step.status).to.equal(undefined);
    await expect(step.disabled).to.equal(false);
    await expect(step.label).to.equal(undefined);
    await expect(step.hint).to.equal(undefined);
    // Defaults write nothing (CLAUDE.md section 5, reflected properties), and no role or aria-*
    // goes on a host (CLAUDE.md 3.3), nor a `slot` on the author's step.
    await expect(el.getAttributeNames().join()).to.equal('');
    await expect(step.getAttributeNames().join()).to.equal('');
  });

  it('renders one list item per step, assigned without slot attributes', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps>
        <sta-step>Cart</sta-step>
        <p>Not a step</p>
        <sta-step>Shipping</sta-step>
        <sta-step>Payment</sta-step>
      </sta-steps>
    `);
    const root = el.shadowRoot!;
    const slots = [...root.querySelectorAll<HTMLSlotElement>('li[part="item"] > slot')];

    await expect(root.mode).to.equal('open');
    await expect(root.querySelector('[part="base"] > ol[part="list"]') !== null).to.equal(true);
    await expect(
      slots.map((s) => (s.assignedElements()[0] as HTMLElement).textContent.trim()).join(),
    ).to.equal('Cart,Shipping,Payment');
    await expect(el.querySelector('[slot]') === null).to.equal(true);
  });

  it('renders nothing without steps', async () => {
    const el = await fixture<StaSteps>(html`<sta-steps></sta-steps>`);
    await expect(el.shadowRoot!.querySelector('[part="base"]') === null).to.equal(true);
    await expect(el.currentStep === null).to.equal(true);
  });

  it('tells each step its index, and derives each status from current', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps current="1">
        <sta-step>Cart</sta-step>
        <sta-step>Shipping</sta-step>
        <sta-step status="error">Payment</sta-step>
      </sta-steps>
    `);
    const steps = [...el.querySelectorAll('sta-step')];
    await expect(steps.map((s) => s.index).join()).to.equal('0,1,2');
    await expect(el.currentStep?.textContent).to.equal('Shipping');
    const shown = (s: StaStep) =>
      STEP_STATUSES.find((status) => s.matches(`:state(${status})`)) ?? 'none';
    await expect(steps.map(shown).join()).to.equal('complete,incomplete,error');
    await expect(steps.map((s) => s.matches(':state(current)')).join()).to.equal(
      'false,true,false',
    );
    await expect(steps[2].matches(':state(last)')).to.equal(true);
    await expect(steps[2].shadowRoot!.querySelector('[part="connector"]') === null).to.equal(true);

    el.current = 3;
    await el.updateComplete;
    await expect(el.matches(':state(complete)')).to.equal(true);
    await expect(el.currentStep === null).to.equal(true);
  });

  it("renders the step's parts, with attributes as the slots' fallbacks", async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps>
        <sta-step label="Cart" hint="Your items"></sta-step>
        <sta-step>Shipping</sta-step>
      </sta-steps>
    `);
    const step = el.querySelector('sta-step')!;
    await step.updateComplete;
    const root = step.shadowRoot!;
    for (const part of ['base', 'control', 'marker', 'label', 'hint', 'connector']) {
      await expect(root.querySelector(`[part="${part}"]`) !== null).to.equal(true);
    }
    await expect(root.querySelector('[part="label"] slot')!.textContent).to.equal('Cart');
    await expect(root.querySelector('slot[name="hint"]')!.textContent).to.equal('Your items');
    await expect(root.querySelector('slot[name="marker"]')!.textContent).to.equal('1');
  });

  it('follows steps added and removed', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps>
        <sta-step>A</sta-step>
        <sta-step>B</sta-step>
      </sta-steps>
    `);
    const step = document.createElement('sta-step');
    step.textContent = 'C';
    el.prepend(step);
    await settle(el);
    await expect([...el.querySelectorAll('sta-step')].map((s) => s.index).join()).to.equal('0,1,2');
    await expect(step.index).to.equal(0);

    step.remove();
    await settle(el);
    // Taken out of the set, it forgets its place (pre-review finding 3).
    await expect(step.index).to.equal(-1);
    await expect(el.querySelector('sta-step')!.index).to.equal(0);
  });

  it('re-derives when a step sets its own status', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps current="1">
        <sta-step>A</sta-step>
        <sta-step>B</sta-step>
      </sta-steps>
    `);
    const first = el.querySelector('sta-step')!;
    first.status = 'error';
    await settle(el);
    await expect(first.matches(':state(error)')).to.equal(true);
  });

  it('moves current with next() and previous(), skipping disabled steps', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps>
        <sta-step>A</sta-step>
        <sta-step disabled>B</sta-step>
        <sta-step>C</sta-step>
      </sta-steps>
    `);
    el.next();
    await expect(el.current).to.equal(2);
    el.next();
    await expect(el.current).to.equal(3);
    el.next();
    await expect(el.current).to.equal(3);
    el.previous();
    await expect(el.current).to.equal(2);
    el.previous();
    await expect(el.current).to.equal(0);
    el.previous();
    await expect(el.current).to.equal(0);
  });

  it('reads an unknown orientation or status as the default and warns once each', async () => {
    resetVariantWarnings();
    const seen = await warnings(async () => {
      const el = await fixture<StaSteps>(html`
        <sta-steps orientation="diagonal">
          <sta-step status="done">A</sta-step>
          <sta-step status="done">B</sta-step>
        </sta-steps>
      `);
      await expect(el.orientation).to.equal('horizontal');
      await expect(el.querySelector('sta-step')!.status).to.equal(undefined);
    });
    await expect(seen.length).to.equal(2);
    resetVariantWarnings();
  });
});

// Stage 4: semantics (steps.spec.md, Roles, states, and properties; decisions B–G). Chromium's
// tree is recorded in the spec from CDP; `aria-current` isn't reported there (CLAUDE.md section 5,
// All (testing)), so it is asserted in the DOM.

/** Each step's control as `tag:aria-current`, e.g. `a:step`, `span:`. */
function controls(el: StaSteps): string {
  return [...el.querySelectorAll('sta-step')]
    .map((step) => {
      const c = step.shadowRoot!.querySelector('[part="control"]')!;
      return `${c.localName}:${c.getAttribute('aria-current') ?? ''}`;
    })
    .join();
}

/** A step's hidden status word (", Completed"). */
function word(step: StaStep): string {
  return step.shadowRoot!.querySelector('[part="control"] .read')?.textContent ?? '';
}

const CHECKOUT = html`
  <sta-steps label="Checkout" current="1">
    <sta-step href="/cart">Cart</sta-step>
    <sta-step href="/shipping" hint="Address and delivery">Shipping</sta-step>
    <sta-step href="/payment">Payment</sta-step>
    <sta-step href="/review">Review</sta-step>
  </sta-steps>
`;

describe('sta-steps (semantics)', () => {
  beforeEach(() => {
    resetStepsWarnings();
    resetStepWarnings();
  });

  it('is a named navigation landmark when a step has href, with the list unnamed', async () => {
    const el = await fixture<StaSteps>(CHECKOUT);
    const base = el.shadowRoot!.querySelector('[part="base"]')!;
    const list = el.shadowRoot!.querySelector('[part="list"]')!;
    await expect(base.localName).to.equal('nav');
    await expect(base.getAttribute('aria-label')).to.equal('Checkout');
    await expect(list.getAttribute('role')).to.equal('list');
    await expect(list.hasAttribute('aria-label')).to.equal(false);
    await expect(el.getAttributeNames().join()).to.equal('label,current');
  });

  it('is a navigation landmark when selectable, with the term as its name', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps>
    `);
    const base = el.shadowRoot!.querySelector('[part="base"]')!;
    await expect(base.localName).to.equal('nav');
    await expect(base.getAttribute('aria-label')).to.equal('Progress');
  });

  it('is no landmark when nothing can be chosen: a div, and the name on the list (decision B)', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps current="1"><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps>
    `);
    const base = el.shadowRoot!.querySelector('[part="base"]')!;
    await expect(base.localName).to.equal('div');
    await expect(base.hasAttribute('aria-label')).to.equal(false);
    await expect(
      el.shadowRoot!.querySelector('[part="list"]')!.getAttribute('aria-label'),
    ).to.equal('Progress');
    await expect(controls(el)).to.equal('span:,span:step');
    await expect(el.shadowRoot!.querySelector('[part="status"]') === null).to.equal(true);
  });

  it('makes completed and current steps links, later steps text, and marks the current step (decisions C, E, F)', async () => {
    const el = await fixture<StaSteps>(CHECKOUT);
    await expect(controls(el)).to.equal('a:,a:step,span:,span:');
    const link = el.querySelector('sta-step')!.shadowRoot!.querySelector('a')!;
    await expect(link.getAttribute('href')).to.equal('/cart');
  });

  it('makes choosable steps buttons in button mode, with a polite status region', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="1">
        <sta-step>Account</sta-step><sta-step>Profile</sta-step><sta-step>Confirm</sta-step>
      </sta-steps>
    `);
    await expect(controls(el)).to.equal('button:,button:step,span:');
    const button = el.querySelector('sta-step')!.shadowRoot!.querySelector('button')!;
    await expect(button.type).to.equal('button');
    const status = el.shadowRoot!.querySelector('[part="status"]')!;
    await expect(status.getAttribute('role')).to.equal('status');
    await expect(status.textContent).to.equal('');
  });

  it('lets every step be chosen when nonlinear, except a disabled one', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps nonlinear>
        <sta-step href="/a">A</sta-step>
        <sta-step href="/b" disabled>B</sta-step>
        <sta-step href="/c">C</sta-step>
      </sta-steps>
    `);
    await expect(controls(el)).to.equal('a:step,span:,a:');
  });

  it('lets an error step be chosen, and a disabled completed step not (decision E)', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps current="1">
        <sta-step href="/a" disabled>A</sta-step>
        <sta-step href="/b">B</sta-step>
        <sta-step href="/c" status="error">C</sta-step>
      </sta-steps>
    `);
    await expect(controls(el)).to.equal('span:,a:step,a:');
    const steps = [...el.querySelectorAll('sta-step')];
    await expect(steps.map((s) => s.matches(':state(choosable)')).join()).to.equal(
      'false,true,true',
    );
    await expect(steps.map((s) => s.matches(':state(link)')).join()).to.equal('false,true,true');
  });

  it('names each control by its label, then its status word, and hides the marker', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps current="1">
        <sta-step>Cart</sta-step>
        <sta-step>Shipping</sta-step>
        <sta-step status="error">Payment</sta-step>
      </sta-steps>
    `);
    const steps = [...el.querySelectorAll('sta-step')];
    await expect(steps.map(word).join('|')).to.equal(', Completed|, Not completed|, Has errors');
    for (const step of steps) {
      const root = step.shadowRoot!;
      await expect(root.querySelector('[part="marker"]')!.getAttribute('aria-hidden')).to.equal(
        'true',
      );
      await expect(
        root.querySelector<HTMLSlotElement>('[part="control"] [part="label"] slot')!.assignedNodes()
          .length,
      ).to.equal(1);
      await expect(root.querySelector('[part="control"]')!.hasAttribute('aria-label')).to.equal(
        false,
      );
    }
    // Complete and error draw their shape; the current step its number.
    await expect(
      steps.map((s) => Boolean(s.shadowRoot!.querySelector('[part="marker"] svg'))).join(),
    ).to.equal('true,false,true');
    await expect(steps[1].shadowRoot!.querySelector('[part="marker"] slot')!.textContent).to.equal(
      '2',
    );
    const connectors = steps.map((s) => s.shadowRoot!.querySelector('[part="connector"]'));
    await expect(connectors.map((c) => c?.getAttribute('aria-hidden') ?? 'none').join()).to.equal(
      'true,true,none',
    );
  });

  it('uses statusFormatter for the status words', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps current="1"><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps>
    `);
    el.statusFormatter = (status) => status.toUpperCase();
    await el.updateComplete;
    const steps = [...el.querySelectorAll('sta-step')];
    await Promise.all(steps.map((s) => s.updateComplete));
    await expect(steps.map(word).join('|')).to.equal(', COMPLETE|, INCOMPLETE');
  });

  it('formats marker numbers in the language of the set', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps lang="ar"><sta-step>أ</sta-step><sta-step>ب</sta-step></sta-steps>
    `);
    const second = el.querySelectorAll('sta-step')[1];
    await second.updateComplete;
    await expect(second.shadowRoot!.querySelector('[part="marker"] slot')!.textContent).to.equal(
      new Intl.NumberFormat('ar').format(2),
    );
  });

  it("draws the author's marker icon on incomplete steps only (open question 5)", async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps current="1">
        <sta-step><svg slot="marker"></svg>A</sta-step>
        <sta-step><svg slot="marker"></svg>B</sta-step>
      </sta-steps>
    `);
    const [a, b] = [...el.querySelectorAll('sta-step')];
    await expect(a.shadowRoot!.querySelector('slot[name="marker"]') === null).to.equal(true);
    await expect(
      b.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="marker"]')!.assignedElements()
        .length,
    ).to.equal(1);
    // The icon isn't part of the label.
    await expect(b.labelText).to.equal('B');
  });

  it('describes the control by its hint, in the same shadow root', async () => {
    const el = await fixture<StaSteps>(CHECKOUT);
    const [cart, shipping] = [...el.querySelectorAll('sta-step')];
    const root = shipping.shadowRoot!;
    const link = root.querySelector('a')!;
    await expect(link.getAttribute('aria-describedby')).to.equal('hint');
    await expect(root.getElementById('hint')!.getAttribute('part')).to.equal('hint');
    await expect(root.getElementById('hint')!.textContent).to.equal('Address and delivery');
    // The hint is outside the control, so it isn't in its name.
    await expect(link.contains(root.getElementById('hint'))).to.equal(false);
    await expect(cart.shadowRoot!.querySelector('a')!.hasAttribute('aria-describedby')).to.equal(
      false,
    );
    await expect(cart.shadowRoot!.querySelector<HTMLElement>('[part="hint"]')!.hidden).to.equal(
      true,
    );
  });

  it('takes the hint from the hint slot over the attribute', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps
        ><sta-step hint="Attr">A<span slot="hint">Slotted</span></sta-step></sta-steps
      >
    `);
    const step = el.querySelector('sta-step')!;
    const slot = step.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="hint"]')!;
    await expect(slot.assignedElements()[0].textContent).to.equal('Slotted');
    await expect(step.labelText).to.equal('A');
  });

  it('shows the compact summary in place of the list (decision I, forced)', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps compact current="1">
        <sta-step href="/a">Cart</sta-step>
        <sta-step href="/b">Shipping</sta-step>
        <sta-step href="/c">Payment</sta-step>
      </sta-steps>
    `);
    const root = el.shadowRoot!;
    await expect(root.querySelector<HTMLElement>('[part="list"]')!.hidden).to.equal(true);
    await expect(root.querySelector('[part="summary"]')!.textContent).to.equal(
      'Step 2 of 3: Shipping',
    );
    await expect(root.querySelector('[part="summary"]')!.getAttribute('dir')).to.equal('ltr');
    await expect(el.matches(':state(compact)')).to.equal(true);
    el.current = 3;
    await el.updateComplete;
    await expect(root.querySelector('[part="summary"]')!.textContent).to.equal(
      'Step 3 of 3: Payment',
    );
    el.summaryFormatter = (step, total, label) => `${label} (${step}/${total})`;
    await el.updateComplete;
    await expect(root.querySelector('[part="summary"]')!.textContent).to.equal('Payment (3/3)');
    await expect(root.querySelector('[part="summary"]')!.hasAttribute('dir')).to.equal(false);
  });

  it('says the new step in the status after next(), not after current set in code, and not when quiet', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable>
        <sta-step>Account</sta-step><sta-step>Profile</sta-step><sta-step>Confirm</sta-step>
      </sta-steps>
    `);
    const status = () => el.shadowRoot!.querySelector('[part="status"]')!.textContent;
    el.next();
    await el.updateComplete;
    await expect(status()).to.equal('');
    await nextFrame();
    await el.updateComplete;
    await expect(status()).to.equal('Step 2 of 3: Profile');
    el.current = 0;
    await el.updateComplete;
    await expect(status()).to.equal('');
    el.quiet = true;
    el.next();
    await nextFrame();
    await el.updateComplete;
    await expect(status()).to.equal('');
  });

  it('warns once about children that are not steps, and once about a step with no label', async () => {
    const seen = await warnings(async () => {
      await fixture(html`
        <sta-steps
          ><sta-step></sta-step>
          <p>x</p>
          <sta-step></sta-step
        ></sta-steps>
      `);
      await fixture(
        html`<sta-steps
          ><sta-step></sta-step>
          <p>y</p></sta-steps
        >`,
      );
    });
    await expect(seen.filter((m) => m.includes('only sta-step children')).length).to.equal(1);
    await expect(seen.filter((m) => m.includes('has no label')).length).to.equal(1);
  });

  it('takes a label from the label attribute when the step has no text', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps compact><sta-step label="Cart"></sta-step></sta-steps>
    `);
    await expect(el.shadowRoot!.querySelector('[part="summary"]')!.textContent).to.equal(
      'Step 1 of 1: Cart',
    );
  });

  it('passes axe in each mode and state', async function () {
    this.timeout(15000);
    const wrapper = await fixture<HTMLElement>(html`
      <div>
        ${CHECKOUT}
        <sta-steps selectable current="1" label="Sign up">
          <sta-step status="error" hint="Fix the email">Account</sta-step>
          <sta-step>Profile</sta-step>
          <sta-step disabled>Confirm</sta-step>
        </sta-steps>
        <sta-steps current="1" label="Indicator">
          <sta-step>A</sta-step><sta-step>B</sta-step>
        </sta-steps>
        <sta-steps nonlinear orientation="vertical" label="Nonlinear">
          <sta-step href="/a">A</sta-step><sta-step href="/b">B</sta-step>
        </sta-steps>
        <sta-steps compact current="4" label="Done">
          <sta-step href="/a">A</sta-step><sta-step href="/b">B</sta-step>
        </sta-steps>
        <div dir="rtl" lang="ar">
          <sta-steps current="1" label="الدفع">
            <sta-step href="/a">السلة</sta-step><sta-step href="/b">الشحن</sta-step>
          </sta-steps>
        </div>
      </div>
    `);
    await expect(wrapper).to.be.accessible();
  });
});

// Stage 5: keyboard and focus (steps.spec.md, Keyboard; Focus rules; decisions C, E, F, H). The
// keys are the links' and buttons' own; each row of the keyboard table has a test with real keys.

/** Records `sta-before-select` and `sta-select` as `before:index:previous:href` and `select:…`. */
function record(el: StaSteps): string[] {
  const log: string[] = [];
  for (const type of ['sta-before-select', 'sta-select'] as const) {
    el.addEventListener(type, (event) => {
      const { index, previousIndex, step, href } = (
        event as unknown as CustomEvent<StaStepsSelectEventDetail>
      ).detail;
      const name = type === 'sta-select' ? 'select' : 'before';
      log.push(`${name}:${index}:${previousIndex}:${href ?? '-'}:${step.labelText}`);
    });
  }
  return log;
}

/** A step's link or button. */
function controlOf(el: StaSteps, i: number): HTMLElement {
  return el.querySelectorAll('sta-step')[i].control!;
}

/** The label of the step whose control has focus, or the focused element's tag. */
function focusedStep(): string {
  const active = deepActiveElement();
  const host = (active?.getRootNode() as ShadowRoot | undefined)?.host;
  return host instanceof StaStep ? host.labelText : (active?.localName ?? 'none');
}

async function frames(n = 2): Promise<void> {
  for (let i = 0; i < n; i++) await nextFrame();
}

describe('sta-steps (keyboard and focus)', () => {
  it('Tab moves through the links in order and skips text steps, as the same native links do', async () => {
    const wrapper = await fixture<HTMLElement>(html`
      <div>
        <button id="a1">start</button>
        <div id="native"><a href="#x">Cart</a><a href="#y">Shipping</a><span>Payment</span></div>
        <button id="b1">start</button>
        <div id="steps">
          <sta-steps current="1">
            <sta-step href="#x">Cart</sta-step>
            <sta-step href="#y">Shipping</sta-step>
            <sta-step href="#z">Payment</sta-step>
          </sta-steps>
        </div>
      </div>
    `);
    /** The labels Tab stops on inside `region`, from a temporary start button before it. */
    const stops = async (start: string, region: string): Promise<string[]> => {
      const area = wrapper.querySelector(region)!;
      const startButton = wrapper.querySelector<HTMLElement>(start)!;
      startButton.tabIndex = 0;
      startButton.focus();
      const seen: string[] = [];
      for (let i = 0; i < 4; i++) {
        await sendKeys({ press: 'Tab' });
        const active = deepActiveElement();
        let node: Node | null | undefined = active;
        while (node && !area.contains(node)) node = (node.getRootNode() as ShadowRoot).host;
        if (!node) break;
        seen.push(focusedStep() === 'a' ? active!.textContent : focusedStep());
      }
      startButton.removeAttribute('tabindex');
      return seen;
    };
    const native = await stops('#a1', '#native');
    const steps = await stops('#b1', '#steps');
    // The same stops as the native links in this engine (Safari's defaults may have none).
    await expect(steps.length).to.equal(native.length);
    if (native.length > 0) await expect(steps.join()).to.equal('Cart,Shipping');
  });

  it('Enter on a completed link fires sta-before-select, then sta-select, and the browser follows it', async () => {
    const start = location.hash;
    const el = await fixture<StaSteps>(html`
      <sta-steps current="2">
        <sta-step href="#steps-cart">Cart</sta-step>
        <sta-step href="#steps-shipping">Shipping</sta-step>
        <sta-step href="#steps-payment">Payment</sta-step>
      </sta-steps>
    `);
    const log = record(el);
    try {
      controlOf(el, 0).focus();
      await sendKeys({ press: 'Enter' });
      await frames();
      await expect(log.join()).to.equal('before:0:2:#steps-cart:Cart,select:0:2:#steps-cart:Cart');
      await expect(location.hash).to.equal('#steps-cart');
      // Link mode doesn't change `current`: the next page does.
      await expect(el.current).to.equal(2);

      log.length = 0;
      el.addEventListener('sta-before-select', (e) => e.preventDefault(), { once: true });
      controlOf(el, 1).focus();
      await sendKeys({ press: 'Enter' });
      await frames();
      await expect(log.join()).to.equal('before:1:2:#steps-shipping:Shipping');
      await expect(location.hash).to.equal('#steps-cart');
    } finally {
      history.replaceState(null, '', start || location.pathname + location.search);
    }
  });

  it('Enter on a step button makes it current, keeps focus on it, and says the step', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="2">
        <sta-step>Account</sta-step><sta-step>Profile</sta-step><sta-step>Confirm</sta-step>
      </sta-steps>
    `);
    const log = record(el);
    el.addEventListener('sta-select', () =>
      log.push(`rendered:${el.currentStep?.labelText ?? '-'}`),
    );
    const button = controlOf(el, 0);
    button.focus();
    await sendKeys({ press: 'Enter' });
    await expect(el.current).to.equal(0);
    await expect(log.join()).to.equal('before:0:2:-:Account,select:0:2:-:Account,rendered:Account');
    await el.querySelector('sta-step')!.updateComplete;
    await expect(focusedStep()).to.equal('Account');
    await expect(controlOf(el, 0) === button).to.equal(true);
    await expect(button.getAttribute('aria-current')).to.equal('step');
    await frames();
    await expect(el.shadowRoot!.querySelector('[part="status"]')!.textContent).to.equal(
      'Step 1 of 3: Account',
    );
  });

  it('Space on a step button chooses it', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="1">
        <sta-step>Account</sta-step><sta-step>Profile</sta-step>
      </sta-steps>
    `);
    const log = record(el);
    controlOf(el, 0).focus();
    await sendKeys({ press: 'Space' });
    await expect(el.current).to.equal(0);
    await expect(log.join()).to.equal('before:0:1:-:Account,select:0:1:-:Account');
  });

  it('Space on a step link does nothing', async () => {
    const start = location.hash;
    const el = await fixture<StaSteps>(html`
      <sta-steps current="1">
        <sta-step href="#steps-space">Cart</sta-step><sta-step href="#steps-b">Shipping</sta-step>
      </sta-steps>
    `);
    const log = record(el);
    try {
      controlOf(el, 0).focus();
      await sendKeys({ press: 'Space' });
      await frames();
      await expect(log.join()).to.equal('');
      await expect(location.hash).to.equal(start);
    } finally {
      history.replaceState(null, '', start || location.pathname + location.search);
    }
  });

  it('choosing the current step fires nothing (decision F)', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="1">
        <sta-step>Account</sta-step><sta-step>Profile</sta-step>
      </sta-steps>
    `);
    const log = record(el);
    controlOf(el, 1).focus();
    await sendKeys({ press: 'Enter' });
    await expect(log.join()).to.equal('');
    await expect(el.current).to.equal(1);
  });

  it('canceling sta-before-select keeps current in button mode', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="1">
        <sta-step>Account</sta-step><sta-step>Profile</sta-step>
      </sta-steps>
    `);
    const log = record(el);
    el.addEventListener('sta-before-select', (e) => e.preventDefault());
    controlOf(el, 0).click();
    await expect(el.current).to.equal(1);
    await expect(log.join()).to.equal('before:0:1:-:Account');
  });

  it('a canceled click chooses nothing; a stopped one still chooses (button mode)', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="2">
        <sta-step>A</sta-step><sta-step>B</sta-step><sta-step>C</sta-step>
      </sta-steps>
    `);
    const log = record(el);
    const cancel = (e: Event) => e.preventDefault();
    el.addEventListener('click', cancel);
    controlOf(el, 0).click();
    await expect(el.current).to.equal(2);
    await expect(log.join()).to.equal('');
    el.removeEventListener('click', cancel);

    const stop = (e: Event) => e.stopPropagation();
    document.body.addEventListener('click', stop, { once: true });
    controlOf(el, 1).click();
    await new Promise((r) => setTimeout(r));
    await expect(el.current).to.equal(1);
    await expect(log.join()).to.equal('before:1:2:-:B,select:1:2:-:B');
  });

  it('a click with a modifier key chooses nothing', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="1">
        <sta-step>Account</sta-step><sta-step>Profile</sta-step>
      </sta-steps>
    `);
    const log = record(el);
    controlOf(el, 0).dispatchEvent(
      new MouseEvent('click', { bubbles: true, composed: true, cancelable: true, shiftKey: true }),
    );
    await new Promise((r) => setTimeout(r));
    await expect(log.join()).to.equal('');
    await expect(el.current).to.equal(1);
  });

  it('a step with href in a selectable set acts as a link; the others as buttons', async () => {
    const start = location.hash;
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="2">
        <sta-step href="#steps-mixed">Cart</sta-step><sta-step>Profile</sta-step
        ><sta-step>C</sta-step>
      </sta-steps>
    `);
    const log = record(el);
    try {
      controlOf(el, 0).click();
      await frames();
      await expect(location.hash).to.equal('#steps-mixed');
      await expect(el.current).to.equal(2);
      controlOf(el, 1).click();
      await expect(el.current).to.equal(1);
      await expect(log.join()).to.equal(
        'before:0:2:#steps-mixed:Cart,select:0:2:#steps-mixed:Cart,before:1:2:-:Profile,select:1:2:-:Profile',
      );
    } finally {
      history.replaceState(null, '', start || location.pathname + location.search);
    }
  });

  it('moves focus to the current step when the focused step becomes text', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="2">
        <sta-step>A</sta-step><sta-step>B</sta-step><sta-step>C</sta-step>
      </sta-steps>
    `);
    controlOf(el, 1).focus();
    await expect(focusedStep()).to.equal('B');
    // Going back in code: B derives "incomplete" and becomes text.
    el.current = 0;
    await el.updateComplete;
    await frames();
    await expect(focusedStep()).to.equal('A');
  });

  it('moves focus to the nearest choosable step before the current one when that is text', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="3">
        <sta-step>A</sta-step><sta-step>B</sta-step><sta-step>C</sta-step
        ><sta-step disabled>D</sta-step>
      </sta-steps>
    `);
    const c = el.querySelectorAll('sta-step')[2];
    controlOf(el, 2).focus();
    c.disabled = true;
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    await frames();
    await expect(focusedStep()).to.equal('B');
  });

  it('keeps focus on the same step when its link becomes a button', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="1">
        <sta-step href="#a">A</sta-step><sta-step>B</sta-step>
      </sta-steps>
    `);
    const a = el.querySelector('sta-step')!;
    controlOf(el, 0).focus();
    a.removeAttribute('href');
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    await frames();
    await expect(a.control!.localName).to.equal('button');
    await expect(focusedStep()).to.equal('A');
  });

  it('el.focus() does nothing (open question 7)', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="1"><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps>
    `);
    el.focus();
    await expect(focusedStep()).to.equal('body');
  });
});

// Stage 6: styling (steps.visual.md). Tokens load for the whole block, and one set stays
// connected so WebKit re-evaluates media queries (CLAUDE.md section 5, shadow stylesheet media).

describe('sta-steps (styling)', () => {
  let keeper: HTMLElement;

  before(async () => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/tokens/tokens.css';
    const loaded = new Promise((resolve) => link.addEventListener('load', resolve));
    document.head.append(link);
    await loaded;
    keeper = document.createElement('sta-steps');
    keeper.innerHTML = '<sta-step>A</sta-step>';
    document.body.append(keeper);
  });

  after(() => keeper.remove());

  afterEach(async () => {
    document.documentElement.removeAttribute('data-sta-theme');
    document.body.style.removeProperty('background-color');
    await emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' }).catch(
      () => undefined,
    );
  });

  function luminance(color: string): number {
    const [r, g, b] = (color.match(/[\d.]+/g) ?? []).slice(0, 3).map((v) => {
      const x = Number(v) / 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrast(a: string, b: string): number {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  }

  /** A token's computed color, read from a probe on the page. */
  function token(name: string): string {
    const probe = document.createElement('span');
    probe.style.backgroundColor = `var(${name})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  }

  /** A step's shadow part. */
  function partOf(step: StaStep, name: string): HTMLElement {
    return step.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
  }

  /** A page whose line height is tall, so steps that grew with it would show (Button sizes row). */
  const styled = async (markup: ReturnType<typeof html>) => {
    const wrapper = await fixture<HTMLDivElement>(
      html`<div style="line-height: 2; font-family: system-ui; --sta-steps-motion-duration: 0s">
        ${markup}
      </div>`,
    );
    const el = wrapper.querySelector('sta-steps')!;
    await el.updateComplete;
    await Promise.all([...el.querySelectorAll('sta-step')].map((s) => s.updateComplete));
    await frames();
    return { wrapper, el, steps: [...el.querySelectorAll('sta-step')] };
  };

  const MIXED = html`<div style="inline-size: 48rem">
    <sta-steps current="2">
      <sta-step href="#a">Cart</sta-step>
      <sta-step href="#b" status="error" hint="Fix the address">Shipping</sta-step>
      <sta-step href="#c">Payment</sta-step>
      <sta-step href="#d">Review</sta-step>
    </sta-steps>
  </div>`;

  for (const theme of ['light', 'dark']) {
    it(`meets contrast for every status in the ${theme} theme (visual spec 6.1)`, async () => {
      document.documentElement.dataset.staTheme = theme;
      document.body.style.backgroundColor = 'var(--sta-color-surface)';
      const { steps } = await styled(MIXED);
      const page = getComputedStyle(document.body).backgroundColor;
      const [complete, error, current, incomplete] = steps;
      const style = (step: StaStep, name: string) => getComputedStyle(partOf(step, name));
      // Labels and hint: text, 4.5:1.
      for (const step of steps) {
        await expect(contrast(style(step, 'control').color, page) >= 4.5).to.equal(true);
      }
      await expect(style(error, 'control').color).to.equal(token('--sta-color-danger-fg'));
      await expect(contrast(style(error, 'hint').color, page) >= 4.5).to.equal(true);
      // Complete: action fill, its check 3:1 on it, the fill 3:1 on the page.
      const done = style(complete, 'marker');
      await expect(done.backgroundColor).to.equal(token('--sta-color-action-bg'));
      await expect(contrast(done.color, done.backgroundColor) >= 3).to.equal(true);
      await expect(contrast(done.backgroundColor, page) >= 3).to.equal(true);
      // Error: danger fill and shape.
      const bad = style(error, 'marker');
      await expect(bad.backgroundColor).to.equal(token('--sta-color-danger-solid-bg'));
      await expect(contrast(bad.color, bad.backgroundColor) >= 3).to.equal(true);
      // Current: a 2px action ring and an action number, 4.5:1 on its fill.
      const now = style(current, 'marker');
      await expect(now.borderTopWidth).to.equal('2px');
      await expect(now.borderTopColor).to.equal(token('--sta-color-action-bg'));
      await expect(contrast(now.color, now.backgroundColor) >= 4.5).to.equal(true);
      await expect(style(current, 'control').fontWeight).to.equal('600');
      // Incomplete: a 1px ring at 3:1 (WCAG 1.4.11), its number 4.5:1.
      const open = style(incomplete, 'marker');
      await expect(open.borderTopWidth).to.equal('1px');
      await expect(contrast(open.borderTopColor, page) >= 3).to.equal(true);
      await expect(contrast(open.color, open.backgroundColor) >= 4.5).to.equal(true);
    });
  }

  it('draws markers 32px round and controls at their sizes, whatever the page line height', async () => {
    const { steps } = await styled(MIXED);
    const marker = partOf(steps[0], 'marker').getBoundingClientRect();
    await expect(Math.round(marker.width)).to.equal(32);
    await expect(Math.round(marker.height)).to.equal(32);
    await expect(getComputedStyle(partOf(steps[0], 'marker')).borderTopLeftRadius).to.not.equal(
      '0px',
    );
    // 8 + 32 + 8 + 20 + 8: padding, marker, gap, one label line, padding (visual spec 6.3).
    const control = partOf(steps[0], 'control').getBoundingClientRect();
    await expect(Math.round(control.height)).to.equal(76);
    await expect(control.width >= 48).to.equal(true);
  });

  it('shares the row equally; connectors join the markers, colored by progress', async () => {
    const { steps } = await styled(MIXED);
    const widths = steps.map((s) => Math.round(s.getBoundingClientRect().width));
    await expect(new Set(widths).size).to.equal(1);
    for (let i = 0; i < 3; i++) {
      const line = partOf(steps[i], 'connector').getBoundingClientRect();
      const here = partOf(steps[i], 'marker').getBoundingClientRect();
      const next = partOf(steps[i + 1], 'marker').getBoundingClientRect();
      // 8px clear of each marker, on their center line.
      await expect(Math.round(line.left - here.right)).to.equal(8);
      await expect(Math.round(next.left - line.right)).to.equal(8);
      await expect(Math.round(line.top + line.height / 2)).to.equal(
        Math.round(here.top + here.height / 2),
      );
    }
    await expect(steps[3].shadowRoot!.querySelector('[part="connector"]')).to.equal(null);
    const color = (i: number) => getComputedStyle(partOf(steps[i], 'connector')).backgroundColor;
    // Complete, then an error before the current step: progress; the current step's: not yet.
    await expect(color(0)).to.equal(token('--sta-color-action-bg'));
    await expect(color(1)).to.equal(token('--sta-color-action-bg'));
    await expect(color(2)).to.equal(token('--sta-color-border'));
  });

  it('mirrors in right-to-left', async () => {
    const { steps } = await styled(
      html`<div dir="rtl" style="inline-size: 40rem">
        <sta-steps current="1"
          ><sta-step>أ</sta-step><sta-step>ب</sta-step><sta-step>ج</sta-step></sta-steps
        >
      </div>`,
    );
    const first = partOf(steps[0], 'marker').getBoundingClientRect();
    const second = partOf(steps[1], 'marker').getBoundingClientRect();
    const line = partOf(steps[0], 'connector').getBoundingClientRect();
    await expect(first.left > second.right).to.equal(true);
    await expect(Math.round(first.left - line.right)).to.equal(8);
    await expect(Math.round(line.left - second.right)).to.equal(8);
  });

  it('vertical: label beside the marker, hint under the label, the line down to the next', async () => {
    const { el, steps } = await styled(
      html`<div style="inline-size: 12rem">
        <sta-steps orientation="vertical" current="1">
          <sta-step>Account</sta-step><sta-step hint="Add a photo">Profile</sta-step
          ><sta-step>Done</sta-step>
        </sta-steps>
      </div>`,
    );
    await expect(el.matches(':state(compact)')).to.equal(false);
    const marker = partOf(steps[1], 'marker').getBoundingClientRect();
    const label = partOf(steps[1], 'label').getBoundingClientRect();
    const hint = partOf(steps[1], 'hint').getBoundingClientRect();
    await expect(label.left >= marker.right).to.equal(true);
    // The hint's text starts where the label's does: its box is indented past the marker.
    const indent = parseFloat(getComputedStyle(partOf(steps[1], 'hint')).paddingInlineStart);
    await expect(Math.round(hint.left + indent)).to.equal(Math.round(label.left));
    await expect(hint.top >= label.bottom).to.equal(true);
    const line = partOf(steps[1], 'connector').getBoundingClientRect();
    const next = partOf(steps[2], 'marker').getBoundingClientRect();
    await expect(Math.round(line.top - marker.bottom)).to.equal(8);
    await expect(Math.round(next.top - line.bottom)).to.equal(8);
    await expect(Math.round(line.left + line.width / 2)).to.equal(
      Math.round(marker.left + marker.width / 2),
    );
  });

  it('becomes the summary when the row does not fit, and returns only with room to spare', async () => {
    // Four steps need 4 × 10rem + 3 × 8px = 664px (visual spec 4.1).
    const { wrapper, el } = await styled(
      html`<div style="inline-size: 664px">
        <sta-steps current="1">
          <sta-step>Cart</sta-step><sta-step>Shipping</sta-step><sta-step>Payment</sta-step
          ><sta-step>Review</sta-step>
        </sta-steps>
      </div>`,
    );
    const box = wrapper.firstElementChild as HTMLElement;
    const settle = async () => {
      await frames(3);
      await el.updateComplete;
    };
    const summary = () => el.shadowRoot!.querySelector('[part="summary"]')?.textContent ?? '';
    await expect(el.matches(':state(compact)')).to.equal(false);
    box.style.inlineSize = '663px';
    await settle();
    await expect(el.matches(':state(compact)')).to.equal(true);
    await expect(summary()).to.equal('Step 2 of 4: Shipping');
    await expect(getComputedStyle(el.shadowRoot!.querySelector('[part="list"]')!).display).to.equal(
      'none',
    );
    // Back at the boundary it stays compact: it needs a quarter of a step more (decision I).
    box.style.inlineSize = '680px';
    await settle();
    await expect(el.matches(':state(compact)')).to.equal(true);
    box.style.inlineSize = '720px';
    await settle();
    await expect(el.matches(':state(compact)')).to.equal(false);
    // Fewer steps need less room.
    box.style.inlineSize = '520px';
    el.lastElementChild!.remove();
    await settle();
    await expect(el.matches(':state(compact)')).to.equal(false);
    // Vertical never collapses.
    box.style.inlineSize = '200px';
    el.orientation = 'vertical';
    await settle();
    await expect(el.matches(':state(compact)')).to.equal(false);
  });

  it('keeps the row while a step has focus, then becomes the summary', async () => {
    const { wrapper, el, steps } = await styled(
      html`<div style="inline-size: 40rem">
        <button>outside</button>
        <sta-steps current="2">
          <sta-step href="#a">Cart</sta-step><sta-step href="#b">Shipping</sta-step
          ><sta-step href="#c">Payment</sta-step>
        </sta-steps>
      </div>`,
    );
    const box = wrapper.firstElementChild as HTMLElement;
    steps[0].control!.focus();
    box.style.inlineSize = '20rem';
    await frames(3);
    await expect(el.matches(':state(compact)')).to.equal(false);
    await expect(focusedStep()).to.equal('Cart');
    box.querySelector('button')!.focus();
    await frames(3);
    await el.updateComplete;
    await expect(el.matches(':state(compact)')).to.equal(true);
  });

  it('fills a centered flex column, and keeps a minimum width in a shrink-to-fit parent', async () => {
    const { el } = await styled(
      html`<div
        style="inline-size: 30rem; display: flex; flex-direction: column; align-items: center"
      >
        <sta-steps compact current="0"><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps>
      </div>`,
    );
    await expect(Math.round(el.getBoundingClientRect().width)).to.equal(480);
    const { el: inline } = await styled(
      html`<div style="display: inline-block">
        <sta-steps current="0"><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps>
      </div>`,
    );
    await expect(Math.round(inline.getBoundingClientRect().width)).to.equal(256);
  });

  it('draws a 3:1 focus ring around the control on keyboard focus only', async () => {
    document.documentElement.dataset.staTheme = 'light';
    const { steps } = await styled(
      html`<div style="inline-size: 40rem">
        <sta-steps selectable current="1"
          ><sta-step>Account</sta-step><sta-step>Profile</sta-step></sta-steps
        >
      </div>`,
    );
    const control = steps[0].control!;
    const start = document.createElement('button');
    steps[0].before(start);
    start.focus();
    await sendKeys({ press: 'Tab' });
    start.remove();
    if (steps[0].shadowRoot!.activeElement === control) {
      const ring = getComputedStyle(control);
      await expect(ring.outlineStyle).to.equal('solid');
      await expect(parseFloat(ring.outlineWidth) >= 2).to.equal(true);
      await expect(parseFloat(ring.outlineOffset) >= 1).to.equal(true);
      await expect(
        contrast(ring.outlineColor, getComputedStyle(document.body).backgroundColor) >= 3,
      ).to.equal(true);
    }
    // Pointer: no ring.
    const box = steps[1].control!.getBoundingClientRect();
    await sendMouse({
      type: 'click',
      position: [Math.round(box.x + box.width / 2), Math.round(box.y + box.height / 2)],
    });
    await frames();
    const focused = steps[1].shadowRoot!.activeElement as HTMLElement | null;
    if (focused) await expect(getComputedStyle(focused).outlineStyle).to.equal('none');
  });

  it('fills a link or button on hover; a text step stays plain', async () => {
    const { steps } = await styled(
      html`<div style="inline-size: 40rem">
        <sta-steps current="1"
          ><sta-step href="#a">Cart</sta-step><sta-step>Shipping</sta-step></sta-steps
        >
      </div>`,
    );
    const hover = async (step: StaStep) => {
      const box = partOf(step, 'control').getBoundingClientRect();
      await sendMouse({
        type: 'move',
        position: [Math.round(box.x + box.width / 2), Math.round(box.y + box.height / 2)],
      });
      await frames();
      return getComputedStyle(partOf(step, 'control')).backgroundColor;
    };
    if (matchMedia('(hover: hover)').matches) {
      await expect(await hover(steps[0])).to.equal(token('--sta-color-surface-hover'));
    }
    await expect(await hover(steps[1])).to.equal('rgba(0, 0, 0, 0)');
    await sendMouse({ type: 'move', position: [0, 0] });
  });

  it('eases colors over the motion token, and not at all under reduced motion', async () => {
    const wrapper = await fixture<HTMLDivElement>(
      html`<div>
        <sta-steps selectable current="1"><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps>
      </div>`,
    );
    const step = wrapper.querySelector('sta-step')!;
    await step.updateComplete;
    const duration = () => getComputedStyle(partOf(step, 'marker')).transitionDuration;
    await expect(duration()).to.equal('0.12s');
    await emulateMedia({ reducedMotion: 'reduce' });
    await frames();
    await expect(duration()).to.equal('0s');
  });

  it('uses system colors in forced colors', async () => {
    const { steps } = await styled(
      html`<div style="inline-size: 48rem">
        <sta-steps selectable current="1">
          <sta-step href="#a">Cart</sta-step><sta-step>Shipping</sta-step><sta-step>Pay</sta-step>
        </sta-steps>
      </div>`,
    );
    const support = await emulateMedia({ forcedColors: 'active' }).then(
      () => true,
      () => false,
    );
    if (!support || !matchMedia('(forced-colors: active)').matches) return;
    await frames();
    const value = (step: StaStep, name: string) =>
      getComputedStyle(step).getPropertyValue(name).trim();
    await expect(value(steps[0], '--sta-steps-label-color')).to.equal('LinkText');
    await expect(value(steps[1], '--sta-steps-label-color')).to.equal('ButtonText');
    await expect(value(steps[2], '--sta-steps-label-color')).to.equal('CanvasText');
    await expect(value(steps[1], '--sta-steps-current-marker-border-color')).to.equal('Highlight');
    await expect(value(steps[0], '--sta-steps-complete-marker-bg')).to.equal('CanvasText');
    await expect(value(steps[0], '--sta-steps-focus-ring-color')).to.equal('CanvasText');
    if (CSS.supports('forced-color-adjust', 'none')) {
      await expect(getComputedStyle(partOf(steps[0], 'marker')).forcedColorAdjust).to.equal('none');
    }
  });

  it('passes axe in the dark theme in every mode', async function () {
    this.timeout(15000);
    document.documentElement.dataset.staTheme = 'dark';
    document.body.style.backgroundColor = 'var(--sta-color-surface)';
    const { wrapper } = await styled(
      html`<div style="inline-size: 48rem">
        <sta-steps label="Checkout" current="2">
          <sta-step href="#a">Cart</sta-step
          ><sta-step href="#b" status="error" hint="Fix it">Shipping</sta-step
          ><sta-step href="#c">Payment</sta-step>
        </sta-steps>
        <sta-steps label="Sign up" selectable current="1">
          <sta-step>Account</sta-step><sta-step>Profile</sta-step>
        </sta-steps>
        <sta-steps label="Progress" orientation="vertical" current="1">
          <sta-step>One</sta-step><sta-step hint="Optional">Two</sta-step>
        </sta-steps>
        <sta-steps label="Compact" compact current="1"
          ><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps
        >
      </div>`,
    );
    await expect(wrapper).to.be.accessible();
  });
});

// Stage 7: the rows the earlier stages didn't reach (steps.spec.md, Build results, Stage 7).

describe('sta-steps (properties, events, and states)', () => {
  /** The custom states a step matches, in the spec's order. */
  function statesOf(step: StaStep): string {
    return ['first', 'last', 'current', 'complete', 'incomplete', 'error', 'choosable', 'link']
      .filter((state) => step.matches(`:state(${state})`))
      .join(' ');
  }

  it('sets every custom state on the steps and the set', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="2">
        <sta-step href="#a">Cart</sta-step>
        <sta-step status="error">Shipping</sta-step>
        <sta-step>Payment</sta-step>
        <sta-step disabled>Review</sta-step>
      </sta-steps>
    `);
    await el.updateComplete;
    const steps = [...el.querySelectorAll('sta-step')];
    await expect(steps.map(statesOf).join(' | ')).to.equal(
      'first complete choosable link | error choosable | current incomplete choosable | last incomplete',
    );
    await expect(el.matches(':state(complete)')).to.equal(false);
    await expect(el.matches(':state(compact)')).to.equal(false);
    el.current = 4;
    el.compact = true;
    await el.updateComplete;
    await expect(el.matches(':state(complete)')).to.equal(true);
    await expect(el.matches(':state(compact)')).to.equal(true);
  });

  it('clamps current: below 0 is the first step, past the end is all complete', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps compact current="-3"><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps>
    `);
    const summary = () => el.shadowRoot!.querySelector('[part="summary"]')!.textContent;
    await expect(el.currentStep?.labelText).to.equal('A');
    await expect(summary()).to.equal('Step 1 of 2: A');
    el.current = 99;
    await el.updateComplete;
    await expect(el.currentStep === null).to.equal(true);
    await expect(controls(el)).to.equal('span:,span:');
    await expect([...el.querySelectorAll('sta-step')].map(statesOf).join(' | ')).to.equal(
      'first complete | last complete',
    );
    // All complete: the summary names the last step.
    await expect(summary()).to.equal('Step 2 of 2: B');
    el.current = Number.NaN;
    await el.updateComplete;
    await expect(el.currentStep?.labelText).to.equal('A');
  });

  it('fires both events bubbling and composed; only sta-before-select is cancelable', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="1"><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps>
    `);
    const seen: string[] = [];
    for (const type of ['sta-before-select', 'sta-select']) {
      document.addEventListener(
        type,
        (e) => {
          seen.push(`${e.type}:${e.bubbles}:${e.composed}:${e.cancelable}`);
        },
        { once: true },
      );
    }
    controlOf(el, 0).click();
    await expect(seen.join()).to.equal(
      'sta-before-select:true:true:true,sta-select:true:true:false',
    );
  });

  it('fires nothing for changes made in code', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="1">
        <sta-step>A</sta-step><sta-step>B</sta-step><sta-step>C</sta-step>
      </sta-steps>
    `);
    const log = record(el);
    el.next();
    el.previous();
    el.current = 0;
    await el.updateComplete;
    el.querySelector('sta-step')!.status = 'error';
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    await expect(log.join()).to.equal('');
  });

  it('becomes a landmark with buttons when selectable is set later, and drops them when removed', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps current="1"><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps>
    `);
    const base = () => el.shadowRoot!.querySelector('[part="base"]')!.localName;
    const status = () => el.shadowRoot!.querySelector('[part="status"]') !== null;
    await expect(`${base()}:${controls(el)}:${status()}`).to.equal('div:span:,span:step:false');
    el.selectable = true;
    await el.updateComplete;
    await expect(`${base()}:${controls(el)}:${status()}`).to.equal('nav:button:,button:step:true');
    el.selectable = false;
    await el.updateComplete;
    await expect(`${base()}:${controls(el)}:${status()}`).to.equal('div:span:,span:step:false');
  });

  it('renames the landmark when label changes, and falls back to the term when removed', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps label="Checkout" current="1"
        ><sta-step href="#a">A</sta-step><sta-step>B</sta-step></sta-steps
      >
    `);
    const name = () => el.shadowRoot!.querySelector('nav')!.getAttribute('aria-label');
    await expect(name()).to.equal('Checkout');
    el.label = 'Order';
    await el.updateComplete;
    await expect(name()).to.equal('Order');
    el.removeAttribute('label');
    await el.updateComplete;
    await expect(name()).to.equal('Progress');
  });

  it("reflects a step's status and disabled, and reads index -1 outside a set", async () => {
    const step = document.createElement('sta-step');
    step.textContent = 'Alone';
    document.body.append(step);
    try {
      await step.updateComplete;
      await expect(step.index).to.equal(-1);
      step.status = 'error';
      step.disabled = true;
      await step.updateComplete;
      await expect(step.getAttribute('status')).to.equal('error');
      await expect(step.hasAttribute('disabled')).to.equal(true);
      // A lone step is text, with no number and no status word.
      await expect(step.control).to.equal(null);
      await expect(word(step)).to.equal('');
    } finally {
      step.remove();
    }
  });

  it('works again after it is moved: children, choosing, and measuring', async () => {
    const wrapper = await fixture<HTMLDivElement>(
      html`<div>
        <div id="a" style="inline-size: 60rem">
          <sta-steps selectable current="1"><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps>
        </div>
        <div id="b" style="inline-size: 20rem"></div>
      </div>`,
    );
    const el = wrapper.querySelector('sta-steps')!;
    wrapper.querySelector('#b')!.append(el);
    await el.updateComplete;
    const step = document.createElement('sta-step');
    step.textContent = 'C';
    el.append(step);
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    await expect(el.shadowRoot!.querySelectorAll('[part="item"]').length).to.equal(3);
    controlOf(el, 0).click();
    await expect(el.current).to.equal(0);
    // 20rem is narrower than three steps need, so the moved set measured itself again.
    await frames(3);
    await el.updateComplete;
    await expect(el.matches(':state(compact)')).to.equal(true);
  });

  it('cancels a pending status when removed', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps selectable current="0"><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps>
    `);
    el.next();
    el.remove();
    await frames();
    await expect(el.shadowRoot!.querySelector('[part="status"]')!.textContent).to.equal('');
  });

  it('passes axe with a disabled step, a current error, and author marker icons', async () => {
    const el = await fixture<StaSteps>(html`
      <sta-steps label="Checkout" nonlinear selectable current="1">
        <sta-step disabled>Cart</sta-step>
        <sta-step status="error" hint="Fix the address">Shipping</sta-step>
        <sta-step
          ><svg slot="marker" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6"></circle></svg
          >Payment</sta-step
        >
      </sta-steps>
    `);
    await el.updateComplete;
    await expect(el).to.be.accessible();
  });
});

describe('sta-steps (pre-review fixes)', () => {
  let keeper: HTMLElement;

  before(async () => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/tokens/tokens.css';
    const loaded = new Promise((resolve) => link.addEventListener('load', resolve));
    document.head.append(link);
    await loaded;
    keeper = document.createElement('sta-steps');
    keeper.innerHTML = '<sta-step>A</sta-step>';
    document.body.append(keeper);
  });

  after(() => keeper.remove());

  const FOUR = html`<sta-steps current="1">
    <sta-step href="#a">Cart</sta-step>
    <sta-step href="#b">Shipping</sta-step>
    <sta-step href="#c">Payment</sta-step>
    <sta-step href="#d">Review</sta-step>
  </sta-steps>`;

  async function placed(markup: ReturnType<typeof html>) {
    const wrapper = await fixture<HTMLDivElement>(
      html`<div style="--sta-steps-motion-duration: 0s">${markup}</div>`,
    );
    const el = wrapper.querySelector('sta-steps')!;
    await el.updateComplete;
    await Promise.all([...el.querySelectorAll('sta-step')].map((s) => s.updateComplete));
    await frames(3);
    return { wrapper, el, steps: [...el.querySelectorAll('sta-step')] };
  }

  it("sees a step's href set as a property (finding 1)", async () => {
    const { el, steps } = await placed(
      html`<sta-steps current="1"><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps>`,
    );
    steps[0].href = '/x';
    await settle(el);
    await steps[0].updateComplete;
    await expect(steps[0].control?.localName ?? 'none').to.equal('a');
    await expect(el.shadowRoot!.querySelector('[part="base"]')!.localName).to.equal('nav');
  });

  it("sees a step's label set as a property (finding 2)", async () => {
    const { el, steps } = await placed(
      html`<sta-steps compact current="0"
        ><sta-step label="Old"></sta-step><sta-step label="B"></sta-step
      ></sta-steps>`,
    );
    steps[0].label = 'New';
    await settle(el);
    await expect(el.shadowRoot!.querySelector('[part="summary"]')!.textContent).to.equal(
      'Step 1 of 2: New',
    );
  });

  it('resets a step moved out of its set (finding 3)', async () => {
    const { el, steps } = await placed(
      html`<sta-steps current="3"
        ><sta-step href="#a">A</sta-step><sta-step>B</sta-step
        ><sta-step href="#c">C</sta-step></sta-steps
      >`,
    );
    const step = steps[2];
    document.body.append(step);
    await settle(el);
    await step.updateComplete;
    await expect(step.index).to.equal(-1);
    await expect(step.control === null).to.equal(true);
    await expect(step.matches(':state(complete)')).to.equal(false);
    step.remove();
  });

  it('is compact in a narrow centered flex column, and returns when it widens (findings 4, 5)', async () => {
    const { wrapper, el } = await placed(
      html`<div
        style="inline-size: 20rem; display: flex; flex-direction: column; align-items: center"
      >
        ${FOUR}
      </div>`,
    );
    const box = wrapper.firstElementChild as HTMLElement;
    await expect(el.matches(':state(compact)')).to.equal(true);
    await expect(Math.round(el.getBoundingClientRect().width)).to.equal(320);
    box.style.inlineSize = '60rem';
    await frames(4);
    await el.updateComplete;
    await expect(el.matches(':state(compact)')).to.equal(false);
  });

  it('measures nothing while hidden (finding 6)', async () => {
    const { wrapper, el } = await placed(html`<div style="inline-size: 690px">${FOUR}</div>`);
    const box = wrapper.firstElementChild as HTMLElement;
    await expect(el.matches(':state(compact)')).to.equal(false);
    box.hidden = true;
    await frames(4);
    box.hidden = false;
    await frames(4);
    await el.updateComplete;
    await expect(el.matches(':state(compact)')).to.equal(false);
  });

  it('leaves hidden steps out (finding 7)', async () => {
    const { el, steps } = await placed(
      html`<div style="inline-size: 340px">
        <sta-steps current="0"
          ><sta-step>A</sta-step><sta-step>B</sta-step><sta-step hidden>C</sta-step></sta-steps
        >
      </div>`,
    );
    await expect(el.matches(':state(compact)')).to.equal(false);
    await expect(steps.map((s) => s.index).join()).to.equal('0,1,-1');
    await expect(steps[1].matches(':state(last)')).to.equal(true);
    await expect(steps[1].shadowRoot!.querySelector('[part="connector"]') === null).to.equal(true);
    steps[2].hidden = false;
    await settle(el);
    await expect(steps[2].index).to.equal(2);
  });

  it('starts a vertical connector below the marker when the label wraps (finding 8)', async () => {
    const { steps } = await placed(
      html`<div style="inline-size: 140px">
        <sta-steps orientation="vertical" current="1">
          <sta-step>A label long enough to wrap over several lines</sta-step>
          <sta-step>B</sta-step>
        </sta-steps>
      </div>`,
    );
    const marker = steps[0].shadowRoot!.querySelector('[part="marker"]')!.getBoundingClientRect();
    const line = steps[0].shadowRoot!.querySelector('[part="connector"]')!.getBoundingClientRect();
    await expect(line.top >= marker.bottom - 0.5).to.equal(true);
  });

  it('fires sta-select once the steps have rendered (finding 9)', async () => {
    const { el, steps } = await placed(
      html`<sta-steps selectable current="1"
        ><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps
      >`,
    );
    let seen = 'none';
    el.addEventListener('sta-select', () => {
      seen = steps[0].control?.getAttribute('aria-current') ?? 'null';
    });
    steps[0].control!.click();
    await expect(seen).to.equal('step');
  });

  it('chooses a step whose click a listener on the step stopped', async () => {
    const { el, steps } = await placed(
      html`<sta-steps selectable current="1"
        ><sta-step>A</sta-step><sta-step>B</sta-step></sta-steps
      >`,
    );
    steps[0].addEventListener('click', (e) => e.stopPropagation());
    steps[0].control!.click();
    await new Promise((r) => setTimeout(r, 50));
    await expect(el.current).to.equal(0);
  });

  it('focuses the summary when compact is set while a step has focus', async () => {
    const { el, steps } = await placed(html`<div style="inline-size: 48rem">${FOUR}</div>`);
    steps[0].control!.focus();
    el.compact = true;
    await el.updateComplete;
    await Promise.all(steps.map((s) => s.updateComplete));
    await frames();
    const active = el.shadowRoot!.activeElement;
    await expect(active?.getAttribute('part') ?? 'none').to.equal('summary');
    (document.activeElement as HTMLElement).blur();
    el.shadowRoot!.querySelector<HTMLElement>('[part="summary"]')!.blur();
    await expect(
      el.shadowRoot!.querySelector('[part="summary"]')!.hasAttribute('tabindex'),
    ).to.equal(false);
  });

  it("leaves the host's padding out of the width it measures", async () => {
    const { el } = await placed(
      html`<div style="inline-size: 500px">
        <sta-steps current="0" style="padding-inline: 40px"
          ><sta-step>A</sta-step><sta-step>B</sta-step><sta-step>C</sta-step></sta-steps
        >
      </div>`,
    );
    await expect(el.matches(':state(compact)')).to.equal(true);
  });

  it('announces nothing when code sets current in the task next() ran in', async () => {
    const { el } = await placed(
      html`<sta-steps selectable current="0"
        ><sta-step>A</sta-step><sta-step>B</sta-step><sta-step>C</sta-step></sta-steps
      >`,
    );
    el.next();
    el.current = 2;
    await el.updateComplete;
    await frames(3);
    await expect(el.shadowRoot!.querySelector('[part="status"]')!.textContent).to.equal('');
  });
});
