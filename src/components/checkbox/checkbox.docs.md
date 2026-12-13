# Checkbox

`<gs-checkbox>` lets people turn an option on or off, and can show a mixed state for a
group that is partly selected. It implements the
[WAI-ARIA APG Checkbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) with a
native `<input type="checkbox">` inside its shadow root, so the browser provides the checkbox
role, the checked and mixed states, Space to toggle, focus, and the disabled state. It takes
part in forms like a native checkbox.

Specification and design decisions: [`checkbox.spec.md`](./checkbox.spec.md).

```html
<!-- example: hero -->
<fieldset>
  <legend>Email me about</legend>
  <div class="gs-stack gs-gap--2">
    <gs-checkbox name="email" value="orders" checked label="Order updates"></gs-checkbox>
    <gs-checkbox name="email" value="features" label="New features"></gs-checkbox>
    <gs-checkbox name="email" value="tips" label="Tips and tutorials"></gs-checkbox>
    <gs-checkbox disabled checked label="Security alerts (always on)"></gs-checkbox>
  </div>
</fieldset>
```

## Usage

With a bundler:

```js
import 'gesso-ui/checkbox'; // registers <gs-checkbox>
```

```html
<gs-checkbox name="terms" label="I accept the terms"></gs-checkbox>
```

Give the checkbox its label with `label`, or as text inside the element when it needs markup
(the text wins). It names the checkbox, and clicking it toggles the checkbox.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Default

```html
<!-- example: default -->
<form
  class="gs-stack gs-gap--3 gs-align--stretch gs-nowrap gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
  onsubmit="event.preventDefault()"
>
  <div class="gs-stack gs-gap--1">
    <strong>Get harbour news</strong>
    <span class="gs-fg--subtle gs-text--sm">Tide tables and event dates, once a month.</span>
  </div>
  <gs-input type="email" name="email" label="Email" value="ada@example.com"></gs-input>
  <gs-checkbox name="features" label="Email me about new features"></gs-checkbox>
  <div><gs-button variant="primary" type="submit">Subscribe</gs-button></div>
</form>
```

### Checked by default

The `checked` attribute sets the starting state, as on a native checkbox. The live state is
the `checked` property; the attribute does not change when the user toggles, and a form reset
goes back to it.

```html
<!-- example: checked -->
<form
  class="gs-stack gs-gap--3 gs-align--stretch gs-nowrap gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
  onsubmit="event.preventDefault()"
>
  <strong>Sign in</strong>
  <gs-input type="email" name="email" label="Email" value="ada@example.com"></gs-input>
  <gs-input type="password" name="password" label="Password"></gs-input>
  <div class="gs-split gs-align--center">
    <gs-checkbox name="remember" checked label="Remember me"></gs-checkbox>
    <a href="#">Forgot password?</a>
  </div>
  <gs-button variant="primary" type="submit">Sign in</gs-button>
</form>
```

### Mixed (indeterminate)

Set `indeterminate` to show that a group is partly selected. The checkbox does not manage the
group for you: your code sets `indeterminate` and `checked` from the options it controls, and
updates the options when the user toggles it. Toggling an indeterminate checkbox clears
`indeterminate`, as on a native checkbox.

```html
<!-- example: indeterminate -->
<fieldset id="condiments">
  <legend>Sandwich condiments</legend>
  <gs-checkbox id="all-condiments" indeterminate label="All condiments"></gs-checkbox>
  <ul>
    <li><gs-checkbox class="condiment" checked label="Lettuce"></gs-checkbox></li>
    <li><gs-checkbox class="condiment" label="Tomato"></gs-checkbox></li>
    <li><gs-checkbox class="condiment" label="Mustard"></gs-checkbox></li>
    <li><gs-checkbox class="condiment" label="Sprouts"></gs-checkbox></li>
  </ul>
</fieldset>
<script>
  // Inline scripts run before the module that defines the element; wait for it.
  customElements.whenDefined('gs-checkbox').then(() => {
    const all = document.querySelector('#all-condiments');
    const options = [...document.querySelectorAll('#condiments .condiment')];
    const sync = () => {
      const count = options.filter((option) => option.checked).length;
      all.checked = count === options.length;
      all.indeterminate = count > 0 && count < options.length;
    };
    all.addEventListener('change', () => {
      for (const option of options) option.checked = all.checked;
    });
    for (const option of options) option.addEventListener('change', sync);
    sync();
  });
</script>
```

