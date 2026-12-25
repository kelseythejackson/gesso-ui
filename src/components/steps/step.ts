import { LitElement, html, nothing } from 'lit';
import type { ComplexAttributeConverter } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import { iconTemplate } from '../../internal/icons.js';
import { warnUnknownVariant } from '../../internal/variant.js';
import { stepStyles } from './steps.styles.js';

/** A step's status (steps.spec.md, API). Unset, the status is derived from the parent's `current`. */
export const STEP_STATUSES = ['complete', 'incomplete', 'error'] as const;

/** `complete`, `incomplete`, or `error`. */
export type StaStepStatus = (typeof STEP_STATUSES)[number];

/**
 * The `status` converter: a missing attribute is unset (`undefined`, so nothing is reflected and
 * the status is derived); an unknown value reads as unset and warns once per page (CLAUDE.md
 * section 6, Variants, as Timeline's `variant`). `variantConverter()` needs a named fallback value,
 * and "derived" has none.
 */
const statusAttribute: ComplexAttributeConverter<StaStepStatus | undefined> = {
  fromAttribute(value: string | null): StaStepStatus | undefined {
    if (value === null) return undefined;
    if ((STEP_STATUSES as readonly string[]).includes(value)) return value as StaStepStatus;
    warnUnknownVariant('sta-step', value, STEP_STATUSES, 'derived', 'status');
    return undefined;
  },
  toAttribute(value: StaStepStatus | undefined): string | null {
    return value ?? null;
  },
};

/** What a `sta-steps` tells its step (see `stepState`). */
export interface StepState {
  /** Its position, 0-based. */
  index: number;
  /** The number of steps. */
  total: number;
  /** Its status as shown: set, or derived from the parent's `current`. */
  status: StaStepStatus;
  /** The current step. */
  current: boolean;
  /** What its control is: a link, a button, or text (decisions C and E). */
  kind: 'link' | 'button' | 'text';
  /** Its status word ("Completed"), read after the label. */
  statusText: string;
  /** Its number as shown in the marker, formatted in the set's language. */
  number: string;
  /** Before the current step: its connector shows progress even when it has errors. */
  before: boolean;
  /** The set is a column: the label beside the marker, the connector downward. */
  vertical: boolean;
}

/**
 * @internal
 * The state before a `sta-steps` tells the step otherwise: a lone step is text, with no number and
 * no status word.
 */
export const STANDALONE: StepState = {
  index: -1,
  total: 0,
  status: 'incomplete',
  current: false,
  kind: 'text',
  statusText: '',
  number: '',
  before: false,
  vertical: false,
};

/** Warnings already given on this page, so each is logged once. */
const warned = new Set<string>();

/** Forgets which warnings were given. Tests only. */
export function resetStepWarnings(): void {
  warned.clear();
}

/**
 * Reads a removed attribute as `undefined`, not Lit's `null`, so a step whose `href` is removed
 * stops being a link (CLAUDE.md section 5, reflected properties; Icon's converter).
 */
export const optionalString = {
  fromAttribute: (value: string | null): string | undefined => value ?? undefined,
};

/** The control's class for visually hidden text that is still read. */
const READ = 'read';

/**
 * @internal
 * Package-internal hook (not public API) for `<sta-steps>`, as Timeline's `timelineItemState`: the
 * steps element tells each step its position, status, and whether it is current.
 */
export const stepState = Symbol('staple.stepState');

/**
 * @internal
 * Package-internal hooks (not public API): a step tells its `<sta-steps>` that a property the set
 * reads changed (`href` and `label` don't reflect, so the set's attribute observer can't see them
 * set in code), and the set renders its steps before `sta-select` (`stepFlush`).
 */
export const stepsUpdate = Symbol('staple.stepsUpdate');
/** @internal */
export const stepFlush = Symbol('staple.stepFlush');

