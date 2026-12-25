# Tag

`<sta-tag>` is a short label for a value: an applied filter, a keyword on a record, a recipient
chosen in a form. A tag can have a "Remove" button. Put tags in a `<sta-tag-group>`, which makes
them a named list, moves focus to a sensible place when one is removed, and says what was removed.

The tag doesn't remove itself. Its remove button fires `sta-remove`, and your page removes the
tag, so it works with any framework that owns its own markup.

Specification and design decisions: [`tag.spec.md`](./tag.spec.md). Visual specification:
[`tag.visual.md`](./tag.visual.md).

```html
<!-- example: hero -->
<section
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="sta-stack sta-gap--1">
    <strong>Berth request #2041</strong>
    <span class="sta-fg--subtle sta-text--sm">Sea Otter · 10 m · 12–14 December</span>
  </div>
  <sta-tag-group id="hero-tags" label="Labels">
    <sta-tag removable value="review" variant="info">Needs review</sta-tag>
    <sta-tag removable value="long" variant="warning">Over 12 m</sta-tag>
    <sta-tag removable value="power">Power hookup</sta-tag>
    <sta-tag removable value="paid" variant="success">Paid</sta-tag>
    <sta-tag removable value="rejected" variant="danger">Rejected before</sta-tag>
  </sta-tag-group>
</section>
<script>
  document
    .querySelector('#hero-tags')
    .addEventListener('sta-remove', (event) => event.target.remove());
</script>
```

## Usage

With a bundler:

```js
import 'staple-ui/tag'; // registers <sta-tag> and <sta-tag-group>
```

```html
<h2 id="filters-heading">Filters</h2>
<sta-tag-group aria-labelledby="filters-heading">
  <sta-tag removable value="color-red">Color: red</sta-tag>
  <sta-tag removable value="size-m">Size: M</sta-tag>
</sta-tag-group>
<script>
  document
    .querySelector('sta-tag-group')
    .addEventListener('sta-remove', (event) => event.target.remove());
</script>
```

Name every group: point `aria-labelledby` at a visible heading, or give it a `label` when there is
none. Screen reader users hear "Filters, list, 2 items".

In a framework, remove the item from your data in the `sta-remove` handler, and let the
framework take the tag out. The group sees it leave and moves focus either way:

```jsx
// React 19
<sta-tag
  removable
  value={f.id}
  onsta-remove={() => setFilters((all) => all.filter((x) => x.id !== f.id))}
>
  {f.label}
</sta-tag>
```

### Tag or something else?

- **Tag** to show values, with or without a remove button: applied filters, keywords, chosen
  recipients.
- **[Button](/components/button/)** with `toggle` for a filter people turn on and off (a "chip"
  that stays on the page).
- **[Listbox](/components/listbox/)** with `multiple` for choosing several values from a list; show
  the chosen ones as tags beside it if you like.
- **[Link](/components/link/)** for a keyword that goes to a page of its own.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Applied filters

Press Tab to reach a remove button, then Enter or Space. Focus moves to the next tag's button (or
the previous one's, after the last), and screen readers hear "Pontoon: C removed". When the last
removable tag goes, focus moves to the group itself.

```html
<!-- example: default -->
<div class="sta-stack sta-gap--3 sta-width--full">
  <sta-input type="search" label="Search berths" hide-label value="berth"></sta-input>
  <div class="sta-stack sta-gap--2">
    <h3 id="applied">Applied filters</h3>
    <sta-tag-group id="applied-filter-tags" aria-labelledby="applied">
      <sta-tag removable value="pontoon-c">Pontoon: C</sta-tag>
      <sta-tag removable value="length">Length: 10–12 m</sta-tag>
      <sta-tag removable value="power">Shore power</sta-tag>
      <sta-tag removable value="under-120">Under $120</sta-tag>
    </sta-tag-group>
  </div>
  <p class="sta-fg--subtle sta-text--sm">9 berths match</p>
</div>
<script>
  document
    .querySelector('#applied-filter-tags')
    .addEventListener('sta-remove', (event) => event.target.remove());
</script>
```

