// Checks the built docs site (site/dist) for root-relative links outside the site's base
// (src/lib/base.mjs). The site is served from a GitHub Pages project URL, so a link written as
// `/get-started/` instead of under `/staple-ui/` is a 404 there, while it works in no other way
// the site could be checked. Run after `astro build`; `npm run docs:build` runs it.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { base } from '../src/lib/base.mjs';

const dist = join(import.meta.dirname, '..', 'dist');

function* files(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else if (/\.(html|css)$/.test(entry.name)) yield path;
  }
}

// Attributes and CSS url()s that start at the root (`/x`, not `//host`). Code shown on a page is
// escaped (`&quot;`), so it never matches.
const PATTERN =
  /\b(?:href|src|action|poster|srcset)=["']?(\/(?!\/)[^"'\s>]*)|url\(["']?(\/(?!\/)[^"')]*)/g;

const problems = [];
for (const file of files(dist)) {
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(PATTERN)) {
    const path = match[1] ?? match[2];
    if (!path.startsWith(base)) problems.push(`${relative(dist, file)}: ${path}`);
  }
}

if (problems.length > 0) {
  console.error(
    `${problems.length} link(s) outside ${base}, which are 404s on GitHub Pages. Write them ` +
      `with withBase() in components, or as plain links in Markdown (src/lib/base.mjs):`,
  );
  for (const problem of [...new Set(problems)].slice(0, 50)) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(`Docs links: every root-relative link is under ${base}.`);
