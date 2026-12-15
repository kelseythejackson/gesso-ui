// Mounts the Svelte 5 app (svelte.svelte) for the framework suite.

import 'gesso-ui/input';
import 'gesso-ui/checkbox';
import 'gesso-ui/select';
import 'gesso-ui/slider';
import 'gesso-ui/button';
import 'gesso-ui/disclosure';
import 'gesso-ui/dialog';
import { flushSync, mount as svelteMount, unmount } from 'svelte';
import type { Mount, State } from '../contract.js';
// Compiled by the build's Svelte plugin; typed by Svelte's own `*.svelte` declaration.
import App from './svelte.svelte';

interface Exports {
  set(patch: Partial<State>): void;
  snapshot(): State;
}

export const mount: Mount = (container, events) => {
  const app = svelteMount(App, { target: container, props: { events } }) as Exports;
  flushSync();
  return {
    set(patch) {
      app.set(patch);
      flushSync();
    },
    state: () => app.snapshot(),
    flush() {
      flushSync();
    },
    async unmount() {
      await unmount(app);
    },
  };
};
