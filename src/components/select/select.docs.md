# Select

`<gs-select>` lets people choose one option from a list. It implements the
[WAI-ARIA APG Combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), select-only
variant, following the
[Select-Only Combobox example](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/):
a combobox that shows the value and opens a list of options. Focus stays on the combobox while
the list is open, and screen readers follow the active option. It takes part in forms like a
native `<select>`.

Options are `<gs-option>` elements. They hold data only: the select draws the list itself.

Specification and design decisions: [`select.spec.md`](./select.spec.md).

```html
<!-- example: hero -->
<div
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Delivery</strong>
  <div class="gs-cluster gs-align--end">
    <gs-input name="postcode" label="ZIP code" value="02139" autocomplete="postal-code"></gs-input>
    <gs-select name="shipping" label="Shipping">
      <gs-option value="standard">Standard (5–7 days)</gs-option>
      <gs-option value="express" selected>Express (2 days)</gs-option>
      <gs-option value="overnight">Overnight</gs-option>
    </gs-select>
  </div>
</div>
```

## Usage

With a bundler:

```js
import 'gesso-ui/select'; // registers <gs-select> and <gs-option>
```

```html
<gs-select name="fruit" label="Favorite fruit">
  <gs-option value="apple">Apple</gs-option>
  <gs-option value="banana" selected>Banana</gs-option>
  <gs-option value="cherry">Cherry</gs-option>
</gs-select>
```

Give the select a visible label with `label` (or the `label` slot, for markup) and put the options in the default slot. Each option's
text is its label; its `value` attribute is what the form submits (without one, the text is
the value). The `selected` attribute marks the default option, as on a native `<option>`.

Setting `value` before the options exist works too, as some frameworks do when they render the
options after the select: the option with that value is selected when it's added, unless the user
or your code chooses another one first. A native `<select>` forgets such a value.

### Select or native `<select>`?

A native `<select>` needs no JavaScript and is often the better choice. Use it when:

- the browser's look is fine, or Chrome's and Safari's customizable select
  (`appearance: base-select`) covers your styling and you can accept the default look in
  Firefox;
- you want the platform's own picker on phones and tablets, which is easier to use on touch
  screens for long lists;
- you need several selected values (`multiple`), option groups (`<optgroup>`), or a list box
  shown open (`size`), which `<gs-select>` does not support (for those, see
  [Listbox](/components/listbox/)).

Use `<gs-select>` when you want:

- the same look, keyboard behavior, and semantics in every browser, including the list;
- Gesso's tokens, parts, focus ring, and forced-colors styling;
- `gs-open` / `gs-close` events and cancelable `gs-before-open` /
  `gs-before-close`.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Default

With no `selected` option, the first option that is not disabled is selected.

```html
<!-- example: default -->
<div
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="gs-stack gs-gap--1">
    <strong>Mooring line</strong>
    <span class="gs-fg--subtle">$4.00 per metre</span>
  </div>
  <div class="gs-cluster gs-align--end">
    <gs-select name="size" label="Size">
      <gs-option>Small</gs-option>
      <gs-option>Medium</gs-option>
      <gs-option>Large</gs-option>
    </gs-select>
    <gs-button variant="primary">Add to basket</gs-button>
  </div>
</div>
```

### Placeholder with `required`

Make the first option a placeholder by giving it an empty `value`. With `required`, the form
does not submit while the placeholder is selected, and the browser shows its validation
message next to the select.

```html
<!-- example: placeholder-required -->
<form id="sel-required-form">
  <gs-select name="country" required label="Country">
    <gs-option value="">Choose a country</gs-option>
    <gs-option value="ca">Canada</gs-option>
    <gs-option value="mx">Mexico</gs-option>
    <gs-option value="us">United States</gs-option>
  </gs-select>
  <p><gs-button type="submit">Continue</gs-button></p>
</form>
<script>
  document.querySelector('#sel-required-form').addEventListener('submit', (event) => {
    event.preventDefault();
  });
</script>
```

### Preselected

The `selected` attribute sets the default option. When several options have it, the last one
wins, as natively.

```html
<!-- example: preselected -->
<gs-select name="shipping" label="Shipping">
  <gs-option value="standard">Standard (5–7 days)</gs-option>
  <gs-option value="express" selected>Express (2 days)</gs-option>
  <gs-option value="overnight">Overnight</gs-option>
</gs-select>
```

### Disabled

A disabled select cannot be focused or opened, and it is not submitted. A disabled
`<fieldset>` disables it too.

```html
<!-- example: disabled -->
<gs-select name="plan" disabled label="Plan">
  <gs-option selected>Team</gs-option>
  <gs-option>Enterprise</gs-option>
</gs-select>
```

