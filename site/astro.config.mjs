// @ts-check
// Staple docs site: Astro Starlight (docs/decisions.md, decision 7).
// Run from the repository root with `npm run docs:dev` or `npm run docs:build`. The scripts
// `cd site` rather than pass `--root site`: Astro 7 can start dev/preview as a background
// process from the project root, and a relative --root would then resolve to site/site.
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { components, groups, planned, subgroups } from './src/data/components.mjs';
import { guides } from './src/data/guides.mjs';
import { base } from './src/lib/base.mjs';
import rehypeBase from './src/lib/rehype-base.mjs';

// Components grouped by job (site/src/data/components.mjs), then the planned list. A group with
// sub-headings (Form controls) holds one nested group per sub-heading.
const pages = (list) => list.map((c) => `components/${c.name}`);
const componentGroups = groups.map((label) => {
  const inGroup = components.filter((c) => c.group === label);
  return {
    label,
    items: subgroups[label]
      ? subgroups[label].map((sub) => ({
          label: sub,
          items: pages(inGroup.filter((c) => c.subgroup === sub)),
        }))
      : pages(inGroup),
  };
});

export default defineConfig({
  // GitHub Pages project URL (.github/workflows/docs.yml). Root-relative links in the site's
  // sources are put under `base` by withBase() and rehypeBase (src/lib/base.mjs).
  site: 'https://kelseythejackson.github.io',
  base,
  markdown: { rehypePlugins: [rehypeBase] },
  integrations: [
    starlight({
      title: 'Staple',
      description: 'Accessible, platform-agnostic web components built with Lit.',
      // Staple's type (docs/naming/visual-identity.md, option T2): Young Serif for headings,
      // Instrument Sans for text, IBM Plex Mono for code. Young Serif has one weight (400).
      head: [
        { tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' } },
        {
          tag: 'link',
          attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=Instrument+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Young+Serif&display=swap',
          },
        },
      ],
      // Staple design tokens first, then site styles that read them.
      // The utilities load last so their classes win ties with the site's example canvas rules.
      customCss: [
        '../src/tokens/tokens.css',
        './src/styles/site.css',
        './src/styles/home.css',
        '../src/utilities/layout.css',
        '../src/utilities/style.css',
      ],
      // Registers Staple components on every page (see Head.astro); the home page's hero is ours.
      // The header, sidebar, and component page titles follow Figma ("Chosen: Search first, offset
      // fill"): Header.astro, Sidebar.astro, PageTitle.astro.
      components: {
        Head: './src/components/Head.astro',
        Hero: './src/components/Hero.astro',
        Header: './src/components/Header.astro',
        Sidebar: './src/components/Sidebar.astro',
        PageTitle: './src/components/PageTitle.astro',
      },
      // Code blocks get a sta-button "Copy code" control instead (see Head.astro).
      expressiveCode: { frames: { showCopyToClipboardButton: false } },
      // Sections by audience and task: use, theme, check accessibility, contribute.
      sidebar: [
        { label: 'Get started', link: '/get-started/' },
        { label: 'Translating Staple', link: '/localization/' },
        { label: 'Formatting numbers and dates', link: '/formatting/' },
        { label: 'Screen reader announcements', link: '/announcements/' },
        { label: 'Use with a framework', link: '/frameworks/' },
        {
          label: 'Components',
          items: [
            ...componentGroups,
            // The planned list, only while something is planned (landmarks.spec.md decision C).
            ...(planned.length > 0
              ? [
                  {
                    label: 'Planned',
                    link: '/components/planned/',
                    badge: { text: String(planned.length), variant: 'default' },
                  },
                ]
              : []),
          ],
        },
        // "Choosing a component" guides (site/src/data/guides.mjs).
        { label: 'Guides', items: guides.map((g) => `guides/${g.slug}`) },
        { label: 'Theming', items: ['theming/guide', 'theming/tokens'] },
        { label: 'Utilities', link: '/utilities/' },
        { label: 'Design systems', items: ['design-system/guide'] },
        {
          label: 'Accessibility',
          items: [
            'accessibility',
            'accessibility/keyboard',
            'accessibility/screen-readers',
            'accessibility/landmarks',
          ],
        },
        // Generated from CLAUDE.md and docs/ by site/scripts/sync-content.mjs.
        {
          label: 'Contribute',
          items: ['contribute/shadow-dom-a11y'],
        },
        // Generated from Changesets by site/scripts/sync-content.mjs.
        { label: 'Changelog', link: '/changelog/' },
      ],
    }),
  ],
  vite: {
    // Component source and tokens live outside the site root, in ../src.
    server: { fs: { allow: ['..'] } },
  },
});