### Disabled

A disabled checkbox cannot be toggled, is removed from the tab order, and is left out of the
form data.

```html
<!-- example: disabled -->
<div class="gs-border gs-rounded--md gs-width--full" style="padding: 1rem 1.25rem">
  <fieldset class="gs-reset-fieldset gs-stack gs-gap--3 gs-align--stretch gs-nowrap">
    <legend class="gs-weight--strong">Plan extras</legend>
    <gs-checkbox checked label="Harbour office account"></gs-checkbox>
    <gs-checkbox label="Extra storage, 100 GB"></gs-checkbox>
    <gs-checkbox disabled label="Priority support (Team plan only)"></gs-checkbox>
    <gs-checkbox disabled checked label="Daily backups (included in every plan)"></gs-checkbox>
  </fieldset>
</div>
```

### A group, and disabled by a fieldset

Group related checkboxes in a `<fieldset>` with a `<legend>`; screen readers announce the
legend as the group name. A `<fieldset disabled>` disables every checkbox in it without
changing their `disabled` property, as with native checkboxes.

```html
<!-- example: fieldset-disabled -->
<form>
  <fieldset disabled>
    <legend>Delivery options</legend>
    <gs-checkbox name="delivery" value="gift" label="Gift wrap"></gs-checkbox>
    <gs-checkbox name="delivery" value="signature" checked>Signature on delivery</gs-checkbox>
  </fieldset>
</form>
```

### In a form

The form data has `name=value` only while the checkbox is checked. `value` defaults to `on`.
`required` stops the form from submitting until the checkbox is checked; the browser shows
its usual message.

```html
<!-- example: form -->
<form id="signup">
  <gs-checkbox name="terms" required label="I accept the terms"></gs-checkbox>
  <gs-checkbox name="news" value="weekly" label="Send me the weekly newsletter"></gs-checkbox>
  <gs-button type="submit">Sign up</gs-button>
  <gs-button type="reset">Reset</gs-button>
</form>
<output id="signup-result"></output>
<script>
  {
    const form = document.querySelector('#signup');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new URLSearchParams(new FormData(form)).toString();
      document.querySelector('#signup-result').textContent = data || '(nothing checked)';
    });
  }
</script>
```

### Reacting to changes

`change` fires on the checkbox after each toggle by the user (click, Space, or a label), with
`checked` already updated. It bubbles, so you can listen on a container. It does not fire when
your code sets `checked` or `indeterminate`.

```html
<!-- example: change-event -->
<div
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="gs-split gs-align--baseline">
    <strong>Mooring line, 12 m</strong>
    <span id="line-price" class="gs-text--lg">€48.00 incl. VAT</span>
  </div>
  <gs-checkbox id="vat" checked label="Show prices with VAT"></gs-checkbox>
</div>
<script>
  {
    const box = document.querySelector('#vat');
    box.addEventListener('change', () => {
      document.querySelector('#line-price').textContent = box.checked
        ? '€48.00 incl. VAT'
        : '€40.00 excl. VAT';
    });
  }
</script>
```

### No visible label

When the meaning is clear from the layout, for example a row in a table, give the checkbox a
`label` and hide it with `hide-label`: it stays the checkbox's accessible name.

```html
<!-- example: label-prop -->
<table>
  <thead>
    <tr>
      <th scope="col">Select</th>
      <th scope="col">File</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><gs-checkbox label="Select report.pdf" hide-label></gs-checkbox></td>
      <td>report.pdf</td>
    </tr>
    <tr>
      <td><gs-checkbox label="Select photo.jpg" hide-label checked></gs-checkbox></td>
      <td>photo.jpg</td>
    </tr>
  </tbody>
</table>
```

### Associate with a form elsewhere on the page

The `form` attribute links the checkbox to a form by ID, as with native controls.

```html
<!-- example: form-attribute -->
<form id="preferences"></form>
<gs-checkbox form="preferences" name="sounds" checked label="Play sounds"></gs-checkbox>
```

### Theming with tokens

Set component tokens on the element or any ancestor. See `docs/guides/theming.md`.

```html
<!-- example: theming-tokens -->
<style>
  .success {
    --gs-checkbox-bg-checked: #15803d;
    --gs-checkbox-bg-checked-hover: #166534;
    --gs-checkbox-size: 1.25rem;
    --gs-checkbox-radius: 50%;
  }
</style>
<gs-checkbox class="success" checked label="Task complete"></gs-checkbox>
```

