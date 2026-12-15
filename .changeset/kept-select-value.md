---
'gesso-ui': patch
---

Select and Listbox keep a `value` set before an option with that value exists, and select that option when it's added, unless the user or code chooses another first. Svelte and Angular set `value` before they render the options, so the value was lost and the first option was shown.
