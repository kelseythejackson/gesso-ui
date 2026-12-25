# Listbox

`<sta-listbox>` shows a list of options that stays open on the page, from which people select
one, or several with `multiple`. It implements the
[WAI-ARIA APG Listbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/), following its
[scrollable](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-scrollable/),
[rearrangeable](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/)
(multiple selection), and
[grouped](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-grouped/) examples.
Focus stays on the listbox, and screen readers follow the active option. It takes part in forms
like a native `<select size>` or `<select multiple>`.

Options are `<sta-option>` elements (the same as Select's), optionally in
`<sta-option-group>`s. They hold data only: the listbox draws the list itself.

Specification and design decisions: [`listbox.spec.md`](./listbox.spec.md).

```html
<!-- example: hero -->
<div class="sta-cluster sta-align--start sta-gap--6">
  <sta-listbox id="toppings" name="toppings" label="Toppings" multiple>
    <sta-option-group label="Vegetables">
      <sta-option selected>Peppers</sta-option>
      <sta-option>Mushrooms</sta-option>
      <sta-option selected>Olives</sta-option>
    </sta-option-group>
    <sta-option-group label="Cheese">
      <sta-option>Mozzarella</sta-option>
      <sta-option>Goat’s cheese</sta-option>
    </sta-option-group>
  </sta-listbox>
  <div
    class="sta-stack sta-gap--2 sta-border sta-rounded--md"
    style="padding: 1rem 1.25rem; min-inline-size: 14rem"
  >
    <strong>Your pizza</strong>
    <span>Margherita, 12 inch</span>
    <span id="toppings-list" class="sta-fg--subtle">+ Peppers, Olives</span>
    <strong id="toppings-price">$16.50</strong>
    <div><sta-button variant="primary">Add to order</sta-button></div>
  </div>
</div>
<script>
  {
    const listbox = document.querySelector('#toppings');
    listbox.addEventListener('change', () => {
      const names = listbox.selectedOptions.map((option) => option.textContent.trim());
      document.querySelector('#toppings-list').textContent = names.length
        ? `+ ${names.join(', ')}`
        : 'No toppings';
      document.querySelector('#toppings-price').textContent =
        `$${(14.5 + names.length).toFixed(2)}`;
    });
  }
</script>
```

## Usage

With a bundler:

```js
import 'staple-ui/listbox'; // registers <sta-listbox>, <sta-option-group>, and <sta-option>
```

```html
<sta-listbox name="fruit" label="Fruit">
  <sta-option value="apple">Apple</sta-option>
  <sta-option value="banana" selected>Banana</sta-option>
  <sta-option value="cherry">Cherry</sta-option>
</sta-listbox>
```

Give the listbox a visible label with `label` (or the `label` slot, for markup) and put the
options in the default slot. Each option's text is its label; its `value` attribute is what the
form submits (without one, the text is the value). The `selected` attribute marks the default
selection, as on a native `<option>`.

Setting `value` before the options exist works too, as some frameworks do when they render the
options after the listbox: the option with that value is selected when it's added, unless the user
or your code chooses another one first. A native `<select>` forgets such a value.

### Listbox, Select, or native?

- **One choice, list closed until needed:** use [Select](/components/select/) (or a native
  `<select>`). It takes less room.
- **A few choices that fit on screen:** radio buttons (one) or checkboxes (several) show them all
  with no keys to learn.
- **A list people scan while it stays open, or several choices from a longer list:** a listbox.
- **A native `<select multiple>`** needs no JavaScript, but a plain click and the plain arrow keys
  replace the selection, the keys that keep it differ by browser, and in Safari a keyboard user
  can't select options that aren't next to each other. `<sta-listbox multiple>` uses the same
  keys in every browser, and a plain click adds to the selection.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Default

With no `selected` option nothing is selected, as in a native list. Tabbing in highlights the
first option; the arrow keys then select as they move, and Space selects the highlighted option.

```html
<!-- example: default -->
<div class="sta-cluster sta-align--start sta-gap--6">
  <sta-listbox id="berths" name="berth" label="Berth">
    <sta-option value="a7">A7 · 14 m, shore power</sta-option>
    <sta-option value="b12">B12 · 12 m, shore power</sta-option>
    <sta-option value="c3">C3 · 10 m</sta-option>
    <sta-option value="c9">C9 · 10 m, by the slipway</sta-option>
  </sta-listbox>
  <div
    class="sta-stack sta-gap--1 sta-border sta-rounded--md"
    style="padding: 1rem 1.25rem; min-inline-size: 14rem"
  >
    <strong id="berth-name">No berth chosen</strong>
    <span id="berth-detail" class="sta-fg--subtle"
      >Choose a berth to see its length, pontoon, and price.</span
    >
  </div>
</div>
<script>
  {
    const details = {
      a7: ['Berth A7', '14 m, east pontoon. Shore power and water. $55 a night.'],
      b12: ['Berth B12', '12 m, west pontoon. Shore power and water. $42 a night.'],
      c3: ['Berth C3', '10 m, west pontoon. Water only. $36 a night.'],
      c9: ['Berth C9', '10 m, by the slipway. Water only. $34 a night.'],
    };
    const listbox = document.querySelector('#berths');
    listbox.addEventListener('change', () => {
      const [name, detail] = details[listbox.value];
      document.querySelector('#berth-name').textContent = name;
      document.querySelector('#berth-detail').textContent = detail;
    });
  }
</script>
```

### Multiple selection

With `multiple`, the arrow keys move without changing the selection. Space or a click adds or
removes the highlighted option; Shift + arrow keys select as they move; Shift + click or Shift +
Space selects a range; Control + A (Command + A on a Mac) selects everything, or clears it when
everything is selected. The form gets one entry for each selected option.

```html
<!-- example: multiple -->
<sta-listbox name="days" label="Delivery days" multiple>
  <sta-option value="mon" selected>Monday</sta-option>
  <sta-option value="tue">Tuesday</sta-option>
  <sta-option value="wed" selected>Wednesday</sta-option>
  <sta-option value="thu">Thursday</sta-option>
  <sta-option value="fri">Friday</sta-option>
</sta-listbox>
```

### Groups

Group related options under a visible heading with `<sta-option-group label>`. The heading
names the group for screen readers. A `disabled` group disables every option in it.

```html
<!-- example: groups -->
<sta-listbox name="toppings" label="Toppings" multiple>
  <sta-option-group label="Vegetables">
    <sta-option selected>Peppers</sta-option>
    <sta-option>Onions</sta-option>
    <sta-option>Olives</sta-option>
  </sta-option-group>
  <sta-option-group label="Meat">
    <sta-option>Ham</sta-option>
    <sta-option>Chicken</sta-option>
  </sta-option-group>
  <sta-option-group label="Sold out" disabled>
    <sta-option>Anchovies</sta-option>
  </sta-option-group>
</sta-listbox>
```

### Select with Space or Enter (`activation="manual"`)

By default, the arrow keys select as they move in a single-selection listbox. When selecting
does work (loading a preview, filtering a page), use `activation="manual"`: the arrows only
move, and Space or Enter selects.

```html
<!-- example: manual -->
<style>
  .theme-sample {
    padding: 1rem 1.25rem;
    border: 1px solid var(--sta-color-border);
    border-radius: var(--sta-radius-md);
    min-inline-size: 14rem;
  }
  .theme-sample[data-theme='paper'] {
    background: #fbf8f1;
    color: #2b2a26;
  }
  .theme-sample[data-theme='ink'] {
    background: #1d2120;
    color: #f2f3f3;
  }
  .theme-sample[data-theme='sea'] {
    background: #e6f2f1;
    color: #0f3d3a;
  }
</style>
<div class="sta-cluster sta-align--start sta-gap--6">
  <sta-listbox id="lb-manual" label="Preview a theme" activation="manual">
    <sta-option value="paper" selected>Paper</sta-option>
    <sta-option value="ink">Ink</sta-option>
    <sta-option value="sea">Sea</sta-option>
  </sta-listbox>
  <div class="sta-stack sta-gap--2">
    <div id="lb-manual-sample" class="theme-sample sta-stack sta-gap--1" data-theme="paper">
      <strong>Arrival notes</strong>
      <span>Check in at the harbour office before 18:00.</span>
    </div>
    <span id="lb-manual-status" class="sta-fg--subtle sta-text--sm">Previewing: Paper</span>
  </div>
</div>
<script>
  {
    const listbox = document.querySelector('#lb-manual');
    listbox.addEventListener('change', () => {
      document.querySelector('#lb-manual-sample').dataset.theme = listbox.value;
      document.querySelector('#lb-manual-status').textContent =
        `Previewing: ${listbox.selectedOptions[0].textContent.trim()}`;
    });
  }
</script>
```

### Disabled and disabled options

A disabled listbox is skipped by Tab and left out of the form. A disabled option can't be
selected and is skipped by the arrow keys and type-ahead.

```html
<!-- example: disabled -->
<div class="sta-stack sta-stack--gap-4">
  <sta-listbox label="Seat" name="seat">
    <sta-option>Window</sta-option>
    <sta-option disabled>Middle (taken)</sta-option>
    <sta-option>Aisle</sta-option>
  </sta-listbox>
  <sta-listbox label="Meal" disabled>
    <sta-option selected>Standard</sta-option>
    <sta-option>Vegetarian</sta-option>
  </sta-listbox>
</div>
```

### In a form, with `required`

With `required`, the form doesn't submit until something is selected, and the browser shows its
message next to the listbox. Press Enter in the listbox to submit, as in a native list.

```html
<!-- example: form -->
<form id="lb-form" class="sta-stack sta-stack--gap-4">
  <sta-listbox name="topics" label="Topics to follow" multiple required>
    <sta-option value="design">Design</sta-option>
    <sta-option value="code">Code</sta-option>
    <sta-option value="research">Research</sta-option>
  </sta-listbox>
  <div>
    <sta-button type="submit">Save</sta-button>
    <sta-button type="reset">Reset</sta-button>
  </div>
  <output id="lb-form-out"></output>
</form>
<script>
  {
    const form = document.querySelector('#lb-form');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const topics = new FormData(form).getAll('topics');
      document.querySelector('#lb-form-out').textContent = `Saved: ${topics.join(', ')}`;
    });
  }
</script>
```

### Hidden label

When the purpose is clear from what's around it, `hide-label` hides the label and keeps it as
the accessible name.

```html
<!-- example: hidden-label -->
<section>
  <h3>Sort by</h3>
  <sta-listbox label="Sort by" hide-label name="sort">
    <sta-option selected>Newest</sta-option>
    <sta-option>Oldest</sta-option>
    <sta-option>Most popular</sta-option>
  </sta-listbox>
</section>
```

### Controlled from script

Set `value` (or an option's `selected`) to change the selection, and read `selectedOptions`.
Listen for `change` to react to the user; changes made in code fire no events. `selectAll()` and
`deselectAll()` work the same way.

```html
<!-- example: controlled -->
<sta-listbox id="lb-ctl" label="Columns" multiple>
  <sta-option value="name" selected>Name</sta-option>
  <sta-option value="email">Email</sta-option>
  <sta-option value="phone">Phone</sta-option>
  <sta-option value="city">City</sta-option>
</sta-listbox>
<p>
  <sta-button id="lb-ctl-all">Show all</sta-button>
  <sta-button id="lb-ctl-none">Show none</sta-button>
  <span id="lb-ctl-status">Showing: name</span>
</p>
<script>
  {
    const listbox = document.querySelector('#lb-ctl');
    const status = document.querySelector('#lb-ctl-status');
    const show = () =>
      (status.textContent = `Showing: ${
        listbox.selectedOptions.map((o) => o.value).join(', ') || 'nothing'
      }`);
    listbox.addEventListener('change', show);
    document.querySelector('#lb-ctl-all').addEventListener('click', () => {
      listbox.selectAll(); // no change event: update the status yourself
      show();
    });
    document.querySelector('#lb-ctl-none').addEventListener('click', () => {
      listbox.deselectAll();
      show();
    });
  }
</script>
```

### Long lists

The listbox scrolls once it is taller than `--sta-listbox-max-block-size` (16rem by default).
The highlighted option is always scrolled into view, and typing the first letters of an option
jumps to it.

```html
<!-- example: long -->
<sta-listbox name="country" label="Country">
  <sta-option>Argentina</sta-option>
  <sta-option>Australia</sta-option>
  <sta-option>Brazil</sta-option>
  <sta-option>Canada</sta-option>
  <sta-option>Denmark</sta-option>
  <sta-option>Egypt</sta-option>
  <sta-option>France</sta-option>
  <sta-option>Germany</sta-option>
  <sta-option>India</sta-option>
  <sta-option>Japan</sta-option>
  <sta-option>Kenya</sta-option>
  <sta-option>Mexico</sta-option>
  <sta-option>New Zealand</sta-option>
  <sta-option>Norway</sta-option>
  <sta-option>Portugal</sta-option>
  <sta-option>Spain</sta-option>
</sta-listbox>
```

### A hint

A hint goes under the listbox: instructions or context. It describes the listbox, so screen
readers read it after the name. Use the `hint` slot for markup.

```html
<!-- example: hint -->
<sta-listbox name="toppings" label="Toppings" multiple hint="Pick up to three.">
  <sta-option value="basil">Basil</sta-option>
  <sta-option value="mushroom">Mushroom</sta-option>
  <sta-option value="olive">Olive</sta-option>
  <sta-option value="pepper">Pepper</sta-option>
</sta-listbox>
```

### Errors

A required listbox shows the browser's message under it once someone tries to submit with
nothing selected. Set `error` for your own message: it shows at once, is read with the listbox,
and keeps the form from submitting until you clear it.

```html
<!-- example: error -->
<sta-listbox name="toppings" label="Toppings" multiple error="Pick three or fewer.">
  <sta-option value="basil" selected>Basil</sta-option>
  <sta-option value="mushroom" selected>Mushroom</sta-option>
  <sta-option value="olive" selected>Olive</sta-option>
  <sta-option value="pepper" selected>Pepper</sta-option>
</sta-listbox>
```

### Read-only

`readonly` shows a selection people can't change here. The listbox stays in the Tab order and
is submitted; the arrow keys, Home, End, and type-ahead still move through the options, so
people can read them, but nothing is selected. It isn't validated.

```html
<!-- example: readonly -->
<sta-listbox name="days" label="Delivery days" multiple readonly hint="Set by your route.">
  <sta-option value="mon" selected>Monday</sta-option>
  <sta-option value="wed" selected>Wednesday</sta-option>
  <sta-option value="fri">Friday</sta-option>
</sta-listbox>
```

### Themed

Set component tokens on the listbox or any ancestor, then use `::part()` for properties no token
covers. See `docs/guides/theming.md`.

```html
<!-- example: themed -->
<style>
  .lb-themed {
    --sta-listbox-radius: 0.75rem;
    --sta-listbox-border-color: #1c43b3;
    --sta-listbox-option-bg-selected: #dce6fd;
    --sta-listbox-option-fg-selected: #111d45;
    --sta-listbox-max-block-size: 10rem;
  }
  .lb-themed sta-listbox::part(group-label) {
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
</style>
<div class="lb-themed">
  <sta-listbox name="flavour" label="Flavours" multiple>
    <sta-option-group label="Classic">
      <sta-option selected>Vanilla</sta-option>
      <sta-option>Chocolate</sta-option>
      <sta-option>Strawberry</sta-option>
    </sta-option-group>
    <sta-option-group label="Seasonal">
      <sta-option>Pistachio</sta-option>
      <sta-option>Mango</sta-option>
    </sta-option-group>
  </sta-listbox>
</div>
```

When you change colors, check that text meets 4.5:1 on the listbox and on selected options, and
that the border and the focus ring meet 3:1.

## Keyboard

| Key                                         | One selection                                                 | `multiple`                                             |
| ------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------ |
| Tab                                         | Into the listbox, on the selected option (or the first)       | Into the listbox, on the first selected (or the first) |
| Down / Up                                   | Next / previous option; selects it (only moves with `manual`) | Next / previous option                                 |
| Home / End                                  | First / last option; selects it (only moves with `manual`)    | First / last option                                    |
| Page Down / Page Up                         | 10 options on; selects it (only moves with `manual`)          | 10 options on                                          |
| Letters                                     | The next option starting with what you type                   | The same, without selecting                            |
| Space                                       | Selects the highlighted option                                | Adds or removes the highlighted option                 |
| Enter                                       | Submits the form (selects it with `manual`)                   | Submits the form                                       |
| Shift + Down / Up                           | —                                                             | Moves and selects                                      |
| Shift + Space                               | —                                                             | Selects from the last selected option to here          |
| Control + Shift + Home / End (Command, Mac) | —                                                             | Selects to the first / last option                     |
| Control + A (Command + A, Mac)              | —                                                             | Selects all, or clears all when all are selected       |

Disabled options are skipped. The arrow keys stop at the ends.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

### Properties and attributes

| Property                                                          | Attribute    | Type                      | Default       | Description                                                                                                           |
| ----------------------------------------------------------------- | ------------ | ------------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------- |
| `multiple`                                                        | `multiple`   | `boolean`                 | `false`       | Several options can be selected.                                                                                      |
| `activation`                                                      | `activation` | `'automatic' \| 'manual'` | `'automatic'` | One selection: whether the arrow keys select as they move (`manual`: only Space or Enter selects).                    |
| `value`                                                           | none         | `string`                  | `''`          | The first selected option's value, or `''`. Setting it selects the first option with that value, and only it.         |
| `options`, `selectedOptions`                                      | none         | `StaOption[]`             | n/a           | Read-only: every option, and the selected ones, in order (grouped ones included).                                     |
| `disabled`                                                        | `disabled`   | `boolean`                 | `false`       | Removes it from the Tab order and leaves it out of form data and validation.                                          |
| `required`                                                        | `required`   | `boolean`                 | `false`       | At least one option must be selected.                                                                                 |
| `name`                                                            | `name`       | `string`                  | `''`          | Form field name. Nothing is submitted while it is empty; with `multiple`, each selected option is submitted under it. |
| `label`                                                           | `label`      | `string \| undefined`     | `undefined`   | Visible label as text; the `label` slot wins (markup).                                                                |
| `hideLabel`                                                       | `hide-label` | `boolean`                 | `false`       | Hides the label visually; it stays the accessible name.                                                               |
| `hint`                                                            | `hint`       | `string \| undefined`     | `undefined`   | Hint as text; the `hint` slot wins (markup). Describes the listbox.                                                   |
| `error`                                                           | `error`      | `string`                  | `''`          | Your error message: shown at once, read with the listbox, and the form won't submit while it's set. Reflects.         |
| `readOnly`                                                        | `readonly`   | `boolean`                 | `false`       | The user can't change the listbox; it stays focusable and is submitted, and isn't validated. Reflects.                |
| `form`, `labels`, `validity`, `validationMessage`, `willValidate` | none         | as native                 | n/a           | Read-only, as on a native `<select>`.                                                                                 |

### Methods

| Method                       | Description                                                                                  |
| ---------------------------- | -------------------------------------------------------------------------------------------- |
| `selectAll()`                | Selects every enabled option (with `multiple`), without events.                              |
| `deselectAll()`              | Clears the selection, without events.                                                        |
| `checkValidity()`            | Returns `true` if valid; otherwise fires `invalid` and returns `false`.                      |
| `reportValidity()`           | Like `checkValidity()`, and also shows the browser's validation message next to the listbox. |
| `setCustomValidity(message)` | Sets a custom validation message; an empty string clears it.                                 |

### Events

| Event              | Type    | Fired when                                          |
| ------------------ | ------- | --------------------------------------------------- |
| `input`            | `Event` | The user changed the selection (bubbles, composed). |
| `change`           | `Event` | After `input` (bubbles, not composed).              |
| `invalid` (native) | `Event` | Validation failed.                                  |

No event fires for changes made in code (`value`, an option's `selected`, `selectAll()`,
`deselectAll()`), or for a key or click that leaves the selection as it was.

### Slots

| Slot      | Purpose                                                                 |
| --------- | ----------------------------------------------------------------------- |
| (default) | `sta-option` and `sta-option-group` elements. Other content is ignored. |
| `label`   | Visible label, for markup; wins over the `label` attribute.             |
| `hint`    | Hint, for markup; wins over the `hint` attribute.                       |

### Parts

| Part          | Description                                                                                |
| ------------- | ------------------------------------------------------------------------------------------ |
| `base`        | Root: the label above the listbox.                                                         |
| `label`       | The visible label.                                                                         |
| `listbox`     | The listbox: the border, the focus ring, and the scrolling.                                |
| `group`       | Each group of options.                                                                     |
| `group-label` | Each group's heading.                                                                      |
| `option`      | Each option. Also `option-active` (highlighted), `option-selected`, and `option-disabled`. |
| `check`       | The check mark in each selected option.                                                    |
| `hint`        | The hint, under the listbox. Hidden while empty.                                           |
| `error`       | The error message, under the hint. Hidden while there is no error.                         |
| `error-icon`  | The icon before the error message, so the error isn't shown by color alone.                |

### CSS custom properties

| Token                                 | Falls back to                |
| ------------------------------------- | ---------------------------- |
| `--sta-listbox-bg`                    | `--sta-color-surface`        |
| `--sta-listbox-fg`                    | `--sta-color-text`           |
| `--sta-listbox-border-color`          | `--sta-color-border`         |
| `--sta-listbox-border-color-hover`    | `--sta-color-action-bg`      |
| `--sta-listbox-border-width`          | `--sta-border-width`         |
| `--sta-listbox-radius`                | `--sta-radius-control`       |
| `--sta-listbox-padding`               | `--sta-space-1`              |
| `--sta-listbox-gap`                   | `--sta-space-2`              |
| `--sta-listbox-max-block-size`        | `--sta-size-listbox`         |
| `--sta-listbox-option-padding-inline` | `--sta-space-3`              |
| `--sta-listbox-option-padding-block`  | `--sta-space-2`              |
| `--sta-listbox-option-min-size`       | `--sta-target-size-min`      |
| `--sta-listbox-option-bg-selected`    | `--sta-color-selected-bg`    |
| `--sta-listbox-option-fg-selected`    | `--sta-color-selected-fg`    |
| `--sta-listbox-group-label-fg`        | `--sta-color-text-subtle`    |
| `--sta-listbox-fg-disabled`           | `--sta-color-disabled-fg`    |
| `--sta-listbox-bg-disabled`           | `--sta-color-disabled-bg`    |
| `--sta-listbox-focus-ring-color`      | `--sta-focus-ring-color`     |
| `--sta-listbox-focus-ring-width`      | `--sta-focus-ring-width`     |
| `--sta-listbox-focus-ring-offset`     | `--sta-focus-ring-offset`    |
| `--sta-listbox-hint-fg`               | `--sta-color-text-subtle`    |
| `--sta-listbox-error-fg`              | `--sta-color-danger-icon`    |
| `--sta-listbox-border-color-invalid`  | `--sta-color-danger-border`  |
| `--sta-listbox-bg-readonly`           | `--sta-color-surface-raised` |

### `sta-option-group`

| Property   | Attribute  | Type      | Default | Description                                      |
| ---------- | ---------- | --------- | ------- | ------------------------------------------------ |
| `label`    | `label`    | `string`  | `''`    | The group's visible heading and accessible name. |
| `disabled` | `disabled` | `boolean` | `false` | Every option in the group is disabled.           |

### `sta-option`

The same element as in Select: `value`, `selected` (the default selection; the live state is the
`selected` property), and `disabled`. In a listbox with `multiple`, setting an option's
`selected` leaves the others selected.

## Accessibility notes

- **Hint and error:** the hint and the error describe the listbox, so screen readers read them
  after its name, hint first. The error has an icon as well as color, and the listbox's edge
  turns to the error color. A `<sta-tooltip>` on the listbox is read after both.
- **When the error shows:** your `error` shows at once. The browser's own message (a required
  listbox left empty) waits until the user has changed the listbox or tried to submit, so nobody
  sees an error before they've done anything. Until then the listbox isn't exposed as invalid.
- **Read-only:** a read-only listbox stays in the Tab order and is marked read-only for
  assistive technology, so people can reach it and hear its value. Whether a screen reader says
  "read only" varies, so add a hint that says why it can't change. Prefer it to `disabled` for a value people need to
  read but not change here: a disabled listbox is skipped, dimmed, and not submitted. It is
  drawn on a raised fill so it looks different from an editable one.
- **Roles:** a `listbox` of `option`s, in `group`s named by their headings. With `multiple` it is
  marked multi-selectable, and every option says whether it is selected. Screen readers announce
  the name, "list box" (wording varies), and each option's name, selected state, and position.
- **Focus stays on the listbox.** The highlighted option is announced through
  `aria-activedescendant` and scrolled into view. Support varies between screen readers, so
  [Screen reader support](/accessibility/screen-readers/) lists results for each pairing.
- **Selection isn't color alone:** selected options have a check mark and a tinted background;
  the highlighted option has an outline while the listbox has focus.
- **Name:** the visible label, from `label` or the `label` slot (the slot wins); `hide-label`
  hides it and keeps it as the name. An `aria-label` or `aria-labelledby` on `<sta-listbox>`
  itself is not used, and an external `<label for>` focuses the listbox but does not name it.
- **Descriptions:** a `<sta-tooltip for>` describes the listbox. An `aria-describedby` on the
  element itself is not used.
- **Invalid:** the listbox is announced as invalid only after the user has tried to submit or
  changed the selection, as for native controls.
- **Disabled while focused:** like a native control, focus leaves it (to the page). Move focus
  somewhere useful before disabling a focused listbox.
- **Option text:** options are read as plain text. Keep it short, and don't start many options
  with the same words; screen reader users hear each option's whole text.
- **Touch:** options are at least 24 CSS px tall; tap to select (with `multiple`, tap to add or
  remove).
- **Forced colors** (e.g. Windows Contrast themes): selected options use the system highlight
  colors, the highlighted option has an outline in the text color, and the listbox has a solid
  border.
- **Reduced motion:** nothing in the listbox animates.

## Known limits

- **Control + click on a Mac** is a right-click (it opens the context menu), so use Command +
  click there; a plain click already adds or removes an option.
- **Enter in Firefox:** a native list in Firefox doesn't submit on Enter; `<sta-listbox>` does,
  as in Chrome and Safari.
- **Not supported:** a horizontal listbox, rich content in options (only the text is shown),
  dragging to select a range, and searching (use [Combobox](/components/combobox/)).

## Do and don't

| Do                                                                                        | Don't                                                                              |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Give every listbox a visible label in the `label` slot, or a `label` attribute.           | Leave a listbox without a name.                                                    |
| Use `multiple` when people pick several things from a list too long for checkboxes.       | Use a listbox for two or three choices; radio buttons or checkboxes show them all. |
| Use `activation="manual"` when selecting an option does work (loads, filters, navigates). | Let each arrow key press trigger something slow or disruptive.                     |
| Keep option text short and distinct at the start, so typing a letter finds it.            | Start many options with the same words ("Option A", "Option B").                   |
| Group long lists with `<sta-option-group>` and short headings.                            | Put links, buttons, or other controls in options; only the text is shown.          |
| Listen for `change` for user choices, and update your own state when you set `value`.     | Expect `change` when your code sets `value` or calls `selectAll()`.                |
| Theme with tokens, then `::part()`, and check contrast afterwards.                        | Style internals with selectors that pierce the shadow root.                        |