When you change colors, check that the checkmark has at least 3:1 against the checked
background, and the unchecked border at least 3:1 against the page.

### Theming with parts

Use `::part` for properties no token covers.

```html
<!-- example: theming-parts -->
<style>
  gs-checkbox.fine-print::part(label) {
    font-size: 0.875rem;
  }
</style>
<gs-checkbox class="fine-print" label="Share anonymous usage data"></gs-checkbox>
```

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

### Properties and attributes

| Property            | Attribute       | Type                      | Default     | Description                                                                                                   |
| ------------------- | --------------- | ------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------- |
| `checked`           | none            | `boolean`                 | `false`     | Live checked state.                                                                                           |
| `defaultChecked`    | `checked`       | `boolean`                 | `false`     | Starting state, restored on form reset.                                                                       |
| `indeterminate`     | `indeterminate` | `boolean`                 | `false`     | Mixed state. Cleared when the user toggles. Not reflected.                                                    |
| `disabled`          | `disabled`      | `boolean`                 | `false`     | Blocks toggling; leaves the tab order, the form data, and validation.                                         |
| `required`          | `required`      | `boolean`                 | `false`     | Must be checked for the form to submit.                                                                       |
| `name`              | `name`          | `string`                  | `''`        | Form field name.                                                                                              |
| `value`             | `value`         | `string`                  | `'on'`      | Value submitted with `name` when checked.                                                                     |
| `label`             | `label`         | `string \| undefined`     | `undefined` | Visible label as text; the text in the element wins (markup). `hide-label` hides it and keeps it as the name. |
| `form`              | none            | `HTMLFormElement \| null` | n/a         | Read-only. The owning form. Use the `form` attribute to associate by ID.                                      |
| `labels`            | none            | `NodeList`                | n/a         | Read-only. Associated `<label>` elements.                                                                     |
| `validity`          | none            | `ValidityState`           | n/a         | Read-only. Current validity.                                                                                  |
| `validationMessage` | none            | `string`                  | n/a         | Read-only. The browser's validation message.                                                                  |
| `willValidate`      | none            | `boolean`                 | n/a         | Read-only. `false` while disabled.                                                                            |

Methods: `checkValidity()`, `reportValidity()`, and `setCustomValidity(message)`, as on a
native checkbox.

### Events

| Event    | Fired when                                                                                    |
| -------- | --------------------------------------------------------------------------------------------- |
| `change` | The user toggled the checkbox. A plain `Event` that bubbles and is not composed, as natively. |

Native `click`, `input`, `focus`, `blur`, `keydown`, and `invalid` pass through unchanged.
None of them reach listeners while the checkbox is disabled.

### Slots

| Slot      | Description                                                       |
| --------- | ----------------------------------------------------------------- |
| (default) | Label text. Names the checkbox; clicking it toggles the checkbox. |

### Parts

| Part        | Description                                                    |
| ----------- | -------------------------------------------------------------- |
| `base`      | The `<label>` around the box and the text; the pointer target. |
| `control`   | The native checkbox, drawn as the box.                         |
| `indicator` | The checkmark or dash drawn over the box.                      |
| `label`     | Container for the default slot.                                |

### CSS custom properties

| Token                                 | Falls back to                |
| ------------------------------------- | ---------------------------- |
| `--gs-checkbox-size`                  | `--gs-control-size`          |
| `--gs-checkbox-radius`                | `--gs-radius-box`            |
| `--gs-checkbox-border-width`          | `--gs-border-width`          |
| `--gs-checkbox-border-color`          | `--gs-color-border`          |
| `--gs-checkbox-border-color-hover`    | `--gs-color-action-bg`       |
| `--gs-checkbox-bg`                    | `--gs-color-surface`         |
| `--gs-checkbox-bg-checked`            | `--gs-color-action-bg`       |
| `--gs-checkbox-bg-checked-hover`      | `--gs-color-action-bg-hover` |
| `--gs-checkbox-indicator-color`       | `--gs-color-action-fg`       |
| `--gs-checkbox-fg`                    | `--gs-color-text`            |
| `--gs-checkbox-border-color-disabled` | `--gs-color-disabled-fg`     |
| `--gs-checkbox-bg-disabled`           | `--gs-color-disabled-bg`     |
| `--gs-checkbox-fg-disabled`           | `--gs-color-disabled-fg`     |
| `--gs-checkbox-gap`                   | `--gs-space-2`               |
| `--gs-checkbox-min-size`              | `--gs-target-size-min`       |
| `--gs-checkbox-focus-ring-color`      | `--gs-focus-ring-color`      |
| `--gs-checkbox-focus-ring-width`      | `--gs-focus-ring-width`      |
| `--gs-checkbox-focus-ring-offset`     | `--gs-focus-ring-offset`     |

