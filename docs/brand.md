# Staple brand guide

How Staple looks, sounds, and is built, for people who contribute to it or adopt it. Where this
guide and [`CLAUDE.md`](../CLAUDE.md) disagree, `CLAUDE.md` wins.

**Assumptions**

- The name is final: Staple, published as `staple-ui`.
- The main audience is design system teams, then frontend developers and agencies.
- The identity is the name set in Young Serif. There is no logo mark.
- Accessibility targets WCAG 2.2 AA, which includes everything in 2.1 AA.

Items marked **Proposed** are new here and need approval. Everything else is already in use.

## 1. Brand overview

**Tagline (Proposed):** Components you keep.

**In one sentence:** Accessible web components that work in plain HTML and any framework.

**Mission:** Give every team accessible components that they don't have to rebuild when their
framework changes.

**Vision:** Accessible behavior is the starting point of an interface, not a later project.

| Value                | What it means in practice                                           |
| -------------------- | ------------------------------------------------------------------- |
| **Native first**     | Use the HTML element when there is one; add only what it lacks      |
| **Accessible first** | Keyboard, focus, and names are designed before styling              |
| **Portable**         | Nothing depends on a framework                                      |
| **Candid**           | Limits are documented where people will meet them                   |
| **Yours to theme**   | The default look is neutral, so your product's identity stays yours |

| Audience            | What they need                              | Lead with                       |
| ------------------- | ------------------------------------------- | ------------------------------- |
| Design system teams | One set of components across several stacks | Tokens, parts, stable API       |
| Frontend developers | Correct behavior without building it        | A working example, then the API |
| Agencies            | A base that fits each client's stack        | Theming, no build step          |

They work in React, Vue, Angular, Svelte, Solid, Preact, or plain JavaScript. Treat these equally:
plain HTML comes first in examples, and no framework is "the main one".

### Claims

| Say                                       | Don't say                                              |
| ----------------------------------------- | ------------------------------------------------------ |
| "One runtime dependency, Lit"             | "Zero-dependency"                                      |
| "Targets WCAG 2.2 AA"                     | "WCAG certified" or "fully accessible"                 |
| "Tested in Chromium, Firefox, and WebKit" | "Screen reader tested", until results are in the specs |
| "Load only the components you use"        | "Tiny" or "lightweight", without a number              |
| "Works in any framework"                  | "Server-rendered"; components render in the browser    |

## 2. Naming conventions

### The library

| Use                    | Write                                                 |
| ---------------------- | ----------------------------------------------------- |
| In a sentence          | Staple                                                |
| Package and repository | `staple-ui`                                           |
| Components, in general | "Staple components", or "components"; never "staples" |
| One component          | Its plain name, capitalized: "Button", "Menu Button"  |
| One element            | The tag, in code: `<sta-button>`                      |

Don't write STAPLE, StapleUI, or Staple UI. Gesso and Minnow, the earlier names, appear only in
released changelog entries and history notes.

### Code

| Thing            | Pattern                        | Example                             |
| ---------------- | ------------------------------ | ----------------------------------- |
| Element          | `sta-<name>`                   | `<sta-button>`, `<sta-menu-button>` |
| Child element    | `sta-<parent>-<child>`         | `<sta-tab-panel>`                   |
| Class            | `Sta<Name>`                    | `StaButton`                         |
| Attribute        | kebab-case                     | `hide-label`                        |
| Property         | camelCase                      | `hideLabel`                         |
| Event            | `sta-<verb>`                   | `sta-select`, `sta-open`            |
| Cancelable event | `sta-before-<verb>`            | `sta-before-close`                  |
| Component token  | `--sta-<component>-<property>` | `--sta-button-bg`                   |
| Utility class    | `sta-<utility>--<modifier>`    | `sta-stack`, `sta-grid--cols-3@md`  |

- **Use the native name when HTML has one:** `disabled`, `value`, `checked`, `open`.
- **Boolean attributes default to `false`.** Name them for the exception: `hide-label`, not
  `show-label="false"`.
