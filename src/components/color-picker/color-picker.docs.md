# Color Picker

`<sta-color-picker>` chooses a color, with or without transparency: by dragging across a square
of saturation and brightness, with hue and opacity sliders, by typing a value, from a set of
swatches, or with an eyedropper. The value is always written out in a text field, so people can
read it, copy it, and type their own. The controls open in a panel from a button inside the field,
or sit in place with `inline`.

It does what a native `<input type="color">` doesn't do the same way everywhere: opacity, a typed
value in hex, `rgb()`, `hsl()`, or `oklch()`, the same picker in every browser, swatches, and a
keyboard route through every part. The parts follow the
[WAI-ARIA APG Slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) (four native
ranges, two of them under the square) and the
[Radio Group pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) (the swatches). It takes
part in forms like a native field.

Specification and design decisions: [`color-picker.spec.md`](./color-picker.spec.md).

```html
<!-- example: hero -->
<div class="sta-cluster sta-gap--6 sta-align--start">
  <sta-color-picker id="hero-accent" name="accent" value="#1e40af" label="Accent color">
    <sta-option value="#1e40af">Harbor blue</sta-option>
    <sta-option value="#b0266f">Berry</sta-option>
    <sta-option value="#047857">Kelp</sta-option>
    <sta-option value="#b45309">Rust</sta-option>
  </sta-color-picker>
  <div
    id="hero-preview"
    class="sta-stack sta-gap--2 sta-rounded--md"
    style="padding: 1rem 1.25rem; min-inline-size: 12rem; border: 2px solid #1e40af"
  >
    <strong>Westhaven Marina</strong>
    <span class="sta-fg--subtle sta-text--sm">12 berths free this week</span>
  </div>
</div>
<script>
  {
    const picker = document.querySelector('#hero-accent');
    picker.addEventListener('input', () => {
      document.querySelector('#hero-preview').style.borderColor = picker.value;
    });
  }
</script>
```

## Usage

With a bundler:

```js
import 'staple-ui/color-picker'; // registers <sta-color-picker> and <sta-option>
```

```html
<sta-color-picker name="accent" value="#1e40af" label="Accent color"></sta-color-picker>
```

The value is never empty: without `value` it starts as black (`#000000`), as a native color
field does. It's written in `format` (`hex` unless you set another), and that's what the form
submits.

### Color Picker or something else?

- **Color Picker** when people choose any color, or tune one, and you need transparency, a typed
  value, or the same picker in every browser.
- **Radio Group** (`variant="segmented"`) or **Select** when only a few named colors are allowed:
  swatches alone, without the square and sliders, aren't a picker.
- **A native `<input type="color">`** when the page must work without JavaScript and the
  browser's own picker is enough.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### In a panel

The field shows the value; the button inside it opens the panel. Focus goes to the square, and
Escape, a press outside, or Tab past the last control closes it.

```html
<!-- example: default -->
<sta-color-picker
  name="highlight"
  value="#f5c542"
  label="Highlight"
  hint="Used behind selected text."
></sta-color-picker>
```

### Inline

`inline` shows the controls in place, with the field under them. Use it where there's room and
the color is the main task, in a theme editor or a drawing tool.

```html
<!-- example: inline -->
<sta-color-picker inline name="fill" value="#047857" label="Fill"></sta-color-picker>
```

### Transparency

`alpha` adds the opacity slider, and the value keeps its transparency (`#1e40af80` is half
opaque). Without `alpha`, every color is opaque: a value with transparency is read without it.

```html
<!-- example: alpha -->
<sta-color-picker
  alpha
  name="overlay"
  value="#1e40af80"
  label="Overlay"
  hint="The photo shows through where the overlay is transparent."
></sta-color-picker>
```

### Formats

`format` chooses how the value is written, shown, and submitted: `hex` (`#1e40af`), `rgb`
(`rgb(30, 64, 175)`), `hsl` (`hsl(226, 71%, 40%)`), or `oklch` (`oklch(0.424 0.181 265.6)`). People
can type a color in any of these, or `hwb()` or a name such as `teal`; it's rewritten in the
format when they press Enter or leave the field.

```html
<!-- example: formats -->
<div class="sta-stack sta-gap--4">
  <sta-color-picker format="rgb" alpha name="shadow" value="#00000033" label="Shadow (rgb)">
  </sta-color-picker>
  <sta-color-picker format="oklch" name="brand" value="#b0266f" label="Brand (oklch)">
  </sta-color-picker>
</div>
```

The value is always written the same way for the same color, so you can compare values as
strings, and setting a value the picker gave you leaves it unchanged.

### Swatches

Each `<sta-option>` child is a swatch: its `value` is the color, and its text is the name screen
readers read. A swatch is checked while the color matches it. Disable one with `disabled`.

```html
<!-- example: swatches -->
<sta-color-picker inline name="label-color" value="#b0266f" label="Label color">
  <sta-option value="#1e40af">Harbor blue</sta-option>
  <sta-option value="#b0266f">Berry</sta-option>
  <sta-option value="#047857">Kelp</sta-option>
  <sta-option value="#b45309">Rust</sta-option>
  <sta-option value="#7b7b7b">Slate</sta-option>
  <sta-option value="#ffffff">White</sta-option>
</sta-color-picker>
```

