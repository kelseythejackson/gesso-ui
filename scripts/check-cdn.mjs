// Checks the no-build (CDN) files in dist/cdn/ (run `npm run build:cdn` first) in Chromium,
// Firefox, and WebKit. Playwright serves dist/cdn/ from a pretend CDN origin and the test page from
// another origin, so no local server is needed and cross-origin loading is exercised:
//
// - staple.js alone (no import map) defines and renders every element;
// - the autoloader loads only the modules the page uses, finds elements added later, and finds
//   elements in a shadow root through discover();
// - staple.js loaded twice (two copies of Staple, each with its own Lit) logs one warning instead of
//   throwing, and the first copy's elements work;
// - nothing is requested from anywhere but the two origins, and nothing logs an error.

// The functions passed to `evaluate()` run in the browser, hence its globals here.
/* global URL, window, document, customElements, getComputedStyle */

import { chromium, firefox, webkit } from 'playwright';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cdnDir = join(root, 'dist', 'cdn');
if (!existsSync(join(cdnDir, 'autoloader.js'))) {
  throw new Error('dist/cdn/ is missing: run `npm run build:cdn` first');
}
const manifest = JSON.parse(readFileSync(join(root, 'custom-elements.json'), 'utf8'));
const allTags = manifest.modules.flatMap((m) =>
  (m.declarations ?? []).filter((d) => d.tagName).map((d) => d.tagName),
);

const CDN = 'https://cdn.staple.test/';
const SITE = 'https://site.staple.test/';
const TYPES = { '.js': 'text/javascript', '.css': 'text/css' };

const page = (head, body) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="${CDN}tokens.css">${head}</head><body>${body}</body></html>`;

const MARKUP = `<main>
  <sta-button id="b">Save</sta-button>
  <sta-link><a href="https://example.com/" target="_blank">Source</a></sta-link>
  <sta-tree label="Files"><sta-tree-item open>Docs<sta-tree-item>Report</sta-tree-item></sta-tree-item></sta-tree>
  <sta-select label="Size"><sta-option value="s">Small</sta-option><sta-option value="m">Medium</sta-option></sta-select>
</main>`;

let failures = 0;
const check = (engine, name, ok, detail = '') => {
  if (!ok) failures++;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? `: ${detail}` : ''}`);
  return ok;
};

