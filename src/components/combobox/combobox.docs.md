# Combobox

`<sta-combobox>` is a text field with a list of suggestions that narrows as people type. It
implements the [WAI-ARIA APG Combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)
(editable, with a listbox), following its three examples:
[list autocomplete](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/),
[list and inline autocomplete](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-both/),
and [no autocomplete](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-none/).
Focus stays in the field while people move through the list, and screen readers follow the
highlighted option. It takes part in forms like a native `<input>`.

Options are `<sta-option>` elements (the same as Select's and Listbox's), optionally in
`<sta-option-group>`s. They hold data only: the combobox draws the list itself.

Specification and design decisions: [`combobox.spec.md`](./combobox.spec.md).

```html
<!-- example: hero -->
<form
  class="sta-stack sta-gap--3 sta-align--stretch sta-nowrap sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
  onsubmit="event.preventDefault()"
>
  <strong>Shipping address</strong>
  <sta-input
    name="street"
    label="Street"
    value="14 Quay Street"
    autocomplete="address-line1"
  ></sta-input>
  <sta-input name="town" label="Town" value="Penzance" autocomplete="address-level2"></sta-input>
  <sta-combobox name="country" label="Country" hint="Type to narrow the list.">
    <sta-option>Argentina</sta-option>
    <sta-option>Australia</sta-option>
    <sta-option>Brazil</sta-option>
    <sta-option>Canada</sta-option>
    <sta-option>Cape Verde</sta-option>
    <sta-option>Cayman Islands</sta-option>
    <sta-option>Côte d’Ivoire</sta-option>
    <sta-option>Japan</sta-option>
    <sta-option>New Zealand</sta-option>
    <sta-option>United Kingdom</sta-option>
    <sta-option>United States</sta-option>
  </sta-combobox>
</form>
```

## Usage

With a bundler:

```js
import 'staple-ui/combobox'; // registers <sta-combobox>, <sta-option-group>, and <sta-option>
```

```html
<sta-combobox name="state" label="State">
  <sta-option value="AL">Alabama</sta-option>
  <sta-option value="AK">Alaska</sta-option>
  <sta-option value="AZ">Arizona</sta-option>
</sta-combobox>
```

People can type anything; the options are suggestions. Typing narrows the list to options whose
text, or any word in it, starts with what was typed (ignoring case and accents). Choosing an
option puts its text in the field. The form gets the option's `value` when the field holds exactly
an option's text, and the typed text otherwise.

### Combobox, Select, or native?

- **The answer must be one of a short list:** use [Select](/components/select/). People don't
  type, and nothing can be misspelled.
- **A long list people would rather search, or free text with suggestions:** a combobox.
- **Several choices at once:** [Listbox](/components/listbox/) with `multiple`.
- **A native `<input list>` with a `<datalist>`** needs no JavaScript and is fine when the
  browser's suggestion popup is enough. Its look, filtering, and keys differ by browser and can't
  be styled; it can't restrict the value, complete inline, or group options.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Default (list)

Type to narrow the list; Down Arrow opens it on an empty field. Nothing is highlighted until
people use the arrow keys, so the typed text stays as typed unless they choose an option.

```html
<!-- example: default -->
<sta-combobox name="country" label="Country">
  <sta-option>Argentina</sta-option>
  <sta-option>Australia</sta-option>
  <sta-option>Austria</sta-option>
  <sta-option>Belgium</sta-option>
  <sta-option>Brazil</sta-option>
  <sta-option>Canada</sta-option>
  <sta-option>Côte d’Ivoire</sta-option>
  <sta-option>New Zealand</sta-option>
  <sta-option>United Kingdom</sta-option>
  <sta-option>United States</sta-option>
</sta-combobox>
```

Try "zea" (a word start), "cote" (accents ignored), or "united".

### Highlight the first match (`auto-select`)

With `auto-select`, the first match is highlighted as people type: Enter chooses it, and so does
leaving the field.

```html
<!-- example: auto-select -->
<sta-combobox name="language" label="Language" auto-select>
  <sta-option>English</sta-option>
  <sta-option>Español</sta-option>
  <sta-option>Français</sta-option>
  <sta-option>Italiano</sta-option>
  <sta-option>Português</sta-option>
</sta-combobox>
```

### Complete inline (`completion="both"`)

With `completion="both"`, the rest of the first match appears after the cursor, selected, so
typing on replaces it and Enter or leaving the field accepts it. Deleting never completes again.

