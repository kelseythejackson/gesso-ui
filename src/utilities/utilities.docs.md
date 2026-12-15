# Utilities

Gesso's utility classes are plain CSS for page layout and common styles: stacks, clusters,
grids, gaps, text sizes, colors, resets, prose, and visually hidden text. There's no JavaScript
and no shadow DOM, and every value comes from Gesso's [tokens](/theming/tokens/), so a theme
changes the utilities along with the components.

Specification and design decisions: [`utilities.spec.md`](./utilities.spec.md).

## Setup

Load the tokens, then either utility file, or both. Each works on its own.

```html
<link rel="stylesheet" href="/node_modules/gesso-ui/src/tokens/tokens.css" />
<link rel="stylesheet" href="/node_modules/gesso-ui/src/utilities/layout.css" />
<link rel="stylesheet" href="/node_modules/gesso-ui/src/utilities/style.css" />
```

With a bundler:

```js
import 'gesso-ui/tokens.css';
import 'gesso-ui/utilities/layout.css';
import 'gesso-ui/utilities/style.css';
```

### Names

Every class is `gs-<utility>`, with a modifier after two hyphens and a breakpoint after `@`:

| Class                | Means                                     |
| -------------------- | ----------------------------------------- |
| `gs-stack`           | A stack with its default gap              |
| `gs-gap--6`          | Gap set to `--gs-space-6`                 |
| `gs-grid--cols-3@md` | Three columns from the `md` breakpoint up |

Some layouts take a setting through a custom property instead of a class, such as
`--mn-flank-size` or `--mn-grid-min`. Set it in a `style` attribute or your own CSS.

### Breakpoints

Mobile first: a class with `@md` applies from that width up. Widths are in `em`, so they follow
the reader's text size.

| Suffix | From          |
| ------ | ------------- |
| `@sm`  | 40em (640px)  |
| `@md`  | 48em (768px)  |
| `@lg`  | 64em (1024px) |
| `@xl`  | 80em (1280px) |

Responsive variants exist where layouts usually change with width: alignment, flex direction and
wrapping, gaps, grid columns and rows, justify content, text size and alignment, and visually
hidden.

### Your CSS wins

Every utility has the specificity of one class, and the rules a utility applies to children
(prose, flank, frame) use `:where()`, which adds none. So any class of yours overrides a utility
when your stylesheet loads after it, without `!important`. The one exception is
`gs-visually-hidden`, which must win over any display or size rule.

### Spacing

There are no margin or padding utilities. Layouts space their children with `gap`; padding
belongs to your component or page CSS. Examples on this page set padding inline only to show the
boxes.

## Layout examples

### Stack

A column with space between its children. `gs-stack` uses `--gs-space-4`; add a gap class to
change it. `gs-stack--split-after-n` pushes everything after the nth child to the end, such as a
card footer.

```html
<!-- example: stack -->
<div class="gs-stack gs-gap--3" style="max-inline-size: 20rem">
  <h3 class="gs-text--lg">Plan</h3>
  <p>Unlimited projects, five members.</p>
  <gs-button>Choose plan</gs-button>
</div>
```

```html
<!-- example: stack-split -->
<div
  class="gs-stack gs-stack--split-after-2 gs-border gs-rounded--box"
  style="block-size: 14rem; max-inline-size: 16rem; padding: var(--gs-space-4)"
>
  <h3 class="gs-text--lg">Team</h3>
  <p>Shared billing and roles.</p>
  <gs-button>Upgrade</gs-button>
</div>
```

### Cluster

A row of items that wraps, centered on the cross axis, with a small gap. For tags, buttons, and
metadata.

```html
<!-- example: cluster -->
<div class="gs-cluster">
  <gs-button>Save</gs-button>
  <gs-button>Save as draft</gs-button>
  <gs-button>Cancel</gs-button>
</div>
```

### Split

Two groups pushed to opposite ends, wrapping when there isn't room.

