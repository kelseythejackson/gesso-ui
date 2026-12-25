// React 18, as the docs advise for it: React 18 sets every prop on a custom element as an
// attribute and can't listen for custom events from JSX, so each element gets a `ref`, and an
// effect sets its properties and adds its listeners. Strings that are attributes anyway (`name`,
// `label`, `type`) stay in JSX. Built against framework-tests/react-18/'s React 18
// (scripts/build-framework-tests.mjs).

import 'staple-ui/input';
import 'staple-ui/checkbox';
import 'staple-ui/select';
import 'staple-ui/slider';
import 'staple-ui/button';
import 'staple-ui/disclosure';
import 'staple-ui/dialog';
import { useLayoutEffect, useRef, useSyncExternalStore, type DependencyList } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import type {
  StaButton,
  StaCheckbox,
  StaDisclosure,
  StaInput,
  StaSelect,
  StaSlider,
} from 'staple-ui';
// The JSX element types only, for the type check (it shares React 19's types). React 18 itself
// ignores the property and event props they describe, and this app passes none.
import type {} from 'staple-ui/react';
import { formatVolume, initialState, type Mount, type State } from '../contract.js';

/** Sets properties on the element whenever `deps` change. */
function useProps<T extends HTMLElement>(
  ref: { current: T | null },
  props: Partial<T>,
  deps: DependencyList,
) {
  useLayoutEffect(() => {
    if (ref.current) Object.assign(ref.current, props);
  }, deps);
}

/** Adds a listener for the element's lifetime. */
function useEvent(
  ref: { current: HTMLElement | null },
  type: string,
  listener: (event: Event) => void,
) {
  const latest = useRef(listener);
  latest.current = listener;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const l = (event: Event) => latest.current(event);
    el.addEventListener(type, l);
    return () => el.removeEventListener(type, l);
  }, [ref, type]);
}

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
    const input = useRef<StaInput>(null);
    const checkbox = useRef<StaCheckbox>(null);
    const select = useRef<StaSelect>(null);
    const slider = useRef<StaSlider>(null);
    const button = useRef<StaButton>(null);
    const disclosure = useRef<StaDisclosure>(null);

    useProps(input, { value: s.email }, [s.email]);
    useProps(checkbox, { checked: s.terms }, [s.terms]);
    // After the options render (a child's effects run before its parent's, so they're in place).
    useProps(select, { value: s.size }, [s.size, s.sizes]);
    useProps(slider, { value: s.volume, valueFormatter: formatVolume }, [s.volume]);
    useProps(button, { disabled: s.disabled }, [s.disabled]);
    useProps(disclosure, { open: s.open }, [s.open]);

    useEvent(input, 'input', (e) => {
      events.push('input:email');
      update({ email: (e.target as StaInput).value });
    });
    useEvent(checkbox, 'change', (e) => {
      events.push('change:terms');
      update({ terms: (e.target as StaCheckbox).checked });
    });
    useEvent(select, 'change', (e) => {
      events.push('change:size');
      update({ size: (e.target as StaSelect).value });
    });
    const onOpen = (e: Event) => {
      events.push(e.type);
      update({ open: (e as CustomEvent<{ open: boolean }>).detail.open });
    };
    useEvent(disclosure, 'sta-open', onOpen);
    useEvent(disclosure, 'sta-close', onOpen);

    return (
      <>
        <form id="form">
          <sta-input ref={input} name="email" label="Email" />
          <sta-checkbox ref={checkbox} name="terms">
            Terms
          </sta-checkbox>
          <sta-select ref={select} name="size" label="Size">
            {s.sizes.map((size) => (
              <sta-option key={size} value={size}>
                {size.toUpperCase()}
              </sta-option>
            ))}
          </sta-select>
          <sta-slider ref={slider} name="volume" label="Volume" />
          <sta-button ref={button} type="submit">
            Save
          </sta-button>
        </form>
        <sta-disclosure ref={disclosure} label="Details">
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
      await new Promise((resolve) => setTimeout(resolve));
    },
    unmount() {
      root.unmount();
    },
  };
};
