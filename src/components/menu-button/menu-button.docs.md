# Menu Button

`<sta-menu-button>` is a button that opens a menu of actions. It implements the
[WAI-ARIA APG Menu Button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/):
the button says it opens a menu, the arrow keys move through the items, typing a letter jumps
to an item, and Escape closes the menu and returns to the button. Put the button's text in the
`button` slot and `<sta-menu-item>` elements in the default slot.

Specification and design decisions: [`menu-button.spec.md`](./menu-button.spec.md).

```html
<!-- example: hero -->
<ul class="sta-reset-list sta-stack sta-gap--0 sta-width--full">
  <li class="sta-split sta-nowrap" style="padding-block: 0.75rem">
    <span class="sta-stack sta-gap--0">
      <strong>Harbour fees 2026.pdf</strong>
      <span class="sta-fg--subtle sta-text--sm">PDF · 2.1 MB · Edited today</span>
    </span>
    <sta-menu-button label="More actions for Harbour fees 2026.pdf" size="s">
      <svg
        slot="button"
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
      >
        <circle cx="3" cy="8" r="1.5" />
        <circle cx="8" cy="8" r="1.5" />
        <circle cx="13" cy="8" r="1.5" />
      </svg>
      <sta-menu-item value="rename">Rename…</sta-menu-item>
      <sta-menu-item value="duplicate">Duplicate</sta-menu-item>
      <sta-menu-item value="move">Move to…</sta-menu-item>
      <hr />
      <sta-menu-item value="delete">Delete</sta-menu-item>
    </sta-menu-button>
  </li>
  <li class="sta-split sta-nowrap" style="padding-block: 0.75rem">
    <span class="sta-stack sta-gap--0">
      <strong>Berth plan.xlsx</strong>
      <span class="sta-fg--subtle sta-text--sm">Spreadsheet · 340 KB · Edited yesterday</span>
    </span>
    <sta-menu-button label="More actions for Berth plan.xlsx" size="s">
      <svg
        slot="button"
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
      >
        <circle cx="3" cy="8" r="1.5" />
        <circle cx="8" cy="8" r="1.5" />
        <circle cx="13" cy="8" r="1.5" />
      </svg>
      <sta-menu-item value="rename">Rename…</sta-menu-item>
      <sta-menu-item value="duplicate">Duplicate</sta-menu-item>
      <sta-menu-item value="move">Move to…</sta-menu-item>
      <hr />
      <sta-menu-item value="delete">Delete</sta-menu-item>
    </sta-menu-button>
  </li>
  <li class="sta-split sta-nowrap" style="padding-block: 0.75rem">
    <span class="sta-stack sta-gap--0">
      <strong>Crew list.docx</strong>
      <span class="sta-fg--subtle sta-text--sm">Document · 88 KB · Edited 3 Dec</span>
    </span>
    <sta-menu-button label="More actions for Crew list.docx" size="s">
      <svg
        slot="button"
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
      >
        <circle cx="3" cy="8" r="1.5" />
        <circle cx="8" cy="8" r="1.5" />
        <circle cx="13" cy="8" r="1.5" />
      </svg>
      <sta-menu-item value="rename">Rename…</sta-menu-item>
      <sta-menu-item value="duplicate">Duplicate</sta-menu-item>
      <sta-menu-item value="move">Move to…</sta-menu-item>
      <hr />
      <sta-menu-item value="delete">Delete</sta-menu-item>
    </sta-menu-button>
  </li>
</ul>
```

## Usage

With a bundler:

```js
import 'staple-ui/menu-button'; // registers <sta-menu-button>, <sta-menu-item>, and <sta-menu-group>
```

```html
<sta-menu-button>
  <span slot="button">Actions</span>
  <sta-menu-item value="rename">Rename</sta-menu-item>
  <sta-menu-item value="duplicate">Duplicate</sta-menu-item>
  <sta-menu-item value="delete">Delete</sta-menu-item>
</sta-menu-button>
```

Listen for `sta-select` on the menu button, or for `click` on each item. Both fire for mouse
and keyboard.

### Menu Button or something else?