### Disabled option

A disabled option is shown but cannot be chosen: the arrow keys and type-ahead skip it, and
clicking it does nothing.

```html
<!-- example: disabled-option -->
<div class="gs-stack gs-gap--1">
  <gs-select name="time" label="Delivery time">
    <gs-option>Morning</gs-option>
    <gs-option disabled>Afternoon (full)</gs-option>
    <gs-option>Evening</gs-option>
  </gs-select>
  <span class="gs-fg--subtle gs-text--sm">Tomorrow, 9 December</span>
</div>
```

### In a form

The select submits `name=value` for the selected option. Form reset restores the default
option.

```html
<!-- example: form -->
<form id="sel-form">
  <gs-select name="drink" label="Drink">
    <gs-option value="coffee">Coffee</gs-option>
    <gs-option value="tea" selected>Tea</gs-option>
    <gs-option value="water">Water</gs-option>
  </gs-select>
  <p>
    <gs-button type="submit">Order</gs-button>
    <gs-button type="reset">Reset</gs-button>
  </p>
  <output id="sel-form-result"></output>
</form>
<script>
  document.querySelector('#sel-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new URLSearchParams(new FormData(event.target)).toString();
    document.querySelector('#sel-form-result').textContent = `Submitted: ${data}`;
  });
</script>
```

### Hidden label

When the purpose is clear from what is around the select (a table column, a toolbar), give it a
`label` and hide it with `hide-label`: it stays the select's accessible name.

```html
<!-- example: label-property -->
<table>
  <caption>
    Team members
  </caption>
  <thead>
    <tr>
      <th scope="col">Name</th>
      <th scope="col">Role</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Ada</td>
      <td>
        <gs-select name="role-ada" label="Role for Ada" hide-label>
          <gs-option selected>Editor</gs-option>
          <gs-option>Viewer</gs-option>
        </gs-select>
      </td>
    </tr>
  </tbody>
</table>
```

### Controlled from script

Set `value` to change the selection, and listen for `change` to react to the user. Setting
`value`, `open`, or an option's `selected` in code fires no events. `show()`, `hide()`, and
`toggle()` open and close the list without events.

```html
<!-- example: controlled -->
<gs-select id="sel-theme" name="theme" label="Theme">
  <gs-option value="light">Light</gs-option>
  <gs-option value="dark">Dark</gs-option>
  <gs-option value="system" selected>Match the system</gs-option>
</gs-select>
<p>
  <gs-button id="sel-theme-dark">Use dark</gs-button>
  <span id="sel-theme-status">Current: system</span>
</p>
<script>
  {
    const select = document.querySelector('#sel-theme');
    const status = document.querySelector('#sel-theme-status');
    select.addEventListener('change', () => (status.textContent = `Current: ${select.value}`));
    document.querySelector('#sel-theme-dark').addEventListener('click', () => {
      select.value = 'dark'; // no change event: update the status yourself
      status.textContent = `Current: ${select.value}`;
    });
  }
</script>
```

### A hint

A hint goes under the select: instructions or context. It describes the select, so screen
readers read it after the name and value. Use the `hint` slot for markup, such as a link.

```html
<!-- example: hint -->
<gs-select name="country" label="Country">
  <gs-option value="us">United States</gs-option>
  <gs-option value="ca">Canada</gs-option>
  <gs-option value="mx">Mexico</gs-option>
  <span slot="hint">We ship to these countries. <a href="#shipping">Shipping rates</a></span>
</gs-select>
```

### Errors

A required select shows the browser's message under it once someone tries to submit without
choosing. Set `error` for your own message: it shows at once, is read with the select, and
keeps the form from submitting until you clear it.

```html
<!-- example: error -->
<gs-select name="size" label="Size" error="Medium is sold out. Pick another size.">
  <gs-option value="s">Small</gs-option>
  <gs-option value="m" selected>Medium</gs-option>
  <gs-option value="l">Large</gs-option>
</gs-select>
```

### Read-only

`readonly` shows a value people can't change here. The select stays in the Tab order and is
submitted, but its list doesn't open and its icon is hidden. It isn't validated.

```html
<!-- example: readonly -->
<gs-select name="plan" label="Plan" readonly hint="Change your plan from Billing.">
  <gs-option value="free">Free</gs-option>
  <gs-option value="team" selected>Team</gs-option>
</gs-select>
```

### Themed

Set component tokens on the select or any ancestor, then use `::part()` for properties no
token covers. See `docs/guides/theming.md`.