Name swatches for what they are to people ("Berry", "Brand blue"), not their value: the value is
already in the field.

### Eyedropper

`eyedropper` adds a button that picks a color from anywhere on the screen. Only Chrome and Edge
can do this, so in other browsers the button isn't shown; nothing else changes.

```html
<!-- example: eyedropper -->
<sta-color-picker
  eyedropper
  inline
  name="sampled"
  value="#1e40af"
  label="Sampled color"
></sta-color-picker>
```

### Errors

Typed text that isn't a color keeps the form from submitting and shows "Enter a color, such as
#1e40af" once people leave the field (`invalid-message` changes it). Set `error` for your own
reason, for example a color that doesn't contrast with the page: it shows at once and is read
with the field.

```html
<!-- example: error -->
<sta-color-picker
  name="text-color"
  value="#d4d4d4"
  label="Text color"
  hint="Text is shown on white."
  error="This color is too light to read on white. Choose a darker one."
></sta-color-picker>
```

### Read-only and disabled

`readonly` keeps the picker focusable and submitted, but the color can't change and the panel
doesn't open. `disabled` takes it out of the Tab order and the form.

```html
<!-- example: states -->
<div class="sta-stack sta-gap--4">
  <sta-color-picker
    readonly
    name="locked"
    value="#1e40af"
    label="Brand color"
    hint="Set by your organization."
  ></sta-color-picker>
  <sta-color-picker
    disabled
    name="off"
    value="#047857"
    label="Accent color"
    hint="Turn on custom colors to change this."
  ></sta-color-picker>
</div>
```

### Hidden label

`hide-label` hides the label where the surroundings already say what the color is for, such as a
row in a table of theme colors. The label stays the name every part is read by.

```html
<!-- example: hidden-label -->
<div class="sta-cluster sta-gap--4 sta-align--center">
  <span id="row-name">Link color</span>
  <sta-color-picker hide-label name="link" value="#1e40af" label="Link color"></sta-color-picker>
</div>
```

### In a form

The picker submits `name=value` and resets with its form. Enter in the field commits what was
typed, then submits the form, as a native field does.

```html
<!-- example: form -->
<form id="theme-form" class="sta-stack sta-gap--4">
  <sta-color-picker name="background" value="#fffdf8" label="Background"></sta-color-picker>
  <sta-color-picker name="text" value="#171524" label="Text"></sta-color-picker>
  <div class="sta-cluster">
    <sta-button type="submit" variant="primary">Save theme</sta-button>
    <sta-button type="reset">Reset</sta-button>
  </div>
  <output id="theme-output" class="sta-fg--subtle sta-text--sm"></output>
</form>
<script>
  {
    const form = document.querySelector('#theme-form');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      document.querySelector('#theme-output').textContent =
        `Saved: background ${data.get('background')}, text ${data.get('text')}`;
    });
  }
</script>
```

### Reacting to changes

`input` fires as the color changes: each step of a drag or a key, a swatch, an eyedropper result,
or a typed value committed. `change` fires when the user settles on it: after a key, at the end of
a drag, and with every other kind of change. Changes you make in code fire neither.

The `:state(light)` and `:state(dark)` selectors tell you whether the current color is light or
dark, so text drawn on it can follow.

```html
<!-- example: events -->
<style>
  .tag-preview {
    padding: 0.25rem 0.75rem;
    border-radius: 999px;
    color: #fff;
  }
  #tag-color:state(light) + .tag-preview {
    color: #171524;
  }
</style>
<div class="sta-stack sta-gap--3">
  <sta-color-picker id="tag-color" value="#b0266f" label="Tag color"></sta-color-picker>
  <span class="tag-preview" style="background: #b0266f; align-self: flex-start">Urgent</span>
</div>
<script>
  {
    const picker = document.querySelector('#tag-color');
    picker.addEventListener('input', () => {
      document.querySelector('.tag-preview').style.background = picker.value;
    });
  }
</script>
```

### Theming with tokens

The field reads Input's tokens, so a page that themes `<sta-input>` themes this field too. The
square, sliders, swatches, and panel have their own.

```html
<!-- example: theming -->
<style>
  .roomy-picker {
    --sta-color-picker-area-inline-size: 18rem;
    --sta-color-picker-area-block-size: 12rem;
    --sta-color-picker-swatch-radius: var(--sta-radius-full);
    --sta-color-picker-swatch-checked-color: var(--sta-color-text);
  }
</style>
<sta-color-picker class="roomy-picker" inline name="paint" value="#b45309" label="Paint">
  <sta-option value="#b45309">Rust</sta-option>
  <sta-option value="#047857">Kelp</sta-option>
  <sta-option value="#1e40af">Harbor blue</sta-option>
</sta-color-picker>
```

Keep the swatch edges and the checked ring at 3:1 against the page, and swatches at least 24px.

## Keyboard

- **The square** is one Tab stop. Left and Right change saturation, Up and Down brightness, Page
  Up and Page Down move the axis last used by 10, and Home and End take it to 0 or 100. Left and
  Right follow the direction of the page.