- **Events report what the user did.** Changes made in code don't fire them.
- **Form controls also send native-shaped `input` and `change`,** without the prefix.
- **Never name a utility after a component.** `sta-table` is an element.

## 3. Visual identity

### Two palettes

The **brand palette** is for things about Staple: the README, talks, social images, and the docs
site's own pages. The **product palette** is what components look like before anyone themes them.
Never use brand colors as component defaults.

### Wordmark

- "Staple" in Young Serif 400, with a capital S. The font has one weight, so never bold it.
- **Colors:** Ink on Paper, or Paper on Ink.
- **Clear space (Proposed):** the height of the "S" on every side.
- **Minimum size (Proposed):** 20px font size on screen. Below that, use the favicon.
- **Favicon:** the Young Serif "S", in [`site/public/favicon.svg`](../site/public/favicon.svg). It
  switches color with the browser's theme.
- **Don't** add an icon, outline, gradient, or shadow; don't draw a staple or a stapler; and don't set
  the name in another font.

### Brand colors

| Name    | Hex       | Use                                    | Contrast                          |
| ------- | --------- | -------------------------------------- | --------------------------------- |
| Paper   | `#FFFDF8` | Light background; text on Ink          | 14.9:1 with Ink                   |
| Ink     | `#262338` | Text; dark background                  | 14.9:1 with Paper                 |
| Magenta | `#B0266F` | Primary: links and actions on Paper    | 6.1:1 on Paper; white on it 6.2:1 |
| Rose    | `#FA9DC3` | **Proposed:** links and actions on Ink | 7.7:1 on Ink                      |
| Lemon   | `#F4D35E` | Secondary: highlight behind Ink text   | Ink on it 10.3:1                  |

Never use Lemon for text, or as the only edge of something, on Paper: it's 1.4:1. Use one Magenta
action per screen. Avoid red as a brand color; it means danger in the components.

### Product colors

Defined in [`src/tokens/tokens.css`](../src/tokens/tokens.css), with contrast listed for each pair.

| Role    | Token                      | Light     | Dark      |
| ------- | -------------------------- | --------- | --------- |
| Text    | `--sta-color-text`         | `#1c1d20` | `#e9e9ec` |
| Surface | `--sta-color-surface`      | `#ffffff` | `#18191c` |
| Border  | `--sta-color-border`       | `#85888f` | `#7b7e85` |
| Action  | `--sta-color-action-bg`    | `#1f5fbf` | `#7ba7ea` |
| Info    | `--sta-color-info-icon`    | `#1f5fbf` | `#9abdf1` |
| Success | `--sta-color-success-icon` | `#1a7a45` | `#5cc489` |
| Warning | `--sta-color-warning-icon` | `#946000` | `#e5b550` |
| Danger  | `--sta-color-danger-icon`  | `#c2322b` | `#ee6b62` |

Text needs 4.5:1; control edges, icons, and focus rings need 3:1. Never show status by color alone.

### Typography

| Where                    | Font                                   |
| ------------------------ | -------------------------------------- |
| Wordmark, brand headings | Young Serif 400, tracking -1%          |
| Brand and docs text      | Instrument Sans 400, 500, 600, and 700 |
| Code                     | IBM Plex Mono 400 and 600              |
| Inside components        | The page's own font, always inherited  |

| Role       | Token prefix             | Size    | Line height |
| ---------- | ------------------------ | ------- | ----------- |
| Display    | `--sta-type-display-lg`  | 36–48px | 1.1         |
| Headline   | `--sta-type-headline-lg` | 28–32px | 1.2         |
| Subheading | `--sta-type-headline-md` | 22–24px | 1.2         |
| Title      | `--sta-type-title-md`    | 18px    | 1.4         |
| Body       | `--sta-type-body-md`     | 16px    | 1.5         |
| Label      | `--sta-type-label-md`    | 16px    | 1.25        |
| Caption    | `--sta-type-caption`     | 12px    | 1.4         |

