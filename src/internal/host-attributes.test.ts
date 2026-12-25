import { expect } from '@open-wc/testing';
import '../index.js';

/**
 * Elements don't write attributes onto themselves that nobody set (CLAUDE.md section 5,
 * "reflected properties"): a reflected property's default uses Lit's `useDefault: true`. A page
 * would get attributes its author never wrote, and a framework hydrating server-rendered markup
 * reports each one as a mismatch (docs/server-rendering.md, group 1).
 *
 * The attributes an element writes on itself by design are listed here, with the reason.
 */
const BY_DESIGN: Record<string, Record<string, string>> = {
  // The host is the switch, so it is the Tab stop (CLAUDE.md section 5, Switch).
  'sta-switch': { tabindex: 'the host is the focusable control' },
  // Each menu is a popover of its own (CLAUDE.md section 5, Menubar).
  'sta-menu': { popover: 'a menu is a manual popover' },
};

interface Manifest {
  modules: { declarations?: { tagName?: string }[] }[];
}

describe('elements write no attributes on themselves that nobody set', () => {
  it('holds for every element, created bare', async function () {
    this.timeout(20000);
    const manifest = (await (await fetch('/custom-elements.json')).json()) as Manifest;
    const tags = manifest.modules
      .flatMap((m) => m.declarations ?? [])
      .map((d) => d.tagName)
      .filter((t): t is string => Boolean(t))
      .sort();
    const container = document.createElement('div');
    document.body.append(container);
    const written: string[] = [];
    try {
      for (const tag of tags) {
        const el = document.createElement(tag) as HTMLElement & {
          updateComplete?: Promise<unknown>;
        };
        container.append(el);
        await el.updateComplete;
        await new Promise((r) => requestAnimationFrame(r));
        await el.updateComplete;
        const allowed = BY_DESIGN[tag] ?? {};
        for (const { name, value } of el.attributes) {
          if (allowed[name] === undefined) written.push(`<${tag} ${name}="${value}">`);
        }
        el.remove();
      }
    } finally {
      container.remove();
    }
    await expect(written.join('\n')).to.equal('');
  });
});
