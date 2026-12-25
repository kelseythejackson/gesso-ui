# Steps

`<sta-steps>` shows where people are in a process of several steps, such as a checkout, a sign-up,
or a setup wizard. Each `<sta-step>` shows a numbered marker and a label, and its status is a word
read with it ("Shipping, Completed"), never color alone. Completed steps can be links or buttons
back to that step. The steps are an ordered list, inside a navigation landmark when a step can be
chosen, and the current step is marked `aria-current="step"`. When the row doesn't fit, it becomes
one line: "Step 2 of 4: Shipping". There is no WAI-ARIA APG pattern for steps; their parts follow
the [Link](https://www.w3.org/WAI/ARIA/apg/patterns/link/) and
[Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) patterns.

Specification and design decisions: [`steps.spec.md`](./steps.spec.md).

```html
<!-- example: hero -->
<div class="sta-width--full">
  <sta-steps label="Checkout" current="2">
    <sta-step href="#cart">Cart</sta-step>
    <sta-step href="#shipping" hint="Standard, 3–5 days">Shipping</sta-step>
    <sta-step href="#payment">Payment</sta-step>
  </sta-steps>
</div>
```

## Usage

With a bundler:

```js
import 'staple-ui/steps'; // registers <sta-steps> and <sta-step>
```

Steps only show progress. Your page shows the step's content and its own Back and Next buttons.

**Links**, for steps the server renders as pages: give every step its `href`, and set `current`
on each page. Only completed steps and the current one become links. Later steps stay text until
they're reached.

```html
<sta-steps label="Checkout" current="1">
  <sta-step href="/checkout/cart">Cart</sta-step>
  <sta-step href="/checkout/shipping">Shipping</sta-step>
  <sta-step href="/checkout/payment">Payment</sta-step>
</sta-steps>
```

**Buttons**, for steps that change in place: add `selectable`. Choosing a completed step sets
`current` and fires `sta-select`; show that step's content there. Your Back and Next buttons call
`previous()` and `next()`.

```html
<sta-steps label="Sign up" selectable>
  <sta-step>Account</sta-step>
  <sta-step>Profile</sta-step>
  <sta-step>Confirm</sta-step>
</sta-steps>
<script type="module">
  const steps = document.querySelector('sta-steps');
  steps.addEventListener('sta-select', (event) => showPanel(event.detail.index));
</script>
```

**Indicator only:** with no `href` and no `selectable`, nothing can be chosen. The steps are a
named list, with no landmark.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

### Steps or something else?

- **Steps** when people work through a process in order and should see how far along they are.
- **[Progress](/components/progress/)** for a task the page runs (an upload), with no named stages.
- **[Tabs](/components/tabs/)** for sections people can open in any order, with nothing to finish.
- **[Timeline](/components/timeline/)** for dated events, such as an order's history.
- **[Pagination](/components/pagination/)** for numbered pages of results.

## Examples

### Buttons: a wizard in place

```html
<!-- example: wizard -->
<section class="sta-stack sta-gap--4 sta-width--full">
  <sta-steps id="signup-steps" label="Sign up" selectable>
    <sta-step>Account</sta-step>
    <sta-step hint="Optional">Profile</sta-step>
    <sta-step>Confirm</sta-step>
  </sta-steps>
  <p id="signup-panel" class="sta-border sta-rounded--md" style="padding: 1rem 1.25rem">
    Choose an email address and a password.
  </p>
  <div class="sta-cluster sta-gap--2">
    <sta-button id="signup-back">Back</sta-button>
    <sta-button id="signup-next" variant="primary">Next</sta-button>
  </div>
</section>
<script>
  {
    const steps = document.querySelector('#signup-steps');
    const panel = document.querySelector('#signup-panel');
    const text = [
      'Choose an email address and a password.',
      'Add a photo and a display name, or skip this step.',
      'Check your details, then create the account.',
      'Your account is ready.',
    ];
    const show = () => (panel.textContent = text[steps.current]);
    steps.addEventListener('sta-select', show);
    document.querySelector('#signup-back').addEventListener('click', () => {
      steps.previous();
      show();
    });
    document.querySelector('#signup-next').addEventListener('click', () => {
      steps.next();
      show();
    });
  }
</script>
```

Choosing a completed step makes it current and keeps focus on it, and a moment later a status
says "Step 1 of 3: Account", so screen reader users know where they are. `next()` and `previous()`
say the same. They skip disabled steps; `next()` on the last step makes every step complete.

### Indicator only

```html
<!-- example: indicator -->
<div class="sta-width--full">
  <sta-steps label="Setup progress" current="1">
    <sta-step>Connect</sta-step>
    <sta-step>Import</sta-step>
    <sta-step>Invite</sta-step>
  </sta-steps>
</div>
```

### Errors and hints

Set `status="error"` on a step that needs attention, and say why in its `hint`. An error step can be
chosen unless it's `disabled`, so people can go back and fix it. `status="complete"` and
`status="incomplete"` override the status that `current` gives.

```html
<!-- example: errors -->
<div class="sta-width--full">
  <sta-steps label="Application" selectable current="2">
    <sta-step>Details</sta-step>
    <sta-step status="error" hint="Upload a proof of address">Documents</sta-step>
    <sta-step>Review</sta-step>
  </sta-steps>
</div>
```

The hint is read after the step's name, as its description. For markup in a hint, use the `hint`
slot: `<span slot="hint">…</span>`.

### Any order: nonlinear

With `nonlinear`, every step can be chosen, not only completed ones. Use it when the steps are
independent, as in a settings flow. A `disabled` step can never be chosen; it isn't dimmed, and
its status still shows.

```html
<!-- example: nonlinear -->
<div class="sta-width--full">
  <sta-steps label="Event setup" selectable nonlinear current="0">
    <sta-step>Details</sta-step>
    <sta-step disabled hint="Opens after tickets are set">Seating</sta-step>
    <sta-step>Publish</sta-step>
  </sta-steps>
</div>
```

### Vertical

`orientation="vertical"` puts the steps in a column, with each label and hint beside its marker.
A column never becomes the one-line summary, so use it in a side column or where labels are long.

```html
<!-- example: vertical -->
<sta-steps label="Onboarding" orientation="vertical" selectable current="1">
  <sta-step>Create a workspace</sta-step>
  <sta-step hint="Add as many as you like">Invite your team</sta-step>
  <sta-step>Connect your calendar</sta-step>
  <sta-step>Pick a plan</sta-step>
</sta-steps>
```

### Compact

A horizontal row needs 10rem for each step. When it has less, it shows one line instead, "Step 2
of 4: Shipping", and goes back to the row once there's room again. `compact` always shows the
line. The steps aren't links or buttons in this form, so keep your page's own Back and Next
buttons.

Steps takes the full width of its container, whatever its steps need. In a container that sizes
itself to its content, such as an inline-block or an `auto` grid track, it is 16rem wide
(`--sta-steps-min-inline-size`), so give that container a width. A step with `hidden` is left out:
it isn't drawn, numbered, or counted, and `current` counts only the steps shown.

```html
<!-- example: compact -->
<div class="sta-stack sta-gap--4 sta-width--full">
  <div style="inline-size: 20rem">
    <sta-steps label="Checkout" current="1">
      <sta-step href="#cart">Cart</sta-step>
      <sta-step href="#shipping">Shipping</sta-step>
      <sta-step href="#payment">Payment</sta-step>
      <sta-step href="#review">Review</sta-step>
    </sta-steps>
  </div>
  <sta-steps label="Return" compact current="0">
    <sta-step>Choose items</sta-step>
    <sta-step>Pick a reason</sta-step>
  </sta-steps>
</div>
```

While a step has focus, the row stays, so focus isn't lost; it changes once focus leaves.

### Icons in the markers

Put an icon in the `marker` slot in place of the number. It's decorative and never read. Complete
and error steps show their check or cross instead.

```html
<!-- example: icons -->
<div class="sta-width--full">
  <sta-steps label="Delivery" current="1">
    <sta-step><sta-icon slot="marker" name="info"></sta-icon>Ordered</sta-step>
    <sta-step><sta-icon slot="marker" name="download"></sta-icon>Packed</sta-step>
    <sta-step><sta-icon slot="marker" name="chevron-end"></sta-icon>Shipped</sta-step>
  </sta-steps>
</div>
```

### Your own words

`label` names the steps ("Progress" by default). `statusFormatter` gives each status's word, and
`summaryFormatter` the one-line summary and the status message. Numbers are written in the
language of the page (or the nearest `lang`).

```html
<!-- example: words -->
<div class="sta-width--full">
  <sta-steps id="words-steps" label="Booking" compact current="1">
    <sta-step>Dates</sta-step>
    <sta-step>Guests</sta-step>
    <sta-step>Pay</sta-step>
  </sta-steps>
</div>
<script>
  {
    const steps = document.querySelector('#words-steps');
    steps.statusFormatter = (status) =>
      ({ complete: 'Done', incomplete: 'To do', error: 'Needs attention' })[status];
    steps.summaryFormatter = (step, total, label) => `${label} (${step}/${total})`;
  }
</script>
```

The built-in words are locale terms (`steps`, `stepComplete`, `stepIncomplete`, `stepError`,
`stepOf`); see [Translating Staple](/localization/) to translate them for the whole page.

### Moving focus to the step's content

When choosing a step should take people to its content, move focus there yourself and add
`quiet`, so the status doesn't speak over it.

```html
<!-- example: quiet -->
<section class="sta-stack sta-gap--3 sta-width--full">
  <sta-steps id="survey-steps" label="Survey" selectable quiet current="2">
    <sta-step>About you</sta-step>
    <sta-step>Your visit</sta-step>
    <sta-step>Comments</sta-step>
  </sta-steps>
  <h3 id="survey-heading" tabindex="-1">Comments</h3>
</section>
<script>
  {
    const heading = document.querySelector('#survey-heading');
    document.querySelector('#survey-steps').addEventListener('sta-select', (event) => {
      heading.textContent = event.detail.step.textContent.trim();
      heading.focus();
    });
  }
</script>
```

### Right-to-left

The row starts at the right in a right-to-left page, and the numbers use the language's digits.

```html
<!-- example: rtl -->
<div dir="rtl" lang="ar" class="sta-width--full">
  <sta-steps label="الدفع" current="1">
    <sta-step href="#a">السلة</sta-step>
    <sta-step href="#b">الشحن</sta-step>
    <sta-step href="#c">الدفع</sta-step>
  </sta-steps>
</div>
```

### Theming

Set the `--sta-steps-*` tokens on the set (or on one step), or use `::part()` for anything they
don't cover.

```html
<!-- example: theming -->
<style>
  .square-steps {
    --sta-steps-marker-size: var(--sta-size-control-min);
    --sta-steps-control-radius: var(--sta-radius-sm);
    --sta-steps-complete-marker-bg: var(--sta-color-success-solid-bg);
    --sta-steps-complete-marker-fg: var(--sta-color-success-solid-fg);
    --sta-steps-connector-complete-color: var(--sta-color-success-solid-bg);
  }
  .square-steps sta-step::part(marker) {
    border-radius: var(--sta-radius-sm);
  }
</style>
<div class="sta-width--full">
  <sta-steps class="square-steps" label="Themed" current="2">
    <sta-step>One</sta-step>
    <sta-step>Two</sta-step>
    <sta-step>Three</sta-step>
  </sta-steps>
</div>
```

Keep labels at 4.5:1 against the page, a marker's number or shape at 3:1 against its fill, and
fills and open rings at 3:1 against the page. Each status also differs by shape (check, cross,
ring, open circle), so it doesn't rely on color.

## Keyboard

The steps are ordinary links or buttons, so the keys are the browser's own:

| Key               | Action                                                                     |
| ----------------- | -------------------------------------------------------------------------- |
| Tab / Shift + Tab | Moves through the steps that can be chosen. Other steps aren't stops       |
| Enter             | Follows the link, or goes to that step in button mode                      |
| Space             | Button mode only: goes to that step (links don't take Space)               |
| Shift + F10       | On a link: the browser's link menu (open in a new tab, copy the link, ...) |

Safari doesn't move to links or buttons with Tab unless "Press Tab to highlight each item on a
webpage" is on (or Option + Tab is used); the steps behave as native links and buttons do there.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

| Property           | Attribute     | Type                                                     | Default          | Description                                                            |
| ------------------ | ------------- | -------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------- |
| `current`          | `current`     | `number`                                                 | `0`              | Index of the current step, 0-based. The number of steps: all complete. |
| `label`            | `label`       | `string`                                                 | locale: `steps`  | The landmark's (or list's) name.                                       |
| `orientation`      | `orientation` | `'horizontal' \| 'vertical'`                             | `'horizontal'`   | A row or a column. Reflects.                                           |
| `selectable`       | `selectable`  | `boolean`                                                | `false`          | Steps that can be chosen and have no `href` are buttons. Reflects.     |
| `nonlinear`        | `nonlinear`   | `boolean`                                                | `false`          | Any step can be chosen, not only completed ones. Reflects.             |
| `compact`          | `compact`     | `boolean`                                                | `false`          | Always the one-line summary. Reflects.                                 |
| `quiet`            | `quiet`       | `boolean`                                                | `false`          | No status message after a change.                                      |
| `statusFormatter`  | none          | `(status: StaStepStatus) => string`                      | locale terms     | Each status's word.                                                    |
| `summaryFormatter` | none          | `(step: string, total: string, label: string) => string` | locale: `stepOf` | The one-line summary and the status message.                           |
| `currentStep`      | none          | `StaStep \| null`                                        | read-only        | The current step; `null` when all are complete.                        |

Methods: `next()` and `previous()` move `current` to the next or previous step that isn't
disabled, and say the new step in button mode; they fire no events. Events: `sta-before-select`
(cancelable) and then `sta-select`, both with `detail: { index, previousIndex, step, href }`,
bubbling and composed, after a user chooses another step. In button mode `sta-select` comes after
`current` has changed; for a link it comes as the browser follows it, and canceling
`sta-before-select` stops the link. Neither fires for the current step, a modified click, a
canceled `click`, or changes made in code. Slot: default (the `<sta-step>` elements). Parts:
`base`, `list`, `item`, `summary`, `status`. Custom states: `:state(compact)`,
`:state(complete)`.

## API: sta-step

| Property   | Attribute  | Type                                    | Default   | Description                                                         |
| ---------- | ---------- | --------------------------------------- | --------- | ------------------------------------------------------------------- |
| `href`     | `href`     | `string`                                | none      | The step's URL. A step that can be chosen and has `href` is a link. |
| `status`   | `status`   | `'complete' \| 'incomplete' \| 'error'` | derived   | Overrides the status that the set's `current` gives. Reflects.      |
| `disabled` | `disabled` | `boolean`                               | `false`   | Never chosen; shown as an ordinary step. Reflects.                  |
| `label`    | `label`    | `string`                                | none      | Plain-text label, when the step has no content.                     |
| `hint`     | `hint`     | `string`                                | none      | Plain-text hint, read as the step's description.                    |
| `index`    | none       | `number`                                | read-only | Its position, 0-based; `-1` outside a `sta-steps`.                  |

Slots: default (the label), `hint` (hint markup; wins over the attribute), `marker` (an icon,
never read). Parts: `base`, `control`, `marker`, `label`, `hint`, `connector`.

## More API

### Custom states

For page styles that depend on a step's status or the set's form:

| Selector                     | Matches                                                   |
| ---------------------------- | --------------------------------------------------------- |
| `sta-steps:state(compact)`   | Drawn as the one-line summary, set or because it's narrow |
| `sta-steps:state(complete)`  | Every step is complete                                    |
| `sta-step:state(current)`    | The current step                                          |
| `sta-step:state(complete)`   | A complete step, set or from `current`                    |
| `sta-step:state(incomplete)` | An incomplete step                                        |
| `sta-step:state(error)`      | A step with `status="error"`                              |
| `sta-step:state(choosable)`  | A link or a button                                        |
| `sta-step:state(link)`       | A link                                                    |
| `sta-step:state(first)`      | The first step                                            |
| `sta-step:state(last)`       | The last step, which draws no line after it               |

## Accessibility notes

- **A navigation landmark** named "Progress" (or `label`) when a step can be chosen, so screen
  reader users can jump to it. With nothing to choose, it's a named list, not a landmark. Give
  each set on a page its own `label`.
- **Each step's status is read with its name:** "Shipping, Completed, link". The number in the
  marker is hidden, since the list already says "2 of 4"; the check, cross, and line are
  decorative.
- **The current step** is announced as "current step" (`aria-current="step"`) and shown by a ring
  and bold text. In link and button modes it stays a control, so there's no gap in the Tab order.
- **Steps that can't be chosen are text**, not dimmed controls, so they're readable and aren't Tab
  stops.
- **Hints are descriptions**, read after the name, so the name stays short.
- **Changes in place are announced:** in button mode, a polite status says "Step 2 of 4:
  Shipping" after the user chooses a step or your code calls `next()` or `previous()` (not with
  `quiet`). Setting `current` in code announces nothing.
