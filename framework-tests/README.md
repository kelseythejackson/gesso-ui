# Framework tests

Staple's elements running inside each framework, at run time. `type-tests/` checks the generated
typings compile; this folder checks what the docs page "Use with a framework"
(`site/src/content/docs/frameworks.mdx`) tells authors actually works: that each framework sets
properties where it must, removes a boolean when it's `false`, hears Staple's events and the
native-shaped `input` and `change`, keeps a control in step with its state after the user changes
it, renders keyed options, submits a form, and unmounts cleanly.

```bash
npm run test:frameworks
```

That builds `dist/` and the framework typings, type-checks and bundles every app
(`npm run build:framework-tests`), then runs the suite in Chromium, Firefox, and WebKit
(`web-test-runner.frameworks.config.js`). CI runs it after the framework typings. The type check
is part of the bundling step, not `npm run typecheck`, because the apps import `staple-ui` from
`dist/`.

## How it fits together

- **`contract.ts`**: the markup every app renders, its state, and the `App` interface the suite
  drives (`set`, `state`, `flush`, `unmount`).
- **`apps/`**: one app per framework, written in that framework's idiom as the docs page teaches it:
  plain HTML (the baseline), React 19, React 18 (refs, as the docs advise for it), Preact, Vue 3,
  Svelte 5, Solid 2, and Angular (standalone, zoneless). Each imports Staple as `staple-ui/<name>`,
  which resolves through the package's own exports to `dist/`, as in a user's project.
- **`suite.ts`**: the tests, run once per app. They change state through the framework, act as a
  user would (clicks and keys), then compare the elements with the framework's state. Any error,
  unhandled rejection, or `console.error` (React's and Vue's warnings) fails the test.
- **`<name>.test.ts`**: one per app, so each runs in its own page and defines the elements once.
- **`scripts/build-framework-tests.mjs`**: bundles each app with esbuild and the framework's own
  compiler (Svelte's, Solid's, Vue's run-time template compiler, Angular's JIT), with no framework
  build tool. `node scripts/build-framework-tests.mjs vue svelte` builds some.
- **`react-18/`**: React 18 as a package of its own. React DOM 18 needs React 18 as a peer, which
  the root's React 19 blocks, so the build installs it there (`npm ci`) and points the React 18
  app at it.

## Hydration

A second suite checks server-rendered pages: each framework renders one page on the server and
hydrates it in the browser after Staple's elements have upgraded, the order a server-rendered page
loads in (the docs page, "Server rendering").

- **`hydration.ts`**: the page every hydration app renders, the `Hydrate` interface, and
  `WRITTEN_BY_DESIGN`, the attributes elements may write onto the server's markup.
- **`apps/hydrate/`**: one page per framework, exporting the page and `hydrate`. React 19 and 18
  share `react.tsx`; Svelte's page is `svelte-page.svelte`. Angular has none yet: its server
  rendering needs `@angular/platform-server` and a build of its own.
- **The build** bundles each page for Node, renders it with the framework's own server renderer
  (react-dom/server, preact-render-to-string, vue/server-renderer, svelte/server, Solid's
  `renderToString`) in a process of its own, and writes `.build/<name>.hydrate.json`: the body, and
  any head markup the framework needs (Solid's hydration script). Then it bundles the page for the
  browser (`.build/<name>.hydrate.js`).
- **`hydration-suite.ts`** and **`<name>.hydrate.test.ts`**: the markup must come through upgrading
  unchanged apart from `WRITTEN_BY_DESIGN`; hydrating must log no error or warning and replace no
  element; and a click afterwards must update the framework's state.

## Adding a framework

Add an app in `apps/` that implements `contract.ts`, an entry in the build script's `apps` table,
and a `<name>.test.ts` calling `runSuite('<name>')`. If it renders on the server, add a page in
`apps/hydrate/`, an entry in the build script's `hydrationApps` table, and a `<name>.hydrate.test.ts`
calling `runHydration('<name>')`. If the app needs the docs to say something
new, change the docs page in the same change.

## Adding a test

Add it to `suite.ts`. If it needs markup the apps don't render, change the contract and every app.
