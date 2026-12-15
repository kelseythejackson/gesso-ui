<!--
  Svelte 5, as the docs teach it: props on the element (Svelte sets a property where the element
  has one) and `on` + the event's name for listeners.
-->
<script lang="ts">
  import type {} from 'gesso-ui/svelte';
  import { formatVolume, initialState, type State } from '../contract';

  let { events }: { events: string[] } = $props();
  let s = $state(initialState());

  export function set(patch: Partial<State>) {
    Object.assign(s, patch);
  }
  export function snapshot(): State {
    return $state.snapshot(s);
  }

  type Target = HTMLElement & Record<string, unknown>;
  const onOpen = (e: CustomEvent<{ open: boolean }>) => {
    events.push(e.type);
    s.open = e.detail.open;
  };
</script>

<form id="form">
  <gs-input
    name="email"
    label="Email"
    value={s.email}
    oninput={(e) => {
      events.push('input:email');
      s.email = (e.target as Target).value as string;
    }}
  ></gs-input>
  <gs-checkbox
    name="terms"
    checked={s.terms}
    onchange={(e) => {
      events.push('change:terms');
      s.terms = (e.target as Target).checked as boolean;
    }}>Terms</gs-checkbox
  >
  <gs-select
    name="size"
    label="Size"
    value={s.size}
    onchange={(e) => {
      events.push('change:size');
      s.size = (e.target as Target).value as string;
    }}
  >
    {#each s.sizes as size (size)}
      <gs-option value={size}>{size.toUpperCase()}</gs-option>
    {/each}
  </gs-select>
  <gs-slider name="volume" label="Volume" value={s.volume} valueFormatter={formatVolume}></gs-slider>
  <gs-button type="submit" disabled={s.disabled}>Save</gs-button>
</form>
<gs-disclosure label="Details" open={s.open} ongs-open={onOpen} ongs-close={onOpen}>
  <p>Body</p>
</gs-disclosure>
{#if s.dialog}
  <gs-dialog open label="Hello"><p>Dialog body</p></gs-dialog>
{/if}
