// Plain HTML and DOM: markup for the attributes, properties and listeners from script, as the
// docs examples do with no framework. The baseline the framework apps are compared with.

import 'gesso-ui/input';
import 'gesso-ui/checkbox';
import 'gesso-ui/select';
import 'gesso-ui/slider';
import 'gesso-ui/button';
import 'gesso-ui/disclosure';
import 'gesso-ui/dialog';
import { formatVolume, initialState, type Mount, type State } from '../contract.js';

type Props = HTMLElement & Record<string, unknown>;

export const mount: Mount = (container, events) => {
  const state = initialState();
  container.innerHTML = `
    <form id="form">
      <gs-input name="email" label="Email"></gs-input>
      <gs-checkbox name="terms">Terms</gs-checkbox>
      <gs-select name="size" label="Size"></gs-select>
      <gs-slider name="volume" label="Volume"></gs-slider>
      <gs-button type="submit">Save</gs-button>
    </form>
    <gs-disclosure label="Details"><p>Body</p></gs-disclosure>`;
  const q = (selector: string) => container.querySelector(selector) as Props;
  const input = q('gs-input');
  const checkbox = q('gs-checkbox');
  const select = q('gs-select');
  const slider = q('gs-slider');
  const button = q('gs-button');
  const disclosure = q('gs-disclosure');

  input.addEventListener('input', () => {
    events.push('input:email');
    state.email = input.value as string;
  });
  checkbox.addEventListener('change', () => {
    events.push('change:terms');
    state.terms = checkbox.checked as boolean;
  });
  select.addEventListener('change', () => {
    events.push('change:size');
    state.size = select.value as string;
  });
  const onOpen = (event: Event) => {
    events.push(event.type);
    state.open = (event as CustomEvent<{ open: boolean }>).detail.open;
  };
  disclosure.addEventListener('gs-open', onOpen);
  disclosure.addEventListener('gs-close', onOpen);
  slider.valueFormatter = formatVolume;

  const render = () => {
    input.value = state.email;
    checkbox.checked = state.terms;
    // Keyed by value: reuse each option element, add new ones, drop the rest, in order.
    const existing = new Map(
      [...select.querySelectorAll('gs-option')].map((o) => [o.value, o as unknown as Props]),
    );
    const options = state.sizes.map((size) => {
      let option = existing.get(size);
      existing.delete(size);
      if (!option) {
        option = document.createElement('gs-option') as unknown as Props;
        option.setAttribute('value', size);
        option.textContent = size.toUpperCase();
      }
      return option;
    });
    for (const stale of existing.values()) stale.remove();
    options.forEach((option) => select.append(option));
    select.value = state.size;
    slider.value = state.volume;
    button.disabled = state.disabled;
    disclosure.open = state.open;
    const dialog = container.querySelector('gs-dialog');
    if (state.dialog && !dialog) {
      container.insertAdjacentHTML(
        'beforeend',
        '<gs-dialog open label="Hello"><p>Dialog body</p></gs-dialog>',
      );
    } else if (!state.dialog && dialog) {
      dialog.remove();
    }
  };
  render();

  return {
    set(patch: Partial<State>) {
      Object.assign(state, patch);
      render();
    },
    state: () => structuredClone(state),
    flush() {},
    unmount() {
      container.replaceChildren();
    },
  };
};