```html
<!-- example: both -->
<sta-combobox name="color" label="Color" completion="both">
  <sta-option>Amber</sta-option>
  <sta-option>Aqua</sta-option>
  <sta-option>Black</sta-option>
  <sta-option>Blue</sta-option>
  <sta-option>Brown</sta-option>
</sta-combobox>
```

### Suggestions that don't filter (`completion="none"`)

With `completion="none"`, the list isn't narrowed by typing: for recent searches or a few
suggestions. Down Arrow or the button opens it.

```html
<!-- example: none -->
<div class="sta-stack sta-gap--3 sta-width--full">
  <h3 style="margin: 0">How can we help?</h3>
  <sta-combobox
    name="q"
    label="Search"
    hide-label
    completion="none"
    placeholder="Search the help center"
  >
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
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3 3" />
    </svg>
    <sta-option-group label="Recent searches">
      <sta-option>reset password</sta-option>
      <sta-option>change email</sta-option>
      <sta-option>delete account</sta-option>
    </sta-option-group>
  </sta-combobox>
</div>
```

### Groups and disabled options

Group options under a visible heading with `<sta-option-group label>`. A group with no match
is hidden. Disabled options are shown but skipped, and never completed inline.

```html
<!-- example: groups -->
<form
  class="sta-stack sta-gap--3 sta-align--stretch sta-nowrap sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
  onsubmit="event.preventDefault()"
>
  <strong>Find a flight</strong>
  <div class="sta-cluster sta-align--start">
    <sta-input name="from" label="From" value="Vancouver (YVR)"></sta-input>
    <sta-combobox name="to" label="To" hint="Type a city or a code.">
      <sta-option-group label="Australia">
        <sta-option value="SYD">Sydney (SYD)</sta-option>
        <sta-option value="MEL" disabled>Melbourne (MEL), closed</sta-option>
      </sta-option-group>
      <sta-option-group label="Canada">
        <sta-option value="YQY">Sydney, Nova Scotia (YQY)</sta-option>
        <sta-option value="YYZ">Toronto (YYZ)</sta-option>
      </sta-option-group>
    </sta-combobox>
  </div>
</form>
```

### Only the listed values (`restrict`), in a form

With `restrict`, the form won't submit until the text is an option's (in any case); leaving the
field turns "alaska" into "Alaska". The form gets each option's `value`. Set the message with
`restrict-message`.

```html
<!-- example: restrict -->
<form id="cb-form" class="sta-stack sta-stack--gap-4">
  <sta-combobox name="state" label="State" restrict required auto-select>
    <sta-option value="AL">Alabama</sta-option>
    <sta-option value="AK">Alaska</sta-option>
    <sta-option value="AZ">Arizona</sta-option>
    <sta-option value="AR">Arkansas</sta-option>
    <sta-option value="CA">California</sta-option>
  </sta-combobox>
  <div>
    <sta-button type="submit">Save</sta-button>
  </div>
  <output id="cb-form-out"></output>
</form>
<script>
  {
    const form = document.querySelector('#cb-form');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      document.querySelector('#cb-form-out').textContent =
        `Submitted: state=${new FormData(form).get('state')}`;
    });
  }
</script>
```

### Options from a server (`filter = null`)

Set `filter` to `null` to show the options as you give them, then replace them as people type.
Here a short delay stands in for a request.

```html
<!-- example: server -->
<sta-combobox id="cb-city" name="city" label="City"></sta-combobox>
<script>
  {
    const combobox = document.querySelector('#cb-city');
    const cities = ['Paris', 'Parma', 'Perth', 'Porto', 'Prague', 'Pune'];
    combobox.filter = null;
    let request = 0;
    combobox.addEventListener('input', () => {
      const text = combobox.value.trim().toLowerCase();
      const id = ++request;
      setTimeout(() => {
        if (id !== request) return; // a newer request is on its way
        const matches = text ? cities.filter((c) => c.toLowerCase().startsWith(text)) : [];
        combobox.replaceChildren(
          ...matches.map((c) =>
            Object.assign(document.createElement('sta-option'), { textContent: c }),
          ),
        );
      }, 200);
    });
  }
</script>
```

### Your own filter

`filter` takes a function `(optionText, typedText) => boolean`. This one matches anywhere in the
text.

```html
<!-- example: custom-filter -->
<sta-combobox id="cb-contains" name="ingredient" label="Ingredient">
  <sta-option>Brown sugar</sta-option>
  <sta-option>Caster sugar</sta-option>
  <sta-option>Icing sugar</sta-option>
  <sta-option>Plain flour</sta-option>
  <sta-option>Self-raising flour</sta-option>
</sta-combobox>
<script>
  document.querySelector('#cb-contains').filter = (text, typed) =>
    text.toLowerCase().includes(typed.trim().toLowerCase());
</script>
```

