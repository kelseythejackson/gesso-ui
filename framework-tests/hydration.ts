// The hydration contract: one page each framework renders on the server, then hydrates in the
// browser after Staple's elements have upgraded (the order a server-rendered page loads in; the docs
// page "Use with a framework", "Server rendering"). Every app in apps/hydrate/ renders, in its own
// idiom:
//
//   <main id="page">
//     <sta-input name="email" label="Email" value="ada@example.com">
//     <sta-textarea name="notes" label="Notes">
//     <sta-slider name="volume" label="Volume" value="40">
//     <sta-progress label="Upload" value="30">
//     <sta-checkbox name="terms">Terms</sta-checkbox>
//     <sta-timeline label="History"> two items, one with a tone, status, and an
//       opposite <time> </sta-timeline>
//     <sta-steps label="Checkout" current="1"> a completed step with href, then the current
//       step with a hint </sta-steps>
//     <sta-tabs label="Sections">
//       <sta-tab slot="tab">One</sta-tab> <sta-tab slot="tab">Two</sta-tab>
//       <sta-tab-panel>First</sta-tab-panel> <sta-tab-panel>Second</sta-tab-panel>
//     </sta-tabs>
//     <p>Read the <sta-link><a href="https://example.com/notes" target="_blank">release notes
//       <span data-sta-link-hint class="sta-link-hint"><sta-icon name="new-tab"></sta-icon>
//       <span class="sta-visually-hidden"> (opens in a new tab)</span></span></a></sta-link>.</p>
//     <sta-button id="count" on click → count + 1>Clicked {count}</sta-button>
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
  'sta-tab': ['tabindex', 'selected'],
  // The shown panel is a Tab stop when nothing inside it is focusable (APG Tabs).
  'sta-tab-panel': ['tabindex'],
};
