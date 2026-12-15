# Server rendering

Gesso's policy, and the measurements behind it (2026-12-14). The public page is "Use with a
framework", section "Server rendering" (`site/src/content/docs/frameworks.mdx`).

## Policy

- **Imports safely in Node; renders in the browser.** Every entry point imports in Node with no
  DOM (`npm run check:package`, "imports in Node with no DOM"), through Lit's `node` export
  condition, whose build brings its own minimal DOM shim. On the server, frameworks send the
  elements as plain tags with their light-DOM content; they upgrade when Gesso loads in the
  browser.
- **No server-rendered shadow DOM** (Lit SSR, declarative shadow DOM). Not supported, and not
  planned until components can render their state without their light-DOM children (see below).
- **Edge runtimes: client only.** Documented, not fixable in Gesso.
- **Loading Gesso twice doesn't throw.** `src/internal/define.ts` registers every element: a name
  already defined is skipped with one warning per page.

## Measurements

### Edge runtimes

Bundled as an edge runtime resolves it (esbuild, `platform: 'neutral'`, conditions `workerd` or
`edge-light`, `worker`, `browser`) and run with no DOM: importing `gesso-ui` throws
`ReferenceError: HTMLElement is not defined`. Plain `import 'lit'` throws the same, and with
`@lit-labs/ssr-dom-shim`'s globals installed first, Lit's browser build still reads `document` at
import (`lit-html.js`). A Lit limitation: those runtimes get Lit's browser build.

### Lit SSR

`@lit-labs/ssr` 3.3.1 rendering each element (`<gs-x label="L">Text</gs-x>`): 16 of 64 render a
declarative shadow root (`gs-radio` has no shadow root by design). The rest throw:

- `MutationObserver is not defined` (28 elements), `ResizeObserver is not defined` (Toast region,
  Toolbar), `DataTransfer is not defined` (File Upload), `document is not defined` (Menu Button);
- `this.children is not iterable` (17 elements): Lit SSR gives an element no light-DOM children,
  and these read theirs in `willUpdate` (CLAUDE.md section 5, "slotted content").

Guarding the browser APIs would stop the throws, but not make the output right: a select's shown
option, a dialog's name, and a tree's levels come from children the server render can't see. That
is a design project of its own, hence the policy.

### Hydration (React 19)

Each component's first HTML example from its `<name>.docs.md`, converted to React elements,
rendered with `renderToString`, parsed into the page before Gesso loads, then Gesso imported (the
elements upgrade) and `hydrateRoot` called, in Chromium with React's development build. 27 of 46
examples report a mismatch, in three groups:

1. **Defaults reflected onto hosts** (`variant="outlined"`, `type="text"`, `orientation`, `min`,
   `max`, `step`, `placement`, `shape`, `activation`, `selection`, `resize`, `rows`,
   `icon-placement`, `primary-position`, `min-gap`, `completion`). CLAUDE.md section 5 ("reflected
   properties") already requires `useDefault: true` for a non-null default; 41 reflected
   properties with a default don't have it (Alert, Carousel, Combobox, Comparison, File Upload,
   Input, Listbox, Menubar, Multi-Thumb Slider, Progress, Radio Group, Slider, Spinbutton, Tabs,
   Textarea, Toolbar, Tooltip, Window Splitter). React logs them in development and leaves them.
2. **Attributes written by design:** roving `tabindex` on hosts (Feed, Menubar, Switch, Tabs,
   Toolbar, Tree view, Treegrid), Breadcrumb's `slot="crumb-N"` on its items, Menubar's
   `popover="manual"` on its menus. Logged in development; documented with
   `suppressHydrationWarning`.
3. **Text written into the author's markup:** Link's hint text inside the `<a>`. React treats it
   as a text mismatch and replaces the server HTML with a client render of the whole root, in
   production too. Documented: render those links only in the browser.

Not measured: Vue, Svelte, Solid, Angular hydration; Table's sort buttons (its first example has
no sortable column).

## Follow-ups

- Group 1: add `useDefault: true` to the 41 properties, checking each component's styles and tests
  for selectors and assertions that read the default from the attribute.
- Group 3: Link's hint (link.spec.md decision B puts it in the `<a>` so it is part of the link's
  name and in links lists): decide whether it can be written without a hydration mismatch.
- A hydration test in `framework-tests/` (server render, upgrade, hydrate, no warnings), once the
  first two land.