`event.detail.value` is the tag's `value`, for telling your data which one went.

### Fixed tags

Without `removable` a tag is a label with nothing to press: keywords on a record, a category. A
group can mix fixed and removable tags; Tab skips the fixed ones.

```html
<!-- example: fixed -->
<article
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Arriving at night</strong>
  <p>Leading lights, the channel, and who to call after the office closes.</p>
  <sta-tag-group label="Topics">
    <sta-tag>Night arrival</sta-tag>
    <sta-tag>Navigation</sta-tag>
    <sta-tag>Safety</sta-tag>
  </sta-tag-group>
</article>
```

### Tones

`variant` sets a tone: `info`, `success`, `warning`, or `danger`. With no `variant` the tag is
neutral. A tone is color only, and colors are lost in forced colors and never reach screen
readers, so the text must say what the tone means (WCAG 1.4.1).

```html
<!-- example: tones -->
<section
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <ul class="sta-reset-list sta-stack sta-gap--2">
    <li class="sta-split sta-align--center">
      <div class="sta-stack sta-gap--1">
        <span>Order 1042</span>
        <span class="sta-fg--subtle sta-text--sm">Sam Rivera</span>
      </div>
      <sta-tag variant="success">Paid</sta-tag>
    </li>
    <li class="sta-split sta-align--center">
      <div class="sta-stack sta-gap--1">
        <span>Order 1043</span>
        <span class="sta-fg--subtle sta-text--sm">Ada Moreno</span>
      </div>
      <sta-tag variant="info">In review</sta-tag>
    </li>
    <li class="sta-split sta-align--center">
      <div class="sta-stack sta-gap--1">
        <span>Order 1044</span>
        <span class="sta-fg--subtle sta-text--sm">Kai Tanaka</span>
      </div>
      <sta-tag variant="warning">Ships late</sta-tag>
    </li>
    <li class="sta-split sta-align--center">
      <div class="sta-stack sta-gap--1">
        <span>Order 1045</span>
        <span class="sta-fg--subtle sta-text--sm">Grace Hopper</span>
      </div>
      <sta-tag variant="danger">Payment failed</sta-tag>
    </li>
    <li class="sta-split sta-align--center">
      <div class="sta-stack sta-gap--1">
        <span>Order 1046</span>
        <span class="sta-fg--subtle sta-text--sm">Tom Ellis</span>
      </div>
      <sta-tag>Draft</sta-tag>
    </li>
  </ul>
</section>
```

### With an icon

The `start` slot takes a small icon or avatar before the text. Hide a decorative icon from screen
readers with `aria-hidden="true"`; it isn't part of the remove button's name either way.

```html
<!-- example: icon -->
<form
  class="sta-stack sta-gap--3 sta-align--stretch sta-nowrap sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
  onsubmit="event.preventDefault()"
>
  <div class="sta-cluster sta-gap--2 sta-align--center">
    <span id="to-label">To</span>
    <sta-tag-group aria-labelledby="to-label" id="recipients">
      <sta-tag removable value="grace">
        <sta-icon slot="start" name="person"></sta-icon>
        Grace Hopper
      </sta-tag>
      <sta-tag removable value="office" variant="info">
        <svg
          slot="start"
          aria-hidden="true"
          viewBox="0 0 16 16"
          width="14"
          height="14"
          fill="currentColor"
        >
          <circle cx="5.5" cy="5.5" r="2.5" />
          <circle cx="11" cy="6" r="2" />
          <path d="M1 14a4.5 4.5 0 0 1 9 0zM9.5 14a4 4 0 0 1 5.5-3.7V14z" />
        </svg>
        Harbour office
      </sta-tag>
    </sta-tag-group>
  </div>
  <span class="sta-fg--subtle sta-text--sm">Subject: Late arrival, Sea Otter</span>
  <p>We expect to reach the harbour around 23:00…</p>
  <div><sta-button type="submit" variant="primary">Send</sta-button></div>
</form>
<script>
  document
    .querySelector('#recipients')
    .addEventListener('sta-remove', (event) => event.target.remove());
</script>
```

