# Field parity specification

**Status:** Stage 1 done 2026-12-14; Stage 2 approved 2026-12-14; Stage 2b approved 2026-12-14 (`field-parity.visual.md`, Figma "Field parity – spec mockup"; open items 1–4 as recommended); Stage 3 done 2026-12-14; Stage 4 done 2026-12-14; Stage 5 done 2026-12-14; Stage 6 done 2026-12-14; Stage 7 done 2026-12-14; Stage 8 done 2026-12-14; Stage 9 automated pre-pass done 2026-12-14, manual pass (screen readers, browsers) awaiting the tester. Stage 10 pre-review done 2026-12-14.
**Approval:** Kelsey Jackson, 2026-12-14, in chat: "Approve as drafted" (decisions A–L; reviewer questions 1–5 each the recommended option).
**Backlog:** CLAUDE.md section 9, row 51; `docs/robustness-backlog.plan.md` F3 (gaps G1 and G2).

This is an amendment, not a component. Six controls that already ship get the hint and error that
the text fields have:

- Select, Listbox, Checkbox, and Switch get `hint` and `error`.
- Slider and Multi-Thumb Slider, which already have `hint`, get `error`.

`readonly` is decided for each control that lacks it: Checkbox, Switch, Radio Group, Select,
Listbox, Slider, Multi-Thumb Slider, and File Upload. The text fields (Input, Textarea,
Spinbutton, and Combobox) already have it. No new element is added.

## Assumptions

- WCAG 2.2 AA; the last 2 versions of Chrome, Edge, Firefox, and Safari (macOS and iOS).
- Measured 2026-12-14 in Playwright's builds (Chromium 158, Firefox 159, WebKit 27.2). The scripts
  ran outside the repository. Each measurement below says which engines it covers.
