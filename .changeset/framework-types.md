---
'gesso': minor
---

Add opt-in TypeScript types for using Gesso's elements in framework templates, and editor data.
`import type {} from 'gesso/react'` (React 19), `'gesso/preact'`, `'gesso/solid'` (Solid 2),
`'gesso/vue'`, or `'gesso/svelte'` types every element's attributes and writable properties, and its events with
their `detail` (`ongs-open`, `onGs-open`, `@gs-open`), so a wrong attribute value or a misspelled detail
field is a type error. `dist/vscode.html-custom-data.json` and `dist/vscode.css-custom-data.json`
give VS Code completion for elements, attributes, values, tokens, and parts, and `dist/web-types.json`
(the new `web-types` field) does the same for JetBrains editors. Every `@fires` tag now says its
event's type, so `custom-elements.json` types all 77 events. `npm run build:types` generates the
files and `npm run check:types` checks them against each framework's own compiler.
