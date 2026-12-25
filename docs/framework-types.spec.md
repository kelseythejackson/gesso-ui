# Framework typings and editor data specification

**Status:** built 2026-12-01 (design approved), with Solid 2 added after installing `@solidjs/web`; CLAUDE.md diff applied 2026-12-01
**Approval:** Kelsey Jackson, 2026-12-01, in chat: "Approve as drafted" (decisions A–H, each the
recommended option, including decision F's dev dependencies).
**Requested:** 2026-12-01 ("Framework typings"), from the competitive review's recommendation 4:
"Generate framework typings from the manifest: React JSX with typed events, Vue and Svelte types,
VS Code and JetBrains custom data, and one integration guide per framework." Framework wrappers
stay a non-goal (CLAUDE.md section 1); this is types and editor data only, with no runtime code.

Items marked **verify** are from memory and are checked against each framework's real types before
they ship (decision F).

## What exists

- **TypeScript:** `.d.ts` files for every class, and `HTMLElementTagNameMap`, so
  `document.querySelector('sta-select')` is typed. Nothing for templates: React, Vue, Svelte,
  Solid, and Preact authors get no checking of Staple's attributes, properties, or events, and an
  editor offers no completion for them.
- **The manifest** (`custom-elements.json`) has, for 46 elements: attributes (name, type, default,
  description), public properties, slots, parts, CSS properties, and events. **Only 4 of the 77
  events say their type**: the rest have a name and a description, so a generator can't tell
  `sta-open`'s `detail: { open }` from `sta-select`'s.
- **What others ship:** Burton Smith's `custom-element-*-integration` packages generate JSX, Vue,
  Svelte, Solid, VS Code, and JetBrains data from any manifest.

## How each framework types a custom element

| Framework | Where the types go                                                                                                                        | Events in templates                                                      |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| React 19  | `declare module 'react' { namespace JSX { interface IntrinsicElements { 'sta-select': … } } }`                                            | `on` + the event name as written, as a prop (**verify** the casing rule) |
| Preact    | `declare module 'preact' { namespace JSX { interface IntrinsicElements … } }`                                                             | `on` + the event name (**verify**)                                       |
| Vue 3     | `declare module 'vue' { interface GlobalComponents { 'sta-select': DefineCustomElement<…> } }` (**verify** the helper's name and version) | `@sta-open`                                                              |
| Svelte 5  | `declare module 'svelte/elements' { interface SvelteHTMLElements { 'sta-select': … } }`                                                   | `onsta-open` (**verify**)                                                |
| Solid     | `declare module 'solid-js' { namespace JSX { interface IntrinsicElements … } }`                                                           | `on:sta-open`                                                            |
| Angular   | `CUSTOM_ELEMENTS_SCHEMA`; templates aren't type-checked against custom elements                                                           | `(sta-open)`; documentation only                                         |

Editors:

- **VS Code:** HTML custom data (`html.customData` setting) gives tag, attribute, and value
  completion with descriptions; CSS custom data (`css.customData`) gives the `--sta-*` tokens
  and parts.
- **JetBrains (WebStorm and others):** `web-types.json`, found through a `web-types` field in
  `package.json` with no setup.

## Reviewer decisions

Approved as drafted on 2026-12-01: each decision below is the recommended option (bold).

- **A. Generate them ourselves.** **A script, `scripts/build-types.mjs`, generates every file from
  `custom-elements.json` after `docs:manifest`, with no new runtime or build dependency.** The data
  is simple, the output stays under Staple's control (descriptions, deprecations, which members are
  internal), and it's checked by our own tests (decision F).
  - Alternative: Burton Smith's `custom-element-*-integration` packages (five dev dependencies,
    configured as manifest analyzer plugins).
- **B. Which frameworks.** **React 19, Preact, Vue 3, Svelte 5, and Solid, plus VS Code and
  JetBrains data.** Angular can't type-check custom elements in templates, so it gets a docs section
  (the schema and event binding), not types. React 18 isn't covered: it sets everything as
  attributes and can't listen for custom events from JSX, and the guide points to `@lit/react` or a
  `ref` for it.