The tokens use rem; the sizes assume a 16px root. Field text never goes below 1rem, because iOS
zooms in on smaller fields.

### Spacing and shape

| Token           | Value | Typical use      |
| --------------- | ----- | ---------------- |
| `--sta-space-1` | 4px   | Icon and text    |
| `--sta-space-2` | 8px   | Inside controls  |
| `--sta-space-3` | 12px  | Related items    |
| `--sta-space-4` | 16px  | Default gap      |
| `--sta-space-6` | 24px  | Panels and cards |
| `--sta-space-8` | 32px  | Between sections |

Corners are 6px on buttons and fields and 8px on panels and popups. Targets are at least 24×24px;
the default button is 40px tall.

### Icons

- 16×16 grid, 1.5 stroke, round caps and joins, no fill, `currentColor`.
- Small dots and the play triangle are filled, so they stay visible at 16px.
- Icons that point along the text flip in right-to-left languages.
- Icons are decorative by default. Give one a `label` only when it carries meaning on its own.
- Prefer a word to an unclear icon. No emoji, mascots, or 3D illustration.

## 4. Voice and tone

| Trait       | Do                                        | Don't                            |
| ----------- | ----------------------------------------- | -------------------------------- |
| **Plain**   | "Closes the dialog."                      | "Seamlessly dismisses the modal" |
| **Exact**   | "Escape closes it."                       | "Supports keyboard interaction"  |
| **Candid**  | "Doesn't render on the server."           | Leaving it out                   |
| **Helpful** | "Use `label` when the button is an icon." | "Invalid usage"                  |

Write in US English, address the reader as "you", and use sentence case for headings. Avoid
"simply", "just", "easy", and "powerful".

**Documentation** says what the component does, then when to use it:

> Use a dialog when people must respond before continuing. Escape closes it, and focus returns to
> the button that opened it.

**Console messages** give the element, the problem, the valid choices, and what happens now:

```text
<sta-button>: unknown variant "ghost". Use "default", "primary", "success", "warning", "danger"; showing "default".
```

**Changelog entries** lead with what changed for the user, and name the element. Breaking changes
say what to do:

> **Breaking:** `<sta-example>` renames `kind` to `variant`. Replace `kind="…"` with `variant="…"`.

**The README** answers three questions on the first screen: what it is, how to install it, and what
it looks like in HTML. Use at most three badges.

## 5. Component design principles