/**
 * One step in a `<sta-steps>`: a marker, a label, and an optional hint. A completed step (or any
 * step, in a nonlinear set) is a link when it has `href`, or a button when the set is
 * `selectable`; otherwise it is text. Its status is read as a word, never shown by color alone.
 *
 * Its tokens are `sta-steps`' (`--sta-steps-*`): set on the set, they reach every step; set on
 * one step, they change only it.
 *
 * @summary Step. Spec: src/components/steps/steps.spec.md
 *
 * @slot - The step's label: short text, phrasing content only. Wins over the `label` attribute.
 * @slot hint - Secondary text ("Optional"). Wins over the `hint` attribute.
 * @slot marker - An icon (a `<sta-icon>`, an `<svg>`) in place of the number. Decorative: never read. Replaced by the status shape when complete or in error.
 *
 * @attr {string} href - The step's URL. A step that can be chosen and has `href` is a link.
 * @attr {'complete' | 'incomplete' | 'error'} status - Overrides the status derived from the set's `current`. An unknown value reads as unset and logs one warning per page. Reflects.
 * @attr {boolean} disabled - Never choosable, whatever its status; drawn as an ordinary text step. Reflects.
 * @attr {string} label - Plain-text label, the default slot's fallback.
 * @attr {string} hint - Plain-text hint, the `hint` slot's fallback; describes the step.
 *
 * @csspart base - The step's root.
 * @csspart control - The link, button, or text around the marker and label.
 * @csspart marker - The circle with the number, the icon, or the status shape.
 * @csspart label - Around the label.
 * @csspart hint - The hint.
 * @csspart connector - The line to the next step; not rendered on the last.
 *
 * @cssstate current - The current step.
 * @cssstate complete - Its status is complete, set or derived.
 * @cssstate incomplete - Its status is incomplete, set or derived.
 * @cssstate error - Its status is error.
 * @cssstate choosable - It is a link or a button.
 * @cssstate link - It is a link.
 * @cssstate first - The first step in its set.
 * @cssstate last - The last step in its set; it draws no connector.
 */
@customElement('sta-step')
export class StaStep extends LitElement {
  static override styles = stepStyles;

  private readonly internals = this.attachInternals();

  /** The step's URL. A choosable step with `href` is a link. */
  @property({ converter: optionalString }) href: string | undefined;

  /**
   * Overrides the derived status: `complete`, `incomplete`, or `error`. `undefined` (no attribute)
   * is derived from the set's `current`: steps before it complete, the rest incomplete.
   */
  @property({ reflect: true, converter: statusAttribute }) status: StaStepStatus | undefined;

  /** Never choosable, whatever its status; drawn as an ordinary text step, not dimmed. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /** Plain-text label, the default slot's fallback. */
  @property({ converter: optionalString }) label: string | undefined;

  /** Plain-text hint, the `hint` slot's fallback. */
  @property({ converter: optionalString }) hint: string | undefined;

  /** Its position, 0-based; `-1` outside a `sta-steps`. */
  get index(): number {
    return this.state.index;
  }

  /** What the set told this step (`stepState`). */
  private state: StepState = STANDALONE;

  /** @internal Called by `sta-steps` (`stepState`); sets this step's custom states. */
  [stepState](state: StepState): void {
    const states = this.internals.states;
    const set = (name: string, on: boolean) => (on ? states.add(name) : states.delete(name));
    set('first', state.index === 0);
    set('last', state.index === state.total - 1);
    set('current', state.current);
    set('choosable', state.kind !== 'text');
    set('link', state.kind === 'link');
    for (const status of STEP_STATUSES) set(status, state.status === status);
    const s = this.state;
    if ((Object.keys(state) as (keyof StepState)[]).some((key) => s[key] !== state[key])) {
      this.state = state;
      this.requestUpdate();
    }
  }

  /** @internal Renders now if a render is waiting: the set's `sta-select` follows its steps' render. */
  [stepFlush](): void {
    if (this.isUpdatePending) this.performUpdate();
  }

