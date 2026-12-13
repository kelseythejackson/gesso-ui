import { expect, fixture } from '@open-wc/testing';
import { html } from 'lit';
import * as root from '../index.js';
import * as entry from '../format.js';
import {
  formatBytes,
  formatDate,
  formatDuration,
  formatList,
  formatNumber,
  formatRelativeTime,
} from './format.js';

// Stage 3 smoke tests (docs/format-and-announce.spec.md). Expected text is built with `Intl` in
// the same engine, since locale data differs between engines (spec, Part 1).

describe('gesso-ui/format (smoke)', () => {
  it('is exported from its entry and from the package root', async () => {
    const names = [
      'formatNumber',
      'formatBytes',
      'formatDate',
      'formatRelativeTime',
      'formatDuration',
      'formatList',
    ];
    await expect(names.map((n) => `${typeof (entry as Record<string, unknown>)[n]}`)).to.deep.equal(
      names.map(() => 'function'),
    );
    await expect(names.map((n) => `${typeof (root as Record<string, unknown>)[n]}`)).to.deep.equal(
      names.map(() => 'function'),
    );
  });

  it('formats each kind in a given language', async () => {
    const date = new Date(Date.UTC(2026, 11, 13, 12));
    await expect(
      [
        formatNumber(1234.5, undefined, 'en'),
        formatBytes(2_400_000, undefined, 'en'),
        formatDate(date, { dateStyle: 'long', timeZone: 'UTC' }, 'en'),
        formatRelativeTime(-1, 'day', { numeric: 'auto' }, 'en'),
        formatList(['red', 'green', 'blue'], undefined, 'en'),
      ].join(' | '),
    ).to.equal(
      [
        new Intl.NumberFormat('en').format(1234.5),
        new Intl.NumberFormat('en', {
          style: 'unit',
          unit: 'megabyte',
          unitDisplay: 'short',
          maximumFractionDigits: 1,
        }).format(2.4),
        new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(date),
        new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(-1, 'day'),
        new Intl.ListFormat('en').format(['red', 'green', 'blue']),
      ].join(' | '),
    );
    expect(formatDuration({ hours: 1, minutes: 5 }, { style: 'long' }, 'en')).to.be.a('string');
  });

  it("takes an element's language", async () => {
    const el = await fixture(html`<p lang="fr">x</p>`);
    await expect(formatNumber(1234.5, undefined, el)).to.equal(
      new Intl.NumberFormat('fr').format(1234.5),
    );
  });
});
