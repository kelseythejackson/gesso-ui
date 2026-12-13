# Gesso

Accessible web components built with [Lit](https://lit.dev). They're standard custom elements,
so they work in plain HTML and in any framework. Each one follows a
[WAI-ARIA APG pattern](https://www.w3.org/WAI/ARIA/apg/patterns/), uses native HTML elements where
they exist, and targets WCAG 2.2 AA.

See the [documentation](#documentation) for the full list of components.

## Install

```sh
npm install gesso-ui
```

Gesso's only runtime dependency is Lit, which npm installs with it.

Gesso isn't on npm yet. Until it is, build it from this repository: `npm install`, then
`npm run build:cdn`.

## Use in plain HTML

No build step and no import map: `dist/cdn/` has the components bundled with Lit. Load the tokens
and one script, and serve your project folder with any static server (`npx http-server`,
`python3 -m http.server`):

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Gesso in plain HTML</title>
    <link rel="stylesheet" href="/node_modules/gesso-ui/dist/cdn/tokens.css" />
    <!-- Every element, in one file: -->
    <script type="module" src="/node_modules/gesso-ui/dist/cdn/gesso.js"></script>
  </head>
  <body>
    <main>
      <h1>Gesso in plain HTML</h1>
      <form>
        <gs-input name="name" label="Name"></gs-input>
        <gs-button type="submit">Save</gs-button>
      </form>
    </main>
  </body>
</html>
```

Or load only what the page uses: `dist/cdn/autoloader.js` imports each element's module the
first time its tag appears in the document, including elements added later:

```html
<script type="module" src="/node_modules/gesso-ui/dist/cdn/autoloader.js"></script>
```

It exports `ready` (a promise for the elements on the page when it loaded) and `discover(root)`
(for elements inside a shadow root you create). `tokens.css` provides the default colors,
spacing, and focus ring; `layout.css` and `style.css` beside it are the utility classes.
Components still work without the tokens, but have no default styling.

## Use from a CDN

Once Gesso is published to npm, the same files come from any npm CDN. Pin a version:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/gesso-ui@0.1.0/dist/cdn/tokens.css" />
<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/gesso-ui@0.1.0/dist/cdn/autoloader.js"
></script>
```

`https://cdn.jsdelivr.net/npm/gesso-ui@0.1.0` on its own serves `dist/cdn/gesso.js` (the
`jsdelivr` and `unpkg` fields in `package.json`).

## Use with a bundler

With Vite, Rollup, webpack, esbuild, or any bundler that understands package `exports`:

```ts
// Register every component:
import 'gesso-ui';

// Or register only what you use:
import 'gesso-ui/button';

// Types are included:
import type { GsButton } from 'gesso-ui';
```

Include the tokens once in your CSS, for example `@import 'gesso-ui/tokens.css';`, or set your
own values for the same custom properties.

Importing a component module registers its element, so these modules are listed in
`sideEffects` and bundlers keep them.

## Package contents

- `dist/`: ES modules and TypeScript declarations.
- `dist/cdn/`: the no-build files: `gesso.js` (everything, with Lit), `autoloader.js`, one module
  per element in `components/` with shared `chunks/`, and copies of the tokens and utility CSS.
- `src/tokens/tokens.css`: design tokens (`gesso-ui/tokens.css`).
- `custom-elements.json`: the [Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest),
  referenced by the `customElements` field for editors and documentation tools.

## Documentation

The documentation site has usage, live examples, and the full API for every component:
**<docs-url>** <!-- TODO: replace with the hosted docs URL once the Netlify site exists. -->

In the repository, the same site runs locally with `npm run docs:dev`, and the guides are in
[`docs/`](docs/): [Theming](docs/guides/theming.md) and
[Shadow DOM and accessibility](docs/guides/shadow-dom-a11y.md).

## Browser support

The last two versions of Chrome, Edge, Firefox, and Safari (macOS and iOS). No polyfills.

## License

MIT. See [`LICENSE`](./LICENSE).