## Accessibility notes

- **Role, states, and keyboard come from a native checkbox.** Space toggles it; no other keys
  are added (Enter does nothing, as in the APG pattern).
- **Accessible name:** the visible label: the text in the element, or `label` when there is no
  text (the text wins). `hide-label` hides it and keeps it as the name. An
  `aria-label` or `aria-labelledby` attribute on `<gs-checkbox>` itself is not used.
- **External `<label for>`:** a `<label for="id">` that points at the checkbox focuses and
  toggles it, but browsers do not use the label's text as the checkbox's name yet (a platform
  limit of shadow DOM). Use `label` (or text inside the element) instead.
- **Groups:** use `<fieldset>` and `<legend>`, so the group has a name.
- **Mixed state:** screen readers announce it as "mixed" or "partially checked" (wording
  varies). Pressing Space goes to checked or unchecked; it does not cycle back to mixed. If your
  group needs a three-way cycle, implement it in the group's `change` handler.
- **Descriptions** (`aria-describedby`) are not supported yet. They will come with Tooltip.
  Until then, put short help text in the label, or next to the group's legend.
- **Disabled checkboxes leave the tab order.** If a focused checkbox becomes disabled, browsers
  may move focus to the page body. Move focus to a sensible place before disabling it.
- **Safari:** with default settings, Safari may leave checkboxes out of the Tab order and not
  focus them on click. `<gs-checkbox>` behaves exactly like a native checkbox here.
- **Forced colors** (e.g. Windows Contrast themes): the box keeps a visible border, the
  checkmark uses the text color, and disabled checkboxes use `GrayText`.
- **Reduced motion:** the box fills and the checkmark appears instantly instead of drawing in.
- **Target size:** the box is 16 CSS px by default, but the clickable area (box plus label) is
  at least 24×24 CSS px.

## Form notes and known limits

- **Value:** `name=value` is submitted only while checked, whether or not it is
  indeterminate. Nothing is submitted while `name` is empty or the checkbox is disabled.
- **Reset** restores the `checked` attribute's state; `indeterminate` is not reset (native).
- **Back/forward and autofill** restore the checked state, as natively.
- **`change` does not cross shadow roots**, exactly like a native checkbox's `change`. If the
  checkbox is inside another component's shadow root, listen inside that root, or listen for
  `input`, which does cross.
- **Enter does not submit the form.** In Firefox, Enter on a focused native checkbox submits
  its form; Chrome and Safari do nothing. `<gs-checkbox>` does nothing in every browser,
  as the APG pattern specifies.
- **`click.preventDefault()`** cancels the toggle, as natively: `checked` returns to its
  previous value and no `input` or `change` fires.
- **Capture listeners above the checkbox** (for example `document.addEventListener('click',
fn, true)`) see two `click` events when the checkbox is toggled by an external
  `<label for>` or by `checkbox.click()` in code: the first is aimed at the element, before
  Gesso forwards it to the inner checkbox. Listeners on the checkbox itself, and bubbling
  listeners, see one.

## Do and don't

| Do                                                             | Don't                                                           |
| -------------------------------------------------------------- | --------------------------------------------------------------- |
| Give every checkbox a `label` (or text inside it).             | Rely on `<label for>` alone to name it.                         |
| Use `label` when there is no visible text.                     | Put `aria-label` on `<gs-checkbox>`; it is not forwarded.       |
| Group related checkboxes in `<fieldset>` with a `<legend>`.    | Use a heading alone as the group's name.                        |
| Use `checked` (attribute) for the starting state.              | Expect the `checked` attribute to change when the user toggles. |
| Listen for `change` to react to the user.                      | Expect `change` when your code sets `checked`.                  |
| Keep links and buttons out of the label text.                  | Put interactive content in the label; clicking it also toggles. |
| Move focus before disabling a focused checkbox.                | Disable the focused checkbox and leave focus on the page body.  |
| Theme with tokens, then `::part`.                              | Style internals with selectors that pierce the shadow root.     |
| Check the checkmark and border contrast after changing tokens. | Set colors without checking 3:1 for the mark and the border.    |
