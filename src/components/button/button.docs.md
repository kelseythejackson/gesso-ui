# Button

`<sta-button>` performs an action, submits or resets a form, or toggles a pressed state. It
implements the [WAI-ARIA APG Button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/)
with a native `<button>` inside its shadow root, so the browser provides the button role,
keyboard activation (Enter and Space), focus, and the disabled state.

Specification and design decisions: [`button.spec.md`](./button.spec.md).

```html
<!-- example: hero -->
<form class="sta-cluster sta-align--end" onsubmit="event.preventDefault()">
  <sta-input label="Display name" value="Ada Moreno" name="display-name"></sta-input>
  <sta-button variant="primary" type="submit">Save changes</sta-button>
</form>
```

## Usage

With a bundler:

```js
import 'staple-ui'; // registers <sta-button>
```

```html
<sta-button>Save</sta-button>
```

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Variants

`variant` changes the look only. `default` (no attribute) is the dark button; `primary` uses the
action color; `success`, `warning`, and `danger` use the status hues. Color is never the only
cue, so say what the button does in its label ("Delete project", not "OK").

```html
<!-- example: variants -->
<div class="sta-cluster">
  <sta-button>Save draft</sta-button>
  <sta-button variant="primary">Publish</sta-button>
  <sta-button variant="success">Mark as paid</sta-button>
  <sta-button variant="warning">Retry upload</sta-button>
  <sta-button variant="danger">Delete project</sta-button>
</div>
```

### Sizes

`size` sets the height, padding, and text size: `xs` (24px), `s` (32px), `m` (40px, the
default), `l` (48px), and `xl` (56px). `small`, `medium`, and `large` are the same as `s`, `m`,
and `l`. `m` keeps the page's text size, so a medium button lines up with text fields. `xs`
stays at the 24px minimum target; use it only where space is tight.

```html
<!-- example: sizes -->
<div class="sta-cluster">
  <sta-button size="xs">Extra small</sta-button>
  <sta-button size="s">Small</sta-button>
  <sta-button>Medium</sta-button>
  <sta-button size="l">Large</sta-button>
  <sta-button size="xl">Extra large</sta-button>
</div>
```

### Pill

`pill` fully rounds the ends.

```html
<!-- example: pill -->
<div class="sta-cluster">
  <sta-avatar initials="AM"></sta-avatar>
  <div class="sta-stack sta-gap--0">
    <strong>Ada Moreno</strong>
    <span class="sta-fg--subtle sta-text--sm">Harbour master, Westhaven</span>
  </div>
  <sta-button pill>Follow</sta-button>
</div>
```

### Icon-only

Give the button an accessible name with `label`, and hide the icon from assistive technology
with `aria-hidden="true"`.

```html
<!-- example: icon-only -->
<div
  class="sta-split sta-nowrap sta-align--start sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="sta-stack sta-gap--1">
    <strong>Berth B12 is booked</strong>
    <span class="sta-fg--subtle">Arrive after 14:00 and check in at the harbour office.</span>
  </div>
  <sta-button label="Close" size="s">
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M3.3 2.3 8 7l4.7-4.7 1 1L9 8l4.7 4.7-1 1L8 9l-4.7 4.7-1-1L7 8 2.3 3.3z" />
    </svg>
  </sta-button>
</div>
```

### Start and end

`start` and `end` follow the reading direction. Decorative icons get `aria-hidden="true"`;
meaningful text in a slot (such as a count) is part of the accessible name.

```html
<!-- example: slots -->
<div class="sta-cluster">
  <sta-button>
    <svg
      slot="start"
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
    >
      <path d="M8 3v10M3 8h10" />
    </svg>
    New message
  </sta-button>
  <sta-button>
    Inbox
    <sta-badge slot="end" count="3" label="3 unread"></sta-badge>
  </sta-button>
</div>
```

### Toggle button

Add `toggle` to make a two-state button. Activation flips `pressed` and fires
`sta-toggle`. Keep the label the same in both states ("Mute", not "Mute"/"Unmute"); the
pressed state is announced separately.

