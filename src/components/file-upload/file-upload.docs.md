# File Upload

`<sta-file-upload>` lets people choose files for a form: a labeled "Choose files" button in a
panel that also takes dropped files, with the chosen files listed underneath, each with its own
remove button. The files go with the form when it's submitted, as with a native
`<input type="file">`; the component doesn't upload anything itself.

It adds what a native file input can't do: remove one file, add more files to a selection, drop
files onto the field, and check `accept`, a size limit, and a file count as files arrive, saying
why a file wasn't added.

Specification and design decisions: [`file-upload.spec.md`](./file-upload.spec.md). Visual
specification: [`file-upload.visual.md`](./file-upload.visual.md).

```html
<!-- example: hero -->
<form
  class="sta-stack sta-gap--3 sta-align--stretch sta-nowrap sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
  onsubmit="event.preventDefault()"
>
  <strong>Report a problem</strong>
  <sta-input name="subject" value="Broken cleat on berth B12" label="Subject"></sta-input>
  <sta-file-upload
    name="attachments"
    label="Attachments"
    hint="PDF, PNG, or JPG, up to 10 MB each, 5 files at most."
    accept=".pdf,.png,.jpg,.jpeg"
    max-file-size="10000000"
    max-files="5"
    multiple
  ></sta-file-upload>
  <div><sta-button variant="primary" type="submit">Send report</sta-button></div>
</form>
```

## Usage

With a bundler:

```js
import 'staple-ui/file-upload'; // registers <sta-file-upload>
```

```html
<sta-file-upload
  name="attachments"
  label="Attachments"
  hint="PDF or PNG, up to 10 MB each."
  accept=".pdf,.png"
  max-file-size="10000000"
  multiple
></sta-file-upload>
```

Give the field a visible label with the `label` attribute, or with the `label` slot when it needs
markup (the slot wins when both are set). `hide-label` hides it but keeps it as the button's name.

Without `multiple` a new choice replaces the file. With `multiple` a new choice adds to the list,
and a file that's already in it is skipped.

### File Upload or a native `<input type="file">`?

- **File Upload** when people may need to remove one file or add more later, when dropping files
  helps, or when you want limits checked as files arrive.
- **A native `<input type="file">`** when a plain button is enough, when the page must work without
  JavaScript, or when you need `form*` attributes on the input.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### One file

```html
<!-- example: default -->
<div
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Profile</strong>
  <div class="sta-cluster sta-align--start sta-gap--4 sta-nowrap">
    <sta-avatar initials="AM" style="--sta-avatar-size: 56px"></sta-avatar>
    <div style="flex: 1">
      <sta-file-upload
        name="photo"
        label="Profile photo"
        hint="A square PNG or JPG works best."
        accept="image/png,image/jpeg"
      ></sta-file-upload>
    </div>
  </div>
</div>
```

Once a file is chosen the button reads "Replace file".

### Narrow spaces