```html
<!-- example: themed -->
<style>
  .sel-rounded {
    --gs-select-radius: 1rem;
    --gs-select-border-color: #1c43b3;
    --gs-select-option-bg-active: #dce6fd;
    --gs-select-option-fg-active: #111d45;
    --gs-select-listbox-max-block-size: 10rem;
  }
  .sel-rounded gs-select::part(trigger) {
    font-weight: 600;
  }
</style>
<div class="sel-rounded">
  <gs-select name="flavour" label="Flavour">
    <gs-option>Vanilla</gs-option>
    <gs-option selected>Chocolate</gs-option>
    <gs-option>Strawberry</gs-option>
    <gs-option>Pistachio</gs-option>
    <gs-option>Mango</gs-option>
    <gs-option>Coffee</gs-option>
  </gs-select>
</div>
```

When you change colors, check that text meets 4.5:1 on the select and on the active option,
and that the select's border meets 3:1 against the page.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

### Properties and attributes

| Property                                                          | Attribute  | Type                  | Default                    | Description                                                                                                          |
| ----------------------------------------------------------------- | ---------- | --------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `value`                                                           | none       | `string`              | the default option's value | The selected option's value, or `''`. Setting it selects the first option with that value; no match selects nothing. |
| `open`                                                            | `open`     | `boolean`             | `false`                    | Whether the list is shown. Reflects. Stays `false` while disabled.                                                   |
| `disabled`                                                        | `disabled` | `boolean`             | `false`                    | Removes it from the Tab order, blocks opening, and leaves it out of form data and validation.                        |
| `required`                                                        | `required` | `boolean`             | `false`                    | An option other than the placeholder (a first option with an empty value) must be selected.                          |
| `name`                                                            | `name`     | `string`              | `''`                       | Form field name. Nothing is submitted while it is empty.                                                             |
| `label`                                                           | `label`    | `string \| undefined` | `undefined`                | Visible label as text; the `label` slot wins (markup). `hide-label` hides it and keeps it as the name.               |
| `hint`                                                            | `hint`     | `string \| undefined` | `undefined`                | Hint as text; the `hint` slot wins (markup). Describes the select.                                                   |
| `error`                                                           | `error`    | `string`              | `''`                       | Your error message: shown at once, read with the select, and the form won't submit while it's set. Reflects.         |
| `readOnly`                                                        | `readonly` | `boolean`             | `false`                    | The user can't change the select; it stays focusable and is submitted, and isn't validated. Reflects.                |
| `form`, `labels`, `validity`, `validationMessage`, `willValidate` | none       | as native             | n/a                        | Read-only, as on a native `<select>`.                                                                                |

### Events

| Event             | Type                       | Fired when                                                                                                                             |
| ----------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `input`           | `Event`, bubbles, composed | The user committed a different option.                                                                                                 |
| `change`          | `Event`, bubbles           | After `input`. Not composed, like a native `change`.                                                                                   |
| `gs-before-open`  | `CustomEvent`, `{ open }`  | The user is about to open the list. Cancelable.                                                                                        |
| `gs-before-close` | `CustomEvent`, `{ open }`  | The user is about to close it. Cancelable, except when focus is leaving (Tab or clicking elsewhere); a canceled close commits nothing. |
| `gs-open`         | `CustomEvent`, `{ open }`  | The list is open, with the active option in view.                                                                                      |
| `gs-close`        | `CustomEvent`, `{ open }`  | The list is closed; after `input` and `change` when the value changed.                                                                 |

None of them fire for changes made in code, or when the user chooses the option that is already
selected. Native `click`, `focus`, `blur`, and `keydown` pass through from the combobox.

### Slots

| Slot      | Description                                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------------ |
| (default) | `<gs-option>` elements. Other content is ignored.                                                                  |
| `label`   | Visible label, for markup; wins over the `label` attribute. Names the select; clicking it focuses without opening. |
| `hint`    | Hint, for markup; wins over the `hint` attribute.                                                                  |

### Parts

| Part         | Description                                                                                                                        |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `base`       | Root; wraps the label, the combobox, and the list.                                                                                 |
| `label`      | The visible label. Hidden when there's no label at all.                                                                            |
| `trigger`    | The combobox; shows the value and the icon; carries the focus outline.                                                             |
| `value`      | Text of the selected option.                                                                                                       |
| `icon`       | The open indicator.                                                                                                                |
| `listbox`    | The list, shown in the top layer next to the combobox.                                                                             |
| `option`     | Each option. Also `option-active`, `option-selected` (the current value, with a check mark), and `option-disabled` for `::part()`. |
| `hint`       | The hint, under the select. Hidden while empty.                                                                                    |
| `error`      | The error message, under the hint. Hidden while there is no error.                                                                 |
| `error-icon` | The icon before the error message, so the error isn't shown by color alone.                                                        |