for (const [engine, type] of [
  ['chromium', chromium],
  ['firefox', firefox],
  ['webkit', webkit],
]) {
  console.log(`== ${engine}`);
  const browser = await type.launch();
  for (const mode of ['bundle', 'twice', 'autoloader']) {
    const context = await browser.newContext();
    const requests = [];
    const errors = [];
    const warnings = [];
    await context.route('**/*', async (route) => {
      const url = route.request().url();
      requests.push(url);
      if (url.startsWith(CDN)) {
        const file = join(cdnDir, decodeURIComponent(new URL(url).pathname));
        if (!existsSync(file)) return route.fulfill({ status: 404, body: 'missing' });
        return route.fulfill({
          body: readFileSync(file),
          contentType: TYPES[extname(file)] ?? 'application/octet-stream',
          headers: { 'access-control-allow-origin': '*' },
        });
      }
      if (url === SITE) {
        const head = {
          bundle: `<script type="module" src="${CDN}staple.js"></script>`,
          // A second URL is a second module: another whole copy of Staple and Lit.
          twice: `<script type="module" src="${CDN}staple.js"></script><script type="module" src="${CDN}staple.js?copy=2"></script>`,
          autoloader: `<script type="module">import { ready } from '${CDN}autoloader.js'; window.staReady = ready;</script>`,
        }[mode];
        return route.fulfill({ body: page(head, MARKUP), contentType: 'text/html' });
      }
      return route.fulfill({ status: 404, body: 'not served' });
    });
    const tab = await context.newPage();
    tab.on('pageerror', (e) => errors.push(String(e)));
    tab.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
      if (m.type() === 'warning') warnings.push(m.text());
    });
    await tab.goto(SITE);

    if (mode === 'twice') {
      await tab.waitForFunction(() => customElements.get('sta-button'), null, {
        timeout: 10000,
      });
      // Both module scripts have run once the second one's request has been answered and the
      // page is loaded.
      await tab.waitForLoadState('load');
      const duplicate = warnings.filter((w) => w.includes('is already defined'));
      check(
        engine,
        'staple.js loaded twice warns once instead of throwing',
        duplicate.length === 1 && requests.includes(`${CDN}staple.js?copy=2`),
        `${duplicate.length} warning(s)`,
      );
    } else if (mode === 'bundle') {
      await tab.waitForFunction(() => customElements.get('sta-button'), null, {
        timeout: 10000,
      });
      const undefinedTags = await tab.evaluate(
        (tags) => tags.filter((t) => !customElements.get(t)),
        allTags,
      );
      check(
        engine,
        'staple.js defines every element',
        undefinedTags.length === 0,
        undefinedTags.join(', '),
      );
    } else {
      await tab.waitForFunction(() => window.staReady, null, { timeout: 10000 });
      await tab.evaluate(() => window.staReady);
      const loaded = requests
        .filter((u) => u.startsWith(`${CDN}components/`))
        .map((u) => u.slice(`${CDN}components/`.length))
        .sort();
      check(
        engine,
        'the autoloader loads only the modules on the page',
        loaded.join(' ') ===
          'button/button.js link/link.js select/option.js select/select.js treeview/tree-item.js treeview/treeview.js',
        loaded.join(' '),
      );
      // Added later: found by the autoloader's MutationObserver.
      const later = await tab.evaluate(async () => {
        document.body.insertAdjacentHTML('beforeend', '<sta-switch>Alerts</sta-switch>');
        await customElements.whenDefined('sta-switch');
        await document.querySelector('sta-switch').updateComplete;
        return !!document.querySelector('sta-switch').shadowRoot;
      });
      check(engine, 'an element added later is loaded and renders', later);
      // In a shadow root: found through discover().
      const shadow = await tab.evaluate(async (cdn) => {
        const { discover } = await import(`${cdn}autoloader.js`);
        const host = document.createElement('div');
        document.body.append(host);
        host.attachShadow({ mode: 'open' }).innerHTML =
          '<sta-meter label="Disk" value="40"></sta-meter>';
        await discover(host.shadowRoot);
        return !!customElements.get('sta-meter');
      }, CDN);
      check(engine, 'discover() loads elements in a shadow root', shadow);
      // localize.js registers a translation for the autoloaded elements (one shared registry).
      const translated = await tab.evaluate(async (cdn) => {
        const { registerTranslation } = await import(`${cdn}localize.js`);
        registerTranslation({ $code: 'fr', $name: 'Français', opensInNewTab: '(nouvel onglet)' });
        const link = document.querySelector('sta-link');
        link.setAttribute('lang', 'fr');
        link.checkCurrent();
        return link.querySelector('[data-sta-link-hint-text]').textContent.trim();
      }, CDN);
      check(
        engine,
        'localize.js translates autoloaded elements',
        translated === '(nouvel onglet)',
        translated,
      );
      // format.js and announce.js load on their own and expose their functions.
      const modules = await tab.evaluate(async (cdn) => {
        const { formatNumber } = await import(`${cdn}format.js`);
        const { announce, clearAnnouncements } = await import(`${cdn}announce.js`);
        return `${formatNumber(1234.5, undefined, 'en')} ${typeof announce} ${typeof clearAnnouncements}`;
      }, CDN);
      check(
        engine,
        'format.js and announce.js load',
        modules === '1,234.5 function function',
        modules,
      );
    }

    // Both modes: the elements render and work.
    const rendered = await tab.evaluate(async () => {
      const b = document.querySelector('#b');
      await b.updateComplete;
      const tree = document.querySelector('sta-tree');
      await tree.updateComplete;
      const a = document.querySelector('sta-link a');
      return [
        !!b.shadowRoot?.querySelector('button'),
        tree.items.length === 2,
        !!a.querySelector('[data-sta-link-hint-text]'),
        getComputedStyle(document.documentElement).getPropertyValue('--sta-color-link').trim() !==
          '',
      ].join();
    });
    check(
      engine,
      `${mode}: the elements render (button, tree, link hint, tokens)`,
      rendered === 'true,true,true,true',
      rendered,
    );
    const foreign = requests.filter((u) => !u.startsWith(CDN) && !u.startsWith(SITE));
    check(
      engine,
      `${mode}: nothing is requested from anywhere else`,
      foreign.length === 0,
      foreign.join(', '),
    );
    check(engine, `${mode}: no errors`, errors.length === 0, errors.join(' | '));
    await context.close();
  }
  await browser.close();
}

if (failures > 0) {
  console.error(`check:cdn: ${failures} check(s) failed`);
  process.exit(1);
}
console.log('check:cdn: every check passed');
