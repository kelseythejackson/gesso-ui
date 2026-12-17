// Svelte 5, hydrating the page in svelte-page.svelte (../../hydration.ts): the server renders it
// with svelte/server (scripts/build-framework-tests.mjs), and `hydrate` hydrates that markup.

import 'gesso-ui/input';
import 'gesso-ui/textarea';
import 'gesso-ui/slider';
import 'gesso-ui/progress';
import 'gesso-ui/checkbox';
import 'gesso-ui/timeline';
import 'gesso-ui/tabs';
import 'gesso-ui/link';
import 'gesso-ui/icon';
import 'gesso-ui/button';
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
