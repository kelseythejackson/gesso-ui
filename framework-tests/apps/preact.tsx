/** @jsxImportSource preact */
// Preact, as the docs teach it: props on the element (Preact sets a property where the element
// has one) and `on` + the event's name for listeners, as in React 19.

import 'gesso-ui/input';
import 'gesso-ui/checkbox';
import 'gesso-ui/select';
import 'gesso-ui/slider';
import 'gesso-ui/button';
import 'gesso-ui/disclosure';
import 'gesso-ui/dialog';
import type {} from 'gesso-ui/preact';
import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { formatVolume, initialState, type Mount, type State } from '../contract.js';

export const mount: Mount = async (container, events) => {
  let state = initialState();
  const listeners = new Set<() => void>();
  const update = (patch: Partial<State>) => {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  };

  function App() {
    const [s, setS] = useState(state);
    useEffect(() => {
      const l = () => setS(state);
      listeners.add(l);
      return () => listeners.delete(l);
    }, []);
    return (
      <>
        <form id="form">
          <gs-input
            name="email"
            label="Email"
            value={s.email}
            oninput={(e) => {
              events.push('input:email');
              update({ email: (e.target as HTMLElement & { value: string }).value });
            }}
          />
          <gs-checkbox
            name="terms"
            checked={s.terms}
            onchange={(e) => {
              events.push('change:terms');
              update({ terms: (e.target as HTMLElement & { checked: boolean }).checked });
            }}
          >
            Terms
          </gs-checkbox>
          <gs-select
            name="size"
            label="Size"
            value={s.size}
            onchange={(e) => {
              events.push('change:size');
              update({ size: (e.target as HTMLElement & { value: string }).value });
            }}
          >
            {s.sizes.map((size) => (
              <gs-option key={size} value={size}>
                {size.toUpperCase()}
              </gs-option>
            ))}
          </gs-select>
          <gs-slider name="volume" label="Volume" value={s.volume} valueFormatter={formatVolume} />
          <gs-button type="submit" disabled={s.disabled}>
            Save
          </gs-button>
        </form>
        <gs-disclosure
          label="Details"
          open={s.open}
          ongs-open={(e) => {
            events.push('gs-open');
            update({ open: e.detail.open });
          }}
          ongs-close={(e) => {
            events.push('gs-close');
            update({ open: e.detail.open });
          }}
        >
          <p>Body</p>
        </gs-disclosure>
        {s.dialog && (
          <gs-dialog open label="Hello">
            <p>Dialog body</p>
          </gs-dialog>
        )}
      </>
    );
  }

  // Preact renders hook updates on its next tick (a microtask, then a frame at most).
  const tick = () => new Promise<void>((resolve) => setTimeout(resolve));
  render(<App />, container);
  await tick();

  return {
    async set(patch) {
      update(patch);
      await tick();
    },
    state: () => structuredClone(state),
    flush: tick,
    unmount() {
      render(null, container);
    },
  };
};
