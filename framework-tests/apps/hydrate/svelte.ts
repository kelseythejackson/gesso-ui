// Svelte 5, hydrating the page in svelte-page.svelte (../../hydration.ts): the server renders it
// with svelte/server (scripts/build-framework-tests.mjs), and `hydrate` hydrates that markup.

import 'staple-ui/input';
import 'staple-ui/textarea';
import 'staple-ui/slider';
import 'staple-ui/progress';
import 'staple-ui/checkbox';
import 'staple-ui/timeline';
import 'staple-ui/tabs';
import 'staple-ui/link';
import 'staple-ui/icon';
import 'staple-ui/button';
import { flushSync, hydrate as svelteHydrate, unmount } from 'svelte';
import type { Hydrate } from '../../hydration.js';
import Page from './svelte-page.svelte';

export { Page };

export const hydrate: Hydrate = (container) => {
  const app = svelteHydrate(Page, { target: container });
  flushSync();
  return {
    flush() {
      flushSync();
    },
    async unmount() {
      await unmount(app);
    },
  };
};
