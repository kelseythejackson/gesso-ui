// React 19, as the docs teach it (site/src/content/docs/frameworks.mdx): props on the element
// (React sets a property where the element has one) and `on` + the event's name as written for
// Staple's events. The native-shaped `input` and `change` are heard both ways the docs allow:
// React's own `onInput` and `onChange` (the field and the select; React 19's change plugin
// handles custom elements) and the lower-case `onchange` (the checkbox), a direct listener.

import 'staple-ui/input';
import 'staple-ui/checkbox';
import 'staple-ui/select';
import 'staple-ui/slider';
import 'staple-ui/button';
import 'staple-ui/disclosure';
import 'staple-ui/dialog';
import type {} from 'staple-ui/react';
import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { formatVolume, initialState, type Mount, type State } from '../contract.js';

export const mount: Mount = async (container, events) => {
  let state = initialState();
  const listeners = new Set<() => void>();
  const update = (patch: Partial<State>) => {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  };

  function App() {
    const s = useSyncExternalStore(subscribe, () => state);
    return (
      <>
        <form id="form">
          <sta-input
            name="email"
            label="Email"
            value={s.email}
            onInput={(e) => {
              events.push('input:email');
              update({ email: (e.target as HTMLElement & { value: string }).value });
            }}
          />
          <sta-checkbox
            name="terms"
            checked={s.terms}
            onchange={(e) => {
              events.push('change:terms');
              update({ terms: (e.target as HTMLElement & { checked: boolean }).checked });
            }}
          >
            Terms
          </sta-checkbox>
          <sta-select
            name="size"
            label="Size"
            value={s.size}
            onChange={(e) => {
              events.push('change:size');
              update({ size: (e.target as HTMLElement & { value: string }).value });
            }}
          >
            {s.sizes.map((size) => (
              <sta-option key={size} value={size}>
                {size.toUpperCase()}
              </sta-option>
            ))}
          </sta-select>
          <sta-slider name="volume" label="Volume" value={s.volume} valueFormatter={formatVolume} />
          <sta-button type="submit" disabled={s.disabled}>
            Save
          </sta-button>
        </form>
        <sta-disclosure
          label="Details"
          open={s.open}
          onsta-open={(e) => {
            events.push('sta-open');
            update({ open: e.detail.open });
          }}
          onsta-close={(e) => {
            events.push('sta-close');
            update({ open: e.detail.open });
          }}
        >
          <p>Body</p>
        </sta-disclosure>
        {s.dialog && (
          <sta-dialog open label="Hello">
            <p>Dialog body</p>
          </sta-dialog>
        )}
      </>
    );
  }

  const root = createRoot(container);
  flushSync(() => root.render(<App />));

  return {
    set(patch) {
      flushSync(() => update(patch));
    },
    state: () => structuredClone(state),
    async flush() {
      // A state change from a native listener renders in a task React schedules.
      await new Promise((resolve) => setTimeout(resolve));
    },
    unmount() {
      root.unmount();
    },
  };
};