  /** @internal The step's label as plain text, for the set's summary and status. */
  get labelText(): string {
    const own = [...this.childNodes]
      .filter((n) => !(n instanceof Element && n.hasAttribute('slot')))
      .map((n) => n.textContent ?? '')
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
    return own || (this.label ?? '').trim();
  }

  /** @internal The step's link or button, if it is one: for the set's focus rules. */
  get control(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('a[part="control"], button[part="control"]');
  }

  /** Whether the author gave a hint: the `hint` attribute or `hint` slot content. */
  private hasHint = false;

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    // Set in code, `href` and `label` change what the set shows (a link, the summary).
    if (changed.has('href') || changed.has('label')) {
      const parent = this.parentElement;
      const update: unknown = parent ? Reflect.get(parent, stepsUpdate) : undefined;
      if (typeof update === 'function') update.call(parent);
    }
    // Read from the light DOM, not `slotchange`, so the first render is right (CLAUDE.md
    // section 5, slotted content).
    this.hasHint = Boolean(this.hint) || this.querySelector(':scope > [slot="hint"]') !== null;
    if (this.state.index >= 0 && !this.labelText && !warned.has('name')) {
      warned.add('name');
      console.warn(
        'sta-step: a step has no label, so its link or button has no name. Put its label inside <sta-step>, or set label.',
      );
    }
  }

  protected override render() {
    const { kind, status, current, statusText, number } = this.state;
    // The marker is decorative (decision G): a complete or error step draws its status shape in
    // place of the number or the author's icon (open question 5); the status word is read.
    const marker =
      status === 'complete'
        ? iconTemplate('check')
        : status === 'error'
          ? iconTemplate('close')
          : html`<slot name="marker">${number || nothing}</slot>`;
    // Name from content: the label, then ", Completed" (visually hidden). Chromium puts a space
    // where slotted text ends, so its name reads "Cart , Completed"; a zero-size comma didn't help
    // across the slot (measured 2026-12-17), and an `aria-label` would hide the text from
    // translation tools (decision G). The hint sits outside the control and describes it, so the
    // name stays short (WCAG 2.5.3; Command Palette's rule).
    const content = html`<span part="marker" aria-hidden="true">${marker}</span
      ><span part="label"
        ><slot @slotchange=${this.handleSlotChange}>${this.label ?? nothing}</slot></span
      >${statusText ? html`<span class=${READ}>, ${statusText}</span>` : nothing}`;
    const ariaCurrent = current ? 'step' : nothing;
    const describedBy = this.hasHint ? 'hint' : nothing;
    const control =
      kind === 'link'
        ? html`<a
            part="control"
            href=${this.href ?? ''}
            aria-current=${ariaCurrent}
            aria-describedby=${describedBy}
            >${content}</a
          >`
        : kind === 'button'
          ? html`<button
              part="control"
              type="button"
              aria-current=${ariaCurrent}
              aria-describedby=${describedBy}
            >
              ${content}
            </button>`
          : html`<span part="control" aria-current=${ariaCurrent} aria-describedby=${describedBy}
              >${content}</span
            >`;
    return html`
      <div part="base" class=${this.state.vertical ? 'vertical' : 'horizontal'}>
        ${control}
        <span part="hint" id="hint" ?hidden=${!this.hasHint}
          ><slot name="hint" @slotchange=${this.handleSlotChange}
            >${this.hint ?? nothing}</slot
          ></span
        >
        ${
          this.state.index === this.state.total - 1
            ? nothing
            : html`<span
                part="connector"
                class=${
                  status === 'complete' || (status === 'error' && this.state.before)
                    ? 'done'
                    : nothing
                }
                aria-hidden="true"
              ></span>`
        }
      </div>
    `;
  }

  /** Slotted label or hint content was added or removed: re-read it in `willUpdate`. */
  private readonly handleSlotChange = (): void => {
    this.requestUpdate();
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-step': StaStep;
  }
}
