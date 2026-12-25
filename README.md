# Staple

Accessible web components built with [Lit](https://lit.dev). They're standard custom elements,
so they work in plain HTML and in any framework. Each one follows a
[WAI-ARIA APG pattern](https://www.w3.org/WAI/ARIA/apg/patterns/), uses native HTML elements where
they exist, and targets WCAG 2.2 AA.

See the [documentation](#documentation) for the full list of components.

## Install

```sh
npm install staple-ui
```

Staple's only runtime dependency is Lit, which npm installs with it.

## Use in plain HTML

No build step and no import map: `dist/cdn/` has the components bundled with Lit. Load the tokens
and one script, and serve your project folder with any static server (`npx http-server`,
`python3 -m http.server`):

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Staple in plain HTML</title>
    <link rel="stylesheet" href="/node_modules/staple-ui/dist/cdn/tokens.css" />
    <!-- Every element, in one file: -->
    <script type="module" src="/node_modules/staple-ui/dist/cdn/staple.js"></script>
  </head>
  <body>
    <main>
      <h1>Staple in plain HTML</h1>
      <form>
        <sta-input name="name" label="Name"></sta-input>
        <sta-button type="submit">Save</sta-button>
      </form>
    </main>
  </body>
</html>
```

Or load only what the page uses: `dist/cdn/autoloader.js` imports each element's module the
first time its tag appears in the document, including elements added later:

```html
<script type="module" src="/node_modules/staple-ui/dist/cdn/autoloader.js"></script>
```

It exports `ready` (a promise for the elements on the page when it loaded) and `discover(root)`
(for elements inside a shadow root you create). `tokens.css` provides the default colors,
spacing, and focus ring; `layout.css` and `style.css` beside it are the utility classes.
Components still work without the tokens, but have no default styling.

## Use from a CDN

The same files come from any npm CDN, with nothing to install. Pin a version:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/staple-ui@0.5.0/dist/cdn/tokens.css" />
<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/staple-ui@0.5.0/dist/cdn/autoloader.js"
></script>
```

`https://cdn.jsdelivr.net/npm/staple-ui@0.5.0` on its own serves `dist/cdn/staple.js` (the
`jsdelivr` and `unpkg` fields in `package.json`).

## Use with a bundler

With Vite, Rollup, webpack, esbuild, or any bundler that understands package `exports`:

```ts
// Register every component:
import 'staple-ui';

// Or register only what you use:
import 'staple-ui/button';

// Types are included:
import type { StaButton } from 'staple-ui';
```

Include the tokens once in your CSS, for example `@import 'staple-ui/tokens.css';`, or set your
own values for the same custom properties.

Importing a component module registers its element, so these modules are listed in
`sideEffects` and bundlers keep them.

## Package contents

- `dist/`: ES modules and TypeScript declarations.
- `dist/cdn/`: the no-build files: `staple.js` (everything, with Lit), `autoloader.js`, one module
  per element in `components/` with shared `chunks/`, and copies of the tokens and utility CSS.
- `src/tokens/tokens.css`: design tokens (`staple-ui/tokens.css`).
- `custom-elements.json`: the [Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest),
  referenced by the `customElements` field for editors and documentation tools.

## Documentation

The documentation site has usage, live examples, and the full API for every component:
**https://kelseythejackson.github.io/staple-ui/**

In the repository, the same site runs locally with `npm run docs:dev`, and the guides are in
[`docs/`](docs/): [Theming](docs/guides/theming.md) and
[Shadow DOM and accessibility](docs/guides/shadow-dom-a11y.md).

## Browser support

The last two versions of Chrome, Edge, Firefox, and Safari (macOS and iOS). No polyfills.

## License

MIT. See [`LICENSE`](./LICENSE).
