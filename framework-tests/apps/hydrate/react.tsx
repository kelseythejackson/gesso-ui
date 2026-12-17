// React (19, and 18 through the build's alias), hydrating the page in ../../hydration.ts: the
// server renders `Page` with react-dom/server (scripts/build-framework-tests.mjs), and `hydrate`
// hydrates that markup with `hydrateRoot`. React warns in development about attributes an element
// set on itself; the docs' advice for the state Tabs writes on its tabs and panels (`tabindex`,
// `selected`) is `suppressHydrationWarning` on those elements.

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
import type {} from 'gesso-ui/react';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { hydrateRoot } from 'react-dom/client';
import type { Hydrate } from '../../hydration.js';

export function Page() {
  const [count, setCount] = useState(0);
  return (
    <main id="page">
      <gs-input name="email" label="Email" value="ada@example.com"></gs-input>
      <gs-textarea name="notes" label="Notes"></gs-textarea>
      <gs-slider name="volume" label="Volume" value={40}></gs-slider>
      <gs-progress label="Upload" value={30}></gs-progress>
      <gs-checkbox name="terms">Terms</gs-checkbox>
      <gs-timeline label="History">
        <gs-timeline-item variant="success" status="Done">
          <time slot="opposite">Dec 1</time>Ordered
        </gs-timeline-item>
        <gs-timeline-item>Delivered</gs-timeline-item>
      </gs-timeline>
      <gs-steps label="Checkout" current={1}>
        <gs-step href="#cart">Cart</gs-step>
        <gs-step hint="Optional">Shipping</gs-step>
      </gs-steps>
      <gs-tabs label="Sections">
        <gs-tab slot="tab" suppressHydrationWarning>
          One
        </gs-tab>
        <gs-tab slot="tab" suppressHydrationWarning>
          Two
        </gs-tab>
        <gs-tab-panel suppressHydrationWarning>First</gs-tab-panel>
        <gs-tab-panel suppressHydrationWarning>Second</gs-tab-panel>
      </gs-tabs>
      <p>
        Read the{' '}
        <gs-link>
          <a href="https://example.com/notes" target="_blank">
            release notes
            <span data-gs-link-hint="" className="gs-link-hint">
              <gs-icon name="new-tab"></gs-icon>
              <span className="gs-visually-hidden"> (opens in a new tab)</span>
            </span>
          </a>
        </gs-link>
        .
      </p>
      <gs-button id="count" onClick={() => setCount((c) => c + 1)}>
        Clicked {count}
      </gs-button>
    </main>
  );
}

export const hydrate: Hydrate = (container) => {
  let root!: ReturnType<typeof hydrateRoot>;
  flushSync(() => {
    root = hydrateRoot(container, <Page />);
  });
  return {
    async flush() {
      await new Promise((resolve) => setTimeout(resolve));
    },
    unmount() {
      root.unmount();
    },
  };
};