### Disabled

`disabled` dims the tag and turns off its remove button, which leaves the Tab order as a native
disabled button does. If a tag's button may be disabled while it has focus, move focus first.

```html
<!-- example: disabled -->
<sta-tag-group label="Team">
  <sta-tag removable>Design</sta-tag>
  <sta-tag removable disabled>Owner (can't be removed)</sta-tag>
  <sta-tag removable>Engineering</sta-tag>
</sta-tag-group>
```

Say why it can't be removed in the text, as this example does, or leave `removable` off.

### Confirming before removing

Because your page does the removing, it can ask first or wait for a server. Focus stays on the
button while you wait. When the tag goes, focus moves on only if the person is still there; if
they've moved elsewhere, focus stays where they put it. The removal is announced either way.

```html
<!-- example: confirm -->
<sta-tag-group label="Saved searches" id="saved">
  <sta-tag removable value="1">Red shoes</sta-tag>
  <sta-tag removable value="2">Garden chairs</sta-tag>
  <sta-tag removable value="3">Desk lamps</sta-tag>
</sta-tag-group>
<script>
  document.querySelector('#saved').addEventListener('sta-remove', (event) => {
    const tag = event.target;
    if (!confirm(`Delete the saved search “${tag.textContent.trim()}”?`)) return;
    // A pretend server call, half a second long.
    setTimeout(() => tag.remove(), 500);
  });
</script>
```

### Your own words

`remove-label` replaces a tag's whole remove button name ("Remove Color: red" by default), for
tags whose text alone isn't clear. The group's `statusFormatter` property words the announcement;
return `undefined` to keep the default ("Color: red removed"). For another language, register a
translation instead ([Localization](/localization/)).

```html
<!-- example: words -->
<sta-tag-group label="Keywords" id="kw">
  <sta-tag removable remove-label="Remove keyword Beta" value="beta">Beta</sta-tag>
  <sta-tag removable remove-label="Remove keyword Release" value="release">Release</sta-tag>
</sta-tag-group>
<script>
  {
    const kw = document.querySelector('#kw');
    kw.statusFormatter = (label) => `Keyword ${label} removed`;
    kw.addEventListener('sta-remove', (event) => event.target.remove());
  }
</script>
```

### Narrow spaces

The group wraps onto as many rows as it needs, and a tag longer than the row wraps its own text.
Keep tags short anyway: a few words.

```html
<!-- example: narrow -->
<section
  class="sta-stack sta-gap--3 sta-border sta-rounded--md"
  style="inline-size: 16rem; max-inline-size: 100%; padding: 1rem"
>
  <strong>Filters</strong>
  <sta-tag-group label="Categories">
    <sta-tag removable>Mooring lines, fenders and deck fittings</sta-tag>
    <sta-tag removable>Lighting</sta-tag>
    <sta-tag>Sale</sta-tag>
  </sta-tag-group>
  <sta-button variant="primary">Show 24 products</sta-button>
</section>
```

### Theming with tokens

Every color, size, and gap is a token. Tokens set on a tag win over its tone, so a theme can
recolor one tag or all of them. The remove button never gets smaller than 24×24, whatever
`--sta-tag-remove-size` says.

```html
<!-- example: theming-tokens -->
<style>
  .roomy-tags {
    --sta-tag-group-gap: var(--sta-space-3);
    --sta-tag-padding-inline: var(--sta-space-3);
    --sta-tag-radius: var(--sta-radius-box);
  }
  .brand-tag {
    --sta-tag-bg: var(--sta-color-action-bg);
    --sta-tag-fg: var(--sta-color-action-fg);
    --sta-tag-border-color: var(--sta-color-action-bg);
  }
</style>
<sta-tag-group class="roomy-tags" label="Themed">
  <sta-tag removable>Roomy</sta-tag>
  <sta-tag removable class="brand-tag">Brand colors</sta-tag>
</sta-tag-group>
```

Check contrast when you change colors: text 4.5:1 against the tag's background, and the focus
ring 3:1.

## Keyboard