- **Menu Button** suits a short list of actions on the page or on one item: Rename, Duplicate,
  Delete. It also suits a few view options, as checkbox and radio items.
- **[Select](/components/select/)** suits choosing a value for a form. A select shows its
  current value; a menu button doesn't.
- **Site navigation** should be links, not a menu: a list of links, or a
  [Disclosure](/components/disclosure/) that shows one. Screen readers treat a menu as an
  application control, not as a set of links.
- If there are only one or two actions, show them as [buttons](/components/button/).

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Actions

The menu closes after an action, and focus returns to the button.

```html
<!-- example: default -->
<div class="sta-stack sta-gap--2 sta-width--full">
  <div
    class="sta-split sta-nowrap sta-align--start sta-border sta-rounded--md"
    style="padding: 1rem 1.25rem"
  >
    <span class="sta-stack sta-gap--0">
      <strong>Q3 harbour report</strong>
      <span class="sta-fg--subtle sta-text--sm">Updated 2 hours ago by Ada Moreno</span>
    </span>
    <sta-menu-button id="actions-menu">
      <span slot="button">Actions</span>
      <sta-menu-item value="rename">Rename</sta-menu-item>
      <sta-menu-item value="duplicate">Duplicate</sta-menu-item>
      <sta-menu-item value="archive">Archive</sta-menu-item>
      <hr />
      <sta-menu-item value="delete">Delete</sta-menu-item>
    </sta-menu-button>
  </div>
  <p id="actions-result" role="status" class="sta-fg--subtle" style="margin: 0"></p>
</div>

<script>
  document.querySelector('#actions-menu').addEventListener('sta-select', (event) => {
    document.querySelector('#actions-result').textContent = `Chose: ${event.detail.value}`;
  });
</script>
```

An `<hr>` between items is a separator. It groups items visually and screen readers announce
it, but it can't be focused.

### Variants

`variant` sets the button's look, with the same values as `<sta-button>`: `default` (dark),
`primary`, `success`, `warning`, and `danger`. The menu looks the same in each. Color is never the
only cue, so the button's text still says what the menu is for.

```html
<!-- example: variants -->
<div class="sta-cluster">
  <sta-menu-button>
    <span slot="button">Default</span>
    <sta-menu-item value="one">One</sta-menu-item>
  </sta-menu-button>
  <sta-menu-button variant="primary">
    <span slot="button">Primary</span>
    <sta-menu-item value="one">One</sta-menu-item>
  </sta-menu-button>
  <sta-menu-button variant="success">
    <span slot="button">Success</span>
    <sta-menu-item value="one">One</sta-menu-item>
  </sta-menu-button>
  <sta-menu-button variant="warning">
    <span slot="button">Warning</span>
    <sta-menu-item value="one">One</sta-menu-item>
  </sta-menu-button>
  <sta-menu-button variant="danger">
    <span slot="button">Delete</span>
    <sta-menu-item value="file">This file</sta-menu-item>
    <sta-menu-item value="folder">The whole folder</sta-menu-item>
  </sta-menu-button>
</div>
```

### Sizes and pill

`size` takes `xs` (24px), `s` (32px), `m` (40px, the default), `l` (48px), or `xl` (56px), or the
aliases `small`, `medium`, and `large`. The chevron follows the text size; the menu's items keep
their size. `pill` fully rounds the button's ends.

```html
<!-- example: sizes -->
<div class="sta-cluster">
  <sta-menu-button size="xs">
    <span slot="button">Extra small</span>
    <sta-menu-item value="one">One</sta-menu-item>
  </sta-menu-button>
  <sta-menu-button size="s">
    <span slot="button">Small</span>
    <sta-menu-item value="one">One</sta-menu-item>
  </sta-menu-button>
  <sta-menu-button>
    <span slot="button">Medium</span>
    <sta-menu-item value="one">One</sta-menu-item>
  </sta-menu-button>
  <sta-menu-button size="l">
    <span slot="button">Large</span>
    <sta-menu-item value="one">One</sta-menu-item>
  </sta-menu-button>
  <sta-menu-button size="xl" variant="primary" pill>
    <span slot="button">Extra large pill</span>
    <sta-menu-item value="one">One</sta-menu-item>
  </sta-menu-button>
</div>
```

