<!-- Svelte 5, the page in ../../hydration.ts. Compiled for the server and for the client
     (scripts/build-framework-tests.mjs); svelte.ts hydrates it. -->
<script lang="ts">
  import type {} from 'gesso-ui/svelte';

  let count = $state(0);
</script>

<main id="page">
  <gs-input name="email" label="Email" value="ada@example.com"></gs-input>
  <gs-textarea name="notes" label="Notes"></gs-textarea>
  <gs-slider name="volume" label="Volume" value={40}></gs-slider>
  <gs-progress label="Upload" value={30}></gs-progress>
  <gs-checkbox name="terms">Terms</gs-checkbox>
  <gs-timeline label="History">
    <gs-timeline-item variant="success" status="Done"><time slot="opposite">Dec 1</time>Ordered</gs-timeline-item>
    <gs-timeline-item>Delivered</gs-timeline-item>
  </gs-timeline>
  <gs-steps label="Checkout" current="1">
    <gs-step href="#cart">Cart</gs-step>
    <gs-step hint="Optional">Shipping</gs-step>
  </gs-steps>
  <gs-tabs label="Sections">
    <gs-tab slot="tab">One</gs-tab>
    <gs-tab slot="tab">Two</gs-tab>
    <gs-tab-panel>First</gs-tab-panel>
    <gs-tab-panel>Second</gs-tab-panel>
  </gs-tabs>
  <p>
    Read the <gs-link
      ><a href="https://example.com/notes" target="_blank"
        >release notes<span data-gs-link-hint="" class="gs-link-hint"
          ><gs-icon name="new-tab"></gs-icon><span class="gs-visually-hidden"
            >{' (opens in a new tab)'}</span
          ></span
        ></a
      ></gs-link
    >.
  </p>
  <!-- gs-button is a button (its own shadow <button>), which Svelte's checks can't see. -->
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <gs-button id="count" onclick={() => count++}>Clicked {count}</gs-button>
</main>
