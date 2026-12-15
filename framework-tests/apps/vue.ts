// Vue 3, as the docs teach it: `isCustomElement` for the gs- tags, `:prop` bindings (Vue sets a
// property when the name as written is one, so `:valueFormatter`, not `:value-formatter`, which
// Vue writes as an attribute), and `@` + the event's name.
// The template is compiled at run time (Vue's full build), with the same compiler options a
// Vite project would pass to @vitejs/plugin-vue.

import 'gesso-ui/input';
import 'gesso-ui/checkbox';
import 'gesso-ui/select';
import 'gesso-ui/slider';
import 'gesso-ui/button';
import 'gesso-ui/disclosure';
import 'gesso-ui/dialog';
import type {} from 'gesso-ui/vue';
import { createApp, nextTick, reactive, toRaw } from 'vue';
import { formatVolume, initialState, type Mount, type State } from '../contract.js';

const template = `
  <form id="form">
    <gs-input name="email" label="Email" :value="s.email" @input="onEmail"></gs-input>
    <gs-checkbox name="terms" :checked="s.terms" @change="onTerms">Terms</gs-checkbox>
    <gs-select name="size" label="Size" :value="s.size" @change="onSize">
      <gs-option v-for="size in s.sizes" :key="size" :value="size">{{ size.toUpperCase() }}</gs-option>
    </gs-select>
    <gs-slider name="volume" label="Volume" :value="s.volume" :valueFormatter="formatVolume"></gs-slider>
    <gs-button type="submit" :disabled="s.disabled">Save</gs-button>
  </form>
  <gs-disclosure label="Details" :open="s.open" @gs-open="onOpen" @gs-close="onOpen"><p>Body</p></gs-disclosure>
  <gs-dialog v-if="s.dialog" open label="Hello"><p>Dialog body</p></gs-dialog>`;

export const mount: Mount = async (container, events) => {
  const s = reactive(initialState());
  const target = (e: Event) => e.target as HTMLElement & Record<string, unknown>;
  const app = createApp({
    template,
    setup: () => ({
      s,
      formatVolume,
      onEmail(e: Event) {
        events.push('input:email');
        s.email = target(e).value as string;
      },
      onTerms(e: Event) {
        events.push('change:terms');
        s.terms = target(e).checked as boolean;
      },
      onSize(e: Event) {
        events.push('change:size');
        s.size = target(e).value as string;
      },
      onOpen(e: CustomEvent<{ open: boolean }>) {
        events.push(e.type);
        s.open = e.detail.open;
      },
    }),
  });
  app.config.compilerOptions.isCustomElement = (tag) => tag.startsWith('gs-');
  app.config.warnHandler = (message) => console.error(`[Vue warn] ${message}`);
  app.mount(container);
  await nextTick();

  return {
    async set(patch: Partial<State>) {
      Object.assign(s, patch);
      await nextTick();
    },
    state: () => structuredClone(toRaw(s)),
    flush: () => nextTick(),
    unmount() {
      app.unmount();
    },
  };
};
