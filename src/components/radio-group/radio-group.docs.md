# Radio Group

`<sta-radio-group>` lets people pick one option from a short set: a size, a delivery speed, a
billing plan. It implements the
[WAI-ARIA APG Radio Group pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) with native
`<input type="radio">` elements, one for each `<sta-radio>` inside it, rendered in the group's
own fieldset. So the browser provides the radio role, the checked state, "2 of 3", Space, and
validity; Staple makes the arrow keys wrap in every browser. It takes part in forms like a set of
native radios with one `name`.

Specification and design decisions: [`radio-group.spec.md`](./radio-group.spec.md).

```html
<!-- example: hero -->
<div
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Checkout</strong>
  <sta-radio-group
    id="delivery"
    name="shipping"
    label="Delivery"
    hint="Orders placed before 2 pm ship today."
  >
    <sta-radio value="standard" checked hint="3 to 5 working days. Free.">Standard</sta-radio>
    <sta-radio value="express" hint="Next working day. $4.95.">Express</sta-radio>
    <sta-radio value="collect" hint="Ready in two hours.">Collect in store</sta-radio>
  </sta-radio-group>
  <div
    class="sta-split sta-border"
    style="border-inline: 0; border-block-end: 0; padding-block-start: 0.75rem"
  >
    <span>Total</span>
    <strong id="delivery-total">$48.00</strong>
  </div>
</div>
<script>
  {
    const group = document.querySelector('#delivery');
    group.addEventListener('change', () => {
      document.querySelector('#delivery-total').textContent =
        group.value === 'express' ? '$52.95' : '$48.00';
    });
  }
</script>
```

## Usage

With a bundler:

```js
import 'staple-ui/radio-group'; // registers <sta-radio-group> and <sta-radio>
```

```html
<sta-radio-group name="size" label="Size">
  <sta-radio value="s">Small</sta-radio>
  <sta-radio value="m" checked>Medium</sta-radio>
  <sta-radio value="l">Large</sta-radio>
</sta-radio-group>
```

The group's `label` is its visible name, shown as the fieldset's legend; use the `label` slot for
markup. Each radio's text is its label: clicking it checks the radio. `checked` on a radio marks
the one checked at the start (and after a form reset); the group's `value` is the live choice.

### Radio group or something else?

- **Radio group** for a few options (up to about seven) that people should see all at once, where
  exactly one applies.
- **A [Select](/components/select/)** for a longer list, or where space is short.
- **A [Checkbox](/components/checkbox/)** for options that are independent (any number can be on),
  or a single yes/no.
- **A [Switch](/components/switch/)** for a setting that takes effect at once.
- **[Tabs](/components/tabs/)** when each choice shows a different panel of content. A segmented
  radio group looks similar, but it is a choice that is submitted or that filters what's already
  shown (a sort order, list or grid view).

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Default

```html
<!-- example: default -->
<div
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="sta-stack sta-gap--1">
    <strong>Fender, cylinder</strong>
    <span class="sta-fg--subtle">From $24.00</span>
  </div>
  <sta-radio-group name="size" label="Size" orientation="horizontal">
    <sta-radio value="s">Small</sta-radio>
    <sta-radio value="m" checked>Medium</sta-radio>
    <sta-radio value="l">Large</sta-radio>
  </sta-radio-group>
</div>
```

### In a row

`orientation="horizontal"` lays the radios out in a row that wraps when it runs out of room. The
arrow keys work the same either way. Keep rows short: two to four radios with short labels.

```html
<!-- example: horizontal -->
<sta-radio-group name="answer" label="Was this page helpful?" orientation="horizontal">
  <sta-radio value="yes">Yes</sta-radio>
  <sta-radio value="no">No</sta-radio>
</sta-radio-group>
```

### Segmented

`variant="segmented"` draws the radios as joined buttons, the checked one filled. It is the same
radio group underneath: screen readers announce the same radios, the keys are the same, and the
form gets the same value. Use it for two to five short options people compare at a glance.

```html
<!-- example: segmented -->
<sta-radio-group
  variant="segmented"
  orientation="horizontal"
  name="shipping"
  label="Shipping method"
  hint="Delivery times are in business days."
>
  <sta-radio value="standard">Standard</sta-radio>
  <sta-radio value="express" checked>Express</sta-radio>
  <sta-radio value="overnight">Overnight</sta-radio>
</sta-radio-group>
```

When the row doesn't fit its space (a narrow screen, long labels, zoomed text), it becomes a
column that fills the width, so nothing scrolls sideways. Style that layout with
`sta-radio-group:state(stacked)`.

