// The hydration contract: one page each framework renders on the server, then hydrates in the
// browser after Gesso's elements have upgraded (the order a server-rendered page loads in; the docs
// page "Use with a framework", "Server rendering"). Every app in apps/hydrate/ renders, in its own
// idiom:
//
//   <main id="page">
//     <gs-input name="email" label="Email" value="ada@example.com">
//     <gs-textarea name="notes" label="Notes">
//     <gs-slider name="volume" label="Volume" value="40">
//     <gs-progress label="Upload" value="30">
//     <gs-checkbox name="terms">Terms</gs-checkbox>
//     <gs-timeline label="History"> two items, one with a tone, status, and an
//       opposite <time> </gs-timeline>
//     <gs-steps label="Checkout" current="1"> a completed step with href, then the current
//       step with a hint </gs-steps>
//     <gs-tabs label="Sections">
//       <gs-tab slot="tab">One</gs-tab> <gs-tab slot="tab">Two</gs-tab>
//       <gs-tab-panel>First</gs-tab-panel> <gs-tab-panel>Second</gs-tab-panel>
//     </gs-tabs>
//     <p>Read the <gs-link><a href="https://example.com/notes" target="_blank">release notes
//       <span data-gs-link-hint class="gs-link-hint"><gs-icon name="new-tab"></gs-icon>
//       <span class="gs-visually-hidden"> (opens in a new tab)</span></span></a></gs-link>.</p>
//     <gs-button id="count" on click → count + 1>Clicked {count}</gs-button>
//   </main>
//
// The elements were chosen from the hydration measurement (docs/server-rendering.md): controls
// that used to write their defaults, Link with the hint written by the author, and Tabs, which
// moves `tabindex` on its tabs by design (where the framework warns about that, the app follows
// the docs' advice for it), and Timeline and Steps, which assign their items to slots by
// script and must write nothing on them. The button shows the page still works after hydrating.

/** A hydrated app, for the suite to tidy up. */
export interface HydratedApp {
  /** Applies any update the framework has queued. */
  flush(): void | Promise<void>;
  /** Unmounts the app the framework's own way. */
  unmount(): void | Promise<void>;
}

/** Hydrates the server's markup already in `container`. */
export type Hydrate = (container: HTMLElement) => HydratedApp | Promise<HydratedApp>;

/**
 * Attributes the elements write onto the server's markup by design (CLAUDE.md section 5, "All
 * (server rendering)"), by tag. Anything else an element adds or changes is a failure.
 */
export const WRITTEN_BY_DESIGN: Record<string, readonly string[]> = {
  // Roving tabindex: the selected tab is the Tab stop. With none selected in the markup, Tabs
  // selects the first and reflects it.
  'gs-tab': ['tabindex', 'selected'],
  // The shown panel is a Tab stop when nothing inside it is focusable (APG Tabs).
  'gs-tab-panel': ['tabindex'],
};