```html
<!-- example: split -->
<div class="gs-split" style="inline-size: 100%">
  <strong>3 items selected</strong>
  <div class="gs-cluster">
    <gs-button>Move</gs-button>
    <gs-button>Delete</gs-button>
  </div>
</div>
```

### Flank

Two children: one sized to `--mn-flank-size` (or its content), the other taking the rest. When
the fluid side would be narrower than `--mn-flank-min` (50% by default), they stack. Add
`gs-flank--end` to put the sized side at the end. No media query is needed.

```html
<!-- example: flank -->
<div class="gs-flank" style="--mn-flank-size: 12rem; inline-size: 100%">
  <nav
    aria-label="Sections"
    class="gs-bg--raised gs-rounded--box"
    style="padding: var(--gs-space-3)"
  >
    Sections
  </nav>
  <div class="gs-border gs-rounded--box" style="padding: var(--gs-space-3)">
    Main content. Narrow the window and the sections move above it.
  </div>
</div>
```

### Frame

A fixed aspect ratio. A single image, video, or iframe inside fills the frame and is cropped to
fit. Ratios: `1x1`, `4x3`, `3x2`, `16x9` (the default), `21x9`, or set `--mn-frame-ratio`.

```html
<!-- example: frame -->
<div class="gs-frame gs-frame--4x3 gs-rounded--box" style="inline-size: 16rem">
  <img
    alt="A gradient from blue to green"
    src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3ClinearGradient id='g'%3E%3Cstop stop-color='%231c43b3'/%3E%3Cstop offset='1' stop-color='%23186433'/%3E%3C/linearGradient%3E%3Crect width='4' height='3' fill='url(%23g)'/%3E%3C/svg%3E"
  />
</div>
```

### Grid

Equal columns with `gs-grid--cols-{1–6, 12}` and rows with `gs-grid--rows-{1–6}`. Or let the
browser decide: `gs-grid--fit` and `gs-grid--fill` make as many columns as fit, each at least
`--mn-grid-min` wide (16rem by default) and never wider than the container.

```html
<!-- example: grid-responsive -->
<ul
  class="gs-reset-list gs-grid gs-grid--cols-1 gs-grid--cols-2@sm gs-grid--cols-4@lg"
  role="list"
  style="inline-size: 100%"
>
  <li class="gs-bg--raised gs-rounded--box" style="padding: var(--gs-space-3)">One</li>
  <li class="gs-bg--raised gs-rounded--box" style="padding: var(--gs-space-3)">Two</li>
  <li class="gs-bg--raised gs-rounded--box" style="padding: var(--gs-space-3)">Three</li>
  <li class="gs-bg--raised gs-rounded--box" style="padding: var(--gs-space-3)">Four</li>
</ul>
```

```html
<!-- example: grid-fit -->
<div class="gs-grid gs-grid--fit gs-gap--3" style="--mn-grid-min: 10rem; inline-size: 100%">
  <div class="gs-border gs-rounded--box" style="padding: var(--gs-space-3)">Fits</div>
  <div class="gs-border gs-rounded--box" style="padding: var(--gs-space-3)">as many</div>
  <div class="gs-border gs-rounded--box" style="padding: var(--gs-space-3)">columns</div>
  <div class="gs-border gs-rounded--box" style="padding: var(--gs-space-3)">
    as there's room for
  </div>
</div>
```

### Flex, wrapping, alignment, and justify

Building blocks for your own layouts: `gs-flex`, `gs-inline-flex`, `gs-flex--row`,
`gs-flex--column`, `gs-wrap`, `gs-nowrap`, `gs-wrap-reverse`; `gs-align--{start, center, end,
stretch, baseline}` and `gs-align-self--*` on the cross axis; `gs-justify--{start, center, end,
between, around, evenly}` on the main axis.

```html
<!-- example: flex -->
<div
  class="gs-flex gs-flex--column gs-flex--row@md gs-align--center gs-justify--between gs-gap--4"
  style="inline-size: 100%"
>
  <span class="gs-text--xl gs-weight--strong">Gesso</span>
  <span class="gs-fg--subtle">A column on narrow screens, a row from md up.</span>
</div>
```