### CSS custom properties

| Token                                | Falls back to                                                            |
| ------------------------------------ | ------------------------------------------------------------------------ |
| `--gs-select-bg`                     | `--gs-color-surface`                                                     |
| `--gs-select-fg`                     | `--gs-color-text`                                                        |
| `--gs-select-border-color`           | `--gs-color-border`                                                      |
| `--gs-select-border-color-hover`     | `--gs-color-action-bg`                                                   |
| `--gs-select-border-width`           | `--gs-border-width`                                                      |
| `--gs-select-radius`                 | `--gs-radius-control`                                                    |
| `--gs-select-padding-inline`         | `--gs-space-3`                                                           |
| `--gs-select-padding-block`          | `--gs-space-1` (the combobox), `--gs-space-2` (options)                  |
| `--gs-select-gap`                    | `--gs-space-2`                                                           |
| `--gs-select-min-size`               | `--gs-size-control-min` (the combobox), `--gs-target-size-min` (options) |
| `--gs-select-icon-size`              | `--gs-control-size`                                                      |
| `--gs-select-bg-disabled`            | `--gs-color-disabled-bg`                                                 |
| `--gs-select-fg-disabled`            | `--gs-color-disabled-fg`                                                 |
| `--gs-select-listbox-bg`             | `--gs-color-surface`                                                     |
| `--gs-select-listbox-border-color`   | `--gs-color-border-subtle`                                               |
| `--gs-select-listbox-radius`         | `--gs-radius-popup`                                                      |
| `--gs-select-listbox-padding`        | `--gs-space-1`                                                           |
| `--gs-select-listbox-shadow`         | `--gs-shadow-raised`                                                     |
| `--gs-select-listbox-max-block-size` | `--gs-popup-max-block-size`                                              |
| `--gs-select-listbox-offset`         | `--gs-space-1`                                                           |
| `--gs-select-option-bg-active`       | `--gs-color-action-bg`                                                   |
| `--gs-select-option-fg-active`       | `--gs-color-action-fg`                                                   |
| `--gs-select-option-radius`          | `--gs-radius-control`                                                    |
| `--gs-select-focus-ring-color`       | `--gs-focus-ring-color`                                                  |
| `--gs-select-focus-ring-width`       | `--gs-focus-ring-width`                                                  |
| `--gs-select-focus-ring-offset`      | `--gs-focus-ring-offset`                                                 |
| `--gs-select-hint-fg`                | `--gs-color-text-subtle`                                                 |
| `--gs-select-error-fg`               | `--gs-color-danger-icon`                                                 |
| `--gs-select-border-color-invalid`   | `--gs-color-danger-border`                                               |
| `--gs-select-bg-readonly`            | `--gs-color-surface-raised`                                              |
| `--gs-select-motion-duration`        | `--gs-motion-duration-short`                                             |

## More API

The generated API above covers `<gs-select>`. Its methods and the `<gs-option>` element:

### Methods

| Method                       | Description                                                                                              |
| ---------------------------- | -------------------------------------------------------------------------------------------------------- |
| `show()`                     | Opens the list without events. Does nothing while disabled.                                              |
| `hide()`                     | Closes the list without events.                                                                          |
| `toggle(force?)`             | Toggles the list, or sets it to `force`, without events. Returns the new state (`false` while disabled). |
| `checkValidity()`            | Returns `true` if valid; otherwise fires `invalid` and returns `false`.                                  |
| `reportValidity()`           | Like `checkValidity()`, and also shows the browser's validation message next to the select.              |
| `setCustomValidity(message)` | Sets a custom validation message; an empty string clears it.                                             |

### `gs-option`

| Property          | Attribute  | Type      | Default  | Description                                                                               |
| ----------------- | ---------- | --------- | -------- | ----------------------------------------------------------------------------------------- |
| `value`           | `value`    | `string`  | the text | Value submitted when selected. Without the attribute, the text with whitespace collapsed. |
| `defaultSelected` | `selected` | `boolean` | `false`  | Default selection, restored on form reset.                                                |
| `selected`        | none       | `boolean` | `false`  | Live selection. Setting it selects this option and deselects the others, without events.  |
| `disabled`        | `disabled` | `boolean` | `false`  | Cannot be chosen; skipped by the arrow keys and type-ahead.                               |

## Accessibility notes

- **Hint and error:** the hint and the error describe the select, so screen readers read them
  after its name, hint first. The error has an icon as well as color, and the select's edge
  turns to the error color. A `<gs-tooltip>` on the select is read after both.