Each enabled remove button is one Tab stop; there are no arrow keys (the group is a list, not a
widget). Fixed and disabled tags aren't Tab stops.

| Key                        | Action                                                                  |
| -------------------------- | ----------------------------------------------------------------------- |
| Tab / Shift + Tab          | To the next or previous remove button                                   |
| Enter or Space on a button | Fires `sta-remove`; once your page removes the tag, focus moves (above) |

Safari doesn't move to buttons with Tab unless "Press Tab to highlight each item on a webpage" is
on (or Option + Tab is used); the remove buttons behave as native buttons do there.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

| Property      | Attribute      | Type                                           | Default | Description                                                    |
| ------------- | -------------- | ---------------------------------------------- | ------- | -------------------------------------------------------------- |
| `removable`   | `removable`    | `boolean`                                      | `false` | Shows the remove button. Reflects.                             |
| `disabled`    | `disabled`     | `boolean`                                      | `false` | Turns off the remove button and dims the tag. Reflects.        |
| `variant`     | `variant`      | `'info' \| 'success' \| 'warning' \| 'danger'` | none    | Tone, appearance only; none is neutral. Reflects.              |
| `value`       | `value`        | `string`                                       | `''`    | Your identifier, sent in `sta-remove`. Not shown or announced. |
| `removeLabel` | `remove-label` | `string`                                       | none    | The remove button's whole name, instead of "Remove <text>".    |

Method: `focus()` focuses the remove button (nothing on a fixed tag). Event: `sta-remove`
(`detail.value`; bubbles; not cancelable), after `click`, unless a `click` listener called
`preventDefault()`. Slots: default (the text), `start` (an icon). Parts: `base`, `start`, `label`,
`remove`, `remove-icon`. Custom state: `:state(in-group)`.

## API: sta-tag-group

| Property          | Attribute | Type                                     | Default | Description                                                     |
| ----------------- | --------- | ---------------------------------------- | ------- | --------------------------------------------------------------- |
| `label`           | `label`   | `string`                                 | `''`    | The list's name, not shown. Prefer `aria-labelledby` a heading. |
| `statusFormatter` | none      | `(label: string) => string \| undefined` | none    | Words the "removed" announcement for this group.                |

Slot: default (`<sta-tag>` elements). Part: `base`.

## Accessibility notes

- **A named list:** the group is a list ("Filters, list, 3 items") and each tag in it a list item.
  A tag outside a group has no role of its own.
- **Remove buttons** are native buttons named "Remove" and the tag's text ("Remove Color: red"),
  so several buttons are told apart. The × is hidden from screen readers.
- **Focus is kept:** after a removal your page makes in response to `sta-remove`, focus moves to
  the next tag's remove button, else the previous one's, else the group. A tag removed by code
  with no `sta-remove` moves nothing.
- **The removal is announced** politely ("Color: red removed"), just after focus moves.
- **Targets** are 24×24 or larger, with 8px between tags.
- **Tones** aren't announced and disappear in forced colors: put the meaning in the text.
- **Motion:** only the remove button's hover color eases, and not under reduced motion.

## Known limits

- **Standalone tags** (no group) don't move focus after a removal: your page must. Put removable
  tags in a group.
- **One announcement** when several tags are removed at once: the last one's.
- **No "Remove all"** button: add a [Button](/components/button/) after the group, and move focus
  to something sensible when it's pressed.
- **No Backspace or Delete** on a focused tag, and no arrow keys: each remove button is an ordinary
  button.
- **Not a form control:** tags aren't submitted. Put the values in hidden inputs, or use
  [Listbox](/components/listbox/) with `multiple`.

## Do and don't

- **Do** name every group, with a visible heading where you can.
- **Do** remove the tag (or its data) in your `sta-remove` handler; nothing happens otherwise.
- **Do** keep tag text short and unique within a group, so "Remove …" names are told apart.
- **Do** say what a tone means in the text.
- **Don't** put links, buttons, or other controls inside a tag.
- **Don't** use tags as toggles or navigation: use a toggle [Button](/components/button/) or a
  [Link](/components/link/).
- **Don't** rely on color alone to tell tags apart.
