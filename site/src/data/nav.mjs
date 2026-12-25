// The docs site's top navigation (Figma: "Chosen: Search first, offset fill", Top bar). Each
// section is current when the page's path starts with one of its prefixes; the sidebar then
// shows that section's pages.
import { components } from './components.mjs';
import { withBase, withoutBase } from '../lib/base.mjs';

export const repository = 'https://github.com/kelseythejackson/staple-ui';

export const sections = [
  { label: 'Get started', href: withBase('/get-started/'), prefixes: ['/get-started/'] },
  {
    label: 'Components',
    href: withBase(`/components/${components[0].name}/`),
    prefixes: ['/components/'],
  },
  {
    label: 'Guides',
    href: withBase('/guides/choosing-a-selection-control/'),
    prefixes: ['/guides/'],
  },
  { label: 'Theming', href: withBase('/theming/guide/'), prefixes: ['/theming/', '/utilities/'] },
  { label: 'Accessibility', href: withBase('/accessibility/'), prefixes: ['/accessibility/'] },
];

/** The section a path belongs to, or undefined (home, design systems, contribute). */
export function currentSection(pathname) {
  const bare = withoutBase(pathname);
  const path = bare.endsWith('/') ? bare : `${bare}/`;
  return sections.find((s) => s.prefixes.some((p) => path.startsWith(p)));
}
