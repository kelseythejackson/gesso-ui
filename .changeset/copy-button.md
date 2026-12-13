---
'gesso-ui': minor
---

Add `<gs-copy-button>`: a button that copies text to the clipboard, shows a check or an alert
icon for a moment, and announces "Copied" or "Couldn't copy" in a status live region. It follows
the WAI-ARIA APG Button pattern with a native `<button>`, and its accessible name never changes.
Copy from `value`, from the element whose ID is in `from`, or from `fromElement`. The messages
are translatable (`copied-label`, `error-label`), icons can be replaced through slots, and it is
themed with `--gs-copy-button-*` tokens and parts. Copying needs a secure context (HTTPS or
localhost). Adds the `gesso-ui/copy-button` export. The docs site's code blocks and home page now
use it for their copy controls.
