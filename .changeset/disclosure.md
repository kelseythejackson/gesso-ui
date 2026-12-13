---
'gesso-ui': minor
---

Add `<gs-disclosure>`: shows and hides content with a native button, following the WAI-ARIA
APG Disclosure pattern (`aria-expanded`, `aria-controls`). Closed content uses
`hidden="until-found"`, so find-in-page can reveal it. Establishes Gesso's open contract for
components with an open state: a reflected `open` property, `show()` / `hide()` / `toggle()`,
cancelable `gs-before-open` / `gs-before-close` and `gs-open` / `gs-close`
events for user actions only, and focus moving to the button when content closes with focus
inside. `summary` and default slots, parts, and `--gs-disclosure-*` tokens. Adds the
`gesso-ui/disclosure` export and the `GsOpenEventDetail` type.
