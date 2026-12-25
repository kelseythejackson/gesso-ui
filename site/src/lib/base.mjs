// The docs site is served from GitHub Pages at a project URL,
// https://kelseythejackson.github.io/staple-ui/, so every page and asset sits under `base`.
// Links in the site's sources start at the root (`/get-started/`), as if the site were at `/`:
// `withBase()` puts them under `base` in components, and `rehypeBase` (rehype-base.mjs) does the
// same for Markdown and MDX. Change the address here and in astro.config.mjs's `site` only.

/** The path the site is served under, with a trailing slash. */
export const base = '/staple-ui/';

/** A root-relative path (`/x/`) under `base`; anything else (`#x`, `https:`, `//host`) as is. */
export function withBase(path) {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return path;
  if (path === base.slice(0, -1) || path.startsWith(base)) return path;
  return base + path.slice(1);
}

/** A page's path without `base`, so it can be compared with root-relative paths. */
export function withoutBase(pathname) {
  return pathname.startsWith(base) ? `/${pathname.slice(base.length)}` : pathname;
}

/** Root-relative `href` and `src` attributes in an HTML string, put under `base`. */
export function rebaseHtml(html) {
  return html.replace(/\b(href|src)=(["'])(\/(?!\/)[^"']*)\2/g, (_, name, quote, path) => {
    return `${name}=${quote}${withBase(path)}${quote}`;
  });
}
