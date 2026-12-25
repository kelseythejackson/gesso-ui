// Vue 3, as the docs teach it: `isCustomElement` for the sta- tags, `:prop` bindings (Vue sets a
// property when the name as written is one, so `:valueFormatter`, not `:value-formatter`, which
// Vue writes as an attribute), and `@` + the event's name.
// The template is compiled at run time (Vue's full build), with the same compiler options a
// Vite project would pass to @vitejs/plugin-vue.

import 'staple-ui/input';
import 'staple-ui/checkbox';
import 'staple-ui/select';
import 'staple-ui/slider';
import 'staple-ui/button';
import 'staple-ui/disclosure';
import 'staple-ui/dialog';
import type {} from 'staple-ui/vue';
import { createApp, nextTick, reactive, toRaw } from 'vue';
import { formatVolume, initialState, type Mount, type State } from '../contract.js';

const template = `
  <form id="form">
    <sta-input name="email" label="Email" :value="s.email" @input="onEmail"></sta-input>
    <sta-checkbox name="terms" :checked="s.terms" @change="onTerms">Terms</sta-checkbox>
    <sta-select name="size" label="Size" :value="s.size" @change="onSize">
      <sta-option v-for="size in s.sizes" :key="size" :value="size">{{ size.toUpperCase() }}</sta-option>
    </sta-select>
    <sta-slider name="volume" label="Volume" :value="s.volume" :valueFormatter="formatVolume"></sta-slider>
    <sta-button type="submit" :disabled="s.disabled">Save</sta-button>
  </form>
  <sta-disclosure label="Details" :open="s.open" @sta-open="onOpen" @sta-close="onOpen"><p>Body</p></sta-disclosure>
  <sta-dialog v-if="s.dialog" open label="Hello"><p>Dialog body</p></sta-dialog>`;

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
  app.config.compilerOptions.isCustomElement = (tag) => tag.startsWith('sta-');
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