### Icons

Put an icon in an item's `start` slot, and hide decorative icons from screen readers.

```html
<!-- example: icons -->
<div class="sta-split sta-width--full">
  <span class="sta-stack sta-gap--0">
    <strong class="sta-text--lg">Westhaven tide table</strong>
    <span class="sta-fg--subtle">December 2026</span>
  </span>
  <sta-menu-button>
    <span slot="button">Share</span>
    <sta-menu-item value="link">
      <svg
        slot="start"
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <path
          d="M7 9a3 3 0 0 0 4 0l2-2a3 3 0 0 0-4-4l-1 1M9 7a3 3 0 0 0-4 0l-2 2a3 3 0 0 0 4 4l1-1"
        />
      </svg>
      Copy link
    </sta-menu-item>
    <sta-menu-item value="email">
      <svg
        slot="start"
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <path d="M2 4h12v8H2zM2 4l6 5 6-5" />
      </svg>
      Email
    </sta-menu-item>
    <sta-menu-item value="embed">
      <svg
        slot="start"
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5" />
      </svg>
      Embed
    </sta-menu-item>
  </sta-menu-button>
</div>
```

### Icon-only button

A button that shows only an icon needs a `label`. A [Tooltip](/components/tooltip/) shows the
same words to sighted mouse and keyboard users.

```html
<!-- example: icon-only -->
<article
  class="sta-stack sta-gap--2 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="sta-split sta-nowrap">
    <span class="sta-cluster sta-gap--2">
      <sta-avatar initials="AM"></sta-avatar>
      <strong>Ada Moreno</strong>
      <span class="sta-fg--subtle sta-text--sm">2 h</span>
    </span>
    <sta-menu-button id="more-menu" label="More actions" size="s">
      <svg
        slot="button"
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
      >
        <circle cx="3" cy="8" r="1.5" />
        <circle cx="8" cy="8" r="1.5" />
        <circle cx="13" cy="8" r="1.5" />
      </svg>
      <sta-menu-item value="reply">Reply</sta-menu-item>
      <sta-menu-item value="copy-link">Copy link</sta-menu-item>
      <sta-menu-item value="report">Report</sta-menu-item>
    </sta-menu-button>
    <sta-tooltip for="more-menu">More actions</sta-tooltip>
  </div>
  <p style="margin: 0">The lights on pontoon C are out again. I’ve logged it with maintenance.</p>
</article>
```

### Checkbox and radio items

`type="checkbox"` items turn an option on and off. `type="radio"` items pick one option from a
set; put each set in a `<sta-menu-group>` with a `label`, which names it and shows it as a
heading. Space toggles an item and keeps the menu open; Enter or a click toggles it and closes
the menu.

