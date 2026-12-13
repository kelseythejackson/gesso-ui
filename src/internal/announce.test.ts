import { expect } from '@open-wc/testing';
import * as root from '../index.js';
import * as entry from '../announce.js';
import { announce, clearAnnouncements } from './announce.js';

// Stage 3 smoke tests (docs/format-and-announce.spec.md). The regions arrive in Stage 4.

describe('gesso-ui/announce (smoke)', () => {
  it('is exported from its entry and from the package root', async () => {
    await expect(
      [entry.announce, entry.clearAnnouncements, root.announce, root.clearAnnouncements]
        .map((f) => typeof f)
        .join(' '),
    ).to.equal('function function function function');
  });

  it('announce() returns a promise that resolves; clearAnnouncements() returns nothing', async () => {
    const result = announce('Saved');
    await expect(result instanceof Promise).to.equal(true);
    await result;
    await expect(clearAnnouncements()).to.equal(undefined);
  });
});
