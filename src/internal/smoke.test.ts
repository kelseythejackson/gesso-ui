import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { expect, fixture } from '@open-wc/testing';

/** Trivial element used only to prove the test harness works end to end. */
@customElement('gs-smoke-test')
class GsSmokeTest extends LitElement {
  override render() {
    return html`<button part="base">Smoke</button>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'gs-smoke-test': GsSmokeTest;
  }
}

describe('test harness smoke test', () => {
  it('renders a LitElement with fixture()', async () => {
    const el = await fixture<GsSmokeTest>(html`<gs-smoke-test></gs-smoke-test>`);
    expect(el).to.be.instanceOf(GsSmokeTest);
    // @open-wc/semantic-dom-diff types `.equal()` as returning a Promise, so await it.
    await expect(el.shadowRoot?.querySelector('button')?.textContent).to.equal('Smoke');
  });

  it('is accessible', async () => {
    const el = await fixture<GsSmokeTest>(html`<gs-smoke-test></gs-smoke-test>`);
    await expect(el).to.be.accessible();
  });
});