- **Hue and opacity** work like any slider: the arrows step, Page Up and Page Down move a tenth,
  Home and End go to the ends.
- **The field:** Enter commits the typed color (and submits the form when there's nothing to
  commit). Escape puts back the last color while the typed text isn't committed.
- **Swatches** are one Tab stop: the arrows move to the next or previous swatch and pick it,
  wrapping and skipping disabled ones. Enter submits the form.
- **The panel:** Enter or Space on the button opens it with focus on the square. Escape anywhere
  in it closes it and returns focus to the button.

## Accessibility notes

- **Name it** with `label` or the `label` slot. Every part is named from it: "Accent color
  Saturation", "Accent color Hue", "Accent color Choose color". `hide-label` hides the label
  and keeps the name.
- **The square is two sliders** to assistive technology, saturation and brightness, each with its
  value as a percentage. The value is also always in the field as text, for anyone who would
  rather type it or hear it exactly.
- **Value words** are percentages, and degrees for hue, in the page's language; `valueFormatter`
  changes them.
- **Swatches** are a radio group named "Swatches"; each is read by its name, and the checked one
  has a check mark as well as a ring, so it isn't shown by color alone.
- **Touch screen readers** adjust the sliders as they do any range (swipe up and down with
  VoiceOver on iPhone).
- **Safari's default settings** leave sliders, buttons, and radios out of the Tab order;
  people who rely on the keyboard turn on "Press Tab to highlight each item". The field is always
  reachable, and every color can be typed there.
- **Windows Contrast themes:** the colors themselves stay visible (the square, sliders, and
  swatches keep their colors); edges, rings, and the panel use system colors.

## Known limits

- **sRGB only.** Colors outside it, such as a vivid `oklch()`, are brought into sRGB.
- **No eyedropper in Firefox or Safari**, which don't offer one to pages.
- **Before the script loads,** the swatches' names show as text. Wrap the picker in the
  `sta-defined` utility to keep it hidden until it's ready, and give pages that must work without
  JavaScript a native `<input type="color">` instead.
- **No color names** are read for a color ("dark blue"): screen readers hear the slider values
  and the value in the field.

## Do and don't

- **Do** offer swatches for the colors people use most, such as your brand's.
- **Do** show the color in place (a preview, the element it changes) as people pick.
- **Don't** use it when only a few colors are allowed; use swatches in a Radio Group or a Select.
- **Don't** rely on the color alone to say what it means; the page should say it in words too.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

| Property         | Attribute         | Type       | Default     | Description                                                                                                 |
| ---------------- | ----------------- | ---------- | ----------- | ----------------------------------------------------------------------------------------------------------- |
| `value`          | none              | `string`   | the default | The current color, in `format`. Never empty; a value it can't read becomes `#000000`.                       |
| `defaultValue`   | `value`           | `string`   | `#000000`   | The starting color, restored on form reset.                                                                 |
| `format`         | `format`          | `string`   | `'hex'`     | `hex`, `rgb`, `hsl`, or `oklch`.                                                                            |
| `alpha`          | `alpha`           | `boolean`  | `false`     | Adds the opacity slider; the value keeps its transparency.                                                  |
| `inline`         | `inline`          | `boolean`  | `false`     | Shows the controls in place instead of in a panel.                                                          |
| `open`           | `open`            | `boolean`  | `false`     | Whether the panel is shown. Ignored with `inline`.                                                          |
| `eyedropper`     | `eyedropper`      | `boolean`  | `false`     | Adds the eyedropper button, where the browser has one.                                                      |
| `label`          | `label`           | `string`   | none        | Visible label as text; the `label` slot wins (markup). `hide-label` hides it and keeps it as the name.      |
| `hint`           | `hint`            | `string`   | none        | Hint as text; the `hint` slot wins (markup). Describes the field.                                           |
| `error`          | `error`           | `string`   | `''`        | Your error message: shown at once, read with the field, and the form won't submit while it's set. Reflects. |
| `name`           | `name`            | `string`   | `''`        | Form field name.                                                                                            |
| `disabled`       | `disabled`        | `boolean`  | `false`     | Can't be focused or changed; not submitted.                                                                 |
| `readOnly`       | `readonly`        | `boolean`  | `false`     | Focusable and submitted, but the color can't change.                                                        |
| `valueFormatter` | none              | `function` | none        | `(value, axis) => string`: the words read for a slider's value.                                             |
| `invalidMessage` | `invalid-message` | `string`   | none        | The message for typed text that isn't a color.                                                              |

Built-in names (`trigger-label`, `saturation-label`, `brightness-label`, `hue-label`,
`alpha-label`, `swatches-label`, `eyedropper-label`) override the locale's words for one picker.
Methods: `show()`, `hide()`, `toggle(force?)`, `focus()`, `blur()`, `checkValidity()`,
`reportValidity()`, `setCustomValidity()`. Events: `input` and `change`, shaped like a native
field's; `sta-before-open`, `sta-open`, `sta-before-close`, and `sta-close` for the panel. Slots:
`label`, `hint`; `<sta-option>` children are the swatches.
