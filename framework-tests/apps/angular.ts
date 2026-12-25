// Angular, as the docs teach it: `CUSTOM_ELEMENTS_SCHEMA`, `[prop]` bindings (properties), and
// `(event)` for every event, Staple's own included. Standalone and zoneless, compiled at run time
// (JIT: the compiler is in the bundle), so no Angular CLI is needed.

import '@angular/compiler';
import 'staple-ui/input';
import 'staple-ui/checkbox';
import 'staple-ui/select';
import 'staple-ui/slider';
import 'staple-ui/button';
import 'staple-ui/disclosure';
import 'staple-ui/dialog';
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { formatVolume, initialState, type Mount, type State } from '../contract.js';

type Target = HTMLElement & Record<string, unknown>;

// One component class for every mount (a class per mount makes Angular warn that their IDs
// collide); each mount gives it fresh state and its own events list.
const s = signal<State>(initialState());
let events: string[] = [];
const update = (patch: Partial<State>) => s.update((current) => ({ ...current, ...patch }));

@Component({
  selector: 'sta-framework-test-app',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: ` <form id="form">
      <sta-input
        name="email"
        label="Email"
        [value]="s().email"
        (input)="onEmail($event)"
      ></sta-input>
      <sta-checkbox name="terms" [checked]="s().terms" (change)="onTerms($event)"
        >Terms</sta-checkbox
      >
      <sta-select name="size" label="Size" [value]="s().size" (change)="onSize($event)">
        @for (size of s().sizes; track size) {
          <sta-option [value]="size">{{ size.toUpperCase() }}</sta-option>
        }
      </sta-select>
      <sta-slider
        name="volume"
        label="Volume"
        [value]="s().volume"
        [valueFormatter]="formatVolume"
      ></sta-slider>
      <sta-button type="submit" [disabled]="s().disabled">Save</sta-button>
    </form>
    <sta-disclosure
      label="Details"
      [open]="s().open"
      (sta-open)="onOpen($event)"
      (sta-close)="onOpen($event)"
    >
      <p>Body</p>
    </sta-disclosure>
    @if (s().dialog) {
      <sta-dialog open label="Hello"><p>Dialog body</p></sta-dialog>
    }`,
})
class TestApp {
  s = s;
  formatVolume = formatVolume;
  onEmail(e: Event) {
    events.push('input:email');
    update({ email: (e.target as Target).value as string });
  }
  onTerms(e: Event) {
    events.push('change:terms');
    update({ terms: (e.target as Target).checked as boolean });
  }
  onSize(e: Event) {
    events.push('change:size');
    update({ size: (e.target as Target).value as string });
  }
  onOpen(e: Event) {
    events.push(e.type);
    update({ open: (e as CustomEvent<{ open: boolean }>).detail.open });
  }
}

export const mount: Mount = async (container, log) => {
  s.set(initialState());
  events = log;

  // The host element the app renders into; Angular replaces nothing outside it.
  const host = document.createElement('sta-framework-test-app');
  container.append(host);
  const appRef = await bootstrapApplication(TestApp, {
    providers: [provideZonelessChangeDetection()],
  });
  appRef.tick();

  return {
    set(patch) {
      update(patch);
      appRef.tick();
    },
    state: () => structuredClone(s()),
    flush() {
      appRef.tick();
    },
    unmount() {
      appRef.destroy();
      host.remove();
    },
  };
};
