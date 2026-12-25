import { expect } from '@open-wc/testing';
import { StaButton } from '../components/button/button.js';
import { customElement, defineElement, resetDefineWarning } from './define.js';

/** Captures console.warn while `run` runs. */
async function warnings(run: () => unknown): Promise<string[]> {
  const seen: string[] = [];
  const original = console.warn;
  console.warn = (...args: unknown[]) => seen.push(args.map(String).join(' '));
  try {
    await run();
  } finally {
    console.warn = original;
  }
  return seen;
}

let count = 0;
const uniqueTag = () => `sta-define-test-${++count}`;

describe('defineElement (duplicate-define guard)', () => {
  beforeEach(() => resetDefineWarning());

  it('defines a name that is free', async () => {
    const tag = uniqueTag();
    class First extends HTMLElement {}
    defineElement(tag, First);
    await expect(customElements.get(tag) === First).to.equal(true);
  });

  it('keeps the first class, does not throw, and warns once for a taken name', async () => {
    const tag = uniqueTag();
    class First extends HTMLElement {}
    class Second extends HTMLElement {}
    defineElement(tag, First);
    const seen = await warnings(() => defineElement(tag, Second));
    await expect(customElements.get(tag) === First).to.equal(true);
    await expect(seen.length).to.equal(1);
    expect(seen[0]).to.include(`<${tag}> is already defined`);
  });

  it('warns once per page, not once per element', async () => {
    const a = uniqueTag();
    const b = uniqueTag();
    defineElement(a, class extends HTMLElement {});
    defineElement(b, class extends HTMLElement {});
    const seen = await warnings(() => {
      defineElement(a, class extends HTMLElement {});
      defineElement(b, class extends HTMLElement {});
    });
    await expect(seen.length).to.equal(1);
  });

  it('says nothing when the same class is defined again', async () => {
    const tag = uniqueTag();
    class Only extends HTMLElement {}
    defineElement(tag, Only);
    const seen = await warnings(() => defineElement(tag, Only));
    await expect(seen.length).to.equal(0);
  });

  it('works as a class decorator, as Lit’s does', async () => {
    const tag = uniqueTag();
    @customElement(tag)
    class Decorated extends HTMLElement {}
    await expect(customElements.get(tag) === Decorated).to.equal(true);
  });

  it('lets a second copy of a component load without throwing', async () => {
    // The Button module evaluated again under another URL: a second copy, with its own class.
    // The source's own URL: the test server maps `.js` to `.ts` only in static imports.
    const url = new URL('../components/button/button.ts', import.meta.url);
    url.searchParams.set('second-copy', '1');
    let failure = '';
    const seen = await warnings(async () => {
      try {
        await import(/* @vite-ignore */ url.href);
      } catch (error) {
        failure = error instanceof Error ? `${error.name}: ${error.message}` : 'error';
      }
    });
    await expect(failure).to.equal('');
    await expect(customElements.get('sta-button') === StaButton).to.equal(true);
    expect(seen.join('\n')).to.include('<sta-button> is already defined');
  });
});
