<!--
  Svelte 5, as the docs teach it: props on the element (Svelte sets a property where the element
  has one) and `on` + the event's name for listeners.
-->
<script lang="ts">
  import type {} from 'staple-ui/svelte';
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
  <sta-input
    name="email"
    label="Email"
    value={s.email}
    oninput={(e) => {
      events.push('input:email');
      s.email = (e.target as Target).value as string;
    }}
  ></sta-input>
  <sta-checkbox
    name="terms"
    checked={s.terms}
    onchange={(e) => {
      events.push('change:terms');
      s.terms = (e.target as Target).checked as boolean;
    }}>Terms</sta-checkbox
  >
  <sta-select
    name="size"
    label="Size"
    value={s.size}
    onchange={(e) => {
      events.push('change:size');
      s.size = (e.target as Target).value as string;
    }}
  >
    {#each s.sizes as size (size)}
      <sta-option value={size}>{size.toUpperCase()}</sta-option>
    {/each}
  </sta-select>
  <sta-slider name="volume" label="Volume" value={s.volume} valueFormatter={formatVolume}></sta-slider>
  <sta-button type="submit" disabled={s.disabled}>Save</sta-button>
</form>
<sta-disclosure label="Details" open={s.open} onsta-open={onOpen} onsta-close={onOpen}>
  <p>Body</p>
</sta-disclosure>
{#if s.dialog}
  <sta-dialog open label="Hello"><p>Dialog body</p></sta-dialog>
{/if}