- **C. Event types first.** **Every `@fires` tag gains its type (`@fires {CustomEvent<{ open:
boolean }>} sta-open - …`), and the shared detail types that are missing get exported (the
  open contract's `{ open }` as `StaOpenEventDetail`).** That touches the JSDoc of every
  component with events (77 events), with no runtime change, and makes the manifest's events typed
  for every tool, not only ours. Native-shaped `input` and `change` are typed `Event`.
- **D. Opting in.** **Type-only entries, so a project opts into the framework it uses and other
  frameworks' types never load: `import type {} from 'staple-ui/react'` once (or `"types":
["staple-ui/react"]` in `tsconfig.json`), and the same for `staple-ui/vue`, `staple-ui/svelte`,
  `staple-ui/solid`, and `staple-ui/preact`.** Each is a `.d.ts` in `dist/types/` with a `package.json`
  export holding only `types`.
  - What each element accepts: its attributes (with their types: `selection?: 'none' | 'single' |
'multiple'`), its public writable properties where the framework sets properties, the standard
    HTML attributes, its events with their detail types, and `children`. Read-only properties and
    internal members are left out.
- **E. Editor data.** **`vscode.html-custom-data.json` and `vscode.css-custom-data.json` at the
  package root, and `web-types.json` with a `web-types` field in `package.json`.** Descriptions come
  from the JSDoc, with a link to each element's docs page. The guide shows the two VS Code settings.
- **F. Checks.** **A type test per framework: a small `.tsx` / `.vue` / `.svelte` usage file that
  must compile (right attributes and typed event details), and lines marked
  `@ts-expect-error` that must fail (a wrong attribute value, a misspelled event detail), compiled
  against each framework's real types.** That needs these dev dependencies, downloaded from npm:
  `@types/react` and `@types/react-dom` (React 19), `preact`, `vue` and `vue-tsc`, `svelte` and
  `svelte-check`, and `solid-js` (about 30 MB installed, for type checking only; nothing ships).
  **Your approval of this decision is also the go-ahead to install them.** Plus a script check that
  the generated files list every tag, attribute, event, slot, part, and token in the manifest.
  - Alternative: no framework packages; check only the generated text (cheaper, but it can't catch
    a declaration a framework would reject, the most likely bug).
- **G. Docs.** **A "Use with a framework" page, after "Translating Staple" in the sidebar: one
  section per framework (setup, the opt-in, properties versus attributes, events, forms and
  `v-model` limits), Angular's schema, React 18's options, and the editor setup.** Get started links
  to it.
- **H. Recording it.** **This spec, a changeset, and, as a diff for approval at the end: CLAUDE.md
  section 6's Docs rule says `@fires` includes the event's type, and section 2's commands list
  `npm run build:types`.**

### Example (React, after `import type {} from 'staple-ui/react'`)

```tsx
<sta-select
  label="Size"
  required
  onsta-open={(e) => console.log(e.detail.open)} // e: CustomEvent<StaOpenEventDetail>
>
  <sta-option value="s">Small</sta-option>
</sta-select>

<sta-tree selection="several" /> // error: not 'none' | 'single' | 'multiple'
```

(React 19's event prop naming is **verify**; the example follows decision F's result.)

## Build results (2026-12-01)

- **Event types (C):** every `@fires` tag now names its type: `Event` for the native-shaped `input`
  and `change`, and `CustomEvent<…Detail>` for the rest, with the existing exported detail types
  (the open contract's `StaOpenEventDetail`, Dialog's `StaDialogCloseEventDetail`, …). All 77
  events in `custom-elements.json` are typed (4 were before). JSDoc only; no runtime change.
- **The generator (A, D, E):** `scripts/build-types.mjs` (`npm run build:types`) writes
  `dist/types/elements.d.ts` (each element's class, writable properties, attributes that differ
  from their property, and events, imported from the package's own declarations), one file per
  framework, and the three editor data files. Package exports `staple-ui/react`, `staple-ui/preact`,
  `staple-ui/vue`, and `staple-ui/svelte` hold only `types`; `package.json` gains `web-types`, and
  `prepack` runs the generator.
- **How each framework was confirmed (the **verify** items):**
  - **React 19:** React DOM's source (`setValueForPropertyOnCustomComponent`, read from the main
    branch): a prop starting with `on` whose value is a function becomes `addEventListener` with
    the rest of the name as written (`onsta-open` → `sta-open`); other props are set as
    properties when `name in element`, else as attributes. React's own camelCase event props
    (`onChange`) are its synthetic events and don't reach custom elements, so the guide uses
    `onchange` and `oninput`. Not run against React's runtime (only its types are installed).
  - **Svelte 5:** compiling `onsta-open={…}` gave `$.event('sta-open', …)`.
  - **Vue 3:** compiling `@sta-open` gave an `onStaOpen` prop, so the types use that name.
  - **Preact 11:** `HTMLAttributes` is exported from `preact` (Preact 11 has no `JSX.HTMLAttributes`).
- **Checks (F):** `scripts/check-types.mjs` (`npm run check:types`) compiles `type-tests/`:
  - React and Preact with `tsc`, Vue with `vue-tsc`: a good usage that must compile, and lines
    marked `@ts-expect-error` / `@vue-expect-error` that must fail (a wrong `selection` value, a
    string for a number, a misspelled event detail, an unknown tag). Removing a Vue error made
    `vue-tsc` report the unused marker, so the markers are live.
  - Svelte with `svelte-check`: `Good.svelte` must be clean, and `Bad.svelte` must have exactly its
    four errors. (A component without `<script lang="ts">` is checked as JavaScript, so the bad
    fixture has one.)
  - The editor data lists every tag, attribute, event, slot, part, and token in the manifest.
- **Solid 2: added after approval to install `@solidjs/web`** (2026-12-01). Solid 2 moved its JSX
  namespace to `@solidjs/web`, augmented through its `jsx-runtime` entry (which points at the file
  declaring `JSX`). From `@solidjs/web`'s runtime (`assignProp`, `dist/web.dev.js`): a prop
  starting with `on` and an upper-case letter becomes a listener for the rest of the name,
  lower-cased (`onSta-open` → `sta-open`); `prop:name` sets a property; anything else is an
  attribute. So the Solid types list every attribute by attribute name (a new
  `StaElementAllAttributes` table), writable properties as `prop:name`, and events as
  `on` + the name with its first letter upper-case, leaving `input` and `change` to Solid's own
  `onInput` and `onChange`. The fixture compiles with `tsc`, and its four expected errors fail.
  Solid's compiler wasn't run (only the runtime's rule was read).
- **Docs (G):** "Use with a framework" (`/frameworks/`, after Translating Staple): React 19
  (properties, events, `oninput` / `onchange`, React 18's options), Preact, Vue (`isCustomElement`,
  `v-model`), Svelte, Angular (`CUSTOM_ELEMENTS_SCHEMA`), and VS Code and JetBrains setup. Get
  started links to it.
- **Changeset:** `.changeset/framework-types.md` (minor).
- **CLAUDE.md:** drafted as a diff for approval (`types-claude.diff` in the session scratchpad);
  applied 2026-12-01.

## Later changes (2026-12-01): aliased unions in editor data

The manifest records an attribute's type by its alias name (`StaAlertVariant`,
`StaInputType`), so the VS Code data listed no values and the web-types file named a type
JetBrains can't read. `scripts/build-types.mjs` now reads the exported type aliases from
`src/index.ts` with the TypeScript checker and, for each union of string literals (including
derived ones such as `StaFieldVariant`), writes the values into the VS Code data and the union
into web-types. Found while building field variants (docs/text-field-type-variant.plan.md).

## Later changes (2026-12-08): global types in the imports

`elements.d.ts` imported every capitalized name in a type text from `../index.js` unless it was on
a hard-coded list of built-ins, so Avatar's `referrerPolicy` (`ReferrerPolicy`, a DOM type)
became an import the package doesn't have, and every framework check failed. The generator now
decides from what `src/index.ts` exports, read with the same TypeScript program as the aliased
unions: an exported name is imported; a type that TypeScript's own libraries declare globally is
used as is; any other name stops the build with an error naming the element, the member, and the
type, so a type the package forgets to export is caught there and not in a framework's compiler.

## Later changes (2026-12-14): run-time framework tests

`framework-tests/` now runs Staple inside each framework, in Chromium, Firefox, and WebKit
(`npm run test:frameworks`, in CI after the typings check): plain HTML, React 19, React 18, Preact,
Vue 3, Svelte 5, Solid 2, and Angular 22. It confirmed two of this spec's rules and corrected two:

- **React 19's `onChange` and `onInput` do reach custom elements.** The Build results above said
  React's synthetic events don't listen to them. React DOM 19.3's change plugin has a branch for
  custom elements (`isCustomElement(targetInst.elementType)`, then `getTargetInstForChangeEvent`),
  and `input` is delegated like any bubbling event. Both pass the suite, so the docs page now
  offers them beside the lower-case `oninput` and `onchange`. The React types are unchanged: React's
  own `onChange` and `onInput` were already allowed.
- **Vue sets a binding as a property only when its name, as written, is a property** (React-style
  `key in el`; it camel-cases only for elements Vue itself defined). So `:value-formatter` and the
  docs' `:hide-label` were set as attributes, and `:hide-label="false"` wrote `hide-label="false"`,
  which still hides the label. The docs now say to write properties in camelCase
  (`:hideLabel`), or add `.camel` in an in-DOM template (`.prop` alone would set a property named
  `value-formatter`). The Vue types already accepted the camelCase names.
- **Confirmed:** React 19's `on` + the event's name (`onsta-open`), Solid's `onSta-open` and `prop:`,
  Svelte's `onsta-open`, Angular's `(sta-open)` and `[prop]` bindings, and React 18's `ref` route.