```html
<!-- example: checkable -->
<div class="sta-stack sta-gap--3 sta-width--full">
  <div class="sta-split">
    <h3 id="docs-heading" style="margin: 0">Documents</h3>
    <sta-menu-button id="view-menu">
      <span slot="button">View</span>
      <sta-menu-item type="checkbox" value="types">Show file types</sta-menu-item>
      <sta-menu-item type="checkbox" value="hidden">Show hidden files</sta-menu-item>
      <hr />
      <sta-menu-group label="Sort by">
        <sta-menu-item type="radio" value="name" checked>Name</sta-menu-item>
        <sta-menu-item type="radio" value="date">Date modified</sta-menu-item>
        <sta-menu-item type="radio" value="size">Size</sta-menu-item>
      </sta-menu-group>
    </sta-menu-button>
  </div>
  <ul id="doc-list" class="sta-reset-list sta-stack sta-gap--2" aria-labelledby="docs-heading">
    <li data-name="Berth plan" data-date="2" data-size="340">
      Berth plan<span class="ext" hidden>.xlsx</span>
      <span class="sta-fg--subtle sta-text--sm">· Edited yesterday · 340 KB</span>
    </li>
    <li data-name="Crew list" data-date="1" data-size="88">
      Crew list<span class="ext" hidden>.docx</span>
      <span class="sta-fg--subtle sta-text--sm">· Edited 3 Dec · 88 KB</span>
    </li>
    <li data-name="Harbour fees 2026" data-date="3" data-size="2100">
      Harbour fees 2026<span class="ext" hidden>.pdf</span>
      <span class="sta-fg--subtle sta-text--sm">· Edited today · 2.1 MB</span>
    </li>
    <li data-name=".notes" data-date="0" data-size="4" hidden>
      .notes<span class="ext" hidden>.txt</span>
      <span class="sta-fg--subtle sta-text--sm">· Edited 1 Nov · 4 KB</span>
    </li>
  </ul>
</div>

<script>
  const list = document.querySelector('#doc-list');
  document.querySelector('#view-menu').addEventListener('sta-select', (event) => {
    const { value, checked } = event.detail;
    const items = [...list.children];
    if (value === 'types') items.forEach((li) => (li.querySelector('.ext').hidden = !checked));
    else if (value === 'hidden') list.querySelector('[data-name=".notes"]').hidden = !checked;
    else if (checked) {
      const key = { name: 'name', date: 'date', size: 'size' }[value];
      items
        .sort((a, b) =>
          key === 'name'
            ? a.dataset.name.localeCompare(b.dataset.name)
            : b.dataset[key] - a.dataset[key],
        )
        .forEach((li) => list.append(li));
    }
  });
</script>
```

Only a user's choice keeps radio items exclusive. If you set `checked` in code, uncheck the
others in the group yourself.

### Shortcut hints and disabled items

Text in an item's `end` slot shows a shortcut hint. It is left out of the item's name, so screen
readers don't read it as part of every item. If the shortcut really works on your page, set
`keyshortcuts` so screen readers announce it; Staple doesn't bind the key for you.

A disabled item can still be reached with the arrow keys, so people know it exists, but it
can't be chosen.

```html
<!-- example: shortcuts -->
<div class="sta-stack sta-gap--2 sta-width--full">
  <div>
    <sta-menu-button>
      <span slot="button">Edit</span>
      <sta-menu-item value="undo">Undo<span slot="end">Ctrl+Z</span></sta-menu-item>
      <sta-menu-item value="redo" disabled>Redo<span slot="end">Ctrl+Y</span></sta-menu-item>
      <hr />
      <sta-menu-item value="cut">Cut<span slot="end">Ctrl+X</span></sta-menu-item>
      <sta-menu-item value="copy">Copy<span slot="end">Ctrl+C</span></sta-menu-item>
      <sta-menu-item value="paste">Paste<span slot="end">Ctrl+V</span></sta-menu-item>
    </sta-menu-button>
  </div>
  <div class="sta-stack sta-gap--2 sta-border sta-rounded--md" style="padding: 1rem 1.25rem">
    <strong>Arrival notes</strong>
    <p style="margin: 0">
      Visitors’ berths are on the west pontoon. Check in at the harbour office before 18:00.
    </p>
    <p style="margin: 0">
      Fresh water and shore power are at every berth; showers are by the office.
    </p>
  </div>
</div>
```

### Disabled

A disabled menu button can't be focused or opened. Say nearby why it's unavailable.

```html
<!-- example: disabled -->
<div class="sta-stack">
  <sta-menu-button disabled>
    <span slot="button">Export</span>
    <sta-menu-item value="pdf">PDF</sta-menu-item>
    <sta-menu-item value="csv">CSV</sta-menu-item>
  </sta-menu-button>
  <p>Export is available once the report has finished loading.</p>
</div>
```

If you disable it while its menu is open, the menu closes without events, and focus falls to
the page, as it does for a native button disabled while focused. Move focus somewhere sensible
first, for example to the next control.

### An item that opens a dialog

When an item is chosen, the menu closes and the button takes focus **before** the item's
`click` listeners run. So an item that opens a [Dialog](/components/dialog/) works without
extra code: when the dialog closes, focus returns to the menu button.