```html
<!-- example: toggle -->
<div class="sta-stack sta-gap--2 sta-border sta-rounded--md" style="padding: 1rem 1.25rem">
  <strong>Morning tide</strong>
  <span class="sta-fg--subtle sta-text--sm">Harbour sounds · 1:24 / 3:42</span>
  <sta-progress label="Played" hide-label value="38" max="100"></sta-progress>
  <div class="sta-cluster">
    <sta-button toggle id="mute">
      <svg
        slot="start"
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linejoin="round"
      >
        <path d="M2.5 6h2.5l3.5-3v10L5 10H2.5z" />
      </svg>
      Mute
    </sta-button>
    <span id="status" class="sta-fg--subtle">Sound on</span>
  </div>
</div>
<script>
  document.querySelector('#mute').addEventListener('sta-toggle', (event) => {
    document.querySelector('#status').textContent = event.detail.pressed ? 'Muted' : 'Sound on';
  });
</script>
```

Setting `pressed` in code updates the state but does not fire `sta-toggle`.

Inside a [Toolbar](/components/toolbar/), a button with no `variant` is quiet: no fill until
hovered, icons in the subtle text color, and a pressed toggle in the solid action color.

### Disabled toggle

```html
<!-- example: toggle-disabled -->
<sta-button toggle pressed disabled>Bold</sta-button>
```

### Plain action

`type` defaults to `"button"`: it fires `click` and does nothing else, even inside a form.

```html
<!-- example: default -->
<div class="sta-stack sta-gap--2">
  <div class="sta-cluster">
    <div class="sta-stack sta-gap--0">
      <strong>Mooring line, 12 m</strong>
      <span class="sta-fg--subtle">€48.00</span>
    </div>
    <sta-button id="add-line">Add to basket</sta-button>
  </div>
  <p id="basket" class="sta-fg--subtle" style="margin: 0">Basket: empty</p>
</div>
<script>
  let items = 0;
  document.querySelector('#add-line').addEventListener('click', () => {
    items += 1;
    document.querySelector('#basket').textContent =
      `Basket: ${items} ${items === 1 ? 'item' : 'items'}`;
  });
</script>
```

### Disabled

A disabled button cannot be activated and is removed from the tab order. Say why next to it, and
enable it as soon as the reason goes away.

```html
<!-- example: disabled -->
<div class="sta-stack sta-gap--2">
  <sta-checkbox id="accept-terms">I accept the berth terms</sta-checkbox>
  <div class="sta-cluster">
    <sta-button id="book-berth" variant="primary" disabled>Book berth</sta-button>
    <span id="book-reason" class="sta-fg--subtle">Accept the terms to book.</span>
  </div>
</div>
<script>
  document.querySelector('#accept-terms').addEventListener('change', (event) => {
    const accepted = event.target.checked;
    document.querySelector('#book-berth').disabled = !accepted;
    document.querySelector('#book-reason').hidden = accepted;
  });
</script>
```

### Disabled by a fieldset

A `<fieldset disabled>` disables the button without changing its `disabled` property, as with
native buttons. Buttons inside the fieldset's first `<legend>` stay enabled.

```html
<!-- example: fieldset-disabled -->
<form>
  <fieldset disabled>
    <legend>Shipping</legend>
    <div
      class="sta-flex sta-flex--column sta-flex--row@md sta-align--end sta-justify--between sta-gap--4"
      style="inline-size: 100%"
    >
      <sta-input name="address" autocomplete="street-address" label="Address"></sta-input>
      <sta-button type="submit">Ship</sta-button>
    </div>
  </fieldset>
</form>
```

### Theming with tokens

Set component tokens on the element or any ancestor. See `docs/guides/theming.md`.

```html
<!-- example: theming-tokens -->
<style>
  .brand {
    --sta-button-bg: #4338ca;
    --sta-button-bg-hover: #3730a3;
    --sta-button-bg-active: #312e81;
    --sta-button-fg: #ffffff;
  }
</style>
<sta-button class="brand">Upgrade</sta-button>
```

When you change colors, check that text still meets 4.5:1 against every background you set.

### Theming with parts

Use `::part` for properties no token covers.

```html
<!-- example: theming-parts -->
<style>
  sta-button.caps::part(label) {
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
</style>
<sta-button class="caps">Continue</sta-button>
```

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

### Properties and attributes