### Events

`sta-select` tells you which option was chosen (`detail.option`), after `input` and `change`.
`change` also fires when people leave the field after typing. Setting `value` in code fires
nothing.

```html
<!-- example: events -->
<div
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="sta-stack sta-gap--1">
    <strong>Fix the lights on pontoon C</strong>
    <span class="sta-fg--subtle sta-text--sm">Maintenance · due Friday</span>
  </div>
  <p style="margin: 0">Reported by the night watch. Two lamp posts at the far end are out.</p>
  <sta-combobox id="cb-events" name="assignee" label="Assign to">
    <sta-option value="u1">Ada Lovelace</sta-option>
    <sta-option value="u2">Grace Hopper</sta-option>
    <sta-option value="u3">Katherine Johnson</sta-option>
  </sta-combobox>
  <div class="sta-cluster sta-gap--2 sta-align--center">
    <sta-avatar id="cb-events-avatar" hidden></sta-avatar>
    <span id="cb-events-out" class="sta-fg--subtle">Nobody assigned yet.</span>
  </div>
</div>
<script>
  {
    const combobox = document.querySelector('#cb-events');
    combobox.addEventListener('sta-select', (event) => {
      const name = event.detail.option.textContent.trim();
      const avatar = document.querySelector('#cb-events-avatar');
      avatar.initials = name
        .split(' ')
        .map((part) => part[0])
        .join('');
      avatar.hidden = false;
      document.querySelector('#cb-events-out').textContent = `Assigned to ${name}.`;
    });
  }
</script>
```

### Read-only, disabled, and errors

```html
<!-- example: states -->
<div class="sta-stack sta-stack--gap-4">
  <sta-combobox label="Plan" value="Team" readonly>
    <sta-option>Free</sta-option>
    <sta-option>Team</sta-option>
  </sta-combobox>
  <sta-combobox label="Region" value="Europe" disabled>
    <sta-option>Europe</sta-option>
  </sta-combobox>
  <sta-combobox label="Fruit" value="Kiwi" error="We don’t stock kiwi this week.">
    <sta-option>Apple</sta-option>
    <sta-option>Banana</sta-option>
  </sta-combobox>
</div>
```

### Another language

Every word the combobox adds can be changed: the Open button's name (`button-label`, the label by
default), the `restrict-message`, and the results status (`resultsFormatter`).

```html
<!-- example: localized -->
<div dir="rtl" lang="ar">
  <sta-combobox
    id="cb-ar"
    name="city"
    label="المدينة"
    restrict
    restrict-message="اختر مدينة من القائمة."
  >
    <sta-option>القاهرة</sta-option>
    <sta-option>الإسكندرية</sta-option>
    <sta-option>عمّان</sta-option>
    <sta-option>بيروت</sta-option>
  </sta-combobox>
</div>
<script>
  document.querySelector('#cb-ar').resultsFormatter = (count) =>
    count === 0 ? 'لا توجد اقتراحات' : `${count} اقتراحات`;
</script>
```

### Themed

Set component tokens on the combobox or any ancestor. The field's tokens fall back to Input's, so
a theme for Input covers the combobox too.

```html
<!-- example: themed -->
<style>
  .cb-themed {
    --sta-input-radius: 1rem;
    --sta-input-border-color: #1c43b3;
    --sta-combobox-listbox-radius: 1rem;
    --sta-combobox-option-bg-active: #1c43b3;
    --sta-combobox-option-fg-active: #ffffff;
  }
</style>
<div class="cb-themed">
  <sta-combobox name="flavour" label="Flavour">
    <sta-option>Vanilla</sta-option>
    <sta-option>Chocolate</sta-option>
    <sta-option>Strawberry</sta-option>
    <sta-option>Pistachio</sta-option>
  </sta-combobox>
</div>
```

When you change colors, check that text meets 4.5:1 in the field and on the highlighted option,
and that the field's edge and the focus ring meet 3:1.

## Keyboard

