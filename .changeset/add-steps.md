---
'gesso-ui': minor
---

Add `<gs-steps>` and `<gs-step>`: show where people are in a process of several steps, such as a
checkout or a sign-up. Each step shows a numbered marker and a label, and its status (complete,
incomplete, or error, set with `status` or derived from `current`) is read as a word with its
name, never color alone. Completed steps are links (with `href`) or, with `selectable`, buttons
that change `current` and fire `gs-before-select` and `gs-select`; `nonlinear` lets any step be
chosen, and `disabled` none. The steps are an ordered list in a navigation landmark when a step
can be chosen, with `aria-current="step"` on the current one; hints describe their step. Steps sit
in a row or, with `orientation="vertical"`, a column; a row that doesn't fit becomes one line,
"Step 2 of 4: Shipping" (`compact` always). `next()` and `previous()` move `current`, and button
mode announces the new step unless `quiet`. Adds the locale terms `steps`, `stepComplete`,
`stepIncomplete`, `stepError`, and `stepOf`, the global tokens `--gs-size-steps` and
`--gs-size-steps-item`, and the `gesso-ui/steps` export.