- **Focus is never lost:** if the focused step stops being a link or button, focus moves to the
  current step, or the nearest step before it that can be chosen. If you set `compact` while a
  step has focus, the one-line summary takes it.
- **The one-line summary** keeps the steps readable at narrow widths and high zoom, with no
  sideways scrolling.
- **Targets** are at least 48×76 CSS px across and 48px tall in a column, with a focus ring around
  marker and label on keyboard focus.
- **Windows Contrast themes:** markers and lines use system colors, labels the system link or
  button color, and the current step's ring the system highlight.
- **Motion:** only colors ease, and not under reduced motion.

## Known limits

- **The links and buttons are rendered inside the element**, so they aren't in `document.links`,
  and they need JavaScript; without it the labels show as plain text. Link features you'd add to
  your own `<a>` (`target`, `download`, a router's link element) aren't available; use
  `sta-before-select` for a router.
- **A link click whose propagation a page listener stopped** fires no events, because the browser
  is already following the link and it can't be canceled.
- **The one-line summary has no links or buttons:** keep your page's Back and Next buttons.
- **`el.focus()` does nothing:** the steps are a list of links or buttons, not one control. Move
  focus to the step's content instead.

## Do and don't

- **Do** keep labels short (one or two words) and the number of steps small (three to six).
- **Do** say what's wrong in the hint of an error step.
- **Do** keep your own Back and Next buttons next to the steps.
- **Don't** use steps as tabs for sections that have no order or nothing to finish.
- **Don't** use steps for an order's history; use a [Timeline](/components/timeline/).
