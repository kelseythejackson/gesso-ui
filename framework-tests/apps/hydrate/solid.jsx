// Solid 2, hydrating the page in ../../hydration.ts: compiled with `hydratable` for the server
// (renderToString, scripts/build-framework-tests.mjs) and the client (`hydrate`). Plain props are
// attributes, as in ../solid.jsx.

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
import { createSignal, flush } from 'solid-js';
import { hydrate as solidHydrate } from '@solidjs/web';

export function Page() {
  const [count, setCount] = createSignal(0);
  return (
    <main id="page">
      <gs-input name="email" label="Email" value="ada@example.com"></gs-input>
      <gs-textarea name="notes" label="Notes"></gs-textarea>
      <gs-slider name="volume" label="Volume" value="40"></gs-slider>
      <gs-progress label="Upload" value="30"></gs-progress>
      <gs-checkbox name="terms">Terms</gs-checkbox>
      <gs-timeline label="History">
        <gs-timeline-item variant="success" status="Done">
          <time slot="opposite">Dec 1</time>Ordered
        </gs-timeline-item>
        <gs-timeline-item>Delivered</gs-timeline-item>
      </gs-timeline>
      <gs-steps label="Checkout" current="1">
        <gs-step href="#cart">Cart</gs-step>
        <gs-step hint="Optional">Shipping</gs-step>
      </gs-steps>
      <gs-tabs label="Sections">
        <gs-tab slot="tab">One</gs-tab>
        <gs-tab slot="tab">Two</gs-tab>
        <gs-tab-panel>First</gs-tab-panel>
        <gs-tab-panel>Second</gs-tab-panel>
      </gs-tabs>
      <p>
        Read the{' '}
        <gs-link>
          <a href="https://example.com/notes" target="_blank">
            release notes
            <span data-gs-link-hint="" class="gs-link-hint">
              <gs-icon name="new-tab"></gs-icon>
              <span class="gs-visually-hidden"> (opens in a new tab)</span>
            </span>
          </a>
        </gs-link>
        .
      </p>
      <gs-button id="count" onClick={() => setCount((c) => c + 1)}>
        Clicked {count()}
      </gs-button>
    </main>
  );
}

/** @type {import('../../hydration').Hydrate} */
export const hydrate = (container) => {
  const dispose = solidHydrate(() => <Page />, container);
  flush();
  return {
    flush() {
      flush();
    },
    unmount() {
      dispose();
    },
  };
};