- The accessibility tree is read in Chromium only, through CDP (CLAUDE.md section 5, "All
  (testing)"). Firefox's and WebKit's trees, and what screen readers speak, are Stage 9 checks.
- What each control does today was read from its code on `stage-10` (commit `03b9c4d` plus
  uncommitted docs-site changes that don't touch `src/`).
- Group-level hints and errors for a set of checkboxes or switches are out of scope. No
  checkbox-group element exists; a `<fieldset>` holds them (see Non-goals).

## Purpose

Each labeled control should explain itself and report a problem the same way, so that:

- an author learns one API (`hint`, `error`, `required`, the user-invalid rule);
- a screen reader user hears the hint and the error with the control, in the same order everywhere;
- Error Summary (row 55) can list every invalid field and take the user to each one. It reads
  each control's error message, so every form control needs one.

The text fields share this today through `FieldMixin` (`src/internal/field.ts`). Radio Group has
its own copy of the same logic (`radio-group.ts`). The six controls below have none, or only a hint.

## Current state (from code, 2026-12-14)

| Control            | `hint`                        | `error` | User-invalid rule for `aria-invalid`                                        | `readonly` | Base mixin          |
| ------------------ | ----------------------------- | ------- | --------------------------------------------------------------------------- | ---------- | ------------------- |
| Input, Textarea    | yes                           | yes     | yes (`FieldMixin`)                                                          | yes        | `TextFieldMixin`    |
| Spinbutton         | yes                           | yes     | yes                                                                         | yes        | `TextFieldMixin`    |
| Combobox           | yes                           | yes     | yes                                                                         | yes        | `TextFieldMixin`    |
| File Upload        | yes                           | yes     | yes                                                                         | no         | `FieldMixin`        |
| Radio Group        | yes                           | yes     | yes (own copy, `radio-group.ts`)                                            | no         | `FormControlMixin`  |
| Select             | no                            | no      | yes (`select.ts`, `userValidity`)                                           | no         | `FormControlMixin`  |
| Listbox            | no (listbox.spec.md K: later) | no      | yes (`listbox.ts`, `userValidity`)                                          | no         | `FormControlMixin`  |
| Checkbox           | no                            | no      | **no**: the inner native input is exposed as invalid from page load (below) | no         | `CheckedStateMixin` |
| Switch             | no                            | no      | yes (`switch.ts`, `internals.ariaInvalid`)                                  | no         | `CheckedStateMixin` |
| Slider             | yes (own description sync)    | no      | n/a (never invalid without a custom message)                                | no         | `FormControlMixin`  |
| Multi-Thumb Slider | yes (own description sync)    | no      | n/a                                                                         | no         | `FormControlMixin`  |

## Pattern link

There is no APG pattern for hints or errors. Each control keeps its own pattern:

- Checkbox: [Checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/)
- Switch: [Switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)
- Select: [Combobox, select-only](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/)
- Listbox: [Listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)
- Slider: [Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)
- Multi-Thumb Slider: [Slider (Multi-Thumb)](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/)
- Radio Group: [Radio Group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) (for `readonly` only)

The rules this amendment follows:

- ARIA 1.2: `aria-describedby`, `aria-invalid`, and `aria-readonly`. `aria-readonly` is a
  supported state on checkbox, switch (inherited from checkbox), radiogroup, listbox, combobox,
  slider, and spinbutton (ARIA 1.2's "Used in Roles" list for `aria-readonly`, read 2026-12-14). ARIA 1.2
  says a read-only element stays operable and navigation shouldn't be restricted, so a read-only
  control stays focusable. ARIA in HTML lets authors use it on any role that supports it.
- HTML-AAM: a native control isn't exposed as invalid until it is user-invalid. Chromium doesn't
  follow this for native controls (measured below).
- HTML, the `readonly` attribute: it applies only to text-like `<input>` types and `<textarea>`,
  not to checkbox, radio, range, file, or `<select>`. The measurements agree.
- WCAG 2.2: 1.3.1 (hint and error tied to the control), 3.3.1 (errors identified in text), 3.3.2
  (instructions), 4.1.2 (state exposed), 1.4.1 (an error isn't shown by color alone; `FieldMixin`
  draws an icon).
- CLAUDE.md section 6: the Labels, Hints, and Forms rules. Section 3.3: the placement rule. The
  user-invalid rule appears in section 5 ("Form-associated hosts" and "Switch").

## Native baseline (measured 2026-12-14)

| What                                                                                 | Chromium      | Firefox       | WebKit        |
| ------------------------------------------------------------------------------------ | ------------- | ------------- | ------------- |
| `readonly` on a checkbox: a click still toggles it                                   | toggles       | toggles       | toggles       |
| `readonly` on a radio: a click still checks it                                       | checks        | checks        | checks        |
| `readonly` on a range: Right Arrow still moves it (50 → 51)                          | moves         | moves         | moves         |
| `readOnly` property: checkbox, range / `<select>`                                    | `true` / none | `true` / none | `true` / none |
| `:read-only` matches checkbox, range, and `<select>` (with or without the attribute) | yes           | yes           | yes           |
| A checkbox with `readonly` is barred from validation (`willValidate`)                | `false`       | `false`       | `false`       |
| axe 4.14: `aria-readonly="true"` on a native checkbox, range, or `<select>`          | no violation  | no violation  | no violation  |
| A native `required` checkbox or `<select>` is exposed as invalid at load (CDP)       | **yes**       | not readable  | not readable  |

What this means:

- Native `readonly` does nothing on these controls except bar a checkbox from validation. Staple
  can't inherit a read-only behavior from the platform. Any `readonly` it offers is its own and
  must block every way of changing the value.
- `:read-only` can't tell a read-only control from an editable one, because it matches every one
  of them. A read-only style needs a host attribute (`:host([readonly])`), as Input has.

### Staple's controls today (Chromium, CDP)

| Control, `required` and empty | At load             | After a failed submit |
| ----------------------------- | ------------------- | --------------------- |
| `sta-switch`                  | `invalid: false`    | `invalid: true`       |
| `sta-select`                  | not invalid         | `invalid: true`       |
| `sta-listbox`                 | not invalid         | `invalid: true`       |
| `sta-checkbox`                | **`invalid: true`** | `invalid: true`       |

Checkbox is the one control that breaks the user-invalid rule. Its native input is exposed with
Chromium's own state. A required checkbox ("I agree to the terms") is read as invalid before the
user has done anything.

### A hint inside a host-role switch (Chromium, CDP)

The test used a host with `internals.role = 'switch'`, its label text in the shadow root or
slotted, a hint below it, and `ariaDescribedByElements` pointing at the hint:

| Setup                                                             | Name                      | Description         |
| ----------------------------------------------------------------- | ------------------------- | ------------------- |
| Shadow hint, no `aria-hidden`                                     | "Wi-Fi Shadow hint text"  | "Shadow hint text"  |
| Shadow hint inside an `aria-hidden` wrapper                       | "Wi-Fi"                   | "Shadow hint text"  |
| Slotted hint, no `aria-hidden`                                    | "Wi-Fi Slotted hint text" | "Slotted hint text" |
| Slotted hint inside an `aria-hidden` wrapper                      | "Wi-Fi"                   | "Slotted hint text" |
| Slotted hint, name from `ariaLabelledByElements` (the label only) | "Wi-Fi"                   | "Slotted hint text" |

A switch is named from its content, so anything rendered inside it joins its name. Either an
`aria-hidden` wrapper or naming the switch from its label element keeps the hint out of the name,
and the hint still describes the switch.

This differs from Badge's finding (CLAUDE.md section 5, Badge row). There, `aria-hidden` around a
slot didn't keep slotted text out of an enclosing button's name. The setups differ: Badge's slot
sits inside a separate element within the button. Stage 4 re-measures the built Switch.

### `aria-readonly` in Chromium's tree (CDP)

CDP reported `readonly: true` only for textboxes: a native `<input readonly>` and `role="textbox"
aria-readonly="true"`. It reported nothing for `aria-readonly="true"` on the following:

- native checkbox, range, and `<select>`;
- ARIA checkbox, switch, slider, listbox, combobox, and radiogroup;
- a host switch with `internals.ariaReadOnly`.

CDP doesn't report some states at all, as section 5 records for `aria-current`. So this doesn't
show whether Chromium passes read-only to platform APIs for these roles. Whether NVDA and
VoiceOver announce "read only" on each control is a Stage 9 check, and the riskiest open item in
this spec (Flagged risks).

## Deviations

| Deviation                                                                                                                                           | Reason                                                                                                                                                                                                                                        | Evidence                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Checkbox's inner input gets `aria-invalid="false"` until it is user-invalid, where Chromium exposes a native required checkbox as invalid from load | HTML-AAM's rule, and Staple's rule for every other form control (section 5, form-associated hosts). A control read as invalid before the user has done anything misleads.                                                                     | Measured above                  |
| `readonly` on Checkbox, Switch, Radio Group, Select, and Listbox, where native HTML ignores it (adopted in Stage 2, decision G)                     | A read-only value that stays focusable and readable is a real need (a setting the user may see but not change; a summary page before submit). `disabled` takes the control out of the Tab order, dims it, and leaves it out of the form data. | Native baseline above; ARIA 1.2 |

## Roles, states, and properties

Nothing changes a control's role. The new items:

| Item                  | Value(s)                                        | Set on                                                                                                                                                                                                                                                                                | Driven by                                                         | Requirement                                |
| --------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------ |
| Description           | hint, then error, then any tooltip              | The element that carries the control's name: Select's shadow combobox, Listbox's shadow listbox, Checkbox's inner input, Switch's host (`internals.ariaDescribedByElements`), Slider's input, both of Multi-Thumb Slider's inputs, Radio Group's shadow radiogroup (added in Stage 7) | `hint` / `hint` slot; the shown error; the description controller | WCAG 1.3.1, 3.3.2; ARIA `aria-describedby` |
| `aria-invalid`        | `true` while user-invalid, else `false`         | The same element; for Switch, `internals.ariaInvalid` only, never a host attribute (section 3.3)                                                                                                                                                                                      | The user-invalid rule (`FieldMixin.shownError`)                   | WCAG 3.3.1, 4.1.2                          |
| Invalid on the host   | `internals.ariaInvalid` mirrors the above       | Host (`ElementInternals`)                                                                                                                                                                                                                                                             | Same                                                              | Section 5, form-associated hosts           |
| `aria-readonly`       | `true` while read-only (controls that adopt it) | Checkbox's inner input; Switch's host (`internals.ariaReadOnly`); Select's shadow combobox; Listbox's shadow listbox; Radio Group's shadow `<fieldset role="radiogroup">`                                                                                                             | `readonly`                                                        | ARIA 1.2 (read 2026-12-14)                 |
| Error message element | `part="error"` with icon, hidden when empty     | Shadow root, after the hint                                                                                                                                                                                                                                                           | Shown error                                                       | WCAG 1.4.1, 3.3.1                          |

`aria-errormessage` isn't used. The error is part of the description, as in every Staple field
today. Support for `aria-errormessage` across screen readers is uneven (**verify**). Using it for
these six controls alone would make them differ from the text fields.

## Keyboard

Hint and error add no keys. `readonly` changes what the value-changing keys do on the controls
that adopt it. Each row below becomes a test in Stage 7.

| Control                    | Keys while read-only                                                                                                              | Natively provided?                   |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Checkbox                   | Space does nothing (the default is canceled); Tab moves on                                                                        | No: native `readonly` toggles anyway |
| Switch                     | Space and Enter do nothing                                                                                                        | n/a (no native switch)               |
| Radio Group                | Arrows move focus to the next radio without checking it, or do nothing (Stage 2 question 4); Space does nothing                   | No: native `readonly` checks anyway  |
| Select                     | Enter, Space, Alt + Down, and type-ahead don't open the list or change the value; Tab moves on (Stage 2 question 5)               | No                                   |
| Listbox                    | Arrows, Home, End, and type-ahead move the active option without selecting; Space, Shift + arrows, and Control + A select nothing | No                                   |
| Slider, Multi-Thumb Slider | Recommended: no `readonly` (Stage 2 question 3). If adopted, the arrows, Page keys, Home, and End change nothing                  | No: native `readonly` moves anyway   |

## Focus rules

- Hints and errors aren't focusable and never take focus. Error Summary (row 55) moves focus to
  invalid fields; this amendment doesn't.
- (Superseded for Checkbox and Switch by Stage 2 decisions B and C.) A click on a hint or an error moves no focus and changes no value. A native control described
  by text outside its `<label>` behaves the same way. This is a real risk for Switch, whose host
  toggles on any click, and for Checkbox, whose shadow `<label part="base">` toggles on a click
  anywhere inside it (Flagged risks).
- A read-only control stays in the Tab order and shows its focus ring, as a read-only Input does.
  A disabled one doesn't.
- `delegatesFocus` targets don't change: the hint and error contain nothing focusable unless an
  author slots a link. A link in a hint must not come before the control in the shadow root's
  focus order (section 5, "All (delegated focus)"), so the hint and error render after the
  control.

## Flagged risks

| Source (section 5 row or "new")           | Difficulty                                                                                                                                                                                                  | Mitigation (proposed)                                                                                                                                                                            | Status   |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| All (IDREFs)                              | A hint and an error in the shadow root describe a control in the same tree (Select, Listbox, Checkbox, Slider) or the host itself (Switch)                                                                  | Element reflection through `FieldMixin.syncDescription`, which keeps any tooltip's entry after its own                                                                                           | Stage 2  |
| Description controller                    | Setting `ariaDescribedByElements` replaces the list; Slider and Multi-Thumb Slider already sync their own hint and keep others                                                                              | One shared sync (`FieldMixin`) replaces Slider's and Multi-Thumb Slider's copies, so the order is always hint, extra, error, tooltip                                                             | Stage 2  |
| Form-associated hosts                     | Chromium exposes a form-associated host as invalid from its validity                                                                                                                                        | `internals.ariaInvalid` set to `'false'` until user-invalid, as `FieldMixin` does                                                                                                                | Carried  |
| New: Checkbox, measured                   | Chromium exposes Checkbox's native required input as invalid at load                                                                                                                                        | Checkbox adopts the user-invalid rule: the inner input gets `aria-invalid="false"` until the user toggles it or a submit fails. This is a fix even without the rest of this amendment            | Stage 2  |
| New: Switch, measured                     | A switch is named from its content, so a hint or error rendered inside its host joins the name ("Wi-Fi Shadow hint text")                                                                                   | An `aria-hidden` wrapper around the hint and error, or a name from `ariaLabelledByElements` pointing at the label part. Both measured in Chromium. Firefox and WebKit in Stage 4 and 9           | Open     |
| New: Switch, from code                    | The host toggles on any click (`switch.ts`, `handleClick`), so a click on the hint or error would toggle it                                                                                                 | Ignore clicks whose composed path passes through the hint or error part. A native checkbox described by text outside its label doesn't toggle when that text is clicked                          | Stage 2  |
| New: Switch, from code                    | Switch has presentational children (role `switch`): a hint inside it may be read as part of the control in browse mode, or not reachable by itself (**verify**)                                             | Stage 9 matrix. If a screen reader drops or repeats it, put the hint outside the switch's role (a shadow element with role `switch` instead of the host: a placement change, Stage 2 question 2) | Open     |
| New: Checkbox, from code                  | `part="base"` is the shadow `<label>` and the documented pointer target. A hint inside it would toggle the box on click and join the name                                                                   | The hint and error render outside the label. The structure question (does `base` stay the label, or become a new wrapper, which moves a public part) is Stage 2 question 1                       | Open     |
| All (inline-size containers) / layout     | Checkbox and Switch are inline (`inline-block`) with the label beside the box. A hint and error need their own lines, aligned with the label text, not the box                                              | Stage 2b (visual spec) decides alignment. Tests check the layout in a flex row, a narrow container, and right-to-left                                                                            | Stage 2b |
| New: `readonly` exposure                  | CDP doesn't show `aria-readonly` on any of these roles. Whether NVDA and VoiceOver say "read only" on a checkbox, switch, listbox, combobox, or radiogroup is unknown                                       | Stage 9 matrix, per control. If a pairing doesn't announce it, the docs say so, and the visible style and hint carry it (the docs recommend a hint such as "Set by your administrator")          | Open     |
| New: `readonly` and validation            | A native checkbox with `readonly` is barred from validation (measured); Input's `readonly` isn't validated either. A read-only control that is `required` and empty would block a submit the user can't fix | Read-only controls are barred from validation, as Input is (`validationSuppressed`). Stage 2 confirms                                                                                            | Stage 2  |
| New: `readonly` and `<fieldset disabled>` | Disabled wins over read-only natively                                                                                                                                                                       | Same: disabled hides read-only (`isDisabled` first)                                                                                                                                              | Stage 2  |
| All (reflected properties)                | A reflected property starting at `null` rewrites the author's attribute                                                                                                                                     | `error` uses `optionalString` (`''`, removed when empty); `hint` is `undefined` until set; `readonly` is a `false` boolean                                                                       | Carried  |
| All (slotted content)                     | `slotchange` fires after the first render, so a hint read from it would be missing on first paint                                                                                                           | `FieldMixin.willUpdate` reads `slot="hint"` children from the light DOM                                                                                                                          | Carried  |
| Radio Group                               | Radio Group assigns `label` and `hint` children by manual slot assignment, and has its own copy of `FieldMixin`'s logic                                                                                     | Out of scope for hint and error (it has them). It may move onto `FieldMixin` when `readonly` is added (Stage 2 question 6)                                                                       | Stage 2  |
| Toolbar                                   | A read-only control in a toolbar must keep its `toolbarItem.keeps()` answers                                                                                                                                | Read-only cancels the value change, not the key, so a toolbar sees the same keys kept. Tested in Stage 7                                                                                         | Stage 7  |
| Forced colors                             | The error's color carries no meaning in forced colors                                                                                                                                                       | The error icon and text already convey it; `FieldMixin` styles are reused                                                                                                                        | Carried  |
| CLAUDE.md                                 | Section 6's Hints rule lists the controls with a hint                                                                                                                                                       | Amended in the same change to list Select, Listbox, Checkbox, and Switch                                                                                                                         | Stage 8  |

## Non-goals

- **A checkbox or switch group.** A hint or error for a set of checkboxes ("Choose at least
  one") belongs to the `<fieldset>` that holds them. No group element is added. A group
  component would be its own backlog row with its own Stage 1. The docs show the fieldset recipe.
- **`aria-errormessage`.** The error stays in the description, as on every Staple field.
- **Showing errors on blur.** The user-invalid rule decides when a browser message shows, as it
  does today. An author's `error` shows at once.
- **New validation constraints.** Only the existing ones (`required`, custom messages) are
  covered. Slider and Multi-Thumb Slider have no native constraint, so their error comes from
  `error` or `setCustomValidity()` only.

## Stage 2 questions (to settle with the API)

1. **Checkbox structure.** `part="base"` is the shadow `<label>` today. Recommendation: keep
   `base` as the label and add `hint` and `error` as siblings after it, under a new layout wrapper
   with no part. This keeps every documented part where it is. Alternative: a new outer `base`
   with the label renamed `field`, which is cleaner but breaks the `base` contract for anyone
   styling `::part(base)`.
2. **Switch's name and the hint.** Recommendation: keep the host role and name the switch from
   its label part (`internals.ariaLabelledByElements`), plus `aria-hidden` on the hint and error
   wrappers, plus a click guard on them. Alternative: move the switch role to a shadow element,
   which is a larger change to a stable component.
3. **`readonly` on Slider and Multi-Thumb Slider.** Recommendation: not added. A read-only range
   value is what Meter (row 19) shows, and the docs point there. Alternative: add it for parity;
   APG and ARIA allow it.
4. **Read-only Radio Group arrows.** Recommendation: arrows move focus without checking, so every
   option can still be read. Alternative: arrows do nothing, which leaves the other options
   unreachable by keyboard.
5. **Read-only Select.** Recommendation: the list doesn't open, the value shows, and the control
   stays focusable. Alternative: the list opens to show the options without allowing a change.
   Viewing would be easier, but it's a combobox that opens yet can't change, which no native
   control does.
6. **Shared code.** Recommendation: the six controls move onto `FieldMixin`, given a hook for
   where `aria-invalid` goes (`internals.ariaInvalid` only, for a host-role control). Radio
   Group's copy and Slider's description sync are removed. `readonly` joins `FieldMixin` as
   opt-in, the way `TextFieldMixin` adds it today.
7. **Hint and error together.** Recommendation: show both, the hint first, as every Staple field
   does now, so the instruction stays visible while the user fixes the error. Alternative: the
   error replaces the hint while it shows. That takes less space, but the instruction disappears
   just when it is needed.
8. **File Upload `readonly`.** Recommendation: not added. Its control is a button, and ARIA has
   no read-only button. A read-only list of files is plain content.

## Spec readiness: 7/10 for Stage 1

The research is complete, and every difficulty has a mitigation or a Stage 2 question. Three
items can only be settled by people:

- the Switch structure question;
- `readonly` announcements per screen reader;
- Firefox's and WebKit's trees for the hint inside a switch.

---

# Stage 2: the API (approved 2026-12-14)

Drafted and approved 2026-12-14. It answers the eight Stage 1 questions above. Decisions B and C replace
Stage 1's recommendations for questions 1 and 2, because Radio Group already solves the same
problem (below).

## Added measurement (2026-12-14, Chromium, Firefox, WebKit)

A form-associated custom element with a `readonly` attribute is barred from validation:

- `willValidate` becomes `false`, and a form whose only invalid control is that element passes
  `checkValidity()`.
- Its value is still in the form data.
- It matches `:read-only` with or without the attribute, as native checkboxes do.

So reflecting `readonly` onto the host gives native validation behavior with no extra code, and
gives a styling hook (`:host([readonly])`) that `:read-only` can't provide.

## Decisions

- **A. Shared code.**
  - The six controls move onto `FieldMixin` (`src/internal/field.ts`), which brings the user-invalid
    rule, the error message, and the description order: hint, extra description, error, then any
    tooltip.
  - `FieldMixin` gains a hook that says where `aria-invalid` goes. The default is the described
    control, as today. Switch, a host-role control, overrides it to set `internals.ariaInvalid` only,
    never a host attribute (section 3.3).
  - Slider's and Multi-Thumb Slider's own description syncs, and Radio Group's copy of the logic,
    are removed.
  - `readonly` moves out of `TextFieldMixin` into a small `ReadOnlyMixin` in the same file. Each
    control that has `readonly` uses it, so File Upload, Slider, and Multi-Thumb Slider don't gain
    the attribute.
  - Alternative: each control keeps its own code. That gives six more copies of a rule that has
    already drifted once (Checkbox, Stage 1).
- **B. Checkbox structure** (replaces Stage 1 question 1's recommendation).
  - The hint and error render inside `part="base"`, the shadow `<label>`, under the label text, as
    Radio Group's `radio-hint` sits inside each radio's `<label>`. `base` stays the root and the
    pointer target, so no part moves.
  - The input is named by `aria-labelledby` pointing at `part="label"`, as each radio is, so the
    hint and error stay out of its name. Radio Group already tests this: "a radio's hint … is not
    part of its name".
  - A click on the hint or the error toggles the box, as a click on a radio's hint checks it, and
    as text inside any native `<label>` does. The target grows, which helps (WCAG 2.5.8).
  - Alternative: hint and error outside the label, in a new wrapper. That needs a new root part, a
    `base` that isn't the root, and a click area unlike Radio Group's.
- **C. Switch structure** (replaces Stage 1 question 2's recommendation).
  - The host keeps the `switch` role. The hint and error render inside `part="base"`, under the
    label, as in Checkbox.
  - The switch is named by `internals.ariaLabelledByElements` pointing at `part="label"`. Measured
    in Chromium: the name is the label only, and the hint describes the switch. No `aria-hidden`
    wrapper is needed.
  - A click on the hint or the error toggles the switch, as in Checkbox (decision B).
  - Firefox's and WebKit's trees are checked in Stage 4. Stage 9 checks whether a screen reader
    reads the hint twice or not at all inside the switch's presentational children. If one does,
    an amendment moves the role to a shadow element.
  - Alternative: move the role now, which changes a component already in use, before any evidence
    that this is needed.
- **D. Hint and error together** (question 7). Both show, the hint first, then the error. The
  error doesn't replace the hint. This is the order every Staple field uses.
- **E. Checkbox follows the user-invalid rule.** The inner input gets `aria-invalid="false"` until
  the user toggles the box or a submit fails, then `true` while it is invalid. Today Chromium reads
  a required checkbox as invalid at page load. This fix ships with the amendment, and Stage 7 tests
  it on its own.
- **F. Which controls get `readonly`** (questions 3 and 8).
  - Yes: Checkbox, Switch, Radio Group, Select, and Listbox.
  - No: Slider and Multi-Thumb Slider, whose docs point to Meter for a value that can't change; and
    File Upload, whose control is a button with no read-only state in ARIA.
  - Input, Textarea, Spinbutton, and Combobox keep the `readonly` they have.
- **G. What `readonly` does, on every control that has it.**
  - The property and attribute are named as natively and reflect (native `readonly` reflects; the
    host attribute is the validation and styling hook).
  - The control stays focusable and in the Tab order, its value is submitted, and it is barred from
    validation (measured above; Input does the same).
  - Every user action that would change the value does nothing. Code can still change it, as code
    can set a read-only input's `value`.
  - It fires no events, since nothing changed. Form reset and restore work as usual.
  - `aria-readonly="true"` goes on the element that carries the role, or on
    `internals.ariaReadOnly` for Switch.
  - `disabled`, including a disabled `<fieldset>`, wins: while disabled, read-only has no effect
    and isn't exposed.
- **H. Read-only Select** (question 5).
  - The list doesn't open: not from a click, the keys, or `show()` and `open = true` in code. Like
    disabled, `open` stays `false`.
  - Type-ahead doesn't change the value. The value stays visible and the combobox stays focusable.
  - Alternative: the list opens but can't change the value.
- **I. Read-only Radio Group** (question 4).
  - Arrows move focus to the next radio without checking it, which is the path Radio Group's
    toolbar mode already takes. Space and clicks check nothing.
  - Enter still clicks the form's default button, as it does today.
  - Alternative: arrows do nothing, which leaves the other options unreadable by keyboard.
- **J. Read-only Listbox.**
  - Arrows, Home, End, and type-ahead move the active option without selecting it, even in
    automatic single selection.
  - Space, Shift with arrows, Control + A, and clicks select nothing. The selected options stay
    marked.
- **K. Tokens** (values confirmed in Stage 2b).
  - Each new part gets the color tokens the text fields have.
  - A drawn edge that shows an error gets an `-invalid` token.
  - A read-only look gets a `-readonly` token falling back to `--sta-color-surface-raised`, as
    Input's does.
  - Hint and error text is drawn as the text fields draw it. Whether these parts read the type-role
    tokens of section 4 is decided in Stage 2b for all fields at once.
- **L. CLAUDE.md.** These changes land in the same pull request as the build:
  - section 6's Hints rule lists Select, Listbox, Checkbox, and Switch, and says every control
    with a hint also has `error`;
  - section 6 gets a sentence on `readonly`;
  - section 5 gains the Checkbox invalid-at-load row.

## Semantics placement decision

Nothing moves between branches.

| Control            | Branch                           | Hint and error                                                                        | Name                                                       |
| ------------------ | -------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Checkbox           | Native in the shadow root        | Inside the shadow `<label>`; they describe the input by element reflection            | `aria-labelledby` → `part="label"` (new; same text as now) |
| Switch             | Host role via `ElementInternals` | Inside the shadow root; they describe the host by `internals.ariaDescribedByElements` | `internals.ariaLabelledByElements` → `part="label"` (new)  |
| Select             | Composite in the shadow root     | After the combobox; they describe the shadow combobox                                 | Unchanged (`aria-labelledby` → the shadow `<label>`)       |
| Listbox            | Composite in the shadow root     | After the listbox; they describe the shadow listbox                                   | Unchanged                                                  |
| Slider             | Native in the shadow root        | Error after the hint; both describe the input                                         | Unchanged                                                  |
| Multi-Thumb Slider | Native in the shadow root        | Error after the hint; both describe both inputs; `aria-invalid` on both               | Unchanged                                                  |

Cross-tree relationships: none new. Every reference stays inside one shadow root, except a
tooltip's, which the description controller already handles from an ancestor tree.

## API

Only additions are listed. Each control's existing API is unchanged.

### Properties and attributes

| Property   | Attribute  | Type                  | Default     | Reflects | Added to                                       | Native equivalent                | Description                                                                                        |
| ---------- | ---------- | --------------------- | ----------- | -------- | ---------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------- |
| `hint`     | `hint`     | `string \| undefined` | `undefined` | No       | Select, Listbox, Checkbox, Switch              | none                             | The hint as plain text; the `hint` slot wins over it. Describes the control                        |
| `error`    | `error`    | `string`              | `''`        | Yes      | all six                                        | none                             | An author's error message: shown, read with the control, and the form won't submit while it is set |
| `readOnly` | `readonly` | `boolean`             | `false`     | Yes      | Checkbox, Switch, Radio Group, Select, Listbox | `readOnly` (on text inputs only) | Focusable and submitted; the user can't change it; not validated                                   |

`hint` and `error` use the existing declarations in `FieldMixin` (`optionalString` for `error`, so
an empty value removes the attribute).

### Methods

None added. `setCustomValidity(message)` keeps the rule `FieldMixin` already has: the `error`
attribute wins over it.

### Events

None added. Read-only controls fire nothing, because nothing changes.

### Slots

| Slot   | Added to                          | Expected content                                        | Fallback                    | Empty behavior       |
| ------ | --------------------------------- | ------------------------------------------------------- | --------------------------- | -------------------- |
| `hint` | Select, Listbox, Checkbox, Switch | Instructions or context, for markup (a link is allowed) | The `hint` attribute's text | Not rendered, no gap |

The error has no slot. It's plain text from `error`, `setCustomValidity()`, or the browser's
message, as on every Staple field.

### Parts

| Part         | Added to                          | Element                                               | Description                                               |
| ------------ | --------------------------------- | ----------------------------------------------------- | --------------------------------------------------------- |
| `hint`       | Select, Listbox, Checkbox, Switch | `<div>` (Checkbox, Switch: `<span>` inside the label) | The hint, around the `hint` slot                          |
| `error`      | all six                           | `<div>` (Checkbox, Switch: `<span>`)                  | The error with its icon; hidden while there is no error   |
| `error-icon` | all six                           | `<span aria-hidden="true">`                           | The error's icon, so the error isn't shown by color alone |

### Custom states and host selectors

| Selector                      | Added to                                                                                  | When it matches   |
| ----------------------------- | ----------------------------------------------------------------------------------------- | ----------------- |
| `:host(:state(user-invalid))` | all six (Select, Listbox, Switch gain the state; they track it today without exposing it) | An error is shown |
| `:host([readonly])`           | Checkbox, Switch, Radio Group, Select, Listbox                                            | Read-only         |

### Tokens

All values are confirmed in Stage 2b. The names follow the text fields' tokens.

| Component token                     | Semantic fallback            | Added to                                                  | Used for                           |
| ----------------------------------- | ---------------------------- | --------------------------------------------------------- | ---------------------------------- |
| `--sta-<name>-hint-fg`              | `--sta-color-text-subtle`    | Select, Listbox, Checkbox, Switch                         | Hint text                          |
| `--sta-<name>-error-fg`             | `--sta-color-danger-icon`    | all six (Multi-Thumb Slider falls back to Slider's first) | Error text and icon                |
| `--sta-<name>-border-color-invalid` | `--sta-color-danger-border`  | Select, Listbox, Checkbox, Switch                         | The control's edge while invalid   |
| `--sta-<name>-bg-readonly`          | `--sta-color-surface-raised` | Checkbox, Switch, Radio Group, Select, Listbox            | The control's fill while read-only |

In forced colors, the error and hint are `CanvasText`. The invalid edge stays a system color, and
the icon and text carry the meaning (as on Input).

### Form behavior

- **Validity.** Unchanged constraints, plus the `error` attribute, which sets a custom error.
  Slider and Multi-Thumb Slider can now be invalid, but only through `error` or
  `setCustomValidity()`.
- **User-invalid rule.** The error and `aria-invalid` show after the user commits a change or a
  submit fails, through `FieldMixin` on all six (decision E fixes Checkbox).
- **Read-only.** The value is submitted and the control is barred from validation (decision G).
  Reset and restore change the value as usual.
- **`formDisabledCallback`.** Unchanged, as Lit's rule in section 5. Disabled wins over read-only.

## Keyboard

Read-only only. Hint and error add no keys. Each row becomes a test.

| Control     | Key                                           | Read-only action                                         |
| ----------- | --------------------------------------------- | -------------------------------------------------------- |
| Checkbox    | Space                                         | Nothing (the click is canceled, so the box doesn't flip) |
| Switch      | Space, Enter                                  | Nothing                                                  |
| Radio Group | Arrows                                        | Move focus to the next radio without checking it         |
| Radio Group | Space                                         | Nothing                                                  |
| Select      | Enter, Space, Alt + Down, Up, Down, Home, End | Nothing: the list stays closed                           |
| Select      | Printable characters                          | Nothing (no type-ahead selection)                        |
| Listbox     | Arrows, Home, End, type-ahead                 | Move the active option; nothing is selected              |
| Listbox     | Space, Shift + arrows, Control + A            | Nothing                                                  |
| All         | Tab, Shift + Tab                              | As usual: a read-only control is a Tab stop              |

A key that does nothing while read-only still counts as the control's key for Toolbar
(`toolbarItem.keeps()` answers don't change), so a read-only control in a toolbar doesn't hand its
keys to the toolbar.

## Lifecycle and reactivity

- `hint` and `error`: as in `FieldMixin`. `slot="hint"` children are read in `willUpdate`,
  `slotchange` only requests an update, and the description and `aria-invalid` sync in `updated`.
- `readonly`: a change re-renders. Removing it while the user has focus leaves focus where it is.
- Nothing new on connect or disconnect. No observers, timers, or window listeners are added.

## Browser support and progressive enhancement

- Every feature used is already in use: `ElementInternals` role, `ariaReadOnly`,
  `ariaLabelledByElements`, `ariaDescribedByElements`, `ariaInvalid`, and custom states.
- Before definition: an undefined element shows its light-DOM text, a slotted hint included, as
  today. The `sta-defined` utility hides it if the page wants.

## Considered and left out

| Feature                                                | Why not                                                                                                                             |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| An `error` slot                                        | No Staple field has one: the message is plain text so the browser's own message and `setCustomValidity()` can fill the same element |
| `aria-errormessage`                                    | The error is part of the description on every Staple field; changing one family of controls alone would make them inconsistent      |
| `readonly` on Slider and Multi-Thumb Slider            | A value nobody can change is what Meter shows; the docs say so (decision F)                                                         |
| `readonly` on File Upload                              | Its control is a button; ARIA has no read-only button                                                                               |
| A checkbox or switch group with its own hint and error | Out of scope (Non-goals): a `<fieldset>` and its legend do this; a group element would be its own backlog row                       |
| The error replacing the hint                           | The instruction would disappear while the user is fixing the error (decision D)                                                     |
| A `warning` message alongside `error`                  | Not asked for, and a warning that doesn't block submission is a hint with a tone, which a slotted hint can already carry            |

## Open questions for the reviewer

1. **Clicking a checkbox's or switch's hint toggles it** (decisions B and C). Recommendation: yes,
   as a radio's hint already checks its radio. Alternative: hint and error outside the label, with
   a new root part.
2. **`readonly` controls** (decision F). Recommendation: Checkbox, Switch, Radio Group, Select,
   and Listbox. Alternative: also Slider and Multi-Thumb Slider, for parity with ARIA.
3. **Read-only Select doesn't open** (decision H). Recommendation: it stays closed. Alternative:
   it opens to show the options and changes nothing.
4. **Read-only Radio Group arrows move focus without checking** (decision I). Recommendation: yes.
   Alternative: the arrows do nothing.
5. **Stage 2b.** Hint, error, and read-only are new visible states on five controls.
   Recommendation: a visual spec for all six on one Figma page ("Field parity – spec mockup").
   Alternative: one per control, which repeats the same drawing six times.

## Spec readiness: 8/10

Every Stage 1 question has a decision, and the API reuses names that already ship. Two items rest
on later evidence:

- Switch's hint inside its role (Stage 4 trees, Stage 9 screen readers);
- whether `readonly` is announced (Stage 9).

## Stage 3 results (2026-12-14)

The scaffold changes structure only; no behavior changes until Stage 4.

- `src/internal/field.ts` gains `ReadOnlyMixin` (`readonly`, reflected, and read-only added to
  `validationSuppressed`) and the `applyInvalid()` hook (decision A). `TextFieldMixin` now takes
  `readonly` from `ReadOnlyMixin`; its API is unchanged.
- Select, Listbox, Checkbox, Switch, and Radio Group extend `ReadOnlyMixin(FieldMixin(…))`; Slider
  and Multi-Thumb Slider extend `FieldMixin(…)`. Each control's own copies of `hide-label`,
  `hint`, `error`, `setCustomValidity()`, the user-invalid flag and its `invalid` listener, and
  the slot-content flags are removed in favor of the mixin's. Select's options slot handler is
  renamed (`handleOptionsSlotChange`), since the mixin's `handleSlotChange` now serves the label
  slot. Switch overrides `applyInvalid()` to set only `internals.ariaInvalid`.
- `describedControl` stays at the mixin's default (`null`) for all six, so the mixin's error,
  `aria-invalid`, and description sync don't run yet; each control keeps its current sync until
  Stage 4 points `describedControl` at its role element and removes it.
- `required`, which `FieldMixin` declares, does nothing on Slider and Multi-Thumb Slider and is
  left out of their docs with `@omit required`.
- JSDoc: `@attr` for `hint`, `error`, and `readonly` (where it applies). The `hint` slot and the
  `hint`, `error`, and `error-icon` parts are documented when they render (Stages 4 and 6).
- Tests: one "field parity: API" block per control (defaults; attributes read; `error` and
  `readonly` reflect, `hint` doesn't). The 13 affected test files (the six controls, Radio Group,
  the four text fields, File Upload, Toolbar) pass in Chromium, Firefox, and WebKit; `tsc`, lint,
  the manifest, and `check:types` pass.

## Stage 4 results (2026-12-14)

**Built.**

- `FieldMixin` gains `describedControls` (default: the described control; Multi-Thumb Slider
  returns both thumbs), `readDescription()` / `writeDescription()` (element reflection by
  default), and `renderError(inline)` (a `<span>` for an error inside a `<label>`).
  `ReadOnlyMixin` sets `aria-readonly` through `applyReadOnly()`, not while disabled; the text
  fields override it to do nothing (their native `readonly` says it).
- Each control points `describedControl` at its role element and renders `[part="hint"]` and
  the error. Their own invalid and description code is removed: Select's and Listbox's
  `aria-invalid`, Slider's and Multi-Thumb Slider's hint sync, Radio Group's error, invalid, and
  description block, and Switch's `ariaInvalid` line.
- Checkbox: the hint and error inside `base`, after the label text; the input named by
  `aria-labelledby="label"`; a user toggle sets the user-invalid flag (decision E).
- Switch: `internals.ariaLabelledByElements` → the label part; the description, `ariaInvalid`,
  and `ariaReadOnly` through its internals (decision C). No `aria-*` attribute on the host.
- Radio Group keeps its description as plain IDs (`aria-describedby="hint error"` on the
  radiogroup, all in one shadow root), through `readDescription()` / `writeDescription()`, and
  still sets `aria-invalid` on each radio.
- Slider and Multi-Thumb Slider set the user-invalid flag on a committed `change`.

**Changed behavior.** Select and Listbox now write `aria-invalid="false"` on the combobox and the
listbox before the user acts, as every other Staple field does, where they left it off. Both are
read as "not invalid". Four existing assertions were updated.

**Chromium's tree (CDP, 2026-12-14, Chromium 158).** All seven controls with a hint, an error
(from `error`), and, where they have it, `readonly`:

| Role       | Name                         | Description                               | Invalid |
| ---------- | ---------------------------- | ----------------------------------------- | ------- |
| checkbox   | Agree                        | Read them first.                          | false   |
| switch     | Alerts                       | Sent when an order ships. Turn on alerts. | true    |
| combobox   | Speed                        | Express at checkout. Choose one.          | true    |
| listbox    | Toppings                     | Any you like. Choose one.                 | true    |
| slider     | Volume                       | Quiet to loud. Choose 80 or lower.        | true    |
| slider × 2 | Price Minimum, Price Maximum | Before taxes. No rooms. (each)            | true    |
| radiogroup | Plan                         | Change it later. Pick one.                | true    |

The required checkbox is no longer invalid at load (decision E). The hint and error stay out of
every name. Chromium's tree has no read-only field for these roles (as Stage 1 measured), so
`aria-readonly` is asserted in the DOM and in Switch's internals, and its announcement is a
Stage 9 check.

**New difficulty (WebKit, measured 2026-12-14).** WebKit's getters for internals' element
references (`ariaLabelledByElements`, `ariaDescribedByElements`) leave out elements in the host's
own shadow root: they return `[]` where Chromium and Firefox return the element. A shadow element's
own references to the same tree are returned in all three. So Switch's name and description in
Safari can't be read from script. The tests expect what each engine's getter returns, so a WebKit
change is noticed. Stage 9 checks VoiceOver with Safari; if the name or description is wrong
there, decision C's alternative (the role on a shadow element) applies. Recorded in CLAUDE.md
section 5 (Switch, name and description).

**From code, not yet measured.** A `<sta-tooltip>` on a switch sets the host's own
`ariaDescribedByElements`, which overrides the internals' description, so the hint and error
would not be read while a tooltip describes the switch. Stage 9 checks it with a screen reader.

**Flagged risks, updated.** One sync (all IDREF and description rows): done. Checkbox invalid at
load: fixed. Switch name: done in Chromium; WebKit above. The click rows: superseded by decisions
B and C (a click on the hint toggles, tested). Radio Group: moved onto `FieldMixin`.

**Tests.** Per control, a "field parity: semantics" block: description order and the hint slot,
`aria-invalid` and `:state(user-invalid)`, the error and its `aria-hidden` icon, `aria-readonly`
and disabled winning over it, and axe with a hint and an error and read-only with a hint.
Checkbox adds its name, the invalid-at-load fix, a user toggle, and a click on the hint; Switch
its name, no host `aria-*` attributes, and a click on the hint; Multi-Thumb Slider both thumbs.
The 13 affected files pass in Chromium (1173), Firefox (1171, 2 drag tests skipped as
documented), and WebKit (1173). File Upload's user-invalid color test read the old color in
WebKit under full-run load: its helper turned motion off after the first render, so a state set
in that render started a transition; the helper now turns motion off before rendering.

## Stage 5 results (2026-12-14)

**Built.** Read-only blocks every user change and leaves movement alone (decisions G–J):

- Checkbox: a capture `click` listener on the host cancels any click whose target is the inner
  input (a pointer, Space, the label, hint, or error, or a click forwarded from the host), as a
  canceled click on a native checkbox. Nothing flips and no `input` or `change` fires.
- Switch: `handleClick` returns early while read-only. Space and Enter still cancel their
  defaults, so the page doesn't scroll.
- Radio Group: the plain arrows focus the next enabled radio without clicking it (the toolbar
  path, decision I). A capture `click` listener cancels clicks on a radio, so Space, pointers,
  labels, and `click()` check nothing. Modified arrows are canceled while read-only, since WebKit
  moves and checks with them natively. Enter still clicks the form's default button.
- Select: a `cannotOpen` getter (disabled or read-only) guards `show()`, `toggle()`, `open = true`
  (closed again in `willUpdate`, without events), the trigger click, and `openAt()`. The closed
  select's keys (Enter, Space, the arrows, Home, End) are canceled and do nothing; type-ahead
  does nothing.
- Listbox: the arrows, Page keys, Home, End, and type-ahead move the active option and never
  select, even in automatic single selection. Space, Shift with the arrows, Control or Command +
  Shift + Home / End, Control or Command + A, and manual Enter select nothing; their defaults are
  still canceled. A click makes the option active without selecting it.

**Tests.** One per row of the Keyboard table, with real key events: Checkbox Space; Switch Space
and Enter (default still canceled); Radio Group each arrow, Space, modified arrows, and clicks;
Select each closed key, type-ahead, the click, and `show()` / `toggle()` / `open`, plus becoming
read-only while open; Listbox each movement key (active moves, selection unchanged) and each
selection key in multiple mode, and a click. The All row (Tab) is checked per control as parity:
Tab from a text field reaches the read-only control exactly as it reaches an editable one in the
same engine (Safari's defaults leave some native controls out of the Tab order). The 13 affected
files pass in Chromium (1210), Firefox (1208, 2 drag tests skipped as documented), and WebKit
(1210).

**Left for Stage 7.** Toolbar's `keeps()` answers for a read-only control (flagged risks,
Toolbar).

## Stage 6 results (2026-12-14)

**Built.**

- `src/internal/field.styles.ts` (`fieldMessageStyles`): the hint, error, and error-icon rules
  for the six non-text controls, matching the text fields'. Each component sets
  `--_sta-field-hint-fg` and `--_sta-field-error-fg` from its own `--sta-<name>-hint-fg` and
  `--sta-<name>-error-fg`. Radio Group keeps its own error rules.
- Checkbox and Switch: the label is a grid with `hint` and `error` rows in the label column.
- User-invalid: a `--sta-<name>-border-color-invalid` edge on the box, track, trigger, or list. It
  is drawn after the checked, hover, and read-only rules.
- Read-only, never while disabled:
  - a `--sta-<name>-bg-readonly` fill;
  - `--sta-<name>-bg-checked-readonly` on a checked box, on switch, or checked radio, with a surface
    mark (the existing indicator and thumb tokens, falling back to `--sta-color-surface`);
  - no hover change and the default cursor;
  - Select's chevron hidden.
- Forced colors: hint and error `CanvasText`, invalid edge `CanvasText`, read-only fill `Canvas`.
  A read-only Switch that is on keeps `Highlight`. Checked edges keep `ButtonText`. Read-only
  isn't visible there (open item 4).
- No raw values; every new value is a token with a semantic fallback, documented with
  `@cssprop`. Nothing new moves, so reduced motion needs no change.

**Checked by eye** (Chromium, every state): light, dark, right-to-left, 320px (wraps, no
sideways scrolling, which also covers 200% zoom), and forced colors. They match the visual spec.

**Tests** (a "field parity: styling" block per control, light and dark where colors differ):

- hint color, contrast, and type size;
- error color, contrast, icon size, and its place at inline-start in right-to-left;
- each token overriding its part;
- forced colors;
- wrapping at 200px;
- the invalid edge and its contrast;
- the read-only fill and edge contrast, disabled winning, and no hover change;
- the read-only checked fill and mark contrast;
- Checkbox and Switch hint and error aligned with the label text in both directions;
- Select's hidden chevron;
- Listbox's selection kept while read-only.

The 13 affected files pass in Chromium (1320), Firefox (1318, 2 drag tests skipped as
documented), and WebKit (1320).

**Found.**

- The sliders' hint wasn't set to `CanvasText` in forced colors. WebKit's emulation kept
  `text-subtle`. Fixed by adding `--sta-slider-hint-fg` and `--sta-multi-thumb-slider-hint-fg` to
  their forced-colors blocks.
- Radio Group's error icon is 18px, sized with its radios, where the others are 16px. It is kept
  as before (visual spec, section 3: "Existing").
- In forced colors, Chromium draws its text backplate over a selected Listbox option, hiding its
  text. This was there before this amendment and is already a Stage 9 check in CLAUDE.md
  section 5 (Forced colors).

## Stage 7 results (2026-12-14)

**Row-to-test map.** Every row of the role/state and keyboard tables has at least one test in each
control's file (the "field parity" blocks) or in `toolbar.test.ts`:

| Row                         | Tests                                                                                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Description                 | "Description: the hint, then the error"; "The hint slot wins"; "Description with a tooltip" (Switch: "with a tooltip"); Multi-Thumb "both thumbs" |
| `aria-invalid`              | "Invalid: false until there is an error"; Checkbox "invalid at load"; "custom validity … a form reset"                                            |
| Invalid on the host         | "Invalid on the host: internals.ariaInvalid mirrors the role element"; Switch's internals in "Invalid"                                            |
| `aria-readonly`             | "Read-only: aria-readonly on the role element; none while disabled"                                                                               |
| Error message element       | "The error is shown with its icon"; styling "error: …"; "an error from the attribute wins … and stays after a reset"                              |
| Keyboard, per control       | Stage 5's "read-only keys and clicks" blocks, one test per key row                                                                                |
| Keyboard, All (Tab)         | "Tab, Shift + Tab: … a Tab stop exactly as an editable one"                                                                                       |
| Toolbar (`keeps()` answers) | `toolbar.test.ts`, "with read-only controls (field parity)": Right through each, Space and Enter change nothing, Select keeps Home and End        |

**Added in Stage 7.**

- Forms:
  - custom validity shown after a failed check, and cleared from view by a form reset;
  - an `error` attribute wins over the browser's message and stays after a reset;
  - a read-only value is submitted;
  - a read-only control is barred from validation (`required` with no value is valid and fires
    no `invalid`; editable again, it does).
- Events: code changes to `hint`, `error`, and `readonly` fire nothing.
- axe: read-only with a value, read-only while disabled, and the dark theme with a hint and a
  shown error.

**Found and fixed.**

- Slider and Multi-Thumb Slider overrode `formResetCallback()` without calling `FieldMixin`'s, so
  a reset left a shown error up. Both now call `super`.
- A tooltip on a Switch replaced its hint and error. Chromium's tree read only "Tip for switch"
  (the flagged risk, now measured). The description controller has a package-internal
  `descriptionSink` hook. Switch implements it, so the tooltip joins its internals' list after
  the hint and error. Chromium now reads all three. Switch keeps the list it wrote, since WebKit's
  getter leaves out shadow-root elements. CLAUDE.md section 5 (Switch, name and description) is
  updated.

**Found, then fixed here (approved in chat, 2026-12-14: "Yes, fix it here").** A tooltip on a
Radio Group described the host, which has no role, so Chromium didn't read it on the radiogroup.
This was there before this amendment. Radio Group now describes its radiogroup by element
reflection, as the other fields do (Stage 4's ID strings are gone), and has an `[ariaTarget]()`
hook returning the radiogroup. Chromium reads "Change it later. Pick one. Tip for group". A test
checks the order (hint, error, tooltip), that it holds through a later update, and that removing
the tooltip removes only its entry. The radios' own hints keep their ID references.

**Runs.**

- The 18 files that use the changed code pass in Chromium (1746), Firefox (1744, 2 skipped), and
  WebKit (1746).
- The full suite passes in Chromium and WebKit. In Firefox one Command Palette focus test failed
  under full-run load and passes alone in all three engines (twice). Command Palette is
  unchanged.

## Stage 8 results (2026-12-14)

- **JSDoc and manifest.** Every added attribute (`hint`, `error`, `readonly`), the `hint` slot,
  the `hint`, `error`, and `error-icon` parts, and every added token is in `custom-elements.json`
  for each control (checked by script). Two `error-icon` part descriptions (Radio Group,
  Multi-Thumb Slider) had the token-fallback paragraph appended to them; it moved to the class
  description.
- **Docs pages.** Checkbox, Switch, Select, and Listbox gained "A hint", "Errors", and
  "Read-only" examples; Radio Group (which had hint and error) gained "Read-only"; Slider and
  Multi-Thumb Slider gained "Errors". Each API section lists the new attributes, slot, parts,
  and tokens, and each Accessibility notes section says when the error shows, that a tooltip is
  read after the hint and error, and what read-only does. The read-only note says whether a
  screen reader says "read only" varies and recommends a hint that says why (the open
  `readonly` exposure risk, Stage 9). Stale text was corrected: Checkbox's "descriptions are not
  supported yet", and Switch's validation note. Switch's notes now say an author's
  `aria-describedby` on the element replaces the hint and error.
- **CLAUDE.md (decision L).** Section 6's Hints rule lists the controls with a hint and says each
  has `error`; a new Read-only rule. Section 5's rows were added in Stages 4 and 7.
- **Docs build.** `npm run docs:build` passes. On the built site, every new example renders with
  its hint, error, or read-only state (checked by script on all seven pages, and by eye on
  Checkbox's).
- The overlay motion tokens added on 2026-12-14 are listed on the Tooltip, Menubar, and Combobox
  pages too.

## Stage 10 pre-review (2026-12-14)

Run at the owner's request while Stage 9's manual passes are open, so Stage 10 itself hasn't
started. CLAUDE.md section 8:

| Item                                                                | Result                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Spec links the APG pattern; deviations listed with reasons          | Pass: each control's pattern is linked; two deviations (Checkbox's `aria-invalid` before interaction; `readonly` where native HTML ignores it). The second row said "if Stage 2 adopts it"; corrected to the five controls decision G adopted                |
| Visual spec approved; styles match it                               | Pass: `field-parity.visual.md` approved (Stage 2b); Stage 6 screenshots matched it in light, dark, right to left at 320px, and forced colors                                                                                                                 |
| Semantics follow the placement rule; no unnecessary ARIA            | Pass: no `role` or `aria-*` written on a host (checked in the diff); Switch through internals; Radio Group's description by element reflection (Stage 7). A tooltip on an undefined Staple trigger used to write `aria-describedby` on its host; fixed below |
| Every APG key implemented and tested                                | Pass: read-only keys per control (Stage 5); Toolbar's kept keys (Stage 7)                                                                                                                                                                                    |
| Focus visible, never lost, restored where required                  | Pass: read-only controls stay Tab stops (tested); nothing new moves focus                                                                                                                                                                                    |
| axe passes for every state in Chromium, Firefox, WebKit             | Pass: every state and theme (Stage 7 tests); the test page in light, dark, and right to left (Stage 9 pre-pass)                                                                                                                                              |
| Screen reader results recorded for the full matrix                  | **Open**: Stage 9's tables await a tester                                                                                                                                                                                                                    |
| Only tokens in styles; parts documented; forced colors, RTL, motion | Pass: no raw values or physical properties in the changed styles (checked in the diff); parts and tokens documented (Stage 8). Forced colors: a checked checkbox lost its edge while hovered; fixed below                                                    |
| Works in plain HTML; form behavior                                  | Pass: the test page uses no framework; form tests per control (Stage 7). Setting `readOnly` from code didn't change validity until the next render; fixed below                                                                                              |
| JSDoc complete; manifest regenerated; docs examples                 | Pass: Stage 8                                                                                                                                                                                                                                                |
| No breaking change without a changelog entry                        | **Fixed**: there were no changesets. Added `.changeset/field-parity.md` (minor), `overlay-motion.md` (minor), and `tooltip-layout.md` (patch). No public API removed or renamed                                                                              |
| Section 5 updated                                                   | Pass: Checkbox (invalid at load), Switch (name and description, and the tooltip hook), Tooltip (layout and closing fade), Radio Group (Firefox's console note)                                                                                               |

**Found by an independent review of the diff, and fixed,** each with a test that failed before
the fix:

- `readOnly` set from code reached the attribute only at the next render, but the browser bars
  a host from validation by the attribute: `el.readOnly = true; form.requestSubmit()` in one task
  still validated (and, the other way, `checkValidity()` passed an invalid control). `ReadOnlyMixin`
  now writes the attribute in the property's setter.
- A tooltip linked to a Staple trigger that wasn't defined yet (the tooltip's module loaded first)
  found none of the trigger's hooks, described the host for good, and wrote `aria-describedby` on
  it. A switch defined later then lost its hint and error. Tooltip now waits for a `sta-` trigger's
  definition before linking.
- Forced colors: the checked hover rule outranked the rule that keeps a checked or indeterminate
  checkbox's edge, so the edge turned Canvas on Canvas while hovered, editable or read-only. The
  edge rule now covers the hovered box. (Older than this amendment for the editable box.)

**Checks.** `npm run ci:local` (CI's steps in CI's Linux browsers) passed every step: typecheck,
lint, the full suite in Chromium, Firefox, and WebKit, build, the manifest check, the CDN files,
and the framework typings; `npm run check:package` passed. Found on the way, in CI's image:

- The new motion tests read the settled state after `animation.finished`, which resolved mid-fade
  in Linux WebKit. They now wait for the settled values.
- Command Palette's typing tests failed in Firefox in 3 of 6 full runs (not when run alone): keys
  were typed before the field had focus, as Firefox throttles animation frames in background tabs
  and the helper waited on one. The helper now waits for the focus itself; the next three full
  runs passed it. Drawer tests failed in Firefox once each in full runs both on this tree and on
  the last commit (`03b9c4d`, 1 of 3 runs): an older intermittent failure, not from this work.

What Stage 10 still needs: Stage 9's screen reader and browser tables filled in, any defects they
find fixed or logged, and the reviewer's approval.

## Screen reader results

<!-- Stage 9, CLAUDE.md 3.7. Steps and expected results written 2026-12-14 by the build agent,
which cannot run screen readers. Every "Actual" and "Result" cell is for the human tester. -->

### Test page

1. `npm install && npm run build`.
2. `demos/field-parity-example.html`: one section per control, each with an `<h2>` ("Example:
   checkbox"), then "Example: required, then submit" (a form with every control `required`,
   "Book" and "Reset") and "Example: overlays (fade in and out)". "Start here" and "End here"
   fields give Tab fixed ends; Theme and Direction menus switch light and dark, and left to right
   and right to left.
3. Automated pre-pass on that page, 2026-12-14, in Playwright's Chromium, Firefox, and WebKit (see
   "Cross-browser results").
4. `python3 -m http.server 8000` from the repository root; open
   `http://localhost:8000/demos/field-parity-example.html` (on iOS, the computer's LAN address).
5. Reload before each pairing.

### How to read "Expected"

"Must convey" lists what the screen reader has to say when focus lands on the control, in that
order: name, role, value or state, then the description (hint, then error, then a tooltip). Record
exactly what is spoken. A row fails when the hint, error, or tooltip is missing, read twice, read
as part of the name, or read in the wrong order; when a control is read as invalid before the
user did anything (F18); or when a read-only control changes.

The open risk for every read-only row (F3, F6, F9, F13, F15) is whether "read only" is said at all:
Chromium's tree doesn't show `aria-readonly` on these roles. A row passes either way; record what
is said. If no pairing says it for a control, its docs already recommend a hint saying why it
can't change (`field-parity.spec.md`, Flagged risks, "`readonly` exposure").

### Scenarios (same for every pairing)

| #   | Element (example)                                                                            | Must convey                                                                                                                                                                                                                     |
| --- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | Checkbox "Email me updates"                                                                  | Name, checkbox, not checked, then "About once a month."                                                                                                                                                                         |
| F2  | Checkbox "I accept the terms"                                                                | Name, checkbox, not checked, invalid (or "invalid entry"), then "Accept the terms to continue."                                                                                                                                 |
| F3  | Checkbox "Back up every night"; press Space                                                  | Name, checkbox, checked, "Set by your administrator."; record whether "read only" is said. Space changes nothing and says nothing new                                                                                           |
| F4  | Checkbox "Share my reviews"                                                                  | Hint "Only your name is shown.", then the tooltip "Reviews appear on product pages."                                                                                                                                            |
| F5  | Switch "Shipping alerts"                                                                     | Name, switch, off, invalid, then "Sent when an order ships. Turn on alerts to track orders." (the main Safari risk: the hint and error reach the switch through `ElementInternals` references WebKit can't be read from script) |
| F6  | Switch "Sync across devices"; press Space, then Enter                                        | Name, switch, on, "Managed by your organization."; record whether "read only" is said. Nothing changes                                                                                                                          |
| F7  | Switch "Dark mode"                                                                           | Name, switch, off, then "Follows your system until you change it.", then the tooltip "Easier on the eyes at night." (Safari risk, as F5)                                                                                        |
| F8  | Radio group "Room": Tab into it                                                              | Group "Room", invalid, "Prices are per night. That room was just booked.", then the checked radio "Double"                                                                                                                      |
| F9  | Radio group "Billing": Tab in, then Up and Down Arrow, then Space                            | Group, "Ask your account owner to change it.", "Yearly" checked; record whether "read only" is said. The arrows reach "Monthly" without checking it ("not checked"), Space checks nothing                                       |
| F10 | Radio group "Delivery": Tab in                                                               | Group, "Orders before 2 pm ship today.", then the tooltip "Express costs $5 more."                                                                                                                                              |
| F11 | Select "Country", then the "Shipping rates" link                                             | Name, value, collapsed, then "We ship to these countries. Shipping rates". The link is reachable after the select (Tab, or browsing)                                                                                            |
| F12 | Select "Size"                                                                                | Name, "Medium", invalid, "Medium is sold out."                                                                                                                                                                                  |
| F13 | Select "Plan": press Enter, Space, Down Arrow                                                | Name, "Team", "Change your plan from Billing."; record whether "read only" is said. The list never opens                                                                                                                        |
| F14 | Listbox "Toppings"                                                                           | Name, listbox, the active option, invalid, "Pick up to two. Pick two or fewer."                                                                                                                                                 |
| F15 | Listbox "Delivery days": Down Arrow, Space                                                   | Name, "Set by your route."; record whether "read only" is said. Down moves to and reads "Wednesday, not selected"; Space selects nothing                                                                                        |
| F16 | Slider "Guests"                                                                              | Name, slider, 10, "Including children. The room holds 8 people.", invalid                                                                                                                                                       |
| F17 | Multi-thumb slider "Price": both thumbs                                                      | "Price Minimum", 20, and "Price Maximum", 40, each with "Per night, before taxes. No rooms in that range.", invalid                                                                                                             |
| F18 | Fresh load: Tab through "Example: required, then submit" to "Book" without changing anything | No control is read as invalid, and no error is read (errors wait for the user)                                                                                                                                                  |
| F19 | Activate "Book"                                                                              | Focus moves to "I agree to the house rules", read as invalid with the browser's message ("Please check this box…"). Tab on: each other control is read as invalid with its message                                              |
| F20 | Check "I agree to the house rules", then Tab away and back                                   | It is no longer read as invalid, and the message is gone                                                                                                                                                                        |

### NVDA + Firefox (Windows)

Steps: start NVDA; open the test page in Firefox. `H` moves to each example's heading; `Tab`
moves between controls (NVDA switches to focus mode on most of them); `Space` and `Enter` act.

| #   | Steps                                                          | Actual announcement | Result |
| --- | -------------------------------------------------------------- | ------------------- | ------ |
| F1  | `H` to "Example: checkbox"; `Tab` to it                        |                     |        |
| F2  | `Tab`                                                          |                     |        |
| F3  | `Tab`; `Space`                                                 |                     |        |
| F4  | `Tab`                                                          |                     |        |
| F5  | `H` to "Example: switch"; `Tab`                                |                     |        |
| F6  | `Tab`; `Space`; `Enter`                                        |                     |        |
| F7  | `Tab`                                                          |                     |        |
| F8  | `H` to "Example: radio group"; `Tab`                           |                     |        |
| F9  | `Tab`; `Up Arrow`; `Down Arrow`; `Space`                       |                     |        |
| F10 | `Tab`                                                          |                     |        |
| F11 | `H` to "Example: select"; `Tab`; `Tab` again                   |                     |        |
| F12 | `Tab`                                                          |                     |        |
| F13 | `Tab`; `Enter`; `Space`; `Down Arrow`                          |                     |        |
| F14 | `H` to "Example: listbox"; `Tab`                               |                     |        |
| F15 | `Tab`; `Down Arrow`; `Space`                                   |                     |        |
| F16 | `H` to "Example: sliders"; `Tab`                               |                     |        |
| F17 | `Tab`; `Tab`                                                   |                     |        |
| F18 | Reload; `H` to "Example: required, then submit"; `Tab` through |                     |        |
| F19 | `Enter` on "Book"; `Tab` through                               |                     |        |
| F20 | `Space` on the checkbox; `Shift+Tab`, `Tab`                    |                     |        |

Versions tested: NVDA \_\_\_, Firefox \_\_\_, Windows \_\_\_

### VoiceOver + Safari (macOS)

Steps: turn on VoiceOver (`Cmd+F5`); open the test page in Safari. Turn on Safari's "Press Tab to
highlight each item on a webpage" (Settings, Advanced). `VO` = `Control+Option`;
`VO+Command+H` moves to the next heading.

| #   | Steps                                                           | Actual announcement | Result |
| --- | --------------------------------------------------------------- | ------------------- | ------ |
| F1  | `VO+Command+H` to "Example: checkbox"; `Tab`                    |                     |        |
| F2  | `Tab`                                                           |                     |        |
| F3  | `Tab`; `Space`                                                  |                     |        |
| F4  | `Tab`                                                           |                     |        |
| F5  | `VO+Command+H` to "Example: switch"; `Tab`                      |                     |        |
| F6  | `Tab`; `Space`; `Return`                                        |                     |        |
| F7  | `Tab`                                                           |                     |        |
| F8  | `VO+Command+H` to "Example: radio group"; `Tab`                 |                     |        |
| F9  | `Tab`; `Up Arrow`; `Down Arrow`; `Space`                        |                     |        |
| F10 | `Tab`                                                           |                     |        |
| F11 | `VO+Command+H` to "Example: select"; `Tab`; `Tab`               |                     |        |
| F12 | `Tab`                                                           |                     |        |
| F13 | `Tab`; `Return`; `Space`; `Down Arrow`                          |                     |        |
| F14 | `VO+Command+H` to "Example: listbox"; `Tab`                     |                     |        |
| F15 | `Tab`; `Down Arrow`; `Space`                                    |                     |        |
| F16 | `VO+Command+H` to "Example: sliders"; `Tab`                     |                     |        |
| F17 | `Tab`; `Tab`                                                    |                     |        |
| F18 | Reload; heading "Example: required, then submit"; `Tab` through |                     |        |
| F19 | `Return` on "Book"; `Tab` through                               |                     |        |
| F20 | `Space` on the checkbox; `Shift+Tab`, `Tab`                     |                     |        |

Versions tested: macOS \_\_\_, Safari \_\_\_

### VoiceOver + Safari (iOS)

Steps: turn on VoiceOver; open the test page in Safari. Swipe right and left to move; double-tap
to act; the rotor (two-finger twist) offers Headings; swipe up and down on a slider to change it.

| #   | Steps                                                           | Actual announcement | Result |
| --- | --------------------------------------------------------------- | ------------------- | ------ |
| F1  | Rotor to Headings, "Example: checkbox"; swipe to it             |                     |        |
| F2  | Swipe                                                           |                     |        |
| F3  | Swipe; double-tap                                               |                     |        |
| F4  | Swipe                                                           |                     |        |
| F5  | Heading "Example: switch"; swipe                                |                     |        |
| F6  | Swipe; double-tap                                               |                     |        |
| F7  | Swipe                                                           |                     |        |
| F8  | Heading "Example: radio group"; swipe in                        |                     |        |
| F9  | Swipe to each radio; double-tap "Monthly"                       |                     |        |
| F10 | Swipe                                                           |                     |        |
| F11 | Heading "Example: select"; swipe; swipe to the link             |                     |        |
| F12 | Swipe                                                           |                     |        |
| F13 | Swipe; double-tap                                               |                     |        |
| F14 | Heading "Example: listbox"; swipe                               |                     |        |
| F15 | Swipe through the options; double-tap "Wednesday"               |                     |        |
| F16 | Heading "Example: sliders"; swipe                               |                     |        |
| F17 | Swipe to each thumb                                             |                     |        |
| F18 | Reload; heading "Example: required, then submit"; swipe through |                     |        |
| F19 | Double-tap "Book"; swipe through                                |                     |        |
| F20 | Double-tap the checkbox; swipe away and back                    |                     |        |

Versions tested: iOS \_\_\_, device \_\_\_

## Cross-browser results

Measured by the build agent on 2026-12-14 in Playwright's Chromium, Firefox, and WebKit, on the
test page (a script in the session scratchpad, `stage9-fp.mjs`). Same results in all three
engines unless stated:

- **At load:** only the seven controls with an `error` attribute show an error; all 15 hints
  show. No control in the required form shows an error before any action.
- **axe:** no violations in light, dark, or right to left.
- **Failed submit** ("Book" with nothing filled): each of the five required controls shows the
  browser's message (the engine's own wording); nothing is submitted. "Reset" clears every one.
- **Read-only keys:** Space on the checkbox; Space and Enter on the switch; Up Arrow and Space on
  the radio group; Enter, Down Arrow, and Home on the select; Down Arrow and Space on the listbox:
  no value changed, and the select's list stayed closed.
- **Overlay fade:** the tooltip, popover, menu, and dialog fade and scale as they open in all
  three; as they close, in Chromium only (Firefox and WebKit remove them at once, as documented).
- **Chromium's tree (CDP):** every control's name, description order (hint, error, tooltip), and
  invalid state as in the scenarios, including the switch with a tooltip ("Follows your system
  until you change it. Easier on the eyes at night.") and the radio group with one. `readonly`
  isn't shown, as expected (the open risk above).
- **Console:** no errors in Chromium or WebKit. In Firefox a failed submit logs "The invalid form
  control with name='arrival' is not focusable." for the Radio Group, but focus still moves to
  its first radio, as in Chromium (measured with only the group invalid). Radio Group's
  validation is unchanged by this amendment, so it predates it; Firefox logs it for a
  form-associated host that isn't focusable itself and doesn't delegate focus. A note, not a
  defect.

Manual pass (the tester): pass / fail / defect link, with notes.

| #   | Check                                                                                                                                                    | Chrome | Edge | Firefox | Safari (macOS) | Safari (iOS) |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---- | ------- | -------------- | ------------ |
| C1  | Every example matches `field-parity.visual.md` in light, dark, and right to left                                                                         |        |      |         |                |              |
| C2  | Windows Contrast theme (Edge or Firefox on Windows): hints, errors with icons, invalid edges, read-only fills, and a selected listbox option all visible | n/a    |      |         | n/a            | n/a          |
| C3  | 200% zoom, and a 320px window: hints and errors wrap, nothing overlaps or scrolls sideways                                                               |        |      |         |                |              |
| C4  | Read-only controls: clicking or tapping changes nothing; the select's list doesn't open on tap                                                           |        |      |         |                |              |
| C5  | The "Shipping rates" link in the select's hint is clickable and keyboard reachable                                                                       |        |      |         |                |              |
| C6  | "Book", then "Reset": the browser's messages show, then clear                                                                                            |        |      |         |                |              |
| C7  | Overlays fade in, and fade out where the engine can (Chrome and Edge); nothing jumps or flickers                                                         |        |      |         |                |              |
| C8  | Reduced motion (system setting): overlays appear and go at once                                                                                          |        |      |         |                |              |

Versions tested: \_\_\_
