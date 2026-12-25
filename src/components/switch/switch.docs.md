# Switch

`<sta-switch>` turns a setting on or off. It implements the
[WAI-ARIA APG Switch pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/): the element
itself has the `switch` role, so screen readers that support it announce "on" or "off" rather
than "checked". Space and Enter toggle it. It takes part in forms like a native checkbox.

Specification and design decisions: [`switch.spec.md`](./switch.spec.md).

```html
<!-- example: hero -->
<div class="sta-border sta-rounded--md sta-width--full" style="padding: 1rem 1.25rem">
  <fieldset class="sta-reset-fieldset sta-stack sta-gap--3 sta-align--stretch sta-nowrap">
    <legend class="sta-weight--strong">Connections</legend>
    <p class="sta-fg--subtle sta-text--sm" style="margin: 0">Changes apply at once.</p>
    <sta-switch name="wifi" checked label="Wi-Fi"></sta-switch>
    <sta-switch name="bluetooth" label="Bluetooth"></sta-switch>
    <sta-switch name="location" checked label="Location services"></sta-switch>
  </fieldset>
</div>
```

## Usage

With a bundler:

```js
import 'staple-ui/switch'; // registers <sta-switch>
```

```html
<sta-switch name="notifications" label="Notifications"></sta-switch>
```

Give the switch its label with `label`, or as text inside the element when it needs markup (the
text wins). It names the switch, and clicking it toggles the switch. Keep the label the same in both states: "Notifications", not "Turn notifications on".

### Switch or checkbox?

Both are two-state controls; choose by what the user is doing.

- **Switch:** the change takes effect immediately, like a light switch. "Dark mode",
  "Wi-Fi", "Notifications". Screen readers announce "on" / "off".
- **Checkbox:** the user makes a selection that is submitted or confirmed later, chooses
  several items from a list, or agrees to something. "I accept the terms", "Lettuce, Tomato".
  It can also show a mixed state for a partly selected group; a switch cannot.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Off (default)

```html
<!-- example: default -->
<sta-switch label="Notifications"></sta-switch>
```

### On by default

The `checked` attribute sets the starting state, as on a native checkbox. The live state is the
`checked` property; the attribute does not change when the user toggles, and a form reset goes
back to it.

```html
<!-- example: checked -->
<sta-switch checked label="Wi-Fi"></sta-switch>
```

### Disabled

A disabled switch cannot be toggled, is removed from the tab order, and is left out of the
form data. The thumb still shows whether it is on or off.

```html
<!-- example: disabled -->
<div class="sta-border sta-rounded--md sta-width--full" style="padding: 1rem 1.25rem">
  <fieldset class="sta-reset-fieldset sta-stack sta-gap--3 sta-align--stretch sta-nowrap">
    <legend class="sta-weight--strong">Device</legend>
    <sta-switch disabled label="Airplane mode"></sta-switch>
    <sta-switch disabled checked label="Location services"></sta-switch>
    <p class="sta-fg--subtle sta-text--sm" style="margin: 0">Managed by your organization.</p>
  </fieldset>
</div>
```

### Required, in a form

The form data has `name=value` only while the switch is on. `value` defaults to `on`.
`required` stops the form from submitting until the switch is on; the browser shows its usual
message next to the switch.

```html
<!-- example: form -->
<form id="sharing">
  <sta-switch name="consent" required label="Share diagnostics with the support team"></sta-switch>
  <sta-switch name="updates" value="beta" label="Get beta updates"></sta-switch>
  <sta-button type="submit">Save</sta-button>
  <sta-button type="reset">Reset</sta-button>
</form>
<output id="sharing-result"></output>
<script>
  {
    const form = document.querySelector('#sharing');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new URLSearchParams(new FormData(form)).toString();
      document.querySelector('#sharing-result').textContent = data;
    });
  }
</script>
```

### A group of switches

Group related switches in a `<fieldset>` with a `<legend>`; screen readers announce the legend
as the group name. A `<fieldset disabled>` disables every switch in it.

```html
<!-- example: group -->
<fieldset>
  <legend>Environmental controls</legend>
  <sta-switch name="lights" value="living-room" label="Living room lights"></sta-switch>
  <sta-switch name="lights" value="outdoor" checked label="Outdoor lights"></sta-switch>
</fieldset>
```

### Reacting to changes

`input` and then `change` fire after each toggle by the user (click, Space, Enter, or a label),
with `checked` already updated. They do not fire when your code sets `checked`.