| Key                       | List closed                                 | List open, nothing highlighted | An option highlighted                                     |
| ------------------------- | ------------------------------------------- | ------------------------------ | --------------------------------------------------------- |
| Down / Up                 | Opens on the first / last option            | First / last option            | Next / previous, wrapping                                 |
| Alt + Down                | Opens, nothing highlighted                  | —                              | —                                                         |
| Alt + Up                  | —                                           | Closes                         | Closes, the text unchanged                                |
| Enter                     | Submits the form                            | Closes                         | Chooses it                                                |
| Escape                    | Clears the text (nothing on an empty field) | Closes                         | Closes, the text unchanged                                |
| Typing, Backspace, Delete | Edits, and opens with matches               | Edits and narrows              | Back to the text, then edits                              |
| Left / Right / Home / End | Move the cursor                             | Move the cursor                | Back to the text, cursor moves                            |
| Tab                       | Moves on                                    | Closes, moves on               | Closes (chooses it with `auto-select` / `both`), moves on |

Disabled options are skipped. The Open button isn't a Tab stop; it's there for pointer and touch.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

### Properties and attributes

| Property                                                                               | Attribute          | Type                               | Default                  | Description                                                                                                |
| -------------------------------------------------------------------------------------- | ------------------ | ---------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `value`                                                                                | none               | `string`                           | the `value` attribute    | The field's text. Setting it fires no events.                                                              |
| `defaultValue`                                                                         | `value`            | `string`                           | `''`                     | The initial text, restored on form reset.                                                                  |
| `completion`                                                                           | `completion`       | `'list' \| 'both' \| 'none'`       | `'list'`                 | Narrow the list as people type, also complete inline, or never narrow it.                                  |
| `autoSelect`                                                                           | `auto-select`      | `boolean`                          | `false`                  | `list`: highlight the first match; Enter or leaving accepts it.                                            |
| `restrict`                                                                             | `restrict`         | `boolean`                          | `false`                  | Only an option's text (any case) is valid.                                                                 |
| `restrictMessage`                                                                      | `restrict-message` | `string`                           | locale: `chooseFromList` | The message for `restrict`.                                                                                |
| `buttonLabel`                                                                          | `button-label`     | `string`                           | the label                | The Open button's name.                                                                                    |
| `filter`                                                                               | none               | `(text, typed) => boolean \| null` | starts with, by word     | Replaces the filter; `null` shows the options as given.                                                    |
| `resultsFormatter`                                                                     | none               | `(count) => string`                | locale: `suggestions`    | The results status, spoken a second after typing stops.                                                    |
| `open`                                                                                 | `open`             | `boolean`                          | `false`                  | Whether the list is shown. Reflects. Stays `false` while disabled or read-only.                            |
| `options`, `matchingOptions`                                                           | none               | `StaOption[]`                      | n/a                      | Read-only: every option, and those matching the text now.                                                  |
| `selectedOption`                                                                       | none               | `StaOption \| null`                | `null`                   | Read-only: the option whose text is exactly the field's (the one chosen first). The form gets its `value`. |
| `name`, `disabled`, `readOnly` (`readonly`), `required`, `placeholder`, `autocomplete` | as native          | as native                          | as native                | As on Input. `autocomplete` is `off` unless you set it, so the browser's suggestions don't cover the list. |
| `label`, `hideLabel` (`hide-label`), `hint`, `error`                                   | as named           | as Input                           | none                     | Visible label (the `label` slot wins), hint (the `hint` slot wins), and an error message, as on Input.     |
| `form`, `labels`, `validity`, `validationMessage`, `willValidate`                      | none               | as native                          | n/a                      | Read-only, as on a native `<input>`.                                                                       |

### Methods

| Method                               | Description                                                             |
| ------------------------------------ | ----------------------------------------------------------------------- |
| `show()`, `hide()`, `toggle(force?)` | Open and close the list without events.                                 |
| `select()`                           | Selects the text.                                                       |
| `checkValidity()`                    | Returns `true` if valid; otherwise fires `invalid` and returns `false`. |
| `reportValidity()`                   | Like `checkValidity()`, and shows the message under the field.          |
| `setCustomValidity(message)`         | Sets a custom validation message; an empty string clears it.            |

### Events

| Event                                                             | Detail         | Fired when                                                                          |
| ----------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------- |
| `input`                                                           | none (`Event`) | People type, or choose an option that changes the text                              |
| `change`                                                          | none (`Event`) | An option is chosen, or people leave (or press Enter) after changing the text       |
| `sta-select`                                                      | `{ option }`   | People choose an option (Enter, click, or leaving with a highlight), after `change` |
| `sta-before-open` / `sta-open` / `sta-before-close` / `sta-close` | `{ open }`     | People open or close the list; the before-events are cancelable                     |

### Slots

