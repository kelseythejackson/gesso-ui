// Angular, as the docs teach it: `CUSTOM_ELEMENTS_SCHEMA`, `[prop]` bindings (properties), and
// `(event)` for every event, Gesso's own included. Standalone and zoneless, compiled at run time
// (JIT: the compiler is in the bundle), so no Angular CLI is needed.

import '@angular/compiler';
import 'gesso-ui/input';
import 'gesso-ui/checkbox';
import 'gesso-ui/select';
import 'gesso-ui/slider';
import 'gesso-ui/button';
import 'gesso-ui/disclosure';
import 'gesso-ui/dialog';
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
  selector: 'gs-framework-test-app',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: ` <form id="form">
      <gs-input name="email" label="Email" [value]="s().email" (input)="onEmail($event)"></gs-input>
      <gs-checkbox name="terms" [checked]="s().terms" (change)="onTerms($event)">Terms</gs-checkbox>
      <gs-select name="size" label="Size" [value]="s().size" (change)="onSize($event)">
        @for (size of s().sizes; track size) {
          <gs-option [value]="size">{{ size.toUpperCase() }}</gs-option>
        }
      </gs-select>
      <gs-slider
        name="volume"
        label="Volume"
        [value]="s().volume"
        [valueFormatter]="formatVolume"
      ></gs-slider>
      <gs-button type="submit" [disabled]="s().disabled">Save</gs-button>
    </form>
    <gs-disclosure
      label="Details"
      [open]="s().open"
      (gs-open)="onOpen($event)"
      (gs-close)="onOpen($event)"
    >
      <p>Body</p>
    </gs-disclosure>
    @if (s().dialog) {
      <gs-dialog open label="Hello"><p>Dialog body</p></gs-dialog>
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
  const host = document.createElement('gs-framework-test-app');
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
