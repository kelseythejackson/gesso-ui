// Rehype plugin: puts root-relative links in Markdown and MDX under the site's base
// (base.mjs). It rewrites the `href` and `src` of elements, Markdown links included, and of raw
// HTML written in MDX (JSX elements with a plain string value). Code blocks are text, so the
// code shown to readers keeps its links as written.
import { withBase } from './base.mjs';

const ATTRIBUTES = new Set(['href', 'src']);

function visit(node) {
  if (node.type === 'element' && node.properties) {
    for (const name of ATTRIBUTES) {
      if (typeof node.properties[name] === 'string') {
        node.properties[name] = withBase(node.properties[name]);
      }
    }
  } else if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
    for (const attribute of node.attributes ?? []) {
      if (
        attribute.type === 'mdxJsxAttribute' &&
        ATTRIBUTES.has(attribute.name) &&
        typeof attribute.value === 'string'
      ) {
        attribute.value = withBase(attribute.value);
      }
    }
  }
  // Code is shown as written; it isn't a link on this site.
  if (node.type === 'element' && (node.tagName === 'code' || node.tagName === 'pre')) return;
  for (const child of node.children ?? []) visit(child);
}

export default function rehypeBase() {
  return (tree) => visit(tree);
}