```html
<!-- example: dialog -->
<sta-menu-button>
  <span slot="button">File</span>
  <sta-menu-item id="file-rename">Rename…</sta-menu-item>
  <sta-menu-item id="file-delete">Delete…</sta-menu-item>
</sta-menu-button>

<sta-dialog id="file-dialog">
  <h2 slot="heading">Delete file?</h2>
  <p>“Report.pdf” will be deleted.</p>
  <sta-button slot="footer" id="file-cancel" autofocus>Cancel</sta-button>
  <sta-button slot="footer" id="file-confirm">Delete</sta-button>
</sta-dialog>

<script>
  const fileDialog = document.querySelector('#file-dialog');
  document.querySelector('#file-delete').addEventListener('click', () => fileDialog.show());
  document
    .querySelector('#file-cancel')
    .addEventListener('click', () => fileDialog.requestClose('cancel'));
  document
    .querySelector('#file-confirm')
    .addEventListener('click', () => fileDialog.requestClose('delete'));
</script>
```

### Theming with tokens

The button takes every Button token (`--sta-button-*`); the menu has its own.

```html
<!-- example: theming-tokens -->
<style>
  .quiet-menu {
    --sta-button-bg: transparent;
    --sta-button-fg: var(--sta-color-text);
    --sta-button-border-color: var(--sta-color-border);
    --sta-menu-radius: 4px;
    --sta-menu-item-padding-block: 0.75rem;
  }
</style>
<sta-menu-button class="quiet-menu">
  <span slot="button">Options</span>
  <sta-menu-item>Settings</sta-menu-item>
  <sta-menu-item>Help</sta-menu-item>
</sta-menu-button>
```

When you change colors, check that item text keeps 4.5:1 against the menu, and that the
focused item stays distinct from the others.

### Theming with parts

```html
<!-- example: theming-parts -->
<style>
  .wide-menu::part(menu) {
    min-inline-size: 14rem;
  }
  .wide-menu::part(indicator) {
    display: none;
  }
</style>
<sta-menu-button class="wide-menu">
  <span slot="button">Account</span>
  <sta-menu-item>Profile</sta-menu-item>
  <sta-menu-item>Sign out</sta-menu-item>
</sta-menu-button>
```

### Listening for choices

Each item gets a `click`, from the mouse or from Enter and Space, after the menu has closed and
the button has focus. Then `sta-select` fires on the menu button with
`detail: { item, value, checked }`. Choose whichever is easier:

```js
// One listener for the whole menu.
menu.addEventListener('sta-select', (event) => {
  if (event.detail.value === 'delete') confirmDelete();
});

// Or a listener on one item.
document.querySelector('#rename').addEventListener('click', startRename);
```

An item's `click` listeners run before the choice takes effect, so they read `checked` as it was.
Call `preventDefault()` on the `click` to cancel the choice: a checkbox or radio item stays as it
was and `sta-select` doesn't fire. The menu still closes. If a listener stops the click's
propagation, the choice still happens, a moment after the click.

Opening and closing fire `sta-before-open`, `sta-open`, `sta-before-close`, and
`sta-close`, for user actions only. Canceling `sta-before-close` keeps the menu open for
Escape or a click on the button, but not when an item is chosen or focus leaves.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary for `<sta-menu-button>`:

| Property   | Attribute  | Type                                                                  | Default     | Description                                                                                   |
| ---------- | ---------- | --------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------- |
| `open`     | `open`     | `boolean`                                                             | `false`     | Whether the menu shows. Reflects. Stays `false` while disabled.                               |
| `disabled` | `disabled` | `boolean`                                                             | `false`     | Disables the button and closes the menu. Reflects.                                            |
| `label`    | `label`    | `string`                                                              | none        | The button's name when it shows only an icon.                                                 |
| `variant`  | `variant`  | `'default' \| 'primary' \| 'success' \| 'warning' \| 'danger'`        | `'default'` | The button's look, as `<sta-button>`'s. Reflects. An unknown value shows `default` and warns. |
| `size`     | `size`     | `'xs' \| 's' \| 'm' \| 'l' \| 'xl' \| 'small' \| 'medium' \| 'large'` | `'m'`       | The button's size, as `<sta-button>`'s. Reflects. An unknown value shows `m` and warns.       |
| `pill`     | `pill`     | `boolean`                                                             | `false`     | Fully rounds the button's ends. Reflects.                                                     |
| `form`     | none       | `HTMLFormElement \| null`                                             | none        | The enclosing form, read-only. The menu button never submits it.                              |