Under 30rem wide (its own width, not the window's) the button moves under the status line and
fills the width. On touch screens the empty status line says "No files chosen", since files can't
be dragged in there.

```html
<!-- example: narrow -->
<div class="sta-stack" style="max-inline-size: 20rem">
  <sta-file-upload
    label="Receipts"
    hint="Photos or PDFs, up to 10 MB."
    accept="image/*,.pdf"
    multiple
  ></sta-file-upload>
</div>
```

### A button on its own

For a compact field, hide the panel's frame and the status line with parts. The button, the list,
and dropping still work; the hint stays.

```html
<!-- example: button-only -->
<style>
  .button-only::part(drop-zone) {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sta-space-2);
    border: none;
    background: none;
  }
  .button-only::part(icon),
  .button-only::part(drop-text) {
    display: none;
  }
  .button-only::part(list) {
    flex-basis: 100%;
  }
</style>
<div class="sta-stack sta-width--full">
  <sta-file-upload class="button-only" label="Logo" accept="image/svg+xml,.svg"></sta-file-upload>
</div>
```

### Several files, with limits

`accept` takes extensions (`.pdf`) and MIME types (`image/*`), separated by commas. `max-file-size`
is in bytes (10 MB is `10000000`; sizes are shown in decimal units, as macOS does). `max-files`
counts the whole list. Files that break a limit aren't added: they're listed under the panel with
the reason, announced to screen readers, and reported in a `sta-reject` event. Try choosing a
text file.

```html
<!-- example: limits -->
<div class="sta-stack sta-width--full">
  <sta-file-upload
    id="limits-upload"
    name="documents"
    label="Documents"
    hint="PDF or PNG, up to 10 MB each, 3 files at most."
    accept=".pdf,.png"
    max-file-size="10000000"
    max-files="3"
    multiple
  ></sta-file-upload>
  <p id="limits-log" class="sta-text--sm"></p>
</div>

<script>
  document.querySelector('#limits-upload').addEventListener('sta-reject', (event) => {
    const reasons = event.detail.rejected.map(({ file, reason }) => `${file.name} (${reason})`);
    document.querySelector('#limits-log').textContent = `Not added: ${reasons.join(', ')}`;
  });
</script>
```

Limits are checked when files are picked or dropped. Files you set from code
(`upload.files = ...`) aren't checked, as on a native input, and changing a limit later doesn't
remove files already chosen.

### Required, with errors after submitting

The error appears only after someone tries to submit (or removes the last file), with the
browser's own message. The panel's edge thickens as well as turning red, and the message has an
icon, so the error isn't shown by color alone.

```html
<!-- example: required -->
<form class="sta-stack sta-width--full" id="cv-form" novalidate>
  <sta-file-upload
    class="sta-width--full"
    name="cv"
    label="Your CV"
    accept=".pdf"
    required
  ></sta-file-upload>
  <sta-button type="submit" variant="primary">Apply</sta-button>
  <p id="cv-status" role="status"></p>
</form>

<script>
  const cvForm = document.querySelector('#cv-form');
  cvForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!cvForm.reportValidity()) return;
    document.querySelector('#cv-status').textContent = 'Application sent.';
  });
</script>
```

### Your own error message

Set `error` for a message of your own, such as a server's answer. It shows at once and blocks
submission until you clear it.

```html
<!-- example: error -->
<div class="sta-stack sta-width--full">
  <sta-file-upload
    name="receipt"
    label="Receipt"
    error="That file couldn't be read. Try a PDF or a photo."
  ></sta-file-upload>
</div>
```

### Uploading as files are chosen

File Upload doesn't upload. To send files straight away, listen for `change` and show progress
with [Progress](/components/progress/). This example only pretends to upload.

```html
<!-- example: uploading -->
<div class="sta-stack sta-width--full">
  <sta-file-upload id="instant-upload" label="Photos" multiple accept="image/*"></sta-file-upload>
  <sta-progress id="instant-progress" label="Uploading" max="100" hidden></sta-progress>
</div>

<script>
  const instant = document.querySelector('#instant-upload');
  const progress = document.querySelector('#instant-progress');
  instant.addEventListener('change', () => {
    // Replace this with fetch() or XMLHttpRequest and its upload progress events.
    progress.hidden = false;
    progress.value = 0;
    const timer = setInterval(() => {
      progress.value = Math.min(100, progress.value + 20);
      if (progress.value === 100) {
        clearInterval(timer);
        progress.label = 'Uploaded';
      }
    }, 300);
  });
</script>
```

### Image previews

File Upload shows names and sizes, not previews. Build previews from `files` on `change`, and
revoke the object URLs you no longer need. Give each preview the file name as its text
alternative, or mark it decorative if the list already names it.

```html
<!-- example: previews -->
<div class="sta-stack sta-width--full">
  <sta-file-upload
    id="preview-upload"
    label="Photos"
    hint="JPG or PNG. Previews appear as you add them."
    multiple
    accept="image/png,image/jpeg"
  ></sta-file-upload>
  <div id="previews" class="sta-cluster sta-gap--2"></div>
</div>

<script>
  {
    const previewUpload = document.querySelector('#preview-upload');
    const previews = document.querySelector('#previews');
    let urls = [];
    previewUpload.addEventListener('change', () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls = [...previewUpload.files].map((file) => URL.createObjectURL(file));
      previews.replaceChildren(
        ...urls.map((url) => {
          const img = document.createElement('img');
          img.src = url;
          img.alt = '';
          img.width = 96;
          img.height = 96;
          img.className = 'sta-rounded--md';
          img.style.objectFit = 'cover';
          return img;
        }),
      );
    });
  }
</script>
```

### Your own words

The `button` and `drop-text` slots replace the button's text and the empty status line. The
`selectionFormatter`, `statusFormatter`, and `rejectionFormatter` properties replace what's read
and announced; the locale registry translates every built-in string for the whole page
([Localization](/localization/)).

```html
<!-- example: words -->
<div class="sta-stack sta-width--full">
  <sta-file-upload id="words-upload" label="Evidence" multiple accept=".pdf">
    <span slot="button">Add evidence</span>
    <span slot="drop-text">Drag PDFs here</span>
  </sta-file-upload>
</div>

<script>
  const words = document.querySelector('#words-upload');
  words.statusFormatter = (status) =>
    status.kind === 'added'
      ? `${status.count} piece${status.count === 1 ? '' : 's'} of evidence added`
      : status.kind === 'removed'
        ? `${status.name} taken out`
        : `${status.name} is already attached`;
  words.rejectionFormatter = (file, reason) =>
    reason === 'type' ? `${file.name}: only PDFs, please` : `${file.name} wasn't added`;
</script>
```

### Disabled

A disabled field can't be opened, dropped on, or changed, and isn't submitted. A dropped file is
still caught, so the browser doesn't open it in the tab instead. A `<fieldset disabled>` disables
it too.

```html
<!-- example: disabled -->
<div class="sta-stack sta-width--full">
  <sta-file-upload id="disabled-upload" label="Signed contract" disabled></sta-file-upload>
</div>

<script>
  const signed = new DataTransfer();
  signed.items.add(new File(['%PDF'], 'contract-signed.pdf', { type: 'application/pdf' }));
  document.querySelector('#disabled-upload').files = signed.files;
</script>
```

### Theming with tokens

```html
<!-- example: theming -->
<style>
  .lilac-upload {
    /* Each color has a light and a dark value; light-dark() follows the page's theme. */
    --lilac-accent: light-dark(#5b3cc4, #b9a4ff);
    --lilac-on-accent: light-dark(#ffffff, #1b1433);

    /* The panel: a dashed 2px violet edge, round corners, a lilac fill */
    --sta-file-upload-zone-bg: light-dark(#f1ecff, #221a3d);
    --sta-file-upload-zone-bg-dragover: light-dark(#e2d8ff, #2e2352);
    --sta-file-upload-zone-border-color: light-dark(#7c5ce0, #9b82f0);
    --sta-file-upload-zone-border-color-hover: var(--lilac-accent);
    --sta-file-upload-zone-border-color-dragover: var(--lilac-accent);
    --sta-file-upload-zone-border-width: var(--sta-border-width-strong);
    --sta-file-upload-zone-border-style: dashed;
    --sta-file-upload-zone-radius: 1.25rem;

    /* The icon, the file rows, and their type tiles */
    --sta-file-upload-icon-bg: light-dark(#7c5ce0, #b9a4ff);
    --sta-file-upload-icon-color: var(--lilac-on-accent);
    --sta-file-upload-item-divider-color: light-dark(#dcd2fa, #3a2f63);
    --sta-file-upload-type-bg: light-dark(#e2d8ff, #3a2f63);
    --sta-file-upload-type-color: light-dark(#4a2fa8, #d9ceff);
    --sta-file-upload-file-size-color: light-dark(#5c5280, #b3a9d6);

    /* "Choose files" reads Button's tokens: a pill in the accent color */
    --sta-button-bg: var(--lilac-accent);
    --sta-button-bg-hover: light-dark(#4a2fa8, #cbbaff);
    --sta-button-bg-active: light-dark(#3d2590, #ddd0ff);
    --sta-button-fg: var(--lilac-on-accent);
    --sta-button-radius: var(--sta-radius-full);
    --sta-button-focus-ring-color: var(--lilac-accent);
  }

  /* The tiles' corners have no token, so they're styled through parts. */
  .lilac-upload::part(icon),
  .lilac-upload::part(file-type) {
    border-radius: var(--sta-radius-full);
  }
</style>
<div class="sta-stack sta-width--full">
  <sta-file-upload
    class="lilac-upload"
    label="Attachments"
    hint="PDF or PNG, up to 10 MB each."
    multiple
  ></sta-file-upload>
</div>
```

Tokens first, then parts for what tokens don't cover (here, the tiles' corners). Set the hover and
active colors along with each color you change, or the old ones show through. The label, file
names, and hint keep the page's text colors, so they follow its theme.

The same tokens make a compact density: smaller `--sta-file-upload-zone-padding-block`,
`-zone-padding-inline`, `-item-padding-block`, and `-item-padding-inline`, and
`--sta-file-upload-icon-tile-size: var(--sta-size-control-sm)`. They never shrink "Choose
files" (40px) or the remove buttons (24×24). The hint, error, and sizes read the `body-sm` and
`caption` type roles through `--sta-file-upload-hint-font-size`,
`--sta-file-upload-error-font-size`, and `--sta-file-upload-file-size-font-size`, each with
line-height, weight, and letter-spacing tokens.

Keep the panel's edge at 3:1 against the page, and text at 4.5:1 against the panel.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

| Property             | Attribute       | Type                              | Default      | Description                                                                         |
| -------------------- | --------------- | --------------------------------- | ------------ | ----------------------------------------------------------------------------------- |
| `files`              | none            | `FileList`                        | empty        | The chosen files. Setting it checks no limits and fires no events.                  |
| `value`              | none            | `string`                          | `''`         | `C:\fakepath\` and the first file's name, as native; setting `''` clears the files. |
| `name`               | `name`          | `string`                          | `''`         | Form field name, submitted once per file.                                           |
| `label`              | `label`         | `string`                          | none         | Visible label as text; the `label` slot wins. `hide-label` hides it.                |
| `hint`               | `hint`          | `string`                          | none         | Hint as text; the `hint` slot wins. Describes the button.                           |
| `error`              | `error`         | `string`                          | `''`         | Your error message; blocks submission while set.                                    |
| `accept`             | `accept`        | `string`                          | `''`         | Allowed types: extensions and MIME types. Checked on pick and drop.                 |
| `multiple`           | `multiple`      | `boolean`                         | `false`      | More than one file; new files add to the list.                                      |
| `maxFileSize`        | `max-file-size` | `number \| undefined`             | none         | Largest file, in bytes.                                                             |
| `maxFiles`           | `max-files`     | `number \| undefined`             | none         | Most files, with `multiple`.                                                        |
| `capture`            | `capture`       | `'user' \| 'environment'`         | none         | On phones, opens the front or back camera.                                          |
| `required`           | `required`      | `boolean`                         | `false`      | At least one file to submit.                                                        |
| `disabled`           | `disabled`      | `boolean`                         | `false`      | No picking, dropping, or removing; not submitted.                                   |
| `selectionFormatter` | none            | `(count, multiple) => string`     | locale terms | "No file chosen" / "2 files chosen", read with the button.                          |
| `statusFormatter`    | none            | `(status) => string`              | locale terms | Announcements: `{ kind: 'added' \| 'removed' \| 'duplicate', ... }`.                |
| `rejectionFormatter` | none            | `(file, reason, limit) => string` | locale terms | A refused file's text, listed and announced.                                        |

Methods: `showPicker()`, `focus()`, `checkValidity()`, `reportValidity()`, `setCustomValidity()`;
properties `validity`, `validationMessage`, `willValidate`, `form`, `labels`. Events: `input` and
`change` after people add or remove files, `cancel` when they close the picker without choosing,
and `sta-reject` (`detail.rejected`: each file and its reason, `type`, `size`, or `count`).
Slots: `label`, `hint` (each with an attribute for plain text), `button`, `drop-text`. Parts:
`base`, `label`, `hint`, `drop-zone`, `icon`, `drop-text`, `button`, `list`, `item`, `file-type`,
`file-name`, `file-size`, `remove`, `rejections`, `error`, `status`, `input`. States: `disabled`,
`dragover`, `has-files`, `user-invalid`.

## Accessibility notes

- **A native `<button>`** is what screen readers meet, named by the label and its own text
  ("Profile photo, Choose file") and described by the hint, the selection ("2 files chosen"), and
  any error.
- **Name it** with `label` or the `label` slot; `hide-label` hides the label but keeps the name. A
  `<label for>` outside the element focuses and opens it but doesn't name it yet.
- **The list** is a real list named "Chosen files"; each remove button is named for its file
  ("Remove report.pdf"). Removing a file moves focus to the next file's button, else the previous
  one's, else "Choose files", so focus is never lost.
- **Changes are announced**: files added, removed, already chosen, or refused, through a polite
  status region.
- **Keys** are the native button keys: Tab to move, Enter or Space to choose or remove. Staple adds
  no keys.
- **Dropping is never the only way**: every drop has a keyboard and pointer route through "Choose
  files".
- **Required** is checked like a native file input's, without `aria-required` (ARIA doesn't allow
  it on a button): say "required" in the label, and the error after a submit attempt says a file
  is needed.
- **Errors appear only after the user acts**, with an icon and a thicker edge, not color alone.
- **Windows Contrast themes**: the panel, its edges, the tiles, and the focus ring use system
  colors.

## Known limits

- **No upload, progress, or previews built in**: see the examples.
- **Safari's defaults leave buttons out of the Tab order**, including this one and a native file
  input; the "Press Tab to highlight each item" setting brings them back.
- **Folders can't be dropped**: a dropped folder is refused as the wrong type.
- **Not restored on Back and Forward**, as native file inputs aren't.
- **A page that stops the click's propagation** may stop the picker opening in some browsers,
  which only open it during a user's action.
- **`form*` and invoker attributes** (`formaction`, `popovertarget`, ...) don't apply; there's no
  native input to put them on.

## Do and don't

- **Do** say in the hint which types and sizes are accepted, and set `accept` and the limits to
  match.
- **Do** mark the label as required when it is ("Your CV (required)").
- **Do** keep the list visible: people check what they chose before they submit.
- **Don't** hide "Choose files" behind dropping only; many people can't drag.
- **Don't** rely on `accept` for security: check files on the server too.
- **Don't** set `max-files` without `multiple`; a single field always holds one file.