```html
<!-- example: change-event -->
<style>
  .theme-preview {
    padding: 1rem;
    border: 1px solid var(--sta-color-border);
    border-radius: var(--sta-radius-md);
    background: var(--sta-color-surface);
    color: var(--sta-color-text);
  }
  .theme-preview.dark {
    background: var(--sta-color-surface-inverse);
    color: var(--sta-color-text-inverse);
  }
</style>
<div class="sta-cluster sta-gap--4">
  <sta-switch id="dark-mode" label="Dark mode"></sta-switch>
  <div id="theme-preview" class="theme-preview">
    <span class="sta-text--xl">Aa</span>
    <span id="dark-mode-status">Preview: light</span>
  </div>
</div>
<script>
  {
    const control = document.querySelector('#dark-mode');
    control.addEventListener('change', () => {
      document.querySelector('#theme-preview').classList.toggle('dark', control.checked);
      document.querySelector('#dark-mode-status').textContent =
        `Preview: ${control.checked ? 'dark' : 'light'}`;
    });
  }
</script>
```

### No visible label

When the meaning is clear from the layout, for example a row in a settings table, give the
switch a `label` and hide it with `hide-label`: it stays the switch's accessible name.

```html
<!-- example: label-prop -->
<table>
  <thead>
    <tr>
      <th scope="col">Device</th>
      <th scope="col">Power</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Kitchen speaker</td>
      <td><sta-switch label="Kitchen speaker power" hide-label checked></sta-switch></td>
    </tr>
    <tr>
      <td>Garage door</td>
      <td><sta-switch label="Garage door power" hide-label></sta-switch></td>
    </tr>
  </tbody>
</table>
```

### Label elsewhere on the page

A `<label for>` that points at the switch names it and toggles it. So do `aria-labelledby`
and `aria-describedby` on the element.

```html
<!-- example: external-label -->
<p>
  <label for="bluetooth">Bluetooth</label>
  <sta-switch id="bluetooth" aria-describedby="bluetooth-hint"></sta-switch>
</p>
<p id="bluetooth-hint">Turning Bluetooth off disconnects your headphones.</p>
```

### A hint

A hint adds a line under the label, such as what turning the switch on does. It describes the
switch, so screen readers read it after the name and state. Use the `hint` slot for markup.

```html
<!-- example: hint -->
<sta-switch name="alerts" hint="Sent when an order ships.">Shipping alerts</sta-switch>
```

### Errors

A required switch shows the browser's message under its label once someone tries to submit with
it off. Set `error` for your own message: it shows at once, is read with the switch, and keeps
the form from submitting until you clear it.

```html
<!-- example: error -->
<sta-switch name="location" error="Turn on location to find stores near you."
  >Use my location</sta-switch
>
```

### Read-only

`readonly` shows a setting people can't change here. The switch stays in the Tab order, is
submitted with its form, and isn't validated; Space and Enter do nothing.

```html
<!-- example: readonly -->
<sta-switch name="sync" checked readonly hint="Managed by your organization."
  >Sync across devices</sta-switch
>
```

### Theming with tokens

Set component tokens on the element or any ancestor. See `docs/guides/theming.md`.

```html
<!-- example: theming-tokens -->
<style>
  .large-green {
    --sta-switch-track-bg-checked: #15803d;
    --sta-switch-track-bg-checked-hover: #166534;
    --sta-switch-track-inline-size: 2.75rem;
    --sta-switch-track-block-size: 1.5rem;
    --sta-switch-thumb-size: 1.125rem;
    --sta-switch-border-width: 2px;
  }
</style>
<sta-switch class="large-green" checked label="Auto-save"></sta-switch>
```

When you change colors, check that the thumb has at least 3:1 against the track, and the track
border at least 3:1 against the page, in both states.

### Theming with parts

Use `::part` for properties no token covers.

```html
<!-- example: theming-parts -->
<style>
  sta-switch.bold::part(label) {
    font-weight: 600;
  }
</style>
<sta-switch class="bold" label="Do not disturb"></sta-switch>
```

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

### Properties and attributes

