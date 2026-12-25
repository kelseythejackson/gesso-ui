<!-- Svelte 5, the page in ../../hydration.ts. Compiled for the server and for the client
     (scripts/build-framework-tests.mjs); svelte.ts hydrates it. -->
<script lang="ts">
  import type {} from 'staple-ui/svelte';

  let count = $state(0);
</script>

<main id="page">
  <sta-input name="email" label="Email" value="ada@example.com"></sta-input>
  <sta-textarea name="notes" label="Notes"></sta-textarea>
  <sta-slider name="volume" label="Volume" value={40}></sta-slider>
  <sta-progress label="Upload" value={30}></sta-progress>
  <sta-checkbox name="terms">Terms</sta-checkbox>
  <sta-timeline label="History">
    <sta-timeline-item variant="success" status="Done"><time slot="opposite">Dec 1</time>Ordered</sta-timeline-item>
    <sta-timeline-item>Delivered</sta-timeline-item>
  </sta-timeline>
  <sta-steps label="Checkout" current="1">
    <sta-step href="#cart">Cart</sta-step>
    <sta-step hint="Optional">Shipping</sta-step>
  </sta-steps>
  <sta-tabs label="Sections">
    <sta-tab slot="tab">One</sta-tab>
    <sta-tab slot="tab">Two</sta-tab>
    <sta-tab-panel>First</sta-tab-panel>
    <sta-tab-panel>Second</sta-tab-panel>
  </sta-tabs>
  <p>
    Read the <sta-link
      ><a href="https://example.com/notes" target="_blank"
        >release notes<span data-sta-link-hint="" class="sta-link-hint"
          ><sta-icon name="new-tab"></sta-icon><span class="sta-visually-hidden"
            >{' (opens in a new tab)'}</span
          ></span
        ></a
      ></sta-link
    >.
  </p>
  <!-- sta-button is a button (its own shadow <button>), which Svelte's checks can't see. -->
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <sta-button id="count" onclick={() => count++}>Clicked {count}</sta-button>
</main>