1. **Follow the pattern.** Name the [WAI-ARIA APG pattern](https://www.w3.org/WAI/ARIA/apg/patterns/)
   and implement every key in it. List any difference with a reason.
2. **Use native elements before ARIA.**
3. **Same job, same name.** `variant`, `label`, `hint`, `error`, and `open` mean the same thing
   everywhere.
4. **`variant` changes appearance only.** Different behavior gets its own attribute.
5. **Never lose focus.** Show it at 3:1 contrast, and return it when something closes.
6. **Support everyone's settings:** right-to-left, reduced motion, forced colors, and 200% zoom.

**Theming.** Components read a component token, which falls back to a semantic one. Raw values never
appear in component styles.

| Tier      | Example                 | Who sets it                 |
| --------- | ----------------------- | --------------------------- |
| Global    | `--sta-color-blue-600`  | Staple                      |
| Semantic  | `--sta-color-action-bg` | You, to theme everything    |
| Component | `--sta-card-radius`     | You, to theme one component |

```css
:root {
  --sta-color-action-bg: #b0266f;
  --sta-color-action-bg-hover: #97215f;
  --sta-color-action-bg-pressed: #821c52;
}

sta-card {
  --sta-card-radius: 0;
}
```

Reach for tokens first, then `::part()`. See the [theming guide](guides/theming.md).

**Framework-agnostic constraints**

- Every feature works from plain HTML. Only objects, arrays, and functions may need JavaScript.
- Content goes in slots, not in framework templates or render props.
- Events are DOM events. Form controls work in a native `<form>`.
- Importing a module is safe on a server, but components render in the browser.

## 6. Documentation standards

Each component has `<name>.docs.md`, in this order:

1. **Introduction:** what it does, its APG pattern, and one hero example
2. **Usage:** with a bundler, then in plain HTML
3. **Examples:** one for each variant and state
4. **API:** the tables below
5. **Accessibility notes:** keys, names, and what authors must do
6. **Known limits**
7. **Do and don't**

| Table                     | Columns                                         |
| ------------------------- | ----------------------------------------------- |
| Properties and attributes | Property, Attribute, Type, Default, Description |
| Events                    | Event, Detail, Fired when                       |
| Slots                     | Slot, Description                               |
| Parts                     | Part, Description                               |
| CSS custom properties     | Property, Default, Description                  |

The site generates its tables from JSDoc, so fix a wrong description in the source.

### Framework examples

Component pages use plain HTML. Framework syntax lives on one page,
[Use with a framework](../site/src/content/docs/frameworks.mdx), so it's correct in one place.

| Framework  | Listen for `sta-open` on `<sta-select>`                 |
| ---------- | ------------------------------------------------------- |
| JavaScript | `select.addEventListener('sta-open', onOpen)`           |
| React 19   | `<sta-select label="Size" onsta-open={onOpen}>`         |
| Vue 3      | `<sta-select label="Size" @sta-open="onOpen">`          |
| Angular    | `<sta-select label="Size" (sta-open)="onOpen($event)">` |
| Svelte 5   | `<sta-select label="Size" onsta-open={onOpen}>`         |

### Code snippets

- Every example runs when pasted. Show the import once, under Usage.
- Give each block a language, use two-space indents, and keep lines under 100 characters.
- Use realistic content ("Save changes"), not "Lorem ipsum" or "foo".
- Always write closing tags: `<sta-input label="Name"></sta-input>`.
- Include labels, so copied code is accessible.

## 7. Contribution guidelines

1. **Check the scope.** Name the gap it fills over the native element. If there isn't one, don't
   build it.
2. **Agree on the API first.** Write `<name>.spec.md` from the
   [template](templates/component.spec.md) and get it approved before coding.
3. **Agree on the look.** Write `<name>.visual.md` from the
   [template](templates/component.visual.md), using token values.
4. **Build and test** in Chromium, Firefox, and WebKit, with an axe check for every state.
5. **Document it** as in section 6, and add a changeset with `npx changeset`.

Before you ask for review:

- [ ] Names follow section 2, and match similar components
- [ ] The default look uses the product palette and only tokens
- [ ] It works in plain HTML, both themes, and right-to-left
- [ ] Icons follow the house style
- [ ] Text, warnings, and the changeset follow section 4
- [ ] Claims follow section 1

The full checklist is in `CLAUDE.md`, section 8.

## 8. Assets and resources

| Asset                           | Status | Where                                                     |
| ------------------------------- | ------ | --------------------------------------------------------- |
| Favicon (SVG)                   | Ready  | [`site/public/favicon.svg`](../site/public/favicon.svg)   |
| Product tokens (CSS)            | Ready  | [`src/tokens/tokens.css`](../src/tokens/tokens.css)       |
| Built-in icons                  | Ready  | [`src/internal/icons.ts`](../src/internal/icons.ts)       |
| Fonts (SIL Open Font License)   | Ready  | Google Fonts: Young Serif, Instrument Sans, IBM Plex Mono |
| Spec and visual templates       | Ready  | [`docs/templates/`](templates/)                           |
| Pull request template           | Ready  | [`.github/`](../.github/pull_request_template.md)         |
| Wordmark (SVG, light and dark)  | To do  | Text converted to outlines                                |
| Brand color tokens (CSS)        | To do  | Docs site only; not in the package                        |
| README header (light and dark)  | To do  | Uses the wordmark                                         |
| Social preview image (1280×640) | To do  | GitHub repository settings                                |
| Talk slide template             | To do  | Paper background, one statement or code sample per slide  |
| `CONTRIBUTING.md`               | To do  | Short, linking to section 7                               |
