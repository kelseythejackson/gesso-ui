// Solid 2, as the docs teach it: plain props are attributes, `prop:` sets a property (for the
// live state, which an attribute can't hold, and for a function), `on` + the event's name with
// its first letter upper-case for Gesso's events, and Solid's own `onInput` / `onChange`.
// Compiled with Solid's own JSX transform (@solidjs/compiler); plain JavaScript, as that
// transform doesn't read TypeScript.

import 'gesso-ui/input';
import 'gesso-ui/checkbox';
import 'gesso-ui/select';
import 'gesso-ui/slider';
import 'gesso-ui/button';
import 'gesso-ui/disclosure';
import 'gesso-ui/dialog';
import { createStore, flush } from 'solid-js';
import { For, Show, render } from '@solidjs/web';
import { formatVolume, initialState } from '../contract';

/** @type {import('../contract').Mount} */
export const mount = async (container, events) => {
  const [s, setS] = createStore(initialState());
  const update = (patch) =>
    setS((draft) => {
      Object.assign(draft, patch);
    });
  const onOpen = (e) => {
    events.push(e.type);
    update({ open: e.detail.open });
  };

  const dispose = render(
    () => (
      <>
        <form id="form">
          <gs-input
            name="email"
            label="Email"
            prop:value={s.email}
            onInput={(e) => {
              events.push('input:email');
              update({ email: e.target.value });
            }}
          />
          <gs-checkbox
            name="terms"
            prop:checked={s.terms}
            onChange={(e) => {
              events.push('change:terms');
              update({ terms: e.target.checked });
            }}
          >
            Terms
          </gs-checkbox>
          <gs-select
            name="size"
            label="Size"
            prop:value={s.size}
            onChange={(e) => {
              events.push('change:size');
              update({ size: e.target.value });
            }}
          >
            <For each={s.sizes}>
              {(size) => <gs-option value={size}>{size.toUpperCase()}</gs-option>}
            </For>
          </gs-select>
          <gs-slider
            name="volume"
            label="Volume"
            prop:value={s.volume}
            prop:valueFormatter={formatVolume}
          />
          <gs-button type="submit" disabled={s.disabled}>
            Save
          </gs-button>
        </form>
        <gs-disclosure label="Details" open={s.open} onGs-open={onOpen} onGs-close={onOpen}>
          <p>Body</p>
        </gs-disclosure>
        <Show when={s.dialog}>
          <gs-dialog open label="Hello">
            <p>Dialog body</p>
          </gs-dialog>
        </Show>
      </>
    ),
    container,
  );
  flush();

  return {
    set(patch) {
      update(patch);
      flush();
    },
    state: () => structuredClone({ ...s, sizes: [...s.sizes] }),
    flush() {
      flush();
    },
    unmount() {
      dispose();
    },
  };
};