| Property            | Attribute  | Type                      | Default     | Description                                                                                                   |
| ------------------- | ---------- | ------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------- |
| `checked`           | none       | `boolean`                 | `false`     | Live on/off state.                                                                                            |
| `defaultChecked`    | `checked`  | `boolean`                 | `false`     | Starting state, restored on form reset.                                                                       |
| `disabled`          | `disabled` | `boolean`                 | `false`     | Blocks toggling; leaves the tab order, the form data, and validation.                                         |
| `required`          | `required` | `boolean`                 | `false`     | Must be on for the form to submit.                                                                            |
| `name`              | `name`     | `string`                  | `''`        | Form field name.                                                                                              |
| `value`             | `value`    | `string`                  | `'on'`      | Value submitted with `name` when on.                                                                          |
| `label`             | `label`    | `string \| undefined`     | `undefined` | Visible label as text; the text in the element wins (markup). `hide-label` hides it and keeps it as the name. |
| `hint`              | `hint`     | `string \| undefined`     | `undefined` | Hint as text; the `hint` slot wins (markup). Describes the switch.                                            |
| `error`             | `error`    | `string`                  | `''`        | Your error message: shown at once, read with the switch, and the form won't submit while it's set. Reflects.  |
| `readOnly`          | `readonly` | `boolean`                 | `false`     | The user can't change the switch; it stays focusable and is submitted, and isn't validated. Reflects.         |
| `form`              | none       | `HTMLFormElement \| null` | n/a         | Read-only. The owning form. Use the `form` attribute to associate by ID.                                      |
| `labels`            | none       | `NodeList`                | n/a         | Read-only. Associated `<label>` elements.                                                                     |
| `validity`          | none       | `ValidityState`           | n/a         | Read-only. Current validity.                                                                                  |
| `validationMessage` | none       | `string`                  | n/a         | Read-only. The browser's validation message.                                                                  |
| `willValidate`      | none       | `boolean`                 | n/a         | Read-only. `false` while disabled.                                                                            |

Methods: `checkValidity()`, `reportValidity()`, `setCustomValidity(message)`, as on a native
checkbox, and `click()`, which toggles the switch.

### Events

| Event    | Fired when                                                                              |
| -------- | --------------------------------------------------------------------------------------- |
| `input`  | The user toggled the switch. A plain `Event` that bubbles and is composed, as natively. |
| `change` | After `input`. A plain `Event` that bubbles and is not composed, as natively.           |

`click`, `focus`, `blur`, `keydown`, `keyup`, and `invalid` fire on the element. `click` does not
reach listeners while the switch is disabled.

### Slots

| Slot      | Description                                                                       |
| --------- | --------------------------------------------------------------------------------- |
| (default) | Label text. Names the switch; clicking it toggles the switch.                     |
| `hint`    | Hint, for markup; wins over the `hint` attribute. Clicking it toggles the switch. |

### Parts

| Part         | Description                                                                 |
| ------------ | --------------------------------------------------------------------------- |
| `base`       | Lays out the track and the label text; the pointer target.                  |
| `track`      | The switch graphic's container.                                             |
| `thumb`      | The knob: at inline-start when off, inline-end when on.                     |
| `label`      | Container for the default slot.                                             |
| `hint`       | The hint, under the label text inside `base`. Hidden while empty.           |
| `error`      | The error message, under the hint. Hidden while there is no error.          |
| `error-icon` | The icon before the error message, so the error isn't shown by color alone. |

### CSS custom properties

| Token                                 | Falls back to                 |
| ------------------------------------- | ----------------------------- |
| `--sta-switch-track-inline-size`      | `--sta-space-8`               |
| `--sta-switch-track-block-size`       | `--sta-control-size`          |
| `--sta-switch-thumb-size`             | `--sta-space-3`               |
| `--sta-switch-radius`                 | `--sta-radius-full`           |
| `--sta-switch-border-width`           | `--sta-border-width`          |
| `--sta-switch-border-color`           | `--sta-color-border`          |
| `--sta-switch-border-color-hover`     | `--sta-color-action-bg`       |
| `--sta-switch-track-bg`               | `--sta-color-surface`         |
| `--sta-switch-track-bg-checked`       | `--sta-color-action-bg`       |
| `--sta-switch-track-bg-checked-hover` | `--sta-color-action-bg-hover` |
| `--sta-switch-thumb-bg`               | `--sta-color-border`          |
| `--sta-switch-thumb-bg-checked`       | `--sta-color-action-fg`       |
| `--sta-switch-fg`                     | `--sta-color-text`            |
| `--sta-switch-bg-disabled`            | `--sta-color-disabled-bg`     |
| `--sta-switch-fg-disabled`            | `--sta-color-disabled-fg`     |
| `--sta-switch-gap`                    | `--sta-space-2`               |
| `--sta-switch-min-size`               | `--sta-target-size-min`       |
| `--sta-switch-focus-ring-color`       | `--sta-focus-ring-color`      |
| `--sta-switch-focus-ring-width`       | `--sta-focus-ring-width`      |
| `--sta-switch-focus-ring-offset`      | `--sta-focus-ring-offset`     |
| `--sta-switch-hint-fg`                | `--sta-color-text-subtle`     |
| `--sta-switch-error-fg`               | `--sta-color-danger-icon`     |
| `--sta-switch-border-color-invalid`   | `--sta-color-danger-border`   |
| `--sta-switch-bg-readonly`            | `--sta-color-surface-raised`  |
| `--sta-switch-bg-checked-readonly`    | `--sta-color-text-subtle`     |