Without `orientation="horizontal"`, the segments form a column, which has room for a hint under
each label:

```html
<!-- example: segmented-column -->
<sta-radio-group variant="segmented" name="delivery" label="Delivery">
  <sta-radio value="standard" hint="5–7 days, free">Standard</sta-radio>
  <sta-radio value="express" hint="2–3 days, $9.99" checked>Express</sta-radio>
  <sta-radio value="overnight" hint="Next day, $24.99">Overnight</sta-radio>
</sta-radio-group>
```

In a [Toolbar](/components/toolbar/), a segmented group is the usual alignment control. The
toolbar's keys apply: Left and Right move through the toolbar, Up and Down move between the
radios without checking, and Space or Enter checks.

```html
<!-- example: segmented-toolbar -->
<sta-toolbar label="Text formatting">
  <sta-radio-group variant="segmented" orientation="horizontal" label="Alignment" hide-label>
    <sta-radio value="start" checked>Start</sta-radio>
    <sta-radio value="center">Center</sta-radio>
    <sta-radio value="end">End</sta-radio>
  </sta-radio-group>
</sta-toolbar>
```

### None checked at the start

Leave every radio unchecked when people must make a choice rather than accept a default. Add
`required` so the form won't submit until they do. Tab lands on the first radio.

```html
<!-- example: none-checked -->
<sta-radio-group name="contact" label="How should we contact you?" required>
  <sta-radio value="email">Email</sta-radio>
  <sta-radio value="phone">Phone</sta-radio>
  <sta-radio value="post">Post</sta-radio>
</sta-radio-group>
```

### A hint, and hints on radios

`hint` describes the group; screen readers read it with the group's name. A radio's `hint` adds a
line under its label and describes that radio only. Use the `hint` slot for markup.

```html
<!-- example: hints -->
<sta-radio-group name="delivery" label="Delivery" hint="Orders placed before 2 pm ship today.">
  <sta-radio value="standard" checked hint="3 to 5 working days. Free.">Standard</sta-radio>
  <sta-radio value="express" hint="Next working day. £4.95.">Express</sta-radio>
  <sta-radio value="collect" disabled hint="Back next week.">Collect in store</sta-radio>
</sta-radio-group>
```

### Markup in labels

A radio's content can hold markup; keep it to text formatting. When a radio has no content, its
`label` attribute is its label.

```html
<!-- example: markup -->
<sta-radio-group name="plan">
  <span slot="label">Billing <strong>plan</strong></span>
  <sta-radio value="annual"><strong>Annual</strong>, two months free</sta-radio>
  <sta-radio value="monthly" label="Monthly" checked></sta-radio>
</sta-radio-group>
```

### No visible label

When the question is clear from the layout around it, set `label` and hide it with `hide-label`:
it stays the group's name.

```html
<!-- example: hide-label -->
<div class="sta-stack sta-gap--3 sta-width--full">
  <div class="sta-split sta-align--center">
    <h3 style="margin: 0">Sort results</h3>
    <sta-radio-group name="sort" label="Sort results" hide-label orientation="horizontal">
      <sta-radio value="relevance" checked>Relevance</sta-radio>
      <sta-radio value="newest">Newest</sta-radio>
      <sta-radio value="price">Price</sta-radio>
    </sta-radio-group>
  </div>
  <ul class="sta-reset-list sta-stack sta-gap--2">
    <li class="sta-split sta-border sta-rounded--md" style="padding: 0.75rem 1rem">
      <strong>Berth B12</strong><span class="sta-fg--subtle">12 m · $42/night</span>
    </li>
    <li class="sta-split sta-border sta-rounded--md" style="padding: 0.75rem 1rem">
      <strong>Berth C3</strong><span class="sta-fg--subtle">10 m · $36/night</span>
    </li>
    <li class="sta-split sta-border sta-rounded--md" style="padding: 0.75rem 1rem">
      <strong>Berth A7</strong><span class="sta-fg--subtle">14 m · $55/night</span>
    </li>
  </ul>
</div>
```

### Disabled

A disabled radio can't be checked, and the arrow keys skip it. A disabled group disables every
radio, leaves the Tab order, and isn't submitted; so does a `<fieldset disabled>` around it.