### Gaps

`gs-gap--{0, 1, 2, 3, 4, 6, 8}`, or one axis with `gs-row-gap--*` and `gs-column-gap--*`. Each
is the space token of the same number. A gap class overrides a layout's default gap.

```html
<!-- example: gaps -->
<div class="gs-cluster gs-gap--8"><span>Wide</span><span>gaps</span><span>here</span></div>
```

### Widths

`gs-width--{xs, sm, md, lg, xl}` sets a width that never overflows its container
(`min(100%, …)`), for a form or a panel. `gs-max-width--{xs, sm, md, lg, xl}` caps the width
instead, for text or a notice that can be narrower. The sizes are the width tokens: 16, 20, 24, 32,
and 36rem. `gs-width--full` fills the container; `gs-max-width--measure` keeps text at a comfortable
line length (65ch).

```html
<!-- example: widths -->
<div class="gs-stack gs-gap--2">
  <div class="gs-width--xs gs-bg--raised gs-border gs-rounded--sm">xs: 16rem</div>
  <div class="gs-width--md gs-bg--raised gs-border gs-rounded--sm">md: 24rem</div>
  <div class="gs-width--xl gs-bg--raised gs-border gs-rounded--sm">xl: 36rem</div>
  <p class="gs-max-width--measure" style="margin: 0">
    A paragraph capped at the measure keeps its lines short enough to read comfortably, however wide
    its container is.
  </p>
</div>
```

## Style examples

### Color

`gs-bg--{surface, raised, inverse, selected, info, success, warning, danger}` set a background
and a matching text color, so the pair always meets 4.5:1. `gs-fg--{default, subtle, inverse,
link, info, success, warning, danger}` set only the text color, each at 4.5:1 or more on the
page surface. `gs-border` draws a border with the token width and color; `gs-border--{subtle,
strong, info, success, warning, danger}` change its color.

```html
<!-- example: color -->
<div class="gs-stack gs-gap--2" style="inline-size: 100%">
  <p
    class="gs-bg--info gs-border gs-border--info gs-rounded--box"
    style="padding: var(--gs-space-3)"
  >
    Your trial ends in 3 days.
  </p>
  <p
    class="gs-bg--danger gs-border gs-border--danger gs-rounded--box"
    style="padding: var(--gs-space-3)"
  >
    Payment failed.
  </p>
  <p>
    <span class="gs-fg--subtle">Last saved</span> <span class="gs-fg--success">2 minutes ago</span>
  </p>
</div>
```

Color says nothing to people who can't see it: put the meaning in the words too, as above.

### Native resets

Opt-in resets that remove the browser's chrome from one element: `gs-reset-button`,
`gs-reset-input`, `gs-reset-list`, and `gs-reset-fieldset`. They keep the element's meaning, and
reset buttons and inputs keep Gesso's focus ring. There's no global reset.

```html
<!-- example: resets -->
<nav aria-label="Footer">
  <ul class="gs-reset-list gs-cluster gs-gap--4" role="list">
    <li><a href="#about">About</a></li>
    <li><a href="#help">Help</a></li>
    <li><button class="gs-reset-button gs-fg--link" type="button">Cookie settings</button></li>
  </ul>
</nav>
```

Safari stops treating a list as a list when its markers are removed, so add `role="list"` to a
reset list whose count matters.

### Prose

`gs-prose` styles long-form content: headings, paragraph spacing, lists, links, code, quotes,
tables, and images, with lines capped at `--gs-measure` (65ch). Its styles have no
specificity, so your own classes inside it win. Links are underlined, with a visited color and a
focus ring.

```html
<!-- example: prose -->
<article class="gs-prose">
  <h2>Release notes</h2>
  <p>
    This release adds <a href="#utilities">utility classes</a> for layout and style, and a
    <code>--gs-measure</code> token.
  </p>
  <ul>
    <li>Stacks, clusters, and grids</li>
    <li>Text sizes from the type tokens</li>
  </ul>
  <blockquote>Layouts space their children with gap, not margins.</blockquote>
</article>
```

