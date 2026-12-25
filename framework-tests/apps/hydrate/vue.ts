// Vue 3, hydrating the page in ../../hydration.ts: the server renders `Page` with
// vue/server-renderer (scripts/build-framework-tests.mjs), and `hydrate` mounts a `createSSRApp`
// over that markup. The template is compiled at run time with `isCustomElement`, as in vue.ts.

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
import type {} from 'staple-ui/vue';
import { createSSRApp, nextTick, ref } from 'vue';
import type { Hydrate } from '../../hydration.js';

export const Page = {
  template: `
  <main id="page">
    <sta-input name="email" label="Email" value="ada@example.com"></sta-input>
    <sta-textarea name="notes" label="Notes"></sta-textarea>
    <sta-slider name="volume" label="Volume" :value="40"></sta-slider>
    <sta-progress label="Upload" :value="30"></sta-progress>
    <sta-checkbox name="terms">Terms</sta-checkbox>
    <sta-timeline label="History">
      <sta-timeline-item variant="success" status="Done"><time slot="opposite">Dec 1</time>Ordered</sta-timeline-item>
      <sta-timeline-item>Delivered</sta-timeline-item>
    </sta-timeline>
    <sta-steps label="Checkout" current="1">
      <sta-step href="#cart">Cart</sta-step>
      <sta-step hint="Optional">Shipping</sta-step>
    </sta-steps>
    <sta-tabs label="Sections">
      <sta-tab slot="tab">One</sta-tab>
      <sta-tab slot="tab">Two</sta-tab>
      <sta-tab-panel>First</sta-tab-panel>
      <sta-tab-panel>Second</sta-tab-panel>
    </sta-tabs>
    <p>Read the <sta-link><a href="https://example.com/notes" target="_blank">release notes<span data-sta-link-hint="" class="sta-link-hint"><sta-icon name="new-tab"></sta-icon><span class="sta-visually-hidden"> (opens in a new tab)</span></span></a></sta-link>.</p>
    <sta-button id="count" @click="count++">Clicked {{ count }}</sta-button>
  </main>`,
  setup() {
    return { count: ref(0) };
  },
};

/** The app, as a Vite project's @vitejs/plugin-vue would configure it for Staple's tags. */
export function createPage() {
  const app = createSSRApp(Page);
  app.config.compilerOptions.isCustomElement = (tag) => tag.startsWith('sta-');
  return app;
}

export const hydrate: Hydrate = async (container) => {
  const app = createPage();
  app.mount(container);
  await nextTick();
  return {
    flush: () => nextTick(),
    unmount() {
      app.unmount();
    },
  };
};