```html
<!-- example: disabled -->
<div class="sta-stack">
  <sta-radio-group name="seat" label="Seat">
    <sta-radio value="aisle" checked>Aisle</sta-radio>
    <sta-radio value="window" disabled>Window (sold out)</sta-radio>
    <sta-radio value="middle">Middle</sta-radio>
  </sta-radio-group>
  <sta-radio-group name="meal" label="Meal" disabled>
    <sta-radio value="standard" checked>Standard</sta-radio>
    <sta-radio value="vegetarian">Vegetarian</sta-radio>
  </sta-radio-group>
</div>
```

### Errors

The browser's message shows under the group once someone tries to submit without choosing (a
required group). Set `error` for your own message: it shows at once, is read with the group, and
keeps the form from submitting until you clear it.

```html
<!-- example: error -->
<sta-radio-group name="room" label="Room" error="That room was just booked. Pick another.">
  <sta-radio value="single">Single</sta-radio>
  <sta-radio value="double">Double</sta-radio>
</sta-radio-group>
```

### In a form

The form data has `name=value` of the checked radio, and nothing when none is checked. Enter on a
radio submits the form through its submit button, as with native radios. A reset goes back to the
radio marked `checked`.

```html
<!-- example: form -->
<form id="order" class="sta-stack">
  <sta-radio-group name="size" label="Size" required>
    <sta-radio value="s">Small</sta-radio>
    <sta-radio value="m">Medium</sta-radio>
    <sta-radio value="l">Large</sta-radio>
  </sta-radio-group>
  <div class="sta-cluster">
    <sta-button type="submit">Order</sta-button>
    <sta-button type="reset">Reset</sta-button>
  </div>
</form>
<output id="order-result"></output>
<script>
  {
    const form = document.querySelector('#order');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      document.querySelector('#order-result').textContent = new URLSearchParams(
        new FormData(form),
      ).toString();
    });
  }
</script>
```

### Reacting to changes

`change` fires on the group after the user checks a radio (a click, Space, or an arrow key), with
`value` already updated. It doesn't fire when your code sets `value`.

```html
<!-- example: change-event -->
<sta-radio-group id="theme" name="theme" label="Theme" orientation="horizontal">
  <sta-radio value="light" checked>Light</sta-radio>
  <sta-radio value="dark">Dark</sta-radio>
  <sta-radio value="system">Match my device</sta-radio>
</sta-radio-group>
<p id="theme-status">Theme: light.</p>
<script>
  {
    const group = document.querySelector('#theme');
    group.addEventListener('change', () => {
      document.querySelector('#theme-status').textContent = `Theme: ${group.value}.`;
    });
  }
</script>
```

### Read-only

`readonly` shows a choice people can't change here. Every radio stays reachable: the arrow keys
move focus between them without checking one, so people can hear each option. The value is
submitted, and the group isn't validated.

```html
<!-- example: readonly -->
<sta-radio-group
  name="billing"
  label="Billing"
  readonly
  hint="Ask your account owner to change it."
>
  <sta-radio value="monthly">Monthly</sta-radio>
  <sta-radio value="yearly" checked>Yearly</sta-radio>
</sta-radio-group>
```

### Theming with tokens

Each `--sta-radio-group-*` token falls back to the matching `--sta-checkbox-*` token, so a
Checkbox theme covers radios too. Set radio-group tokens to style radios on their own.

```html
<!-- example: theming-tokens -->
<style>
  .eco {
    --sta-radio-group-bg-checked: #15803d;
    --sta-radio-group-bg-checked-hover: #166534;
    --sta-radio-group-control-size: 1.25rem;
    --sta-radio-group-row-gap: 0.75rem;
  }
</style>
<sta-radio-group class="eco" name="shipping" label="Shipping">
  <sta-radio value="ground" checked>Ground, lowest emissions</sta-radio>
  <sta-radio value="air">Air</sta-radio>
</sta-radio-group>
```

When you change colors, check that the dot has at least 3:1 against the checked fill, and the
unchecked edge at least 3:1 against the page.

### Theming with parts

Use `::part` for properties no token covers.

```html
<!-- example: theming-parts -->
<style>
  sta-radio-group.cards::part(radio) {
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--sta-color-border);
    border-radius: var(--sta-radius-box);
  }
  sta-radio-group.cards::part(label) {
    font-weight: var(--sta-font-weight-strong);
  }
</style>
<sta-radio-group class="cards" name="speed" label="Speed" orientation="horizontal">
  <sta-radio value="std" checked>Standard</sta-radio>
  <sta-radio value="fast">Fast</sta-radio>
</sta-radio-group>
```

## Keyboard

The group is one Tab stop.