### Reducing FOUC and FOUCE

A flash of unstyled content (FOUC) happens before styles load; a flash of undefined custom
elements (FOUCE) happens before components register, when their light-DOM content shows raw.

- **`gs-defined`** on a container hides any custom element inside it until it's defined,
  keeping its space so nothing jumps. Put it around the parts of the page that use components,
  not on `<body>`: if a script fails, everything inside stays hidden.
- **`gs-loading`** on `<html>` turns component motion off while the page loads, so nothing
  animates into place. Remove it once the page has loaded:

```html
<html class="gs-loading">
  <!-- ... -->
  <script>
    addEventListener('load', () => document.documentElement.classList.remove('gs-loading'));
  </script>
</html>
```

```html
<!-- example: defined -->
<div class="gs-defined gs-cluster">
  <gs-button>Defined: shown</gs-button>
  <gs-not-yet-defined>Never defined: hidden</gs-not-yet-defined>
</div>
```

For fonts, use `font-display: swap` (or `optional`) and preload the fonts the first screen
needs; load Gesso's scripts as modules in the `<head>` so components register early.

### Rounding

`gs-rounded--{none, sm, md, lg, full}` from the radius scale, and `gs-rounded--{box, control,
popup}` from the semantic radius tokens, so they match the components.

```html
<!-- example: rounding -->
<div class="gs-cluster gs-gap--4">
  <span class="gs-bg--raised gs-border gs-rounded--control" style="padding: var(--gs-space-2)"
    >control</span
  >
  <span class="gs-bg--raised gs-border gs-rounded--box" style="padding: var(--gs-space-2)"
    >box</span
  >
  <span class="gs-bg--raised gs-border gs-rounded--full" style="padding: var(--gs-space-2)"
    >full</span
  >
</div>
```

### Type roles

`gs-type--<role>` sets size, line height, weight, and letter spacing together, from the
`--gs-type-<role>-*` tokens. Roles, largest first: `display-lg`, `display-md`, `headline-lg`,
`headline-md`, `headline-sm`, `title-md`, `title-sm`, `body-lg`, `body-md`, `body-sm`, `label-md`,
`label-sm`, and `caption`. Display and headline sizes grow smoothly with the window between 40em
and 80em, and still grow with browser zoom; the others are fixed. Each role has breakpoint
variants (`gs-type--headline-md@lg`).

```html
<!-- example: type-roles -->
<div class="gs-stack gs-gap--2">
  <p class="gs-type--display-md">Display</p>
  <p class="gs-type--headline-lg">Headline</p>
  <p class="gs-type--title-md">Title</p>
  <p class="gs-type--body-md">Body text for reading.</p>
  <p class="gs-type--label-md">Label</p>
  <p class="gs-type--caption gs-fg--subtle">Caption: updated 2 minutes ago</p>
</div>
```

