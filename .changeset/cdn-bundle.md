---
'gesso-ui': minor
---

Add no-build files in `dist/cdn/`, for plain HTML and npm CDNs such as jsDelivr and unpkg: every
element bundled with Lit in one file (`gesso.js`, about 83 KB gzipped), one module per element
with shared chunks, and `autoloader.js`, which imports each element's module the first time its tag
appears in the document (including elements added later) and exports `ready` and
`discover(root)`. The tokens and utility CSS are copied beside them. `package.json` gains
`unpkg` and `jsdelivr` fields pointing at `dist/cdn/gesso.js`, `npm run build:cdn` builds the
files, and `npm run check:cdn` checks them in Chromium, Firefox, and WebKit. No import map is
needed any more.