- **When the error shows:** your `error` shows at once. The browser's own message (a required
  select left empty) waits until the user has changed the select or tried to submit, so nobody
  sees an error before they've done anything. Until then the select isn't exposed as invalid.
- **Read-only:** a read-only select stays in the Tab order and is marked read-only for
  assistive technology, so people can reach it and hear its value. Whether a screen reader says
  "read only" varies, so add a hint that says why it can't change. Prefer it to `disabled` for a value people need to
  read but not change here: a disabled select is skipped, dimmed, and not submitted. It is
  drawn on a raised fill so it looks different from an editable one.
- **Roles:** a `combobox` that shows the value and controls a `listbox` of `option`s. The
  label names both. Screen readers announce the name, "combobox" (wording varies), the
  value, and whether it is expanded.
- **Focus stays on the combobox** while the list is open. The active option is announced
  through `aria-activedescendant` and scrolled into view. Support for this varies between
  screen readers, so [Screen reader support](/accessibility/screen-readers/) lists results for
  each pairing.
- **Keyboard:** Down Arrow, Enter, or Space opens on the current value; Up Arrow and Home open
  on the first option, End on the last; typing a letter opens on the first match. While open:
  the arrows, Home, End, PageUp, and PageDown move; typing jumps to a match; Enter, Space, or
  Alt + Up Arrow chooses; Tab chooses and moves on; Escape closes without choosing.
- **Moving through the list never changes the value.** It changes only when the user chooses
  an option. Leaving the select while the list is open (Tab, or clicking elsewhere) chooses the
  active option, as in the APG example; Escape and clicking the select again do not.
- **Name:** the visible label, from `label` or the `label` slot (the slot wins); `hide-label`
  hides it and keeps it as the name. An
  `aria-label` or `aria-labelledby` on `<gs-select>` itself is not used, and an external
  `<label for>` focuses the select but does not name it.
- **Descriptions:** a `<gs-tooltip for>` describes the select. An `aria-describedby` on
  the element itself is not used. With a tooltip and the list both open, the first Escape
  closes the tooltip and the second the list.
- **Invalid:** the select is announced as invalid only after the user has chosen an option or
  tried to submit, as for native controls.
- **Disabled while focused:** like a native control, focus leaves it (to the page). Move focus
  somewhere useful before disabling a focused select.
- **Touch:** the custom list is shown on phones and tablets, not the platform picker. Options
  are at least 24×24 CSS px.
- **Forced colors** (e.g. Windows Contrast themes): the active option uses the system highlight
  colors; the current value has a check mark in the text color; the list has a solid border.
- **Active option:** a solid fill in the action color, at least 3:1 against the list, so it
  stands out by lightness, not only by color.
- **Reduced motion:** the trigger's border color changes instantly instead of easing. Moving
  through options is never animated.

## Known limits

- **Firefox, right-to-left section in a left-to-right page:** the list is placed mirrored to
  the far side of the window, often off-screen. Keyboard and screen reader use still work.
- **Firefox and Safari, scrolling:** if the page scrolls the select out of a scrolling box
  while the list is open, the list stays visible at the box's edge.
- **Safari, near the bottom of the window:** a long list opens downward in the space left,
  scrolling inside a short box, instead of opening upward where there is more room.
- **Click listeners:** when the user clicks an option, `input` and `change` fire before your
  `click` listeners on `<gs-select>` see the click.
- Not supported: `multiple`, option groups, `size`, rich content in options, and searching (use
  [Combobox](/components/combobox/)).

## Do and don't

| Do                                                                                                     | Don't                                                                                          |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Give every select a visible label in the `label` slot, or a `label` property.                          | Rely on the placeholder option as the label; it disappears once something is chosen.           |
| Use a first option with `value=""` as the placeholder, and `required` when a choice is needed.         | Add a placeholder to a select that already has a sensible default.                             |
| Keep option text short and distinct at the start, so typing a letter finds it.                         | Start many options with the same words ("Option A", "Option B").                               |
| Use a native `<select>` when its look is fine or you need `multiple` or option groups.                 | Use a select for two or three choices that fit on screen; radio buttons show them all at once. |
| Use a select for a list people can scan; for very long lists, use a [Combobox](/components/combobox/). | Put links, icons, or other markup in options; only the text is shown.                          |
| Listen for `change` for user choices, and update your own state when you set `value`.                  | Expect `change` when your code sets `value`.                                                   |
| Theme with tokens, then `::part()`, and check contrast afterwards.                                     | Style internals with selectors that pierce the shadow root.                                    |