A role is a look, not a heading level: pick the element for the page outline (`h2`) and the role
for its size. A page rule with more than one class or element (a docs site's `.content h2`) wins
over the utility, as with every utility. Keep `caption` for text nobody needs to finish a task, never for errors or prices.

### Text

Size `gs-text--{xs, sm, md, lg, xl, 2xl, 3xl}`, weight `gs-weight--{normal, strong}`, line
height `gs-leading--{tight, normal, loose}`, letter spacing `gs-tracking--{tight, normal, wide}`,
and alignment `gs-text-align--{start, center, end}`, which follows the writing direction.

```html
<!-- example: text -->
<div class="gs-stack gs-gap--1">
  <p class="gs-text--sm gs-tracking--wide gs-fg--subtle">CHANGELOG</p>
  <p class="gs-text--2xl gs-text--3xl@md gs-weight--strong gs-leading--tight">Version 1.0</p>
  <p class="gs-leading--loose">Bigger headings from md up.</p>
</div>
```

`gs-truncate` cuts one line with an ellipsis; `gs-clamp--{2, 3, 4}` cut after that many lines.
The text stays in the page for screen readers and search, but sighted users can't read the rest,
so make it available, such as on the item's own page. A `title` attribute isn't enough: touch and
keyboard users can't see it.

```html
<!-- example: truncate -->
<div class="gs-stack gs-gap--2" style="max-inline-size: 16rem">
  <p class="gs-truncate">A long file name that doesn't fit on one line.pdf</p>
  <p class="gs-clamp--2">
    A summary that runs to several lines is cut after the second one, with an ellipsis at the end of
    what's shown.
  </p>
</div>
```

### Visually hidden

`gs-visually-hidden` hides content from sight and keeps it for screen readers, such as a name
for an icon-only control or extra context for a link. `gs-visually-hidden--focusable` shows the
content while it, or something inside it, has focus: use it for skip links.

```html
<!-- example: visually-hidden -->
<a class="gs-visually-hidden--focusable" href="#main">Skip to content</a>
<a href="#report">Download<span class="gs-visually-hidden"> the 2026 report (PDF)</span></a>
```

Press Tab into the example to see the skip link. Give its target `tabindex="-1"`
(`<main id="main" tabindex="-1">`) so focus moves there in every browser; the
[Landmarks guide](/accessibility/landmarks/) has the whole page. `gs-visually-hidden@md` hides from a breakpoint
up, such as a label shown on small screens and replaced by an icon on wide ones.

### Link hint

`gs-link-hint` gives a hint you write inside a link the look of [`<gs-link>`](/components/link/)'s
own: the icon at the text's size after a small gap, kept on the same line as the last word. Use it
on server-rendered pages, where `<gs-link>` then adds no hint of its own (so the page doesn't change
when it loads). Mark the hint with `data-gs-link-hint`, make it the link's last child, and put the
words in `gs-visually-hidden`:

```html
<!-- example: link-hint -->
<gs-link>
  <a href="https://example.com/bylaws" target="_blank"
    >Harbour bylaws<span data-gs-link-hint class="gs-link-hint"
      ><gs-icon name="new-tab"></gs-icon
      ><span class="gs-visually-hidden"> (opens in a new tab)</span></span
    ></a
  >
</gs-link>
```

Use the icon for the hint: `new-tab`, `external`, or `download`.

## Accessibility notes

- **Layouts don't change reading or focus order.** There's no `row-reverse` class, and grids
  place items in source order. Keep the DOM order the order people should read in (WCAG 1.3.2,
  2.4.3).
- **Visually hidden text is still read.** Don't hide anything sighted users need, and don't hide
  focusable content without `--focusable`.
- **Resets keep the focus ring and the element's role.** A reset list needs `role="list"` in
  Safari when its count matters.
- **Truncated and clamped text is hidden from sight**: make the full text available.
- **Color pairs meet 4.5:1** in the light and dark themes; never rely on color alone.
- **Windows Contrast themes**: `gs-border` borders stay; backgrounds become the system colors.
- **Motion**: utilities add none; `gs-loading` removes component motion while the page loads.
- **Zoom and reflow**: breakpoints are in `em`, so zooming text moves to the narrower layout.

## Known limits

- **No margin or padding utilities**, by design (gap spaces layouts).
- **Responsive variants** exist only for the classes listed under Breakpoints.
- **Media queries, not container queries**: a layout responds to the window, not its container.
  `gs-flank` and `gs-grid--fit` adapt to their container without breakpoints.
- **Utilities don't reach inside components.** Style components with their tokens and parts.

## Do and don't

- **Do** use layout utilities for page structure and components for interactive parts.
- **Do** set a layout's custom property (`--mn-flank-size`) rather than adding your own CSS to
  its children.
- **Don't** stack many utilities to build a component's look; write a class, or use a component.
- **Don't** use visual order to tell a different story than the DOM order.