## Accessibility notes

- **The element is the switch.** Its role and on/off state are set through `ElementInternals`,
  so no `role` or `aria-*` attribute appears in your markup. Screen readers announce it as a
  switch that is on or off; the exact wording varies by screen reader and version.
- **Keyboard:** Space and Enter toggle it. Space acts when the key is released, so moving focus
  away while holding it cancels. No other keys are used.
- **Accessible name:** the visible label (`label`, or text inside the element, which wins), a
  `<label for>` that points at it, or `aria-label` / `aria-labelledby` on it; `hide-label` hides
  the label and keeps it as the name. Keep the
  name the same in both states.
- **Hint and error:** the hint and the error describe the switch, so screen readers read them
  after its name, hint first. The error has an icon as well as color, and the switch's edge
  turns to the error color. A `<sta-tooltip>` on the switch is read after both.
- **When the error shows:** your `error` shows at once. The browser's own message (a required
  switch left empty) waits until the user has changed the switch or tried to submit, so nobody
  sees an error before they've done anything. Until then the switch isn't exposed as invalid.
- **Your own `aria-describedby`** on the element replaces the hint and the error as its
  description. Use `hint` for help text instead, so all of them are read.
- **Read-only:** a read-only switch stays in the Tab order and is marked read-only for
  assistive technology, so people can reach it and hear its value. Whether a screen reader says
  "read only" varies, so add a hint that says why it can't change. Prefer it to `disabled` for a value people need to
  read but not change here: a disabled switch is skipped, dimmed, and not submitted. It is
  drawn on a raised fill so it looks different from an editable one.
- **Visible state text:** there is no built-in "On" / "Off" text; the thumb position and fill
  show the state. If your users benefit from words, add them yourself next to the switch and
  mark them `aria-hidden="true"`, because the state is already announced.
- **Groups:** use `<fieldset>` and `<legend>`, so the group has a name.
- **Disabled switches leave the tab order.** If a focused switch becomes disabled, focus moves
  to the page body, as it does for a native checkbox. Move focus to a sensible place first.
- **Safari:** with default settings Safari leaves native checkboxes out of the Tab order and
  does not focus them on click. `<sta-switch>` stays in the Tab order so keyboard users can
  always reach it, and it takes focus when clicked.
- **Forced colors** (e.g. Windows Contrast themes): the track keeps a visible border, the thumb
  uses the button text color (highlight colors when on), and disabled switches use `GrayText`.
  The thumb's position still shows the state.
- **Target size:** the clickable area (track plus label) is at least 24×24 CSS px.
- **Reduced motion:** the thumb jumps to the other end instead of sliding.

## Form notes and known limits

- **Value:** `name=value` is submitted only while the switch is on. Nothing is submitted while
  `name` is empty or the switch is disabled.
- **Reset** restores the `checked` attribute's state; **back/forward and autofill** restore the
  last state, as natively.
- **Validation:** a required switch shows its error under its label, with an icon, and is read
  as invalid, once the user has toggled it or tried to submit.
- **Event order:** your `click` listeners on the switch run after `input` and `change`. On a
  native checkbox, `click` comes first.
- **Canceling a click:** calling `preventDefault()` on `click` stops the toggle only from a
  listener that runs before the switch's own, such as a capture listener on an ancestor. A
  `click` listener on the switch itself runs too late to cancel it.
- **`change` does not cross shadow roots**, like a native checkbox's `change`. Inside another
  component's shadow root, listen there, or listen for `input`, which does cross.

## Do and don't

| Do                                                                               | Don't                                                               |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Use a switch for settings that take effect immediately.                          | Use a switch for "I accept the terms" or picking items from a list. |
| Keep the label the same when the state changes.                                  | Change "Wi-Fi on" to "Wi-Fi off" as the user toggles.               |
| Give every switch a `label` (or text inside it), or point a `<label for>` at it. | Leave a switch with no visible label and no `label`.                |
| Group related switches in `<fieldset>` with a `<legend>`.                        | Rely on a heading alone as the group's name.                        |
| Use the `checked` attribute for the starting state.                              | Expect the `checked` attribute to change when the user toggles.     |
| Listen for `change` to react to the user.                                        | Expect `change` when your code sets `checked`.                      |
| Keep links and buttons out of the label text.                                    | Put interactive content in the label; clicking it also toggles.     |
| Move focus before disabling a focused switch.                                    | Disable the focused switch and leave focus on the page body.        |
| Theme with tokens, then `::part`.                                                | Style internals with selectors that pierce the shadow root.         |
| Check thumb and border contrast after changing tokens.                           | Set colors without checking 3:1 in both states.                     |