| Key                      | Action                                                                     |
| ------------------------ | -------------------------------------------------------------------------- |
| Tab / Shift + Tab        | Into the group: the checked radio, or the first enabled one; then out      |
| Space                    | Checks the focused radio                                                   |
| Down Arrow / Right Arrow | The next radio, checked; from the last, the first                          |
| Up Arrow / Left Arrow    | The previous radio, checked; from the first, the last                      |
| Enter                    | Submits the form through its submit button (as native radios); no checking |

The arrows skip disabled radios. In right-to-left, Right and Left swap. With Safari's default
settings, radios aren't Tab stops (Safari's own setting, as for native radios).

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

### `<sta-radio-group>`

| Property            | Attribute     | Type                      | Default      | Description                                                                                          |
| ------------------- | ------------- | ------------------------- | ------------ | ---------------------------------------------------------------------------------------------------- |
| `value`             | none          | `string`                  | the default  | The checked radio's `value`, or `''`. Setting it checks that radio (or none); no events.             |
| `name`              | `name`        | `string`                  | `''`         | Form field name.                                                                                     |
| `required`          | `required`    | `boolean`                 | `false`      | A radio must be checked for the form to submit.                                                      |
| `disabled`          | `disabled`    | `boolean`                 | `false`      | Disables every radio; leaves the Tab order and the form data.                                        |
| `orientation`       | `orientation` | `string`                  | `'vertical'` | `vertical` (a column) or `horizontal` (a wrapping row).                                              |
| `variant`           | `variant`     | `string`                  | `'default'`  | `default` (circles with labels) or `segmented` (joined buttons). Appearance only. Reflects.          |
| `label`             | `label`       | `string \| undefined`     | `undefined`  | The visible label as text; the `label` slot wins. `hide-label` hides it and keeps it as name.        |
| `hideLabel`         | `hide-label`  | `boolean`                 | `false`      | Hides the label visually.                                                                            |
| `hint`              | `hint`        | `string \| undefined`     | `undefined`  | The group's hint as text; the `hint` slot wins.                                                      |
| `error`             | `error`       | `string`                  | `''`         | Your error message: shown, read with the group, and the form won't submit.                           |
| `readOnly`          | `readonly`    | `boolean`                 | `false`      | The user can't change the group; it stays focusable and is submitted, and isn't validated. Reflects. |
| `form`              | none          | `HTMLFormElement \| null` | n/a          | Read-only. The owning form. Use the `form` attribute to associate by ID.                             |
| `labels`            | none          | `NodeList`                | n/a          | Read-only. Associated `<label>` elements.                                                            |
| `validity`          | none          | `ValidityState`           | n/a          | Read-only. `valueMissing` when required and none is checked.                                         |
| `validationMessage` | none          | `string`                  | n/a          | Read-only. The browser's validation message.                                                         |
| `willValidate`      | none          | `boolean`                 | n/a          | Read-only. `false` while disabled.                                                                   |

Methods: `focus()` (the checked radio, else the first enabled one), `blur()`, `checkValidity()`,
`reportValidity()`, `setCustomValidity(message)`.

### `<sta-radio>`

| Property   | Attribute  | Type                  | Default     | Description                                                            |
| ---------- | ---------- | --------------------- | ----------- | ---------------------------------------------------------------------- |
| `value`    | `value`    | `string`              | `''`        | What the form submits when this radio is checked.                      |
| `checked`  | `checked`  | `boolean`             | `false`     | Checked at the start and after a reset. The live state is the group's. |
| `disabled` | `disabled` | `boolean`             | `false`     | Can't be checked or focused; the arrows skip it.                       |
| `label`    | `label`    | `string \| undefined` | `undefined` | The label as text, when the radio has no content.                      |
| `hint`     | `hint`     | `string \| undefined` | `undefined` | A line under the label that describes this radio.                      |

A `<sta-radio>` has no shadow root or styles of its own: it's shown inside the group.

### Events

| Event    | Fired when                                                                                    |
| -------- | --------------------------------------------------------------------------------------------- |
| `input`  | The user checked a radio (a click, Space, an arrow key). From the native radio; composed.     |
| `change` | Right after `input`, on the group. A plain `Event` that bubbles and is not composed (native). |

Native `click`, `focus`, `blur`, `keydown`, and `invalid` pass through.

### Slots

| Slot      | Description                                                          |
| --------- | -------------------------------------------------------------------- |
| (default) | The `<sta-radio>` elements; each one's content is shown as its label |
| `label`   | The group's label, for markup; wins over the `label` attribute       |
| `hint`    | The group's hint, for markup; wins over the `hint` attribute         |

