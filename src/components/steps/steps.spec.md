# `sta-steps` specification

**Status:** Stage 2 approved 2026-12-17; Stage 2b approved 2026-12-17 (`steps.visual.md`, Figma "Steps – spec mockup", open items 1–5); Stages 3–8 (scaffold through documentation) done 2026-12-17; Stage 10 pre-review done 2026-12-17 (amendments P1–P3 approved 2026-12-17); Stage 9 (cross-browser and screen readers) next, then Stage 10
**Approval:** Kelsey Jackson, 2026-12-17, in chat ("Approve open questions 1–10 and decisions A–J
as recommended"): each as recommended. Stage 2b amendments (visual spec open items 1–5): Kelsey
Jackson, 2026-12-17, in chat ("Approve all five"), folded into Tokens below.

Items marked **verify** were not confirmed by fetching a source or running code for this draft.
Nothing here was measured in a browser yet; the flagged risks say what Stage 4 measures.

## Assumptions

- WCAG 2.2 AA; the last 2 versions of Chrome, Edge, Firefox, and Safari (macOS and iOS); Lit 3.3
  with shadow DOM (CLAUDE.md section 2).
- Backlog row 59 (CLAUDE.md section 9) and `docs/robustness-backlog.plan.md` C8 are the starting
  draft. This spec changes three of its choices, each recorded as a decision: the current step is
  an index on `sta-steps` read 0-based (C8 left the base open), a step's `status` no longer has
  `current` or `upcoming` values (decision D), and the narrow form is measured, not a fixed
  breakpoint (decision I).
- Dependencies (all built): Pagination's selection model and `actAfterClick()`
  (`src/internal/activation.ts`), Breadcrumb's and Timeline's list-of-items structure, Icon's
  shapes (`check` and the `danger` tone shape), `LocalizeController`, and the format module for
  numbers.
- No product requirements beyond the backlog row. The use cases below are assumed.

## Summary

|                 |                                                                                                                                                                                                                                          |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Element         | `sta-steps` (sub-element: `sta-step`)                                                                                                                                                                                                    |
| Class           | `StaSteps`, `StaStep`                                                                                                                                                                                                                    |
| APG pattern     | None: parts follow [Link](https://www.w3.org/WAI/ARIA/apg/patterns/link/), [Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/), the [Breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/) list, and landmark regions |
| Native element  | None for steps; it composes `<nav>`, `<ol>`, `<li>`, `<a href>` / `<button>`. The gap it fills is below                                                                                                                                  |
| Form-associated | No                                                                                                                                                                                                                                       |
| Open contract   | No                                                                                                                                                                                                                                       |

**Purpose.** Shows where the user is in a process they are working through (checkout,
sign-up, a multi-page form): which steps are done, which one they are on, and which are left, and
lets them go back to a step they have finished. Each step's state is in text, not only color or an
icon. It is an indicator and a way back, not a container: the page shows the step's content.

**Use cases**

- A checkout rendered on the server, one URL per step: completed steps are links back.
- A single-page sign-up flow that swaps panels in script: completed steps are buttons; the page
  listens for `sta-select` and shows that panel.
- A long form split over pages where any step can be visited in any order (`nonlinear`), with
  steps that failed validation marked `status="error"`.
- A read-only "Step 2 of 4" indicator above a form, with nothing to choose.

**Non-goals**

- The steps' content. The page shows it; APG advises against tabs for a wizard's pages, and a
  wizard's Next and Back buttons are the page's own (`sta-button`).
- Order or delivery tracking, where the user isn't doing the steps: that is Timeline (row 60),
  with a status per event and no current step.
- Progress within a step (a percentage): Progress (row 35) next to it.
- Deciding which steps are allowed. The page knows what is valid; the component applies one rule
  (decision E) to what the page tells it.

### The gap it fills (CLAUDE.md section 1)

| Need                         | By hand                                                                           | The component                                                                                                   |
| ---------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Each step's state            | A checkmark or color with no words; screen readers hear "Shipping" for every step | Status in text for every step ("Completed", "Not completed", "Has errors"), localized; a shape as well as color |
| The current step             | `aria-current="step"` forgotten or put on the `<li>`                              | Always on the current step's link, button, or text                                                              |
| Which steps can be chosen    | Upcoming steps left as live links, or dimmed links below contrast                 | One rule (decision E); steps that can't be chosen are plain text, never dimmed controls                         |
| Focus in script-driven flows | Focus dropped when the focused button re-renders                                  | Kept, with a documented target (Focus rules)                                                                    |
| Announcing a change          | Nothing said when the step changes in place                                       | A polite status in button mode (decision H), as Pagination                                                      |
| Narrow screens               | Five labeled steps overflow a 320px screen                                        | "Step 2 of 4: Shipping" when the row doesn't fit (decision I)                                                   |
| Right-to-left                | Connectors and order drawn with physical properties                               | Logical properties throughout; connectors follow the reading direction                                          |

## APG pattern link

- Pattern: none. The [APG patterns index](https://www.w3.org/WAI/ARIA/apg/patterns/) has no
  stepper, wizard, or progress-steps pattern (read 2026-12-17).
- Patterns its parts follow:
  - [Breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/): an ordered list in a named
    `nav`, with `aria-current` on the current item, which may be a link or plain text.
  - [Link](https://www.w3.org/WAI/ARIA/apg/patterns/link/) (link mode) and
    [Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) (button mode): native elements, no
    keys added.
  - [Landmark regions](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/): a
    `navigation` landmark only while steps can be chosen (decision B).
- `aria-current="step"`: ARIA 1.2 defines the `step` token for "the current step within a
  process" ([ARIA 1.2, `aria-current`](https://www.w3.org/TR/wai-aria-1.2/#aria-current), read
  2026-12-17).
- Native elements: `<nav>`, `<ol>`, `<li>`, `<a href>`, `<button>`, each with its role, keys, and
  focus and no ARIA.
- What the component doesn't do: no arrow keys or roving tabindex (each choosable step is a Tab
  stop, as any list of links); no step panels; no Next / Back buttons; no animation between steps.

## Deviations

There is no pattern to deviate from. Choices that differ from common hand-written markup:

| Choice                                                                                  | Reason                                                                                                                                               | Source / evidence                             |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Each step's link or button is rendered in the step's shadow root, not written by author | Whether a step is a link, a button, or text changes as the user moves (decision E), so the component must make the element; Breadcrumb's item model  | Breadcrumb decision B (revised)               |
| Steps that can't be chosen are text, not disabled controls                              | A disabled control is read as "dimmed" or skipped, and dimmed text falls below contrast; text with "Not completed" says the same without a dead stop | Pagination decision G; C8                     |
| No `navigation` landmark when nothing can be chosen                                     | A landmark of plain text has nothing to navigate; the list is still named                                                                            | Decision B                                    |
| The hint is outside the link or button, linked as its description                       | Visible text inside a control but missing from its name fails WCAG 2.5.3 checks; a description keeps the name short                                  | Command Palette, CLAUDE.md section 5          |
| The marker's number is hidden from screen readers                                       | The list already gives the position ("2 of 4"); "2 Shipping" read as a name adds nothing                                                             | **verify** axe's 2.5.3 rule in Stage 4 (risk) |

## Roles, states, and properties

| Item                 | Value(s)                                                                 | Set on                                                                                              | Driven by                                                     | Requirement                            |
| -------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------- |
| Landmark             | `navigation` (native), or none                                           | `sta-steps`' shadow `<nav part="base">`, or `<div part="base">` (decision B)                        | `selectable`, or any step with `href`                         | Landmark regions                       |
| Name                 | "Progress" (locale term `steps`)                                         | `aria-label` on the shadow `<nav>`, else on the `<ol>`                                              | `label`, else the term                                        | Needed when there are several          |
| List                 | `list` / `listitem` (native; `role="list"` kept for WebKit, as Timeline) | Shadow `<ol part="list">`, one `<li part="item">` per step, each holding a manual slot              | The `sta-step` children                                       | Breadcrumb example                     |
| Step control         | `link` / `button` (native), or text                                      | `sta-step`'s shadow `<a part="control" href>` / `<button part="control">` / `<span part="control">` | Decision E                                                    | Link / Button pattern                  |
| Step name            | The label, then the status word: "Shipping, Completed"                   | Text inside the control: the label slot and a visually hidden status                                | Default slot or `label`; the step's status; `statusFormatter` | WCAG 1.4.1, 1.3.1                      |
| Current step         | `aria-current="step"`                                                    | The current step's control (`<a>`, `<button>`, or `<span>`)                                         | `sta-steps` `current`                                         | ARIA 1.2; Breadcrumb pattern           |
| Hint                 | Description of the control                                               | `aria-describedby` from the control to the step's shadow `<span part="hint">` (same tree)           | `hint` slot or attribute                                      | —                                      |
| Marker               | Hidden (`aria-hidden="true"`)                                            | The step's shadow `<span part="marker">`: number, `marker` slot, or a status shape                  | Status and position                                           | Decorative; the status word carries it |
| Connector            | Hidden (`aria-hidden="true"`)                                            | The step's shadow `<span part="connector">`; none after the last step                               | Position                                                      | Decorative                             |
| Status (button mode) | `status`, polite: "Step 1 of 4: Contact" after a user change             | `sta-steps`' shadow `<div role="status" part="status">`                                             | Decision H                                                    | WCAG 4.1.3                             |
| Summary (narrow)     | "Step 2 of 4: Shipping" (term `stepOf`)                                  | `sta-steps`' shadow `<p part="summary">`, shown only in the compact form                            | Decision I                                                    | WCAG 1.4.10                            |
| Host semantics       | No role; no `role` / `aria-*` attributes on either host                  | Hosts                                                                                               | CLAUDE.md 3.3                                                 |                                        |

## Keyboard

The parts follow the Link and Button patterns; the component adds no keys.

| Key               | Action                                                              | Provided natively? | Test                                                                           |
| ----------------- | ------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------ |
| Tab / Shift + Tab | Moves through the choosable steps in order; text steps take no stop | Yes                | Tab order matches the same links or buttons outside the component, same engine |
| Enter             | Link mode: follows the link. Button mode: goes to that step         | Yes (activation)   | Enter on a completed step → `sta-before-select`, then navigation or `current`  |
| Space             | Button mode only: goes to that step (links don't take Space)        | Yes                | Space on a step button; Space on a step link does nothing                      |
| Shift + F10       | Link mode: the browser's link menu                                  | Yes                | Stage 9 (can't be automated)                                                   |

## Focus rules

- Focusable elements: each step's shadow `<a>` or `<button>`. Neither host is focusable or uses
  `delegatesFocus`; `el.focus()` does nothing, as Pagination and Breadcrumb (open question 7).
- Tab order: DOM order, in both orientations and in right-to-left.
- Button mode: choosing a step makes it current. The current step stays a control (activating it
  fires nothing), so focus stays on the chosen step's button (decision F).
- When `current`, a step's `status`, or the mode changes and the focused control stops being one
  (a step becomes text under decision E), focus moves to the current step's control; if that is
  text, to the nearest choosable step before it; if there is none, focus is left to the page and
  the docs say so. Detected in `willUpdate`, focused in `updated` (CLAUDE.md section 5,
  open-state components rule).
- Moving focus to the new step's content after a change is the page's job, documented with an
  example (and `quiet`, decision H).
- Indicator: `:focus-visible` ring from `--sta-steps-focus-ring-*` around the control (marker and
  label together), 3:1 against the page.
- The measured compact form never hides a focused step (added in Stage 6, CLAUDE.md section 3.5):
  while a step's link or button has focus the row stays, and when focus leaves the set it is
  measured again. `compact` set in code still applies at once; it hides every control, so the
  summary takes focus with a temporary `tabindex="-1"`, removed when it loses focus (Random
  Content's rule; amendment P3, Stage 10 pre-review, approved 2026-12-17).

## Flagged risks

| Source (section 5 row or "new")                  | Difficulty                                                                                             | Mitigation                                                                                                                                                            | Status   |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| All (IDREFs across shadow boundaries)            | The hint must describe the control                                                                     | Both are in the step's own shadow root: a same-tree `aria-describedby`, no reflection                                                                                 | Designed |
| All (testing)                                    | CDP doesn't report `aria-current`; no tree outside Chromium                                            | Assert the attribute in the DOM; Chromium's tree via CDP for names and roles; "current step" heard in Stage 9                                                         | Known    |
| All (slotted content), All (child upgrade order) | Steps read too late on insertion                                                                       | Read `sta-step` children in `willUpdate`; `customElements.upgrade(this)` in `connectedCallback`; a `childList` `MutationObserver` requests an update (Timeline)       | Designed |
| Random Content (manual slots)                    | Writing `slot="…"` on the author's steps is a light-DOM write                                          | `slotAssignment: 'manual'` and `slot.assign()`, as Timeline and Tree view                                                                                             | Designed |
| new (from Timeline): WebKit list role            | WebKit may drop list semantics from a list without markers                                             | `role="list"` on the shadow `<ol>`, Timeline's rule; kept; WebKit's tree is a Stage 9 check (Stage 4 results)                                                         | Kept     |
| Link (shadow links)                              | Shadow `<a>`s aren't in `document.links` and need JavaScript                                           | Accepted, as Pagination and Breadcrumb; before definition the author's step text shows in order (Browser support)                                                     | Accepted |
| Button (Safari defaults)                         | Safari's defaults leave links and buttons out of the Tab order                                         | Match native; tests compare with native links and buttons in the same engine; docs note the setting                                                                   | Known    |
| Button, Copy Button, Menu Button (activation)    | An action in the button's own `click` listener can't be canceled by the page                           | `actAfterClick()`, as Pagination: page `click` listeners first; a canceled `click` chooses nothing; a stopped one still chooses (button mode)                         | Designed |
| new (from Pagination): link-mode cancel          | A router must stop navigation and know the chosen step                                                 | `sta-before-select` from an unmodified primary click; canceling it cancels the click; modified and middle clicks fire nothing                                         | Designed |
| Copy Button (live regions)                       | A shadow status may not be announced everywhere; the same text twice may be read once                  | Render the empty status from the start; clear, then set a frame later; Stage 9                                                                                        | Known    |
| Command Palette (axe 2.5.3)                      | Visible text inside a control that isn't in its name fails `label-content-name-mismatch`               | Hint outside the control; marker number `aria-hidden`; whether axe counts an `aria-hidden` number as visible label text passes in all three engines (Stage 4 results) | Measured |
| Timeline (ResizeObserver loop)                   | Measuring whether the row fits, then switching to the compact form, resizes what is observed           | Measure in a frame after the observer reports, as Toolbar's `overflow="expand"`; a hysteresis so it can't flip back and forth (decision I)                            | Designed |
| All (inline-size containers)                     | A host sized from its content collapses in a shrink-to-fit parent                                      | `min-inline-size: min(var(--sta-steps-min-inline-size, var(--sta-size-steps)), 100%)`; tested in a centered flex column                                               | Designed |
| Badge (RTL text direction)                       | "Step 2 of 4: Shipping" built from a term in one language on a page in another direction               | `LocalizeController.termDirection()` for built-in terms; a formatter's text takes the page's                                                                          | Designed |
| new: numbers by locale                           | Marker numbers and the summary in Arabic or Persian pages                                              | The format module's number formatting in the element's language, as Pagination                                                                                        | Designed |
| Forced colors                                    | Complete, current, and error must not differ by fill alone; WebKit keeps a token-supplied `box-shadow` | Shapes (check, danger shape, number) and the current step's border and weight; system colors; `box-shadow: none` set directly                                         | Designed |
| Forced colors (Tree view row)                    | Chromium paints a Canvas backplate behind text on a `Highlight` fill                                   | If the current marker is drawn in `Highlight`, `forced-color-adjust: none` on it, tested where the property exists                                                    | Designed |
| All (event typing)                               | `sta-before-select` / `sta-select` are declared by Tabs                                                | Export `StaStepsSelectEventDetail` only; tests cast through `unknown`                                                                                                 | Designed |
| All (reflected properties)                       | `current` has a numeric default; `orientation` an enum default                                         | `useDefault: true`; `current` not reflected; removed strings read as `undefined` (Icon's converter)                                                                   | Designed |
| All (server rendering)                           | Manual slots, `MutationObserver`, and `ResizeObserver` need `document`                                 | Policy: imports in Node, renders in the browser; added to `host-attributes.test.ts` and the hydration suite (the hydration apps in the Stage 10 pre-review)           | Designed |

## Semantics placement decision

- **Branch A, native elements in shadow roots** (CLAUDE.md 3.3, first branch), in Breadcrumb's
  and Timeline's shape. `sta-steps` renders `<nav part="base" aria-label>` (or a `<div>`,
  decision B) → `<ol part="list" role="list">` → one `<li part="item">` per step, each holding a
  manually assigned `<slot>`. Each `sta-step` renders its control (`<a>`, `<button>`, or `<span>`)
  around the marker, the label slot, and a visually hidden status, followed by the hint and the
  connector. Flat tree: navigation → list → listitem → link (or button, or text).
- Why not wrap author-written `<a>`s (Link's model): a step's element changes between link and
  text as the user moves (decision E), so it can't be the author's.
- Accessible names: the landmark (or list) from `label` or the `steps` term; each control from its
  content (label, then status word). No `aria-label` on controls, so translation tools see the
  text.
- `sta-steps` tells each step its index, the total, whether it is current, its derived status, and
  whether it may be chosen through a package-internal symbol hook (`stepState`, as Timeline's
  `timelineItemState`); nothing is written on the steps.
- Cross-tree relationships: the hint description only, inside one step's shadow root.

## API

```html
<!-- Link mode: one URL per step, rendered on the server -->
<sta-steps label="Checkout" current="1">
  <sta-step href="/checkout/cart">Cart</sta-step>
  <sta-step href="/checkout/shipping">Shipping</sta-step>
  <sta-step href="/checkout/payment">Payment</sta-step>
  <sta-step href="/checkout/review">Review</sta-step>
</sta-steps>

<!-- Button mode: the page swaps panels -->
<sta-steps label="Sign up" selectable current="2">
  <sta-step>Account</sta-step>
  <sta-step hint="Optional">Profile</sta-step>
  <sta-step>Confirm</sta-step>
</sta-steps>
<script type="module">
  document
    .querySelector('sta-steps')
    .addEventListener('sta-select', (e) => showPanel(e.detail.index));
</script>
```

### `sta-steps` properties and attributes

| Property           | Attribute     | Type                                                     | Default                       | Reflects | Observed | Native equivalent | Description                                                                                                                                                                                             |
| ------------------ | ------------- | -------------------------------------------------------- | ----------------------------- | -------- | -------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `current`          | `current`     | `number`                                                 | `0` (`useDefault`)            | No       | Yes      | —                 | Index of the current step, 0-based (Carousel's `index`). Equal to the number of steps: every step complete, none current. Below 0 or not a whole number: shown clamped; the property keeps what was set |
| `label`            | `label`       | `string \| undefined`                                    | `undefined`                   | No       | Yes      | `aria-label`      | The landmark's (or list's) name; else the `steps` term ("Progress")                                                                                                                                     |
| `orientation`      | `orientation` | `'horizontal' \| 'vertical'`                             | `'horizontal'` (`useDefault`) | Yes      | Yes      | —                 | Row or column. Reflects for styling                                                                                                                                                                     |
| `selectable`       | `selectable`  | `boolean`                                                | `false`                       | Yes      | Yes      | —                 | Button mode: choosable steps without `href` are buttons, and choosing one changes `current` (decision C). Reflects for styling                                                                          |
| `nonlinear`        | `nonlinear`   | `boolean`                                                | `false`                       | Yes      | Yes      | —                 | Any step may be chosen, not only completed ones (decision E)                                                                                                                                            |
| `compact`          | `compact`     | `boolean`                                                | `false`                       | Yes      | Yes      | —                 | Always the compact form ("Step 2 of 4: Shipping"), at any width (decision I)                                                                                                                            |
| `quiet`            | `quiet`       | `boolean`                                                | `false`                       | No       | Yes      | —                 | Button mode: no status after a change, for pages that move focus to the new step's heading (decision H)                                                                                                 |
| `statusFormatter`  | —             | `(status: StaStepStatus) => string`                      | `undefined`                   | —        | —        | —                 | Each step's status word; else the terms `stepComplete` ("Completed"), `stepIncomplete` ("Not completed"), `stepError` ("Has errors")                                                                    |
| `summaryFormatter` | —             | `(step: string, total: string, label: string) => string` | `undefined`                   | —        | —        | —                 | The compact text and the status; else the `stepOf` term ("Step 2 of 4: Shipping")                                                                                                                       |
| `currentStep`      | —             | `StaStep \| null` (read-only)                            | —                             | —        | —        | —                 | The current step element, or `null` when all are complete                                                                                                                                               |

Why these names: `current` is Breadcrumb's word for the same idea (and `aria-current`'s);
`orientation` is the ARIA word with Timeline's values; `selectable` says what it turns on (Pagination
chose by `href` alone, but here a step without `href` is often meant as text); `nonlinear` names the
exception, so the boolean defaults to `false` (section 6); `compact`, `quiet`, and the formatters
are Pagination's.

### `sta-step` properties and attributes

| Property   | Attribute  | Type                                                 | Default     | Reflects | Observed | Native equivalent | Description                                                                                                      |
| ---------- | ---------- | ---------------------------------------------------- | ----------- | -------- | -------- | ----------------- | ---------------------------------------------------------------------------------------------------------------- |
| `href`     | `href`     | `string \| undefined`                                | `undefined` | No       | Yes      | `<a href>`        | The step's URL. A choosable step with `href` is a link                                                           |
| `status`   | `status`   | `'complete' \| 'incomplete' \| 'error' \| undefined` | `undefined` | Yes      | Yes      | —                 | Overrides the derived status (decision D). Unknown values read as unset and warn once (`variant.ts`'s converter) |
| `disabled` | `disabled` | `boolean`                                            | `false`     | Yes      | Yes      | `disabled`        | Never choosable, whatever its status; drawn as an ordinary text step, not dimmed (decision E)                    |
| `label`    | `label`    | `string \| undefined`                                | `undefined` | No       | Yes      | —                 | Plain-text label, the default slot's fallback (section 6, Labels)                                                |
| `hint`     | `hint`     | `string \| undefined`                                | `undefined` | No       | Yes      | —                 | Plain-text hint ("Optional", "Address and delivery"), the `hint` slot's fallback; describes the control          |
| `index`    | —          | `number` (read-only)                                 | —           | —        | —        | —                 | Its position, 0-based; `-1` outside a `sta-steps`                                                                |

Exported types: `STEPS_ORIENTATIONS`, `StaStepsOrientation`, `STEP_STATUSES`, `StaStepStatus`,
`StaStepsSelectEventDetail`, `StaStepsStatusFormatter`, `StaStepsSummaryFormatter`.

### Methods

| Method       | Signature    | Returns | Fires events? | Description                                                                                                                                            |
| ------------ | ------------ | ------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `next()`     | `() => void` | `void`  | No            | Moves `current` to the next step that isn't `disabled` (or past the last, all complete). Fills the button-mode status unless `quiet` (open question 9) |
| `previous()` | `() => void` | `void`  | No            | Moves `current` to the previous step that isn't `disabled`; does nothing on the first. Same status rule                                                |

For the page's own Next and Back buttons. Neither checks the choosable rule (decision E): the page
decides when moving is allowed. `current` can also be set directly, which announces nothing.

### Events

Native events that pass through: `click`, `focus`, `blur`, `keydown` from the steps' links and
buttons (composed). Not re-emitted.

| Event               | Type / detail                            | Bubbles | Composed | Cancelable | Fired when                                                                                                                                                   |
| ------------------- | ---------------------------------------- | ------- | -------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `sta-before-select` | `CustomEvent<StaStepsSelectEventDetail>` | Yes     | Yes      | Yes        | The user chose a step other than the current one, before anything changes. Link mode: canceling stops the navigation. Button mode: canceling keeps `current` |
| `sta-select`        | `CustomEvent<StaStepsSelectEventDetail>` | Yes     | Yes      | No         | Button mode: `current` changed and rendered. Link mode: just before the browser follows the link                                                             |

Fired on `sta-steps`. Neither fires for the current step, a modified or middle click, a canceled
`click`, or `current` set in code. Order: `click` → `sta-before-select` → change → `sta-select`,
as Pagination and Tabs. A mixed set (some steps with `href`, `selectable` set) is allowed: each
step acts by its own kind, and `href` in the detail says which.

```ts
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
// `sta-before-select` and `sta-select` are declared in HTMLElementEventMap by Tabs:
// export the detail type only (CLAUDE.md section 5, All (event typing)).
```

### Slots

`sta-steps`:

| Slot      | Expected content    | Fallback | Empty behavior                                                                                 |
| --------- | ------------------- | -------- | ---------------------------------------------------------------------------------------------- |
| (default) | `sta-step` elements | —        | Nothing rendered (no landmark, no list). Other children aren't assigned and warn once per page |

`sta-step`:

| Slot      | Expected content                                       | Fallback              | Empty behavior                           |
| --------- | ------------------------------------------------------ | --------------------- | ---------------------------------------- |
| (default) | The step's label: short text, phrasing content only    | the `label` attribute | Warns once per page: a step needs a name |
| `hint`    | Secondary text                                         | the `hint` attribute  | No hint element rendered                 |
| `marker`  | An icon (`<sta-icon>`, `<svg>`) in place of the number | the number            | The number                               |

The label is inside a link or button, so links and buttons placed in it are invalid nesting; the
docs say phrasing content only. The `marker` slot sits in `aria-hidden` content and is replaced by
the status shape on complete and error steps (open question 5).

### Parts

| Element     | Part        | Element                       | Description                                         |
| ----------- | ----------- | ----------------------------- | --------------------------------------------------- |
| `sta-steps` | `base`      | `<nav>` / `<div>`             | The landmark, or its stand-in (decision B)          |
| `sta-steps` | `list`      | `<ol>`                        | The list                                            |
| `sta-steps` | `item`      | `<li>`                        | Each step's list item                               |
| `sta-steps` | `summary`   | `<p>`                         | "Step 2 of 4: Shipping" in the compact form         |
| `sta-steps` | `status`    | `<div role="status">`         | The visually hidden status (button mode)            |
| `sta-step`  | `base`      | `<div>`                       | The step's root                                     |
| `sta-step`  | `control`   | `<a>` / `<button>` / `<span>` | The link, button, or text around marker and label   |
| `sta-step`  | `marker`    | `<span>`                      | The circle with the number, icon, or status shape   |
| `sta-step`  | `label`     | `<span>`                      | Around the default slot                             |
| `sta-step`  | `hint`      | `<span>`                      | The hint                                            |
| `sta-step`  | `connector` | `<span>`                      | The line to the next step; not rendered on the last |

### Custom states and host selectors

| Selector                                                                      | When it matches                                | Use                                 |
| ----------------------------------------------------------------------------- | ---------------------------------------------- | ----------------------------------- |
| `sta-steps:state(compact)`                                                    | The compact form is drawn (forced or measured) | Page styles that depend on the form |
| `sta-steps:state(complete)`                                                   | `current` equals the number of steps           | A finished flow                     |
| `sta-step:state(current)`                                                     | The current step                               | Styling                             |
| `sta-step:state(complete)`, `:state(incomplete)`, `:state(error)`             | Its status (set or derived)                    | Styling                             |
| `sta-step:state(choosable)`, `:state(link)`                                   | It is a link or button / a link                | Styling                             |
| `sta-step:state(first)`, `:state(last)`                                       | Position                                       | The last step draws no connector    |
| `:host([orientation='vertical'])`, `:host([disabled])`, `:host([status='…'])` | Attributes                                     | Styling                             |

### Tokens

Values and fallbacks settled in Stage 2b (`steps.visual.md`, open items 1–5, approved 2026-12-17);
every one falls back to a semantic token.

| Component token                                                                       | Semantic fallback                                                                              | Used for                                                                     | Forced-colors value                              |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------ |
| `--sta-steps-gap`                                                                     | `--sta-space-2`                                                                                | Space between steps                                                          | —                                                |
| `--sta-steps-item-min-inline-size`                                                    | `--sta-size-steps-item` (new global: 10rem, `--sta-scale-size-160`)                            | Each horizontal step's narrowest width; drives decision I                    | —                                                |
| `--sta-steps-min-inline-size`                                                         | `--sta-size-steps` (new global: 16rem, `--sta-scale-size-256`)                                 | Narrowest width in a shrink-to-fit parent                                    | —                                                |
| `--sta-steps-marker-size`                                                             | `--sta-size-control-sm` (32px)                                                                 | Marker diameter                                                              | —                                                |
| `--sta-steps-marker-bg` / `-fg` / `-border-color`                                     | `--sta-color-surface` / `--sta-color-text` / `--sta-color-border`                              | Incomplete marker                                                            | `Canvas` / `CanvasText` / `CanvasText`           |
| `--sta-steps-current-marker-bg` / `-fg` / `-border-color`                             | `--sta-color-surface` / `--sta-color-action-bg` / `--sta-color-action-bg`                      | Current marker: outlined, 2px ring and colored number (differs by shape)     | `Canvas` / `CanvasText` / `Highlight`            |
| `--sta-steps-complete-marker-bg` / `-fg`                                              | `--sta-color-action-bg` / `--sta-color-action-fg`                                              | Complete marker (with the check)                                             | `CanvasText` / `Canvas`                          |
| `--sta-steps-error-marker-bg` / `-fg`                                                 | `--sta-color-danger-solid-bg` / `--sta-color-danger-solid-fg`                                  | Error marker (with the danger shape)                                         | `CanvasText` / `Canvas`                          |
| `--sta-steps-connector-color` / `-complete-color` / `-width` / `-gap`                 | `--sta-color-border` / `--sta-color-action-bg` / `--sta-border-width-strong` / `--sta-space-2` | The line, and the space between it and each marker                           | `CanvasText`                                     |
| `--sta-steps-label-color` / `-current-font-weight`                                    | `--sta-color-text` / `--sta-font-weight-strong`                                                | Labels; the current label's weight (a non-color cue)                         | `LinkText` / `ButtonText` / `CanvasText` by kind |
| `--sta-steps-error-color`                                                             | `--sta-color-danger-fg`                                                                        | An error step's label                                                        | `CanvasText`                                     |
| `--sta-steps-hint-font-size` (and `-line-height`, `-font-weight`, `-letter-spacing`)  | `--sta-type-label-sm-*`                                                                        | Hint type role (section 4)                                                   | —                                                |
| `--sta-steps-hint-color`                                                              | `--sta-color-text-subtle`                                                                      | Hint                                                                         | `CanvasText`                                     |
| `--sta-steps-summary-font-size` (and `-line-height`), `--sta-steps-summary-color`     | `--sta-type-label-md-*`, `--sta-color-text-subtle`                                             | The compact summary                                                          | `CanvasText`                                     |
| `--sta-steps-marker-font-size` (and `-line-height`), `--sta-steps-marker-font-weight` | `--sta-type-label-sm-*`, `--sta-font-weight-strong`                                            | The marker's number, kept inside the marker                                  | —                                                |
| `--sta-steps-control-padding` / `-control-radius`                                     | `--sta-space-2` / `--sta-radius-control`                                                       | The link or button around marker and label (hover fill, focus ring)          | —                                                |
| `--sta-steps-control-bg-hover`                                                        | `--sta-color-surface-hover`                                                                    | Hovered link or button                                                       | —                                                |
| `--sta-steps-focus-ring-color` / `-width` / `-offset`                                 | `--sta-focus-ring-*`                                                                           | Keyboard focus                                                               | `CanvasText`                                     |
| `--sta-steps-motion-duration`                                                         | `--sta-motion-duration-short`                                                                  | Hover and state color ease (0s under reduced motion)                         | —                                                |
| `--sta-steps-line-height`, `--sta-steps-font-weight`                                  | `--sta-type-label-md-line-height` / `-font-weight`                                             | Label text, so a tall page line height doesn't grow steps (Button sizes row) | —                                                |

Set on `sta-steps`, they reach the steps by inheritance.

### Form behavior

- Not form-associated: no value. A page that submits the step (a server flow) uses link mode, or
  sets a hidden field from `sta-select`.

## Reviewer decisions (approved 2026-12-17)

- **A. Build it as a component.** It composes native elements and fills the gaps above; it isn't a
  layout primitive or a native re-implementation.
  - Alternative: a docs guide with `<nav><ol>` markup and `aria-current="step"`. Rejected: the
    status words, the choosable rule, focus, and the narrow form are what authors get wrong.
- **B. Landmark only while steps can be chosen.** `<nav>` when `selectable` is set or any step has
  `href`; otherwise a `<div>`, with the name on the `<ol>`. Decided by attributes, not by
  progress, so the landmark doesn't appear and vanish as the user moves (the docs advise writing
  `href` on every step in link mode, and the rule in E decides which are links).
  - Alternative: always a `<nav>` (C8's draft). A landmark of text alone is noise in the
    landmarks list.
- **C. Modes per step.** A choosable step (decision E) is a link if it has `href`, else a button
  if `sta-steps` is `selectable`, else text. Indicator-only use sets neither.
  - Alternative: Pagination's rule (no `href` anywhere means buttons). Here a step without `href`
    is commonly meant as text, so buttons need an explicit opt-in.
- **D. Status.** A step's status is `status` when set, else derived: before `current` →
  `complete`, after → `incomplete`. The current step's status is `incomplete` unless set (an
  `error` current step is "Shipping, Has errors, current step"). Each status is a word inside the
  control's name; complete and error also have a shape. Going back in a linear flow makes later
  steps derive `incomplete`, so a page that keeps their completion sets `status="complete"` on
  them (the `sta-select` detail has `previousIndex` for this; documented with an example).
  - Alternative 1: no derivation; every completed step marked by the author. More markup for the
    common forward-only flow.
  - Alternative 2: the component remembers the furthest step reached. Hidden state that a reload
    or server render loses.
- **E. Which steps can be chosen.** Not `disabled`, and either `nonlinear` is set or its status
  is `complete` or `error`, or it is the current step. Everything else is text: never a disabled
  control, never dimmed.
- **F. The current step stays a control** in link and button modes (a link to its own URL, a
  button that fires nothing), with `aria-current="step"`. Keeps focus in place after a choice and
  keeps the Tab order stable (Pagination decision F, Breadcrumb's current link).
  - Alternative: the current step as text. Focus would have to move after every choice.
- **G. Names.** Each control: the label, then the status word ("Shipping, Completed"); the
  marker number hidden; the hint as a description. New locale terms: `steps` ("Progress"),
  `stepComplete` ("Completed"), `stepIncomplete` ("Not completed"), `stepError` ("Has errors"),
  `stepOf` ("Step 2 of 4: Shipping"). Numbers through the format module in the element's language.
- **H. Status in button mode.** A polite status says "Step 1 of 4: Contact" a frame after a user
  choice; `quiet` turns it off. Not in link mode (the page load is the feedback). Pagination
  decision H.
- **I. Narrow form, measured.** Horizontal steps switch to the compact form (the list hidden,
  "Step 2 of 4: Shipping" shown) when the row needs more than the available width: the number of
  steps × `--sta-steps-item-min-inline-size` plus gaps, measured in a frame after a
  `ResizeObserver` report (Toolbar's rule), returning to the row only once there is room with a
  margin so it can't flip at the boundary. `compact` forces it. Vertical steps never collapse.
  A fixed container query, as Pagination, can't work because the needed width depends on the
  number of steps.
  - **Amendment P1 (Stage 10 pre-review; approved by Kelsey Jackson, 2026-12-17, in chat: "Approve P1–P3"):** the host's width comes from its
    container, never from its steps (`contain: inline-size`, `inline-size: 100%`, and
    `contain-intrinsic-inline-size` from `--sta-steps-min-inline-size`). Sized by its steps, a
    centered flex column grew to the row's width and overflowed, and a shrink-to-fit parent shrank
    to the summary once compact and never gave the row room again. In a container sized by its
    content, Steps is `--sta-steps-min-inline-size` wide (16rem). The width measured is the base's
    content box (the host's padding left out), and nothing is measured while the set isn't drawn,
    so a set hidden once (a closed panel) doesn't stay compact.
  - Alternative: horizontal falls back to vertical (Timeline decision E), keeping the links but
    pushing the page's content down by the whole list.
- **J. Names, files, tokens.** `sta-steps` / `StaSteps` and `sta-step` / `StaStep` in
  `src/components/steps/` (`steps.ts`, `step.ts`); importing `steps.ts` registers both. Two new
  global size tokens (`--sta-size-steps` 16rem, `--sta-size-steps-item` 10rem; Stage 2b).

## Lifecycle and reactivity

- Shadow roots: open; `sta-steps` uses `slotAssignment: 'manual'`; `delegatesFocus`: no on both.
- Constructors: `attachInternals()` (custom states) and the `LocalizeController`; no reads.
- `sta-steps` `connectedCallback`: `customElements.upgrade(this)`; observe `childList` and the
  host's size.
- `disconnectedCallback`: disconnect both observers; cancel the status's and the measurement's
  pending frames.
- `willUpdate`: read the `sta-step` children; clamp `current`; derive each status and whether it
  may be chosen; note the focused control; push state through `stepState`.
- `updated`: `slot.assign()` per `<li>`; restore focus under the Focus rules.
- `sta-step` attribute changes (`status`, `disabled`, `href`, `label`, `hidden`) are seen by the
  set's attribute observer; `href` and `label` set as properties (they don't reflect) reach it
  through a package-internal `stepsUpdate` hook. They change the choosable rule, the landmark,
  and the summary.
- A step taken out of its set (moved elsewhere or removed) is told the standalone state: index
  `-1`, plain text, no number or status word.
- **Amendment P2 (Stage 10 pre-review; approved by Kelsey Jackson, 2026-12-17, in chat: "Approve P1–P3"):** a step with `hidden` is left out: not
  drawn, numbered, or counted, and `current`, `index`, and the events count only the steps shown.
  Counted, a hidden step widened the row's needed width and left the step before it drawing a
  line to nothing.
- Button mode: `sta-select` fires after the set and its steps have rendered (`stepFlush`), so a
  listener reads `aria-current` on the new step.

## Theming, right-to-left, and motion

- Theming surface: the tokens above, then `::part()`.
- Variants: none in this version. A dot-only or label-below look is a later `variant` from the
  container vocabulary, or arrangement, decided in Stage 2b.
- Right-to-left: logical properties; the row starts at the inline start; connectors need no
  mirroring (they are lines). "Step 2 of 4" takes its term's direction (Badge's rule).
- Reduced motion: only color eases; 0s under reduced motion. No animated connectors or markers.
- Forced colors: as in Tokens; the current step keeps its border and weight; `box-shadow: none`
  set directly.

## Browser support and progressive enhancement

- Platform features: manual slot assignment, custom states, `ResizeObserver`, `Intl`: all in the
  supported engines and already used (Timeline, Tree view, Toolbar, Pagination).
- Before definition: the steps' text shows in order as plain inline content; the `sta-defined`
  utility hides the flash.
- Without JavaScript: the labels only, without links or list semantics. A server-rendered flow
  that must work without script writes its own `<nav><ol>` (documented as the trade-off of shadow
  links, as Pagination and Breadcrumb).

## Considered and left out

| Feature                                                              | Why not                                                                                                                                            |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Step panels or a `content` slot                                      | The page shows the step's content; a container would duplicate Tabs and hide the content from the page's own landmarks                             |
| Next and Back buttons                                                | The page's own buttons, which it can validate before moving                                                                                        |
| Arrow keys / roving tabindex                                         | Links and buttons in a list are Tab stops everywhere else (CLAUDE.md 3.4)                                                                          |
| An `optional` attribute                                              | `hint="Optional"` says it and is localized by the page                                                                                             |
| A `warning` status                                                   | The four statuses cover what a step can be; a warning is hint text                                                                                 |
| Percent progress within a step                                       | Progress (row 35) beside the steps                                                                                                                 |
| `size` attribute                                                     | Not in the shared vocabulary (Input decision H); tokens cover it                                                                                   |
| Animated "in progress" marker                                        | Looping motion needs a pause control (WCAG 2.2.2); the current step is shown by its marker, weight, and `aria-current`                             |
| Collapsing long sets ("…" menu)                                      | The compact form covers narrow widths; a long process should be split into fewer steps (docs guidance)                                             |
| Visible "Step 2" text on every step                                  | The list gives the position; open question 3 decides whether the name says it                                                                      |
| A `loading` step (spinner in the marker)                             | A step that is saving is the page's to show (a Progress or Button's loading state beside it); a spinner in a marker is looping motion with no text |
| Tones on steps (`variant`)                                           | A tone without a word is color alone (WCAG 1.4.1); the `error` status carries the one tone a step needs, with a word and a shape                   |
| Next / Back wiring through `data-*` attributes on the page's buttons | Reads attributes on elements Staple doesn't own; open question 9 covers the same need with methods                                                 |

## Open questions for the reviewer (resolved 2026-12-17: each as recommended)

1. **The current step's index on `sta-steps` (0-based `current`).** Recommendation: yes, as
   Carousel's `index`; no attribute is written onto the author's steps, and frameworks bind one
   number. Alternative: a `current` boolean on `sta-step` (Breadcrumb's), which reads naturally in
   HTML but means Staple writes the attribute on the author's element after a choice (as Tabs'
   `selected`).
2. **Landmark (decision B).** Recommendation: `nav` only while steps can be chosen. Alternative:
   always `nav`.
3. **Step number in the name.** Recommendation: no; the list gives the position ("2 of 4"), and the
   compact summary says "Step 2 of 4". Alternative: a visually hidden "Step 2: " before the label,
   which VoiceOver (it doesn't always read list positions, **verify**) would benefit from, and
   which also settles axe's 2.5.3 rule if Stage 4 finds the hidden marker number counted.
4. **Status words (decision G).** Recommendation: "Completed", "Not completed", "Has errors", read
   on every step. Alternative: no word for incomplete steps (less to hear; the absence of
   "Completed" says it).
5. **`marker` slot on complete and error steps.** Recommendation: the status shape replaces it, so
   the shape always means the same thing. Alternative: the author's icon stays and the status
   shape is drawn as a small badge on it.
6. **Narrow form (decision I).** Recommendation: the measured compact summary. Alternative:
   horizontal turns vertical (Timeline's rule).
7. **`el.focus()`.** Recommendation: the base `HTMLElement` method (does nothing), as Pagination
   and Breadcrumb. Alternative: focus the current step's control.
8. **Going back (decision D).** Recommendation: derived statuses, with the page marking later
   steps complete when it wants them kept. Alternative: author-marked completion only, the
   simplest model to explain (nothing changes status on its own), at the cost of marking every
   finished step in a forward-only flow.
9. **`next()` and `previous()` methods.** The page's own Next and Back buttons are the common way
   to move. Recommendation: add both to `sta-steps`; they move `current` by one, skipping disabled
   steps, fire nothing (methods change state silently, as the open contract's `show()`), and fill
   the button-mode status unless `quiet`, since the user caused the change. Alternative: none;
   the page sets `current` itself (one line).
10. **A third `orientation` value, `auto`.** Recommendation: no; decision I already decides the
    narrow form, and `auto` would duplicate it (Timeline left out `orientation="auto"` for the
    same reason). Alternative: `auto` stacks vertically when the row doesn't fit, which is open
    question 6's alternative under another name.

## Spec readiness: 7/10

Every section is filled and each open question has a recommendation; the API is complete, but
the landmark rule, how a step is named, and the narrow form are open choices, and axe's
label-in-name rule on the hidden marker number is measured in Stage 4.

## Build results

### Stage 4: semantics (2026-12-17)

Built as the placement decision says: `sta-steps` renders `<nav part="base" aria-label>` while a
step has `href` or the set is `selectable`, else `<div part="base">` with the name on the list
(decision B); `<ol part="list" role="list">` with one `<li part="item">` per step, steps assigned
by `slot.assign()`; the compact `<p part="summary">` in place of the hidden list (`compact` only;
the measured switch is Stage 6); and, in button mode, the empty `<div part="status" role="status">`,
filled a frame after `next()` or `previous()` and cleared when `current` is set in code. Each
`sta-step` renders its control as `<a href>`, `<button type="button">`, or `<span>` by decisions C
and E, with `aria-current="step"` on the current one; inside it the `aria-hidden` marker (the
number in the set's language, the `marker` slot, or the check or cross shape on complete and error
steps, open question 5), the label slot, and a visually hidden ", Completed"; then the hint, linked
by a same-tree `aria-describedby`, and the `aria-hidden` connector (none on the last step). New
locale terms: `steps`, `stepComplete`, `stepIncomplete`, `stepError`, `stepOf`
(`docs/localization.spec.md`).

**Tests** (`steps.test.ts`, 28 in each of Chromium, Firefox, and WebKit, all passing): landmark or
not, and where the name sits; each step's element and `aria-current` in link, button, indicator,
nonlinear, disabled, and error cases; custom states; status words and `statusFormatter`; marker
numbers by language; the `marker` slot replaced by the status shape; the hint as a same-tree
description outside the control, slot over attribute; the compact summary, its direction, and
`summaryFormatter`; the status after `next()`, cleared by code, silent when `quiet`; warnings for
other children and for a step with no label; axe over link, button, indicator, nonlinear vertical,
compact complete, and right-to-left Arabic sets. `host-attributes.test.ts` passes with both
elements bare.

**axe and WCAG 2.5.3** (open question 3): `label-content-name-mismatch` passes with the visible
number in the `aria-hidden` marker, in all three engines, so no hidden "Step 2: " is needed.

**Chromium's accessibility tree, via CDP** (`Accessibility.getFullAXTree`; `steps.ts` bundled with
esbuild into a Playwright page with `tokens.css`; generic and ignored nodes omitted; script: the
session scratchpad, `stepsax/run.mjs`). Link mode with an error step and a hint, button mode,
indicator only, and compact:

```text
main
  navigation "Checkout"
    list
      listitem level=1
        link "Cart , Completed"
          StaticText "Cart"
          StaticText ","
          StaticText "Completed"
      listitem level=1
        link "Shipping , Not completed" desc="Address and delivery"
          StaticText "Shipping"
          StaticText ","
          StaticText "Not completed"
        StaticText "Address and delivery"
      listitem level=1
        link "Payment , Has errors"
          StaticText "Payment"
          StaticText ","
          StaticText "Has errors"
      listitem level=1
        StaticText "Review"
        StaticText ","
        StaticText "Not completed"
  navigation "Sign up"
    list
      listitem level=1
        button "Account , Completed"
          StaticText "Account"
          StaticText ","
          StaticText "Completed"
      listitem level=1
        button "Profile , Not completed" desc="Optional"
          StaticText "Profile"
          StaticText ","
          StaticText "Not completed"
        StaticText "Optional"
      listitem level=1
        StaticText "Confirm"
        StaticText ","
        StaticText "Not completed"
    status
  list "Progress"
    listitem level=1
      StaticText "Account"
      StaticText ","
      StaticText "Completed"
    listitem level=1
      StaticText "Details"
      StaticText ","
      StaticText "Not completed"
  navigation "Compact"
    paragraph
      StaticText "Step 2 of 2: Shipping"
```

- `aria-current` isn't reported by CDP (CLAUDE.md section 5): asserted in the DOM; "current step"
  is heard in Stage 9.
- **Name spacing.** Chromium reads "Cart , Completed": it puts a space where slotted text ends,
  so the comma follows a space. A zero-size inline comma removed the space in plain markup but not
  across the slot (measured), and an `aria-label` would hide the text from translation tools
  (decision G), so the hidden text stays ", Completed". Listeners hear the comma's pause; Stage 9
  checks braille and VoiceOver.
- The marker's number, the check, and the cross are not in the tree; the connector isn't either.
- Firefox's and WebKit's trees (and whether WebKit keeps the list role) are Stage 9 checks.

### Stage 5: keyboard and focus (2026-12-17)

Choosing a step: one `click` listener on `sta-steps` catches clicks from the steps' shadow links
and buttons (composed), so Enter on a link and Enter or Space on a button need no key handling of
their own. A click with a modifier or another mouse button, or on the current step (decision F),
chooses nothing. The choice runs through `actAfterClick()` (`src/internal/activation.ts`), as
Pagination's: page `click` listeners run first, a canceled `click` chooses nothing, and a stopped
one still chooses a button step (a stopped link click settles after the browser has started
following the link, so it chooses nothing). Then `sta-before-select` (cancelable; in link mode
canceling it cancels the click, so the browser doesn't follow the link), and `sta-select`: in link
mode at once (the next page sets `current`), in button mode after `current` changed and the set
rendered, then the status a frame later unless `quiet`. A step with `href` in a `selectable` set
acts as a link, and `href` in the detail says which.

Focus rule: `willUpdate` notes the step whose control has focus; once the steps have rendered,
if focus fell to the body, it goes to that step's new control (a link that became a button), else
to the current step's, else to the nearest choosable step before it, else it stays with the page.
`el.focus()` does nothing (open question 7).

**Fixed during the stage:** removing `href` left a step a link, because Lit sets a removed string
attribute's property to `null` (CLAUDE.md section 5, reflected properties). `href`, `label`, and
`hint` on `sta-step` and `label` on `sta-steps` now read a removed attribute as `undefined`
(Icon's converter, exported from `step.ts` as `optionalString`).

**Tests** (`steps.test.ts`, 14 more, 42 in all; passing in Chromium, Firefox, and WebKit, three
runs in a row). One per keyboard row, with real keys (`sendKeys`):

| Keyboard row      | Test                                                                                                                                                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tab / Shift + Tab | Tab stops inside the set match the same native links in the same engine: "Cart, Shipping" in Chromium and Firefox; WebKit: the same count as its native links, whose stops follow Safari's settings (Button row, CLAUDE.md 5) |
| Enter             | On a completed link: `sta-before-select`, `sta-select`, the browser follows it, `current` unchanged; canceled: no navigation, no `sta-select`. On a button: `current` changes, focus stays                                    |
| Space             | On a step button: chooses it. On a step link: nothing (no event, no navigation)                                                                                                                                               |
| Shift + F10       | Stage 9                                                                                                                                                                                                                       |

Also tested: the current step fires nothing; canceling `sta-before-select` keeps `current`; a
canceled `click` chooses nothing and a stopped one still does; a modified click chooses nothing; a
mixed set (one link, other buttons); the status after a user choice; focus moving to the current
step when the focused step becomes text, to the nearest choosable step before a current step that
is text, and staying on the same step when its link becomes a button; `el.focus()` does nothing.

### Stage 6: styling (2026-12-17)

Built from `steps.visual.md`: every value a `--sta-steps-*` token with its approved semantic
fallback (41 tokens, each with `@cssprop` on `sta-steps`; the styles use exactly those), parts as
listed, logical properties only. Horizontal steps share the row (`flex: 1 1 0`, at least
`--sta-steps-item-min-inline-size`), label under the marker; vertical puts it beside the marker
with the hint under the label. The connector is an absolutely placed part in each step: across,
it ends one gap and half a step past the step's edge, which is the next marker because steps are
equal; down, it reaches the next marker past the gap. Its color is progress: after a complete
step, or an error step before the current one. Each step learns its orientation and whether it is
before the current step from the set (`stepState`, package-internal; no new public state).

Decision I is measured: a `ResizeObserver` on the host, measured a frame later (Toolbar's rule);
the row needs steps × the item's computed minimum plus the list's computed gaps; once compact it
returns only with a quarter of a step to spare. The focus exception above was added in this stage.

**Tests** (`steps.test.ts`, 14 more, 56 in all; passing in Chromium, Firefox, and WebKit, three
runs in a row; the page's line height is 2 in the layout tests): contrast of labels, hint, error
label, and every marker against the page and its own fill in both themes; 32px round markers and
the 76px horizontal control; equal shares, connectors 8px clear of both markers on their center
line, progress colors, none on the last step; right-to-left mirroring; the vertical layout; the
measured switch at 664px for four steps, the margin back, fewer steps, vertical never compact;
the row kept for focus; the minimum width in a centered flex column; a 3:1 ring on keyboard focus
and none on click; hover fill on links, none on text steps; the color ease and reduced motion;
system colors in forced colors; axe in the dark theme over link, button, vertical, and compact
sets. Light, dark, and forced colors were also checked in screenshots against the Figma rows.

**Not automated:** 200% zoom is the width rules above at half the width (four steps compact at
640px, three fit); a real Windows contrast theme, Safari's hover, and touch are Stage 9 checks.

### Stage 7: tests (2026-12-17)

`steps.test.ts` has 66 tests, passing in Chromium, Firefox, and WebKit, three runs in a row; the
whole suite passes in all three engines (3764 tests per engine, the usual skips). Stage 7 added
10: every custom state on steps and set; `current` clamped (below 0, past the end, `NaN`);
both events' flags; no events from `next()`, `previous()`, `current`, or `status` set in code;
`selectable` and `label` changed at run time; a lone step's `index`, `status`, and `disabled`;
a set that is moved still follows children, chooses, and measures; a pending status canceled on
removal; axe with a disabled step, a current error, and author marker icons.

Every row maps to a test (names abbreviated):

| Row                                          | Tests                                                                                     |
| -------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Landmark                                     | "is a named navigation landmark…", "…when selectable…", "is no landmark…", "…set later"   |
| Name                                         | the same three; "renames the landmark when label changes…"                                |
| List                                         | "renders one list item per step…"; axe in every mode                                      |
| Step control                                 | "makes completed and current steps links…", "…buttons in button mode…", "…nonlinear…"     |
| Step name                                    | "names each control by its label, then its status word…"; `statusFormatter`               |
| Current step                                 | `aria-current` asserted in the DOM in the control tests (CDP doesn't report it)           |
| Hint                                         | "describes the control by its hint…", "…hint slot over the attribute"                     |
| Marker, connector                            | "names each control…" (hidden); the styling tests                                         |
| Status (button mode)                         | "says the new step in the status…", "Enter on a step button…", "cancels a pending status" |
| Summary                                      | "shows the compact summary…", "becomes the summary when the row does not fit…", "clamps…" |
| Host semantics                               | "starts with the approved defaults and writes no attributes…"; `host-attributes.test.ts`  |
| Keyboard: Tab, Enter, Space                  | Stage 5 table above                                                                       |
| Keyboard: Shift + F10                        | Stage 9 (the browser's menu can't be automated)                                           |
| `sta-steps` properties (10)                  | scaffold defaults, semantics, and the property tests above                                |
| `sta-step` properties (6)                    | scaffold, semantics, "reflects a step's status and disabled…", the `href` focus test      |
| `next()`, `previous()`                       | "moves current with next() and previous()…", "fires nothing for changes made in code"     |
| `sta-before-select`, `sta-select`            | the Stage 5 tests, "fires both events bubbling and composed…"                             |
| Slots (default, `hint`, `marker`)            | label, hint, and marker tests                                                             |
| Custom states                                | "sets every custom state on the steps and the set"                                        |
| Variants (`orientation`), RTL, forced colors | the styling tests; axe in light, dark, right-to-left, and every mode                      |

Not covered automatically: properties set before the element is defined (Lit's upgrade path, as
every component), and the Firefox and WebKit accessibility trees (Stage 9).

### Stage 8: documentation (2026-12-17)

- JSDoc complete on both elements: every attribute, property, method, event (with its type), slot,
  part, custom state, and the 41 tokens (`@cssprop` on `sta-steps`). `custom-elements.json`
  regenerated; nothing private is listed (`shadowRootOptions` is documented, as in other
  components).
- `steps.docs.md`: usage (links, buttons, indicator only), "Steps or something else?", examples
  for button mode, indicator only, errors and hints, nonlinear with a disabled step, vertical,
  compact (measured and forced), marker icons, formatters, moving focus with `quiet`,
  right-to-left, and theming; Keyboard, API, API: sta-step, custom states, accessibility notes,
  known limits, do and don't.
- Docs site: a `steps` entry in `site/src/data/components.mjs` (Navigation), listed as an
  alternative from Progress, Tabs, and Timeline as the site requires. `npm run docs:build` passes,
  its link check included; the built page has no process notes.
- The built page was loaded in Chromium, Firefox, and WebKit: no errors or warnings, and every
  example draws the form it describes. The site's example frame is 622px wide, below the 664px
  four steps need, so the row examples use three steps.

## Stage 10 pre-review (2026-12-17)

Run at the user's request before Stage 9's screen reader matrix and manual pass, so it is **not**
Stage 10: the checklist item for screen reader results and the reviewer's approval stay open, and
the review is repeated once Stage 9 is recorded. Amendments P1–P3 were approved by Kelsey Jackson,
2026-12-17, in chat ("Approve P1–P3").

**Checklist (CLAUDE.md section 8):**

| Item                                                              | State                                                                                                                 |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Spec links the APG pattern; deviations listed with reasons        | Done (APG pattern link, Deviations)                                                                                   |
| Visual spec approved; styles match or differences recorded        | Done (Stage 2b approval; `steps.visual.md` section 9)                                                                 |
| Semantics follow the placement rule; no unnecessary ARIA          | Done: native links and buttons in each step's shadow root; nothing written on either host (`host-attributes.test.ts`) |
| Every APG key implemented and tested                              | Done (Stage 5 results); no APG pattern, so the keys are the native link's and button's                                |
| Focus visible, never lost, restored                               | Done, with one gap fixed here (forced `compact` under focus, P3)                                                      |
| axe passes every state in three engines                           | Done (Stage 7 results)                                                                                                |
| Screen reader results for the full matrix                         | **Open** (Stage 9, needs a person)                                                                                    |
| Only tokens; parts documented; forced colors, RTL, reduced motion | Done; the only literals are layout percentages and the visually-hidden 1px (checked)                                  |
| Works in plain HTML; form behavior tested                         | Done; not form-associated                                                                                             |
| JSDoc complete; manifest current; docs examples for all states    | Done (Stage 8); docs amended for P1–P3                                                                                |
| No breaking change without a changelog entry                      | Done: `check:api` finds none; changeset `add-steps.md`                                                                |
| Section 5 updated                                                 | Done: Steps row added                                                                                                 |

**Checks run:** the Steps tests in Chromium, Firefox, and WebKit (78, after the fixes), and before
the fixes three times in CI's Linux browsers (`ci:local`); lint, typecheck, `build:cdn` and
`check:cdn`, `build:types` and `check:types`, `check:package`, `check:api`, `test:frameworks`
(Steps added to the hydration apps here: the Flagged risks row claimed it already was), and
`docs:build`.

**Independent code review:** a separate reviewer read both elements against this spec and
CLAUDE.md and reported 9 defects. All 9 were confirmed and fixed, each with a regression test
("pre-review fixes" in `steps.test.ts`):

1. **`href` set as a property was never seen by the set** (it doesn't reflect, and the set
   observed only attributes), so a framework's changing `href` never made a step a link. Steps tell
   the set through the `stepsUpdate` hook.
2. **`label` set as a property left the summary stale.** The same hook.
3. **A step moved out of its set kept its index, number, and control.** It is told the standalone
   state.
4. **A centered flex column never went compact; the row overflowed** (the host took its row's
   width). P1.
5. **A shrink-to-fit parent, once compact, never returned to the row** (the host shrank to the
   summary). P1.
6. **A set hidden once stayed compact** (it measured a width of 0). Nothing is measured while it
   isn't drawn.
7. **Hidden steps were counted, and the step before one drew a line to nothing.** P2.
8. **A vertical label that wrapped centered the marker on it, and the connector crossed the
   marker.** The marker stays at the top; the label's first line is centered on it.
9. **`sta-select` fired before the steps rendered** (`aria-current` not yet on the new step). The
   steps render first (`stepFlush`).

Also fixed from the reviewer's doubts: a click stopped by a listener on the step itself chose
nothing (the set now listens in the capture phase); the host's padding counted as room for the
row; a percentage `--sta-steps-item-min-inline-size` was read as pixels; and `current` set in code
in the same task as `next()` announced the code's step. Left as they are: `label=""` on the set
names nothing (an explicit empty name, as `aria-label=""`), and the manifest lists module-level
helper names, as Pagination's and Timeline's do.

## Screen reader results

Stage 9, on `demos/steps-example.html` (serve the repository root after `npm run build`). To
record for: the landmark's or list's name and "list, 3 items"; each step's name with its status
word, and whether the comma reads as a pause ("Cart, Completed"; Chromium's tree has a space
before the comma, Stage 4 results), on screen and in braille; "current step"; text steps read in
browse mode but skipped by Tab; the hint as a description; the button-mode status ("Step 1 of 3:
Account") after a choice and after `next()`, and silence with `quiet` and for `current` set in
code; the compact summary; Arabic digits in right-to-left. The native baseline at the end of the
page shows what the same markup gives without Staple.

| Scenario                                     | NVDA + Firefox | VoiceOver + Safari (macOS) | VoiceOver + Safari (iOS) or TalkBack + Chrome |
| -------------------------------------------- | -------------- | -------------------------- | --------------------------------------------- |
| Landmark and name (hero; indicator: list)    |                |                            |                                               |
| List and position ("list, 3 items")          |                |                            |                                               |
| Link step: name and status word              |                |                            |                                               |
| Current step (`aria-current="step"`)         |                |                            |                                               |
| Text step (browse mode; not a Tab stop)      |                |                            |                                               |
| Hint as description (errors, wizard)         |                |                            |                                               |
| Error and disabled steps (errors, nonlinear) |                |                            |                                               |
| Button step: choice, then the status         |                |                            |                                               |
| `next()` / `previous()` status (wizard)      |                |                            |                                               |
| Silent: `quiet`, and `current` set in code   |                |                            |                                               |
| Focus moved when a step becomes text         |                |                            |                                               |
| Compact summary                              |                |                            |                                               |
| Right-to-left, Arabic digits                 |                |                            |                                               |
| Native baseline, for comparison              |                |                            |                                               |

## Cross-browser results

Stage 9, on the same page. Also to settle here, from the build results: Firefox's and WebKit's
accessibility trees (name, role, states, and whether WebKit keeps the list role); Shift + F10 on
a link step; Tab with Safari's "Press Tab to highlight each item" off and on (or Option + Tab);
a real Windows contrast theme; Safari's hover; touch.

| Check                                        | Chrome | Edge | Firefox | Safari (macOS) | Safari (iOS) |
| -------------------------------------------- | ------ | ---- | ------- | -------------- | ------------ |
| Rendering and states, light and dark         |        |      |         |                |              |
| Hover and pressed (links and buttons only)   |        |      |         |                |              |
| Focus visible (keyboard only)                |        |      |         |                |              |
| Keyboard: Tab, Enter, Space                  |        |      |         |                |              |
| Shift + F10 on a link step                   |        |      |         |                |              |
| Accessibility tree: name, role, states, list |        |      |         |                |              |
| Compact when narrow, and back (resize)       |        |      |         |                |              |
| Row kept while a step has focus              |        |      |         |                |              |
| Forced colors (Windows contrast theme)       |        |      |         |                |              |
| RTL                                          |        |      |         |                |              |
| 200% and 400% zoom / reflow                  |        |      |         |                |              |
| Reduced motion                               |        |      |         |                |              |
| Touch: targets and choosing a step           |        |      |         |                |              |

Defects and workarounds: none yet.
