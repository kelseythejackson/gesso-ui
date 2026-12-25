// React (19, and 18 through the build's alias), hydrating the page in ../../hydration.ts: the
// server renders `Page` with react-dom/server (scripts/build-framework-tests.mjs), and `hydrate`
// hydrates that markup with `hydrateRoot`. React warns in development about attributes an element
// set on itself; the docs' advice for the state Tabs writes on its tabs and panels (`tabindex`,
// `selected`) is `suppressHydrationWarning` on those elements.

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
import type {} from 'staple-ui/react';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { hydrateRoot } from 'react-dom/client';
import type { Hydrate } from '../../hydration.js';

export function Page() {
  const [count, setCount] = useState(0);
  return (
    <main id="page">
      <sta-input name="email" label="Email" value="ada@example.com"></sta-input>
      <sta-textarea name="notes" label="Notes"></sta-textarea>
      <sta-slider name="volume" label="Volume" value={40}></sta-slider>
      <sta-progress label="Upload" value={30}></sta-progress>
      <sta-checkbox name="terms">Terms</sta-checkbox>
      <sta-timeline label="History">
        <sta-timeline-item variant="success" status="Done">
          <time slot="opposite">Dec 1</time>Ordered
        </sta-timeline-item>
        <sta-timeline-item>Delivered</sta-timeline-item>
      </sta-timeline>
      <sta-steps label="Checkout" current={1}>
        <sta-step href="#cart">Cart</sta-step>
        <sta-step hint="Optional">Shipping</sta-step>
      </sta-steps>
      <sta-tabs label="Sections">
        <sta-tab slot="tab" suppressHydrationWarning>
          One
        </sta-tab>
        <sta-tab slot="tab" suppressHydrationWarning>
          Two
        </sta-tab>
        <sta-tab-panel suppressHydrationWarning>First</sta-tab-panel>
        <sta-tab-panel suppressHydrationWarning>Second</sta-tab-panel>
      </sta-tabs>
      <p>
        Read the{' '}
        <sta-link>
          <a href="https://example.com/notes" target="_blank">
            release notes
            <span data-sta-link-hint="" className="sta-link-hint">
              <sta-icon name="new-tab"></sta-icon>
              <span className="sta-visually-hidden"> (opens in a new tab)</span>
            </span>
          </a>
        </sta-link>
        .
      </p>
      <sta-button id="count" onClick={() => setCount((c) => c + 1)}>
        Clicked {count}
      </sta-button>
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