### Parts

| Part                  | Description                                                                                                          |
| --------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `base`                | The `<fieldset>`: label, hint, radios, error                                                                         |
| `label`               | The `<legend>`: the group's label                                                                                    |
| `hint`                | The group's hint                                                                                                     |
| `radios`              | The column or row of radios                                                                                          |
| `radio`               | A radio's row (`<label>`, one per radio): the pointer target and focus ring; with `variant="segmented"`, the segment |
| `control`             | The native radio, drawn as the circle (each); unseen in `segmented`                                                  |
| `indicator`           | The dot shown when checked (each); not drawn in `segmented`                                                          |
| `radio-label`         | Around the radio's content (each)                                                                                    |
| `radio-hint`          | The radio's hint (each)                                                                                              |
| `error`, `error-icon` | The error message and its icon                                                                                       |

### CSS custom properties

| Token                                     | Falls back to                                                        |
| ----------------------------------------- | -------------------------------------------------------------------- |
| `--sta-radio-group-control-size`          | `--sta-checkbox-size`, then `--sta-control-size`                     |
| `--sta-radio-group-indicator-size`        | half the circle                                                      |
| `--sta-radio-group-border-width`          | `--sta-checkbox-border-width`, then `--sta-border-width`             |
| `--sta-radio-group-border-color`          | `--sta-checkbox-border-color`, then `--sta-color-border`             |
| `--sta-radio-group-border-color-hover`    | `--sta-checkbox-border-color-hover`, then action background          |
| `--sta-radio-group-bg`                    | `--sta-checkbox-bg`, then `--sta-color-surface`                      |
| `--sta-radio-group-bg-checked`            | `--sta-checkbox-bg-checked`, then `--sta-color-action-bg`            |
| `--sta-radio-group-bg-checked-hover`      | `--sta-checkbox-bg-checked-hover`, then action hover background      |
| `--sta-radio-group-indicator-color`       | `--sta-checkbox-indicator-color`, then `--sta-color-action-fg`       |
| `--sta-radio-group-fg`                    | `--sta-checkbox-fg`, then `--sta-color-text`                         |
| `--sta-radio-group-border-color-disabled` | `--sta-checkbox-border-color-disabled`, then disabled text           |
| `--sta-radio-group-bg-disabled`           | `--sta-checkbox-bg-disabled`, then disabled background               |
| `--sta-radio-group-fg-disabled`           | `--sta-checkbox-fg-disabled`, then disabled text                     |
| `--sta-radio-group-gap`                   | `--sta-checkbox-gap`, then `--sta-space-2`                           |
| `--sta-radio-group-row-gap`               | `--sta-space-2`                                                      |
| `--sta-radio-group-min-size`              | `--sta-checkbox-min-size`, then `--sta-target-size-min`              |
| `--sta-radio-group-hint-fg`               | `--sta-color-text-subtle`                                            |
| `--sta-radio-group-error-fg`              | `--sta-color-danger-icon`                                            |
| `--sta-radio-group-focus-ring-color`      | `--sta-checkbox-focus-ring-color`, then the focus ring color         |
| `--sta-radio-group-focus-ring-width`      | `--sta-checkbox-focus-ring-width`, then the focus ring width         |
| `--sta-radio-group-focus-ring-offset`     | `--sta-checkbox-focus-ring-offset`, then the focus ring offset       |
| `--sta-radio-group-bg-readonly`           | `--sta-checkbox-bg-readonly`, then `--sta-color-surface-raised`      |
| `--sta-radio-group-bg-checked-readonly`   | `--sta-checkbox-bg-checked-readonly`, then `--sta-color-text-subtle` |

With `variant="segmented"`, the checked segment uses `--sta-radio-group-bg-checked` for its fill
and `--sta-radio-group-indicator-color` for its text, and the edges use the border tokens above.
These are its own:

| Token                                      | Falls back to                |
| ------------------------------------------ | ---------------------------- |
| `--sta-radio-group-segment-bg`             | `--sta-color-surface`        |
| `--sta-radio-group-segment-fg`             | `--sta-color-text`           |
| `--sta-radio-group-segment-bg-hover`       | `--sta-color-surface-raised` |
| `--sta-radio-group-segment-radius`         | `--sta-radius-button`        |
| `--sta-radio-group-segment-padding-inline` | `--sta-space-4`              |

### Custom states

| State             | When                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------- |
| `:state(stacked)` | `variant="segmented"` and `orientation="horizontal"`, and the row doesn't fit: a column |