| Property   | Attribute  | Type                                                                  | Default     | Description                                                                      |
| ---------- | ---------- | --------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------- |
| `type`     | `type`     | `'button' \| 'submit' \| 'reset'`                                     | `'button'`  | What activation does in a form.                                                  |
| `disabled` | `disabled` | `boolean`                                                             | `false`     | Removes the button from the tab order and blocks activation.                     |
| `name`     | `name`     | `string`                                                              | `''`        | Name sent with the form data when this button submits the form.                  |
| `value`    | `value`    | `string`                                                              | `''`        | Value sent with `name`.                                                          |
| `label`    | `label`    | `string \| undefined`                                                 | `undefined` | Accessible name when the visible content is not enough. Not reflected.           |
| `toggle`   | `toggle`   | `boolean`                                                             | `false`     | Makes the button a two-state toggle.                                             |
| `pressed`  | `pressed`  | `boolean`                                                             | `false`     | Toggle state. Ignored unless `toggle` is set.                                    |
| `variant`  | `variant`  | `'default' \| 'primary' \| 'success' \| 'warning' \| 'danger'`        | `'default'` | Appearance. Reflected; an unknown value shows `default` and warns.               |
| `size`     | `size`     | `'xs' \| 's' \| 'm' \| 'l' \| 'xl' \| 'small' \| 'medium' \| 'large'` | `'m'`       | Height, padding, and text size. Reflected; an unknown value shows `m` and warns. |
| `pill`     | `pill`     | `boolean`                                                             | `false`     | Fully rounds the ends. Reflected.                                                |
| `form`     | none       | `HTMLFormElement \| null`                                             | n/a         | Read-only. The owning form. Use the `form` attribute to associate by ID.         |

### Events

| Event        | Detail                 | Fired when                                                               |
| ------------ | ---------------------- | ------------------------------------------------------------------------ |
| `sta-toggle` | `{ pressed: boolean }` | The user activates a `toggle` button. Bubbles, composed, not cancelable. |

Native `click`, `focus`, `blur`, and `keydown` pass through unchanged. `click` does not reach
listeners while the button is disabled. As on a native button, `preventDefault()` on `click`
cancels the toggle and the form action, and `el.click()` (or an external `<label for>`)
activates the button. Page `click` listeners run before the toggle, so they read the old
`pressed`; `sta-toggle` comes after it.

### Slots

| Slot      | Description                                |
| --------- | ------------------------------------------ |
| (default) | Label. Main source of the accessible name. |
| `start`   | Leading adornment, e.g. an icon.           |
| `end`     | Trailing adornment, e.g. an icon or count. |

### Parts

| Part    | Description                     |
| ------- | ------------------------------- |
| `base`  | The native `<button>`.          |
| `start` | Container for the `start` slot. |
| `label` | Container for the default slot. |
| `end`   | Container for the `end` slot.   |

### CSS custom properties

| Token                               | Falls back to                                                                           |
| ----------------------------------- | --------------------------------------------------------------------------------------- |
| `--sta-button-bg`                   | the variant's `--sta-color-<tone>-solid-bg` (`--sta-color-action-bg` for primary)       |
| `--sta-button-bg-hover`             | the variant's `-solid-bg-hover`                                                         |
| `--sta-button-bg-active`            | the variant's `-solid-bg-pressed`                                                       |
| `--sta-button-bg-pressed`           | the variant's `-solid-bg-pressed`                                                       |
| `--sta-button-fg`                   | the variant's `-solid-fg`                                                               |
| `--sta-button-fg-pressed`           | `--sta-button-fg`, then the variant's text color (`--sta-color-action-fg` in a toolbar) |
| `--sta-button-bg-disabled`          | `--sta-color-disabled-bg`                                                               |
| `--sta-button-fg-disabled`          | `--sta-color-disabled-fg`                                                               |
| `--sta-button-padding-block`        | `--sta-space-1` (none at `xs`)                                                          |
| `--sta-button-padding-inline`       | the size's (`--sta-space-4` at `m`)                                                     |
| `--sta-button-gap`                  | the size's (`--sta-space-2` at `m`)                                                     |
| `--sta-button-font-size`            | the size's (`--sta-font-size-xs` to `-xl`; the page's at `m`)                           |
| `--sta-button-line-height`          | `--sta-type-label-md-line-height` (1.25), not the page's                                |
| `--sta-button-radius`               | `--sta-radius-button`                                                                   |
| `--sta-button-font-weight`          | `--sta-font-weight-medium`                                                              |
| `--sta-button-border-width`         | `--sta-border-width`                                                                    |
| `--sta-button-border-color`         | `transparent`                                                                           |
| `--sta-button-border-color-pressed` | the variant's text color                                                                |
| `--sta-button-focus-ring-color`     | `--sta-focus-ring-color`                                                                |
| `--sta-button-focus-ring-width`     | `--sta-focus-ring-width`                                                                |
| `--sta-button-focus-ring-offset`    | `--sta-focus-ring-offset`                                                               |
| `--sta-button-min-size`             | the size's (`--sta-size-control-xs` to `-xl`; `--sta-size-control-min` at `m`)          |
| `--sta-button-shadow`               | `none`                                                                                  |
| `--sta-button-shadow-active`        | `none`                                                                                  |

