# Server rendering

Staple's policy, and the measurements behind it (2026-12-14). The public page is "Use with a
framework", section "Server rendering" (`site/src/content/docs/frameworks.mdx`).

## Policy

- **Imports safely in Node; renders in the browser.** Every entry point imports in Node with no
  DOM (`npm run check:package`, "imports in Node with no DOM"), through Lit's `node` export
  condition, whose build brings its own minimal DOM shim. On the server, frameworks send the
  elements as plain tags with their light-DOM content; they upgrade when Staple loads in the
  browser.
- **No server-rendered shadow DOM** (Lit SSR, declarative shadow DOM). Not supported, and not
  planned until components can render their state without their light-DOM children (see below).
- **Edge runtimes: client only.** Documented, not fixable in Staple.
- **Loading Staple twice doesn't throw.** `src/internal/define.ts` registers every element: a name
  already defined is skipped with one warning per page.

## Measurements

### Edge runtimes

Bundled as an edge runtime resolves it (esbuild, `platform: 'neutral'`, conditions `workerd` or
`edge-light`, `worker`, `browser`) and run with no DOM: importing `staple-ui` throws
`ReferenceError: HTMLElement is not defined`. Plain `import 'lit'` throws the same, and with
`@lit-labs/ssr-dom-shim`'s globals installed first, Lit's browser build still reads `document` at
import (`lit-html.js`). A Lit limitation: those runtimes get Lit's browser build.

### Lit SSR

`@lit-labs/ssr` 3.3.1 rendering each element (`<sta-x label="L">Text</sta-x>`): 16 of 64 render a
declarative shadow root (`sta-radio` has no shadow root by design). The rest throw:

- `MutationObserver is not defined` (28 elements), `ResizeObserver is not defined` (Toast region,
  Toolbar), `DataTransfer is not defined` (File Upload), `document is not defined` (Menu Button);
- `this.children is not iterable` (17 elements): Lit SSR gives an element no light-DOM children,
  and these read theirs in `willUpdate` (CLAUDE.md section 5, "slotted content").

Guarding the browser APIs would stop the throws, but not make the output right: a select's shown
option, a dialog's name, and a tree's levels come from children the server render can't see. That
is a design project of its own, hence the policy.

### Hydration (React 19)

Each component's first HTML example from its `<name>.docs.md`, converted to React elements,
rendered with `renderToString`, parsed into the page before Staple loads, then Staple imported (the
elements upgrade) and `hydrateRoot` called, in Chromium with React's development build. 27 of 46
examples reported a mismatch, in three groups; after group 1 was fixed (2026-12-14), 10 do (three
more report only the conversion's own JSX warnings: `onsubmit`, `stroke-width`):

1. **Defaults reflected onto hosts** (`variant="outlined"`, `type="text"`, `orientation`, `min`,
   `max`, `step`, `placement`, `shape`, `activation`, `selection`, `resize`, `rows`,
   `icon-placement`, `primary-position`, `min-gap`, `completion`). CLAUDE.md section 5 ("reflected
   properties") already requires `useDefault: true` for a non-null default; 41 reflected
   properties with a default don't have it (Alert, Carousel, Combobox, Comparison, File Upload,
   Input, Listbox, Menubar, Multi-Thumb Slider, Progress, Radio Group, Slider, Spinbutton, Tabs,
   Textarea, Toolbar, Tooltip, Window Splitter). React logs them in development and leaves them.
   **Fixed:** 39 properties (40 attributes; Checkbox and Switch share `value`) now use
   `useDefault: true`, and `src/internal/host-attributes.test.ts` creates every element bare and
   fails on any attribute it writes on itself, except those by design.
2. **Attributes written by design:** roving `tabindex` on hosts (Feed, Menubar, Switch, Tabs,
   Toolbar, Tree view, Treegrid), Breadcrumb's `slot="crumb-N"` on its items, Menubar's
   `popover="manual"` on its menus, and Accordion's `icon-placement` on its items (it tells its own
   value from an author's by the attribute, accordion.spec.md amendment P2). Logged in
   development; documented with `suppressHydrationWarning`.
3. **Text written into the author's markup:** Link's hint text inside the `<a>`. React treats it
   as a text mismatch and replaces the server HTML with a client render of the whole root, in
   production too. **Fixed (2026-12-14, link.spec.md amendment H1):** an author may write the
   hint (`data-sta-link-hint`, with the `sta-link-hint` utility for the look) and Link then writes
   none; the Link example written that way hydrates in React 19 with no mismatch and no client
   render.

Not measured: Angular hydration (it needs `@angular/platform-server` and its own server build);
Table's sort buttons (its first example has no sortable column).

### Hydration test (2026-12-14)

The framework suite now hydrates (`framework-tests/hydration.ts`, `hydration-suite.ts`): one page
(Input, Textarea, Slider, Progress, Checkbox, Tabs, Link with an author-written hint, and a counter
button) rendered with each framework's own server renderer at build time, put in the page while
Staple is defined so the elements upgrade first, then hydrated. React 19, React 18, Preact, Vue,
Svelte, and Solid, in all three engines. It fails on any error or warning, on any server element
the framework replaced, and on any attribute an element writes beyond the by-design list; a click
after hydrating must update the framework's state.

- It found what the bare-element test can't: Tabs, given children, writes `selected` on its first
  tab and `tabindex="0"` on the shown panel (roving state, by design). React warned about the
  panel's; `suppressHydrationWarning` on the tabs and panels quiets it.
- Only React warned about attributes. Vue, Svelte, Solid, and Preact hydrated with no warning.
- Breaking Link's author-hint rule (amendment H1) fails it in React and in Vue, which warns about
  the changed text inside the link.
- Solid needs its hydration script in the page's head, which a Solid server page sends; the build
  writes it with the body.

## Follow-ups

- Angular hydration, if Angular server rendering is to be supported.