## Accessibility notes

- **A tooltip** on the group is read after the group's hint and error.
- **Segmented:** only the look changes. Each segment is still a native radio, announced as "radio
  button, 2 of 3" with its checked state. The checked segment differs from the others in
  lightness and in text color, not only in hue; with forced colors (Windows Contrast themes) it is
  drawn in the system highlight color. The focus ring sits outside the segment with a gap in the
  page color, so it stays visible against a checked neighbor.
- **Read-only:** a read-only group stays in the Tab order (its radios too) and is marked read-only for
  assistive technology, so people can reach it and hear its value. Whether a screen reader says
  "read only" varies, so add a hint that says why it can't change. Prefer it to `disabled` for a value people need to
  read but not change here: a disabled group is skipped, dimmed, and not submitted. It is
  drawn on a raised fill so it looks different from an editable one.
- **Native radios, one group.** The radios are real `<input type="radio">` elements in one
  fieldset with the `radiogroup` role, so the browser exposes the group's name, each radio's name
  and state, and its position ("2 of 3") for screen readers to announce.
- **Names:** the group is named by its label (the legend); each radio by its own content, or its
  `label` attribute. A radio's hint describes it and isn't part of its name. An `aria-label` or
  `aria-labelledby` on the elements themselves isn't used.
- **Descriptions:** the group's hint, and its error when there is one, are read with the group.
- **External `<label for>`:** points focus at the checked radio, but doesn't name the group; use
  `label`.
- **Required and errors:** `required` is exposed on the group. The group isn't announced as
  invalid until someone tries to submit, or you set `error`.
- **Focus** is shown as a ring around the whole row (the circle and its label). If a focused radio
  is removed, focus moves to the radio in its place, or the last one. If a focused radio becomes
  disabled, browsers may move focus to the page body: move it first.
- **Windows Contrast themes:** circles keep a visible edge, the checked dot uses the text color,
  and disabled radios use `GrayText`.
- **Reduced motion:** the circle's color changes instantly.
- **Target size:** the circle is 16 CSS px, but each row (circle and label) is at least 24 CSS px
  tall and is all clickable.

## Form notes and known limits

- **Value:** `name=value` of the checked radio; nothing when none is checked, without `name`, or
  while disabled. A radio's `value` defaults to `''` (a native radio's is `on`): always set it.
- **One check at a time:** setting `value` to a value no radio has checks none. Two radios with
  the same value: the first is checked.
- **Reset** goes back to the radio marked `checked` (the last one, if several are marked, as
  native parsing does).
- **Back/forward:** when the browser restores the form, the group gets its value back (the form
  restore callback).
- **`change` doesn't cross shadow roots**, like a native radio's. Inside another component's
  shadow root, listen there, or listen for `input`, which crosses.
- **`click.preventDefault()`** cancels the check, as natively: no `input` or `change`.
- **Modifier keys:** Control, Alt, or Meta with an arrow is left to the browser (Safari moves
  without wrapping; Chrome and Firefox do nothing), because screen readers use those keys.
- **In a [Toolbar](/components/toolbar/):** the group's keys change, as APG's toolbar example
  does. The toolbar's arrows go through the radios one at a time and on to the next control; the
  other arrows move between the radios without checking them; Space or Enter checks.
- **Not supported yet:** radios laid out as separate elements anywhere on the page (all radios are
  inside the group).

## Do and don't

| Do                                                                     | Don't                                                        |
| ---------------------------------------------------------------------- | ------------------------------------------------------------ |
| Give the group a `label` (or the `label` slot) that asks the question. | Rely on a nearby heading alone to name it; use `hide-label`. |
| Give every radio a `value`.                                            | Leave `value` empty; the form submits an empty string.       |
| Check a sensible default, or leave none checked and set `required`.    | Check a default that people might submit without noticing.   |
| Keep to a few short options; use a Select for long lists.              | Put links or buttons inside a radio's label.                 |
| Read the group's `value`, and listen for `change` on the group.        | Read `checked` on a `<sta-radio>` for the live choice.       |
| Theme with tokens (Checkbox's tokens cover radios), then `::part`.     | Style internals with selectors that pierce the shadow root.  |
| Check the dot and edge contrast after changing tokens.                 | Set colors without checking 3:1 for the dot and the edge.    |
| Keep segmented labels short, and hints for the column layout.          | Use a segmented group to switch between panels; use Tabs.    |
| Check the checked segment is 3:1 against the others after theming.     | Rely on hue alone to show which segment is checked.          |