## Accessibility notes

- **Role and keyboard come from a native `<button>`.** Enter and Space activate it; no other
  keys are added.
- **Accessible name:** the slotted content, or `label` when set. `label` replaces the content
  name, so use it for icon-only buttons, not to add extra words. An `aria-label` or
  `aria-labelledby` attribute on `<sta-button>` itself is not used; use `label`.
- **Descriptions:** an `aria-describedby` on `<sta-button>` is not forwarded. Use
  `<sta-tooltip>`, which describes the inner button.
- **Toggle buttons:** keep the label constant; screen readers announce "pressed" / "not
  pressed" (exact wording varies by screen reader).
- **Disabled buttons leave the tab order.** If a focused button becomes disabled, browsers may
  move focus to the page body. Move focus to a sensible place before disabling a focused button.
- **Focus after activation is your job.** Per the APG: a button that opens a dialog moves focus
  into it; closing a dialog returns focus to the button that opened it; a button that does not
  change context (Apply, Recalculate) keeps focus.
- **Safari:** by default, Safari leaves buttons out of the Tab order and does not focus them on
  click. `<sta-button>` behaves exactly like a native `<button>` in this respect.
- **Forced colors** (e.g. Windows Contrast themes): the button gets a visible border, pressed
  toggles use the system highlight color, disabled text uses `GrayText`, and any theme shadow is
  removed.
- **Flat by default.** Hover, pressed, and disabled each change the background, and a pressed
  toggle adds an inner ring, so no state depends on a shadow. A theme can add one with
  `--sta-button-shadow` and `--sta-button-shadow-active`.
- **Size:** at least 40px tall by default (`--sta-size-control-min`), so buttons line up with
  text fields and selects. If you lower `--sta-button-min-size`, keep it at 24×24 CSS px or
  more (WCAG 2.5.8).
- **Reduced motion:** color changes are instant instead of easing.

## Form notes and known limits

- `event.submitter` is `null` when a `<sta-button>` submits a form; read the button's
  `name`/`value` from the form data instead.
- `formaction`, `formmethod`, `formenctype`, `formnovalidate`, and `formtarget` are not
  supported. Neither are `popovertarget`, `command`, or `commandfor`.
- **Pressing Enter in a native text field** submits a form only when the form has a native
  submit button (or a single field, depending on the browser). Staple's text-entry components
  (Input, Spinbutton, Combobox) submit through `<sta-button type="submit">` themselves.
- A `click` listener on `window` added before the page loads Staple runs before the button acts,
  so its `preventDefault()` still cancels; one added later on `window` runs after, too late to
  cancel. Listeners on the button or any ancestor element always run in time.

## Do and don't

| Do                                                               | Don't                                                         |
| ---------------------------------------------------------------- | ------------------------------------------------------------- |
| Use `type="submit"` for buttons that submit a form.              | Rely on a default submit type; it is `"button"`.              |
| Use `label` for icon-only buttons and `aria-hidden` on the icon. | Put `aria-label` on `<sta-button>`; it is not forwarded.      |
| Keep a toggle's label the same when it is pressed.               | Change "Mute" to "Unmute" and also use `toggle`.              |
| Use a link (`<a href>`) to navigate.                             | Use `<sta-button>` to go to another page.                     |
| Move focus before disabling a focused button.                    | Disable the focused button and leave focus on the page body.  |
| Theme with tokens, then `::part`.                                | Style internals with selectors that pierce the shadow root.   |
| Check text contrast after changing color tokens.                 | Set background tokens without checking the text against them. |
