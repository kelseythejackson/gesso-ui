import { LitElement, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { customElement } from '../../internal/define.js';
import { actAfterClick } from '../../internal/activation.js';
import { LocalizeController } from '../../internal/localize.js';
import { variantConverter } from '../../internal/variant.js';
import {
  StaStep,
  STANDALONE,
  STEP_STATUSES,
  optionalString,
  stepFlush,
  stepState,
  stepsUpdate,
  type StaStepStatus,
} from './step.js';
import { styles } from './steps.styles.js';

export { StaStep, STEP_STATUSES, type StaStepStatus };

/** Warnings already given on this page, so each is logged once. */
const warned = new Set<string>();

/**
 * Dispatches `sta-before-select` (cancelable) or `sta-select` on the set. A module-level helper so
 * the manifest records the event names (CLAUDE.md section 5, All (docs tooling)).
 */
function dispatchSelect(
  host: HTMLElement,
  type: 'sta-before-select' | 'sta-select',
  detail: StaStepsSelectEventDetail,
): boolean {
  return host.dispatchEvent(
    new CustomEvent<StaStepsSelectEventDetail>(type, {
      detail,
      bubbles: true,
      composed: true,
      cancelable: type === 'sta-before-select',
    }),
  );
}

/** A click with a modifier or another button: the browser's own (a new tab), never a choice. */
function isModified(event: MouseEvent): boolean {
  return event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
}

/** Forgets which warnings were given. Tests only. */
export function resetStepsWarnings(): void {
  warned.clear();
}

/** Directions (steps.spec.md, API). */
export const STEPS_ORIENTATIONS = ['horizontal', 'vertical'] as const;

/** `horizontal` (default) or `vertical`. */
export type StaStepsOrientation = (typeof STEPS_ORIENTATIONS)[number];

/** Each step's status word; else the `stepComplete`, `stepIncomplete`, and `stepError` terms. */
export type StaStepsStatusFormatter = (status: StaStepStatus) => string;

/** The compact text and the status ("Step 2 of 4: Shipping"); else the `stepOf` term. */
export type StaStepsSummaryFormatter = (step: string, total: string, label: string) => string;

/**
 * Detail of `sta-before-select` and `sta-select` on `sta-steps`. Tabs declares both names in
 * `HTMLElementEventMap`, so only the detail type is exported here (CLAUDE.md section 5, All (event
 * typing)).
 */
export interface StaStepsSelectEventDetail {
  /** The chosen step's index, 0-based. */
  index: number;
  /** The current index before the choice. */
  previousIndex: number;
  /** The chosen step. */
  step: StaStep;
  /** The step's URL in link mode; `undefined` for a button. */
  href: string | undefined;
}

/**
 * Progress through a process of several steps: a checkout, a sign-up, a setup wizard. The steps
 * are an ordered list, in a navigation landmark when any step can be chosen; the current step is
 * marked `aria-current="step"`, and each step's status is read as a word. Completed steps are links
 * (with `href`) or buttons (`selectable`); the page shows each step's content.
 *
 * @summary Steps. Spec: src/components/steps/steps.spec.md
 *
 * @slot - The `sta-step`s, in order. Other children aren't shown.
 *
 * @attr {number} current - Index of the current step, 0-based. Equal to the number of steps: every step complete, none current. Default `0`.
 * @attr {string} label - The landmark's (or list's) accessible name. Default: the `steps` term ("Progress").
 * @attr {'horizontal' | 'vertical'} orientation - A row or a column. Default `horizontal`. Reflects.
 * @attr {boolean} selectable - Choosable steps without `href` are buttons, and choosing one changes `current`. Reflects.
 * @attr {boolean} nonlinear - Any step may be chosen, not only completed ones. Reflects.
 * @attr {boolean} compact - Always the compact form ("Step 2 of 4: Shipping"), at any width. Reflects.
 * @attr {boolean} quiet - No status announcement after a change, for pages that move focus to the new step's heading.
 *
 * @fires {CustomEvent<StaStepsSelectEventDetail>} sta-before-select - The user chose a step other than the current one, before anything changes. Cancelable: canceling stops the navigation, or keeps `current`.
 * @fires {CustomEvent<StaStepsSelectEventDetail>} sta-select - A button step changed `current` and rendered, or a link step is about to be followed.
 *
 * @csspart base - The landmark (`<nav>`), or a `<div>` when no step can be chosen.
 * @csspart list - The ordered list.
 * @csspart item - Each list item, holding one `sta-step`.
 * @csspart summary - "Step 2 of 4: Shipping" in the compact form.
 * @csspart status - The visually hidden status announced after a change in button mode.
 *
 * @cssprop --sta-steps-gap - Space between steps. Falls back to `--sta-space-2`.
 * @cssprop --sta-steps-item-min-inline-size - Each horizontal step's narrowest width; below it the row becomes the summary. Falls back to `--sta-size-steps-item` (10rem).
 * @cssprop --sta-steps-min-inline-size - The set's narrowest width in a shrink-to-fit parent. Falls back to `--sta-size-steps` (16rem).
 * @cssprop --sta-steps-marker-size - The marker's diameter. Falls back to `--sta-size-control-sm`.
 * @cssprop --sta-steps-marker-font-size - The marker's number. Falls back to `--sta-type-label-sm-font-size`.
 * @cssprop --sta-steps-marker-line-height - Its line height. Falls back to `--sta-type-label-sm-line-height`.
 * @cssprop --sta-steps-marker-font-weight - Its weight. Falls back to `--sta-font-weight-strong`.
 * @cssprop --sta-steps-marker-bg - An incomplete marker's fill. Falls back to `--sta-color-surface`; `Canvas` in forced colors.
 * @cssprop --sta-steps-marker-fg - Its number. Falls back to `--sta-color-text`; `CanvasText` in forced colors.
 * @cssprop --sta-steps-marker-border-color - Its ring. Falls back to `--sta-color-border`; `CanvasText` in forced colors.
 * @cssprop --sta-steps-current-marker-bg - The current marker's fill. Falls back to `--sta-color-surface`; `Canvas` in forced colors.
 * @cssprop --sta-steps-current-marker-fg - Its number. Falls back to `--sta-color-action-bg`; `CanvasText` in forced colors.
 * @cssprop --sta-steps-current-marker-border-color - Its 2px ring. Falls back to `--sta-color-action-bg`; `Highlight` in forced colors.
 * @cssprop --sta-steps-complete-marker-bg - A complete marker's fill. Falls back to `--sta-color-action-bg`; `CanvasText` in forced colors.
 * @cssprop --sta-steps-complete-marker-fg - Its check. Falls back to `--sta-color-action-fg`; `Canvas` in forced colors.
 * @cssprop --sta-steps-error-marker-bg - An error marker's fill (and the current error step's outer ring). Falls back to `--sta-color-danger-solid-bg`; `CanvasText` in forced colors.
 * @cssprop --sta-steps-error-marker-fg - Its cross. Falls back to `--sta-color-danger-solid-fg`; `Canvas` in forced colors.
 * @cssprop --sta-steps-connector-color - The line ahead of progress. Falls back to `--sta-color-border`; `CanvasText` in forced colors.
 * @cssprop --sta-steps-connector-complete-color - The line after a complete step, or an error step before the current one. Falls back to `--sta-color-action-bg`; `CanvasText` in forced colors.
 * @cssprop --sta-steps-connector-width - The line's thickness. Falls back to `--sta-border-width-strong`.
 * @cssprop --sta-steps-connector-gap - Space between the line and each marker. Falls back to `--sta-space-2`.
 * @cssprop --sta-steps-label-color - Labels. Falls back to `--sta-color-text`; `LinkText`, `ButtonText`, or `CanvasText` by kind in forced colors.
 * @cssprop --sta-steps-current-font-weight - The current step's label. Falls back to `--sta-font-weight-strong`.
 * @cssprop --sta-steps-error-color - An error step's label. Falls back to `--sta-color-danger-fg`.
 * @cssprop --sta-steps-font-weight - Labels' weight. Falls back to `--sta-type-label-md-font-weight`.
 * @cssprop --sta-steps-line-height - Labels' line height, so a tall page line height doesn't grow steps. Falls back to `--sta-type-label-md-line-height`.
 * @cssprop --sta-steps-hint-font-size - Hints. Falls back to `--sta-type-label-sm-font-size`.
 * @cssprop --sta-steps-hint-line-height - Falls back to `--sta-type-label-sm-line-height`.
 * @cssprop --sta-steps-hint-font-weight - Falls back to `--sta-type-label-sm-font-weight`.
 * @cssprop --sta-steps-hint-letter-spacing - Falls back to `--sta-type-label-sm-letter-spacing`.
 * @cssprop --sta-steps-hint-color - Falls back to `--sta-color-text-subtle`; `CanvasText` in forced colors.
 * @cssprop --sta-steps-summary-font-size - The compact summary. Falls back to `--sta-type-label-md-font-size`.
 * @cssprop --sta-steps-summary-line-height - Falls back to `--sta-type-label-md-line-height`.
 * @cssprop --sta-steps-summary-color - Falls back to `--sta-color-text-subtle`; `CanvasText` in forced colors.
 * @cssprop --sta-steps-control-padding - Space inside a step's link or button, around marker and label. Falls back to `--sta-space-2`.
 * @cssprop --sta-steps-control-radius - Its corners, hover fill, and focus ring. Falls back to `--sta-radius-control`.
 * @cssprop --sta-steps-control-bg-hover - A hovered or pressed link or button. Falls back to `--sta-color-surface-hover`.
 * @cssprop --sta-steps-focus-ring-color - Keyboard focus ring. Falls back to `--sta-focus-ring-color`; `CanvasText` in forced colors.
 * @cssprop --sta-steps-focus-ring-width - Its width. Falls back to `--sta-focus-ring-width`.
 * @cssprop --sta-steps-focus-ring-offset - Its distance from the control. Falls back to `--sta-focus-ring-offset`.
 * @cssprop --sta-steps-motion-duration - Color changes. Falls back to `--sta-motion-duration-short` (0s with reduced motion).
 *
 * @cssstate compact - The compact form is drawn, forced or because the row doesn't fit.
 * @cssstate complete - `current` equals the number of steps: every step is complete.
 */
@customElement('sta-steps')
export class StaSteps extends LitElement {
  static override styles = styles;

  /** Steps are assigned to their list items by script, so the author writes no `slot` attributes. */
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    slotAssignment: 'manual',
  };

  private readonly internals = this.attachInternals();

  /** Index of the current step, 0-based. Equal to the number of steps: every step complete. */
  @property({ type: Number, useDefault: true }) current = 0;

  /** The landmark's (or list's) accessible name; else the `steps` term ("Progress"). */
  @property({ converter: optionalString }) label: string | undefined;

  /** A row or a column. */
  @property({
    reflect: true,
    useDefault: true,
    converter: variantConverter('sta-steps', STEPS_ORIENTATIONS, 'horizontal', 'orientation'),
  })
  orientation: StaStepsOrientation = 'horizontal';

  /** Choosable steps without `href` are buttons, and choosing one changes `current`. */
  @property({ type: Boolean, reflect: true }) selectable = false;

  /** Any step may be chosen, not only completed ones. */
  @property({ type: Boolean, reflect: true }) nonlinear = false;

  /** Always the compact form, at any width. */
  @property({ type: Boolean, reflect: true }) compact = false;

  /** No status announcement after a change. */
  @property({ type: Boolean }) quiet = false;

  /**
   * Each step's status word. `undefined` uses the terms `stepComplete` ("Completed"),
   * `stepIncomplete` ("Not completed"), and `stepError` ("Has errors").
   */
  @property({ attribute: false }) statusFormatter: StaStepsStatusFormatter | undefined;

  /** The compact text and the status. `undefined` uses the `stepOf` term ("Step 2 of 4: Shipping"). */
  @property({ attribute: false }) summaryFormatter: StaStepsSummaryFormatter | undefined;

  /** The current step, or `null` when every step is complete (or there are none). */
  get currentStep(): StaStep | null {
    return this.steps[this.shownCurrent] ?? null;
  }

  /**
   * Moves `current` to the next step that isn't disabled, or past the last. Fires no events; in
   * button mode, says "Step 3 of 4: Payment" in the status unless `quiet` (open question 9).
   */
  next(): void {
    const steps = this.steps;
    let i = this.shownCurrent + 1;
    while (i < steps.length && steps[i].disabled) i++;
    i = Math.min(i, steps.length);
    if (i !== this.shownCurrent) this.moveTo(i);
  }

  /**
   * Moves `current` to the previous step that isn't disabled; nothing on the first. Fires no
   * events; the same status rule as `next()`.
   */
  previous(): void {
    const steps = this.steps;
    let i = this.shownCurrent - 1;
    while (i >= 0 && steps[i].disabled) i--;
    if (i >= 0) this.moveTo(i);
  }

  private readonly localize = new LocalizeController(this);

  /** The status's text: empty, then "Step 2 of 4: Shipping" a frame after a change (decision H). */
  @state() private statusText = '';
  private statusFrame = 0;

  /**
   * The step a method or the user moved to, so `willUpdate` keeps its status; `current` set in code
   * to anything else clears it.
   */
  private announceTarget: number | null = null;

  /** Moves `current` and says so in the status (button mode, unless `quiet`). */
  private moveTo(index: number): void {
    this.announceTarget = index;
    this.current = index;
    this.announce();
  }

  /**
   * Says "Step 2 of 4: Shipping" in the status: emptied now, filled a frame later, so the same text
   * twice is announced twice (Copy Button's rule).
   */
  private announce(): void {
    cancelAnimationFrame(this.statusFrame);
    this.statusText = '';
    this.statusFrame = requestAnimationFrame(() => {
      this.statusFrame = 0;
      if (!this.quiet && this.selectable) this.statusText = this.summaryText();
    });
  }

  private readonly childObserver = new MutationObserver((records) => {
    // A step taken out of the set forgets what the set told it (an index of -1, plain text).
    for (const record of records) {
      for (const node of record.removedNodes) {
        if (node instanceof StaStep && node.parentElement !== this) node[stepState](STANDALONE);
      }
    }
    this.requestUpdate();
  });

  /** @internal A step's `href` or `label` was set in code (`stepsUpdate`). */
  [stepsUpdate](): void {
    this.requestUpdate();
  }

  /** Whether a horizontal row fits its width (decision I); measured, not set by the author. */
  @state() private fits = true;

  /** The pending measuring frame, so many reports measure once. */
  private measureFrame = 0;

  /**
   * Reports the host's size. Measuring waits a frame (Toolbar's rule): switching forms inside the
   * callback would resize what is observed (CLAUDE.md section 5, Timeline).
   */
  private readonly resizeObserver = new ResizeObserver(() => this.scheduleMeasure());

  /** The compact form is drawn: forced with `compact`, or a horizontal row that doesn't fit. */
  private get shownCompact(): boolean {
    return this.compact || (this.orientation !== 'vertical' && !this.fits);
  }

  private scheduleMeasure(): void {
    if (this.measureFrame || !this.isConnected) return;
    this.measureFrame = requestAnimationFrame(() => {
      this.measureFrame = 0;
      this.measure();
    });
  }

  /**
   * Decision I: the row needs every step at its narrowest width plus the gaps. Once compact, it
   * returns to the row only with a quarter of a step to spare, so it can't flip at the boundary
   * (a scroll bar appearing, a rounding difference).
   */
  private measure(): void {
    const base = this.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    const list = base?.querySelector<HTMLElement>('[part="list"]');
    const item = list?.querySelector<HTMLElement>('[part="item"]');
    // Not drawn (hidden, in a closed panel): a width of 0 says nothing; measure once it is shown.
    if (!base || !list || !item || base.getClientRects().length === 0) return;
    // The base's content box: the host's padding is left out, and transforms don't count.
    const available = base.clientWidth;
    const count = this.steps.length;
    const min = getComputedStyle(item).minInlineSize;
    const itemMin = min.endsWith('%') ? (parseFloat(min) / 100) * available : parseFloat(min) || 0;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const needed = count * itemMin + (count - 1) * gap;
    // Half a pixel absorbs fractional widths (CLAUDE.md section 5, All (testing, Linux)).
    let fits = this.fits ? available + 0.5 >= needed : available >= needed + itemMin / 4;
    // Focus is never lost (CLAUDE.md section 3.5): while a step's link or button has focus the row
    // stays, and focus leaving measures again (Toolbar's rule for a focused child).
    if (!fits && this.fits && this.steps.some((step) => step.shadowRoot?.activeElement)) {
      fits = true;
    }
    if (fits !== this.fits) this.fits = fits;
  }

  /** The step whose link or button had focus before a render, for the focus rule. */
  private focusedStep: StaStep | null = null;

  constructor() {
    super();
    // Clicks on the steps' links and buttons, from their shadow roots (composed). Enter on a link
    // and Enter or Space on a button arrive as clicks, so the keys need nothing of their own.
    // Capture, so a page listener on a step that stops the click still leaves it chosen, as a
    // stopped click is (decision F).
    this.addEventListener('click', (event) => this.onClick(event), { capture: true });
    // A row kept for focus may not fit: measure once focus has left.
    this.addEventListener('focusout', () => this.scheduleMeasure());
  }

  /** A user's click on a step's link or button: choose it (decisions C and F). */
  private onClick(event: MouseEvent): void {
    if (isModified(event)) return;
    const path = event.composedPath();
    const steps = this.steps;
    const index = steps.findIndex((step) => {
      const control = step.control;
      return control !== null && path.includes(control);
    });
    if (index < 0) return;
    const previousIndex = this.shownCurrent;
    // The current step stays a control but fires nothing (decision F).
    if (index === previousIndex) return;
    const step = steps[index];
    const link = step.control instanceof HTMLAnchorElement;
    const href = link ? step.href : undefined;
    actAfterClick(event, () => {
      // A click whose propagation a page stopped settles after dispatch, when the browser is
      // already following the link and can't be stopped: as a native link, choose nothing
      // (Pagination's rule).
      if (link && event.eventPhase === Event.NONE) return;
      const detail: StaStepsSelectEventDetail = { index, previousIndex, step, href };
      if (!dispatchSelect(this, 'sta-before-select', detail)) {
        if (link) event.preventDefault();
        return;
      }
      if (link) {
        // Link mode: the browser follows the link; the next page sets `current`.
        dispatchSelect(this, 'sta-select', detail);
        return;
      }
      this.moveTo(index);
      this.performUpdate();
      // `sta-select` comes once the steps show it too (`aria-current` on the new step).
      for (const s of this.steps) s[stepFlush]();
      dispatchSelect(this, 'sta-select', detail);
    });
  }

  /** The `sta-step` children, in order; a step with `hidden` is left out (not counted). */
  private get steps(): StaStep[] {
    return [...this.children].filter((c): c is StaStep => c instanceof StaStep && !c.hidden);
  }

  /** `current` as shown: a whole number from 0 to the number of steps. */
  private get shownCurrent(): number {
    const n = this.steps.length;
    const c = Number.isFinite(this.current) ? Math.trunc(this.current) : 0;
    return Math.min(Math.max(c, 0), n);
  }

  override connectedCallback(): void {
    // Steps parsed with the set connect after it (CLAUDE.md section 5, child upgrade order).
    customElements.upgrade(this);
    super.connectedCallback();
    // Steps added, removed, or reordered, and a step's own status, disabled, or href changing.
    this.childObserver.observe(this, {
      childList: true,
      subtree: true,
      // A step's label text, for the compact summary.
      characterData: true,
      attributeFilter: ['status', 'disabled', 'href', 'label', 'hidden'],
    });
    this.resizeObserver.observe(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.childObserver.disconnect();
    this.resizeObserver.disconnect();
    cancelAnimationFrame(this.measureFrame);
    this.measureFrame = 0;
    cancelAnimationFrame(this.statusFrame);
    this.statusFrame = 0;
  }

  /** Whether any step can be a link or a button: the base is a `<nav>` (decision B). */
  private get navigable(): boolean {
    return this.selectable || this.steps.some((step) => step.href !== undefined);
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    // `current` set in code makes an earlier status stale: clear it, announce nothing.
    if (changed.has('current') && this.announceTarget !== this.shownCurrent) {
      cancelAnimationFrame(this.statusFrame);
      this.statusFrame = 0;
      this.statusText = '';
    }
    this.announceTarget = null;

    // Hidden steps are left out: plain text with no number, as outside a set.
    for (const child of this.children) {
      if (child instanceof StaStep && child.hidden) child[stepState](STANDALONE);
    }

    const steps = this.steps;
    // Focus rule: note the step whose control has focus, before its control may stop being one.
    this.focusedStep = steps.find((step) => step.shadowRoot?.activeElement) ?? null;
    const current = this.shownCurrent;
    const set = (name: string, on: boolean) =>
      on ? this.internals.states.add(name) : this.internals.states.delete(name);
    set('complete', steps.length > 0 && current === steps.length);
    set('compact', this.shownCompact && steps.length > 0);
    if (
      [...this.children].some((child) => !(child instanceof StaStep)) &&
      !warned.has('children')
    ) {
      warned.add('children');
      console.warn('sta-steps: only sta-step children are shown. Put other content outside it.');
    }
    const words: Record<StaStepStatus, string> = {
      complete: this.statusWord('complete'),
      incomplete: this.statusWord('incomplete'),
      error: this.statusWord('error'),
    };
    steps.forEach((step, index) => {
      const derived: StaStepStatus = index < current ? 'complete' : 'incomplete';
      const status = step.status ?? derived;
      const isCurrent = index === current;
      // Decision E: not disabled, and nonlinear, or complete or in error, or current.
      const choosable =
        !step.disabled &&
        (this.nonlinear || status === 'complete' || status === 'error' || isCurrent);
      // Decision C: a link with `href`, else a button when selectable, else text.
      const kind = !choosable
        ? 'text'
        : step.href !== undefined
          ? 'link'
          : this.selectable
            ? 'button'
            : 'text';
      step[stepState]({
        index,
        total: steps.length,
        status,
        current: isCurrent,
        kind,
        statusText: words[status],
        number: this.format(index + 1),
        before: index < current,
        vertical: this.orientation === 'vertical',
      });
    });
  }

  private statusWord(status: StaStepStatus): string {
    if (this.statusFormatter) return this.statusFormatter(status);
    return this.localize.term(
      status === 'complete' ? 'stepComplete' : status === 'error' ? 'stepError' : 'stepIncomplete',
    );
  }

  private format(n: number): string {
    try {
      return new Intl.NumberFormat(this.localize.lang).format(n);
    } catch {
      return new Intl.NumberFormat().format(n);
    }
  }

  /** "Step 2 of 4: Shipping": the compact summary and the status. When all are complete, the last. */
  private summaryText(): string {
    const steps = this.steps;
    if (steps.length === 0) return '';
    const index = Math.min(this.shownCurrent, steps.length - 1);
    const step = this.format(index + 1);
    const total = this.format(steps.length);
    const label = steps[index].labelText;
    return this.summaryFormatter
      ? this.summaryFormatter(step, total, label)
      : this.localize.term('stepOf', step, total, label);
  }

  protected override render() {
    const steps = this.steps;
    if (steps.length === 0) return nothing;
    const name = (this.label ?? this.localize.term('steps')) || nothing;
    const compact = this.shownCompact;
    // `role="list"`: WebKit can drop list semantics from a list drawn without markers (Timeline's
    // rule). The name sits on the landmark, else on the list (decision B).
    const list = html`<ol
      part="list"
      role="list"
      aria-label=${this.navigable ? nothing : name}
      ?hidden=${compact}
    >
      ${steps.map(() => html`<li part="item"><slot></slot></li>`)}
    </ol>`;
    // The built-in "Step 2 of 4: Shipping" keeps the order its term was written in (Badge's rule);
    // a formatter's text keeps the page's direction.
    const summaryDir = this.summaryFormatter ? undefined : this.localize.termDirection('stepOf');
    const summary = compact
      ? html`<p part="summary" dir=${summaryDir ?? nothing}>${this.summaryText()}</p>`
      : nothing;
    const status = this.selectable
      ? html`<div part="status" class="read" role="status">${this.statusText}</div>`
      : nothing;
    return this.navigable
      ? html`<nav part="base" aria-label=${name}>${list}${summary}${status}</nav>`
      : html`<div part="base">${list}${summary}${status}</div>`;
  }

  protected override updated(): void {
    const slots = this.renderRoot.querySelectorAll<HTMLSlotElement>('li[part="item"] > slot');
    const steps = this.steps;
    slots.forEach((slot, i) => {
      const step = steps[i];
      if (step && slot.assignedNodes()[0] !== step) slot.assign(step);
    });
    // Steps added or removed, or another orientation, change the width the row needs.
    this.scheduleMeasure();
    const focused = this.focusedStep;
    this.focusedStep = null;
    if (focused) void this.restoreFocus(focused);
  }

  /**
   * Focus rule (steps.spec.md, Focus rules): when the focused step's control was replaced (it
   * became text, or a link became a button), focus its new control; if it has none, the current
   * step's; if that is text, the nearest choosable step before it; else focus stays with the page.
   */
  private async restoreFocus(focused: StaStep): Promise<void> {
    await Promise.all(this.steps.map((step) => step.updateComplete));
    const active = document.activeElement;
    // `compact` set while a step had focus hides every control (focus stays on the hidden control
    // until the next rendering update): the summary takes focus, as Random Content's item does,
    // until it loses it.
    if (this.shownCompact) {
      if (active && active !== document.body && !this.contains(active)) return;
      const summary = this.renderRoot.querySelector<HTMLElement>('[part="summary"]');
      if (summary) {
        summary.tabIndex = -1;
        summary.addEventListener('blur', () => summary.removeAttribute('tabindex'), { once: true });
        summary.focus();
      }
      return;
    }
    // Focus moved on its own (the control was kept, or the user moved it): nothing to do.
    if (active && active !== document.body) return;
    if (focused.isConnected && focused.control) {
      focused.control.focus();
      return;
    }
    const steps = this.steps;
    for (let i = Math.min(this.shownCurrent, steps.length - 1); i >= 0; i--) {
      const control = steps[i].control;
      if (control) {
        control.focus();
        return;
      }
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sta-steps': StaSteps;
  }
}
