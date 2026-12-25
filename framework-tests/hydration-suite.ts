// The hydration suite (hydration.ts): each framework's page, rendered on the server by the build
// (.build/<name>.hydrate.json), is put in the page while Staple's elements are already defined, so
// they upgrade and render over it first, as on a server-rendered page whose scripts load after its
// HTML. Then the framework hydrates it. Imports no Staple code: the app's bundle defines the
// elements, once per page.

// Chai alone: @open-wc/testing loads its own Lit, which would put two Lits on the page.
import { expect } from '@esm-bundle/chai';
import { WRITTEN_BY_DESIGN, type Hydrate, type HydratedApp } from './hydration.js';

type Updatable = HTMLElement & { updateComplete?: Promise<unknown> };

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

/** Lets every Staple element in `root` finish rendering. */
async function settle(root: HTMLElement): Promise<void> {
  await nextFrame();
  const hosts = [...root.querySelectorAll<Updatable>('*')].filter((el) =>
    el.localName.startsWith('sta-'),
  );
  await Promise.all(hosts.flatMap((el) => (el.updateComplete ? [el.updateComplete] : [])));
  await nextFrame();
}

/** The markup with the attributes elements write by design taken out. */
function withoutDesignedAttributes(root: HTMLElement): string {
  const copy = root.cloneNode(true) as HTMLElement;
  for (const [tag, names] of Object.entries(WRITTEN_BY_DESIGN)) {
    for (const el of copy.querySelectorAll(tag)) names.forEach((n) => el.removeAttribute(n));
  }
  return copy.innerHTML;
}

/** Runs the hydration suite against the app bundled as .build/<name>.hydrate.js. */
export function runHydration(name: string): void {
  describe(`${name}: hydrating server-rendered Staple`, () => {
    let hydrate: Hydrate;
    let serverHtml: string;
    let container: HTMLElement;
    let app: HydratedApp | undefined;
    const errors: string[] = [];

    const onError = (event: ErrorEvent) => errors.push(`error: ${event.message}`);
    const onRejection = (event: PromiseRejectionEvent) =>
      errors.push(`unhandled rejection: ${String(event.reason)}`);
    const consoleError = console.error;

    before(async () => {
      ({ hydrate } = (await import(`./.build/${name}.hydrate.js`)) as { hydrate: Hydrate });
      const response = await fetch(new URL(`./.build/${name}.hydrate.json`, import.meta.url));
      const page = (await response.json()) as { head: string; body: string };
      serverHtml = page.body;
      // The head's scripts (Solid's hydration script), run as the page would run them.
      const head = document.createElement('template');
      head.innerHTML = page.head;
      for (const sent of head.content.querySelectorAll('script')) {
        const script = document.createElement('script');
        script.textContent = sent.textContent;
        document.head.append(script);
      }
      window.addEventListener('error', onError);
      window.addEventListener('unhandledrejection', onRejection);
      // React's and Vue's hydration warnings, and React's recoverable errors, arrive here.
      console.error = (...args: unknown[]) => {
        errors.push(`console.error: ${args.map(String).join(' ')}`);
        consoleError.apply(console, args);
      };
    });

    after(() => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
      console.error = consoleError;
    });

    beforeEach(async () => {
      errors.length = 0;
      app = undefined;
      container = document.createElement('div');
      document.body.append(container);
      // The server's HTML, upgraded and rendered by Staple before the framework hydrates it.
      container.innerHTML = serverHtml;
      await settle(container);
    });

    afterEach(async () => {
      await app?.unmount();
      container.remove();
    });

    const hydrated = async () => {
      app = await hydrate(container);
      await app.flush();
      await settle(container);
      await app.flush();
    };

    it('upgrading changes nothing in the server markup but what elements write by design', () => {
      const template = document.createElement('template');
      template.innerHTML = serverHtml;
      // A template's content isn't upgraded: it is the markup as the server sent it.
      const sent = document.createElement('div');
      sent.append(template.content.cloneNode(true));
      // Strings, not nodes (CLAUDE.md section 5: a failed assertion that prints a node stalls).
      expect(withoutDesignedAttributes(container)).to.equal(withoutDesignedAttributes(sent));
      // The author's link hint is the only one: Link added none of its own.
      expect(container.querySelectorAll('sta-link a > [data-sta-link-hint]').length).to.equal(1);
    });

    it('hydrates with no warnings and keeps the server’s elements', async () => {
      const before = [...container.querySelectorAll('*')];
      await hydrated();
      expect(errors.join('\n'), 'errors and warnings while hydrating').to.equal('');
      // A framework that gives up on the server's HTML renders new elements in its place.
      const replaced = before.filter((el) => !container.contains(el)).map((el) => el.localName);
      expect(replaced.join(), 'elements replaced').to.equal('');
    });

    it('the hydrated page responds: a click updates the framework’s state', async () => {
      await hydrated();
      const button = container.querySelector<HTMLElement>('#count')!;
      // click() on the host, which Button handles as a click on its own button (CLAUDE.md
      // section 5): a mouse click from the test runner misses in Firefox while its tab is behind.
      button.click();
      await app!.flush();
      await settle(container);
      expect(button.textContent?.trim()).to.equal('Clicked 1');
      expect(errors.join('\n'), 'errors and warnings').to.equal('');
    });
  });
}