| Slot      | Purpose                                                     |
| --------- | ----------------------------------------------------------- |
| (default) | `sta-option` and `sta-option-group` elements.               |
| `label`   | Visible label, for markup; wins over the `label` attribute. |
| `hint`    | Hint, for markup; wins over the `hint` attribute.           |
| `start`   | A leading adornment inside the field (a search icon).       |

### Parts

`base`, `label`, `field`, `input`, `start`, `hint`, `error`, `error-icon` (as Input); `button` (the
Open button), `icon` (its chevron), `listbox`, `group`, `group-label`, `option` (also
`option-active` and `option-disabled`), and `status` (the visually hidden results status).

### CSS custom properties

The field: `--sta-combobox-bg`, `-fg`, `-placeholder-fg`, `-border-color`,
`-border-color-hover`, `-border-color-invalid`, `-border-width`, `-radius`, `-padding-inline`,
`-padding-block`, `-min-size`, `-font-size`, `-icon-size`, `-gap`, `-hint-fg`, `-error-fg`,
`-bg-disabled`, `-fg-disabled`, `-bg-readonly`, `-button-fg`, `-button-bg-hover`,
`-focus-ring-color`, `-focus-ring-width`, `-focus-ring-offset`, and `-motion-duration` (the list's fade, falling back to `--sta-motion-duration-short`). Each other one falls back to Input's
`--sta-input-*` token, then the semantic token.

The list: `--sta-combobox-listbox-bg`, `-listbox-border-color`, `-listbox-radius`,
`-listbox-padding`, `-listbox-shadow`, `-listbox-max-block-size` (20rem),
`-listbox-offset`, `-option-bg-active`, `-option-fg-active`, `-group-label-fg`.

## Accessibility notes

- **Roles:** the field is a `combobox` that controls a `listbox` of `option`s, in `group`s named
  by their headings. The label names both. Screen readers announce the name, "combo box"
  (wording varies), the text, whether the list is expanded, and the hint.
- **Focus stays in the field.** The highlighted option is announced through
  `aria-activedescendant` and scrolled into view. Support varies between screen readers, so
  [Screen reader support](/accessibility/screen-readers/) lists results for each pairing.
- **Results status:** a second after people stop typing, a polite status says how many
  suggestions there are ("5 suggestions", "No suggestions"), so screen reader users know the list
  changed. Change the words with `resultsFormatter`.
- **Choosing never surprises:** moving through the list doesn't change the text; only choosing
  does (Enter, a click, or leaving the field with `auto-select` or `both`).
- **Name:** the visible label, from `label` or the `label` slot; `hide-label` hides it and keeps
  it as the name. An `aria-label` on `<sta-combobox>` itself is not used.
- **Invalid:** the field is announced as invalid only after people change it or try to submit,
  as for native controls.
- **Touch:** the Open button (at least 24 × 24) opens the list for people who can't use the arrow
  keys; on phones, screen reader users swipe through the open list.
- **Forced colors:** the highlighted option uses the system highlight colors and the list has a
  solid edge.
- **Highlight, not color alone:** the highlighted option is a solid fill in the action color, at least 3:1 against the list.
- **Reduced motion:** the field's edge changes color instantly; the list never animates.

## Known limits

- **Firefox, right-to-left section in a left-to-right page:** the list is placed mirrored, often
  off-screen (as Select). A page that is right-to-left as a whole works.
- **Firefox and Safari, scrolling:** if the page scrolls the field out of a scrolling box while
  the list is open, the list stays at the box's edge (as Select).
- **Safari, near the bottom of the window:** a long list opens downward in the space left (as
  Select).
- **Many options:** every option is rendered. Up to a few hundred is fine; beyond that, filter on
  the server (`filter = null`).
- **Not supported:** rich content in options (only the text is shown), highlighting the matched
  text, and several values in one field.

## Do and don't

| Do                                                                                        | Don't                                                       |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Give every combobox a visible label.                                                      | Use the placeholder as the label.                           |
| Use `restrict` when only listed values make sense, and say so in a hint.                  | Silently discard text that isn't an option.                 |
| Use Select for short lists where typing adds nothing.                                     | Use a combobox for three choices.                           |
| Keep option text short and distinct at the start of words, so typing finds it.            | Put codes or long descriptions first ("12345 – …").         |
| Use `filter = null` and update options on `input` for server results; drop stale replies. | Block typing while waiting for results.                     |
| Listen for `sta-select` to act on a chosen option, and `change` for typed text.           | Expect events when your code sets `value`.                  |
| Theme with tokens (or Input's), and check contrast afterwards.                            | Style internals with selectors that pierce the shadow root. |