Like a native `<button type="button">`, `el.click()` and an external `<label for>` open the menu,
`preventDefault()` on the button's `click` keeps it closed, and a `<fieldset disabled>` disables
it.

Methods: `show()`, `hide()`, and `toggle(force?)` open and close the menu without events or
moving focus; `focus()` focuses the button.

Events: `sta-select` (`detail: { item, value, checked }`), and `sta-before-open`,
`sta-open`, `sta-before-close`, `sta-close` (`detail: { open }`).

## API: sta-menu-item

| Property       | Attribute      | Type                                | Default    | Description                                                                     |
| -------------- | -------------- | ----------------------------------- | ---------- | ------------------------------------------------------------------------------- |
| `type`         | `type`         | `'normal' \| 'checkbox' \| 'radio'` | `'normal'` | An action, an on/off option, or one of a set. Reflects.                         |
| `checked`      | `checked`      | `boolean`                           | `false`    | Checkbox and radio items. Reflects. Setting it in code fires nothing.           |
| `disabled`     | `disabled`     | `boolean`                           | `false`    | Reachable with the arrow keys, but can't be chosen. Reflects.                   |
| `value`        | `value`        | `string`                            | `''`       | Identifies the item in `sta-select`.                                            |
| `keyshortcuts` | `keyshortcuts` | `string`                            | `''`       | A shortcut that really works, such as `Control+S`, announced to screen readers. |

Slots: the default slot is the item's text; `start` holds an icon; `end` holds a shortcut hint.

## API: sta-menu-group

| Property | Attribute | Type     | Default | Description                                |
| -------- | --------- | -------- | ------- | ------------------------------------------ |
| `label`  | `label`   | `string` | `''`    | Names the group and shows it as a heading. |

## Accessibility notes

- **The button says it opens a menu**, and whether the menu is open. The menu is named by the
  button, so give the button clear text, or a `label` when it shows only an icon.
- **Keys:** Enter, Space, or Down Arrow open the menu on the first item; Up Arrow opens it on the
  last. In the menu, Up and Down move and wrap, Home and End jump to the ends, and typing a letter
  moves to the next item starting with it. Enter chooses; Space toggles a checkbox or radio item
  without closing. Escape closes the menu and returns to the button. Tab closes it and moves on.
- **Focus** goes to the button after a choice, before your code runs, so a dialog opened from an
  item returns focus to the button.
- **Items are announced with their role**: "menu item", "checkbox, checked", or "radio button,
  not checked", depending on the screen reader. Group names are read when moving into a group.
- **Shortcut hints** aren't part of an item's name. Set `keyshortcuts` only for shortcuts that
  work.
- **A click outside** closes the menu and leaves focus where you clicked.
- **Disabling** the menu button while focus is in its menu drops focus to the page, as a native
  button does. Move focus first.
- **Windows Contrast themes:** the menu gets a visible border, and the focused item uses the
  system highlight color.
- **Safari:** with default settings Safari leaves buttons out of the Tab order, so Tab skips the
  menu button there. Once it has focus, every key works.

## Known limits

- **No submenus** and no link items in this version. Use links for navigation.
- **No split button** (an action plus a menu) and no context menu (right-click or Shift+F10).
- **The menu opens on the side of the button with more room**, below or above, like Select's
  list; there's no placement option.
- **A late `window` listener can't cancel a choice.** A `click` listener on `window` added after
  Staple loads runs after the item has been chosen.
- **Radio items checked in code** don't uncheck the others; only a user's choice does.

## Do and don't

- **Do** give the button text that says what the menu is for ("Actions", "Sort by").
- **Do** group related checkbox or radio items, and separate groups of actions with `<hr>`.
- **Do** end an item's text with "…" when choosing it opens a dialog that asks for more.
- **Don't** use a menu for site navigation; use links.
- **Don't** put links, buttons, or fields inside an item.
- **Don't** hide important actions in a menu when there's room to show them as buttons.
