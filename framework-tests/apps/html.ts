// Plain HTML and DOM: markup for the attributes, properties and listeners from script, as the
// docs examples do with no framework. The baseline the framework apps are compared with.

import 'staple-ui/input';
import 'staple-ui/checkbox';
import 'staple-ui/select';
import 'staple-ui/slider';
import 'staple-ui/button';
import 'staple-ui/disclosure';
import 'staple-ui/dialog';
import { formatVolume, initialState, type Mount, type State } from '../contract.js';

type Props = HTMLElement & Record<string, unknown>;

export const mount: Mount = (container, events) => {
  const state = initialState();
  container.innerHTML = `
    <form id="form">
      <sta-input name="email" label="Email"></sta-input>
      <sta-checkbox name="terms">Terms</sta-checkbox>
      <sta-select name="size" label="Size"></sta-select>
      <sta-slider name="volume" label="Volume"></sta-slider>
      <sta-button type="submit">Save</sta-button>
    </form>
    <sta-disclosure label="Details"><p>Body</p></sta-disclosure>`;
  const q = (selector: string) => container.querySelector(selector) as Props;
  const input = q('sta-input');
  const checkbox = q('sta-checkbox');
  const select = q('sta-select');
  const slider = q('sta-slider');
  const button = q('sta-button');
  const disclosure = q('sta-disclosure');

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
  disclosure.addEventListener('sta-open', onOpen);
  disclosure.addEventListener('sta-close', onOpen);
  slider.valueFormatter = formatVolume;

  const render = () => {
    input.value = state.email;
    checkbox.checked = state.terms;
    // Keyed by value: reuse each option element, add new ones, drop the rest, in order.
    const existing = new Map(
      [...select.querySelectorAll('sta-option')].map((o) => [o.value, o as unknown as Props]),
    );
    const options = state.sizes.map((size) => {
      let option = existing.get(size);
      existing.delete(size);
      if (!option) {
        option = document.createElement('sta-option') as unknown as Props;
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
    const dialog = container.querySelector('sta-dialog');
    if (state.dialog && !dialog) {
      container.insertAdjacentHTML(
        'beforeend',
        '<sta-dialog open label="Hello"><p>Dialog body</p></sta-dialog>',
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
