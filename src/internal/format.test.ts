import { expect, fixture } from '@open-wc/testing';
import { html } from 'lit';
import * as root from '../index.js';
import * as entry from '../format.js';
import {
  formatBytes,
  formatCache,
  formatDate,
  formatDuration,
  formatList,
  formatNumber,
  formatRelativeTime,
  resolveLanguage,
} from './format.js';

// docs/format-and-announce.spec.md, Part 1 and decisions A–G. Expected text is built with `Intl`
// in the same engine, since locale data differs between engines.

/** Collects console warnings while `run` runs. */
async function warnings(run: () => unknown): Promise<string[]> {
  const seen: string[] = [];
  const original = console.warn;
  console.warn = (...args: unknown[]) => seen.push(args.join(' '));
  try {
    await run();
  } finally {
    console.warn = original;
  }
  return seen;
}

describe('staple-ui/format', () => {
  beforeEach(() => formatCache.reset());

  it('is exported from its entry and from the package root', async () => {
    const names = [
      'formatNumber',
      'formatBytes',
      'formatDate',
      'formatRelativeTime',
      'formatDuration',
      'formatList',
    ];
    const types = (mod: object) =>
      names.map((n) => typeof (mod as Record<string, unknown>)[n]).join(',');
    await expect(types(entry)).to.equal(names.map(() => 'function').join(','));
    await expect(types(root)).to.equal(names.map(() => 'function').join(','));
  });

  describe('each kind (decision A)', () => {
    it('formats numbers, currency, percent, and units as Intl does', async () => {
      const cases: [number, Intl.NumberFormatOptions | undefined][] = [
        [1234.5, undefined],
        [12.5, { style: 'currency', currency: 'EUR' }],
        [0.42, { style: 'percent' }],
        [12, { style: 'unit', unit: 'kilometer-per-hour' }],
        [12_345, { notation: 'compact' }],
      ];
      for (const [value, options] of cases) {
        await expect(formatNumber(value, options, 'de')).to.equal(
          new Intl.NumberFormat('de', options).format(value),
        );
      }
      await expect(formatNumber(10n ** 20n, undefined, 'en')).to.equal(
        new Intl.NumberFormat('en').format(10n ** 20n),
      );
    });

    it('formats dates from a Date, a timestamp, or a string', async () => {
      const date = new Date(Date.UTC(2026, 11, 13, 12));
      const options: Intl.DateTimeFormatOptions = { dateStyle: 'long', timeZone: 'UTC' };
      const expected = new Intl.DateTimeFormat('fr', options).format(date);
      await expect(formatDate(date, options, 'fr')).to.equal(expected);
      await expect(formatDate(date.getTime(), options, 'fr')).to.equal(expected);
      await expect(formatDate(date.toISOString(), options, 'fr')).to.equal(expected);
    });

    it('formats relative times, durations, and lists as Intl does', async () => {
      await expect(formatRelativeTime(-1, 'day', { numeric: 'auto' }, 'en')).to.equal(
        new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(-1, 'day'),
      );
      await expect(formatRelativeTime(3, 'hour', undefined, 'es')).to.equal(
        new Intl.RelativeTimeFormat('es').format(3, 'hour'),
      );
      const DurationFormat = (
        Intl as unknown as {
          DurationFormat: new (l: string, o?: object) => { format(d: object): string };
        }
      ).DurationFormat;
      await expect(formatDuration({ hours: 1, minutes: 5 }, { style: 'long' }, 'en')).to.equal(
        new DurationFormat('en', { style: 'long' }).format({ hours: 1, minutes: 5 }),
      );
      await expect(formatList(['red', 'green', 'blue'], { type: 'disjunction' }, 'en')).to.equal(
        new Intl.ListFormat('en', { type: 'disjunction' }).format(['red', 'green', 'blue']),
      );
    });
    it('formats any iterable of strings as a list', async () => {
      const expected = new Intl.ListFormat('en').format(['a', 'b', 'c']);
      await expect(formatList(new Set(['a', 'b', 'c']), undefined, 'en')).to.equal(expected);
      function* items() {
        yield 'a';
        yield 'b';
        yield 'c';
      }
      await expect(formatList(items(), undefined, 'en')).to.equal(expected);
    });

    it('returns a string and changes nothing it was given', async () => {
      const options: Intl.NumberFormatOptions = { style: 'percent' };
      const date = new Date(0);
      const list = ['x', 'y'];
      const results = [
        formatNumber(0.5, options, 'en'),
        formatBytes(10, undefined, 'en'),
        formatDate(date, undefined, 'en'),
        formatRelativeTime(1, 'day', undefined, 'en'),
        formatDuration({ seconds: 1 }, undefined, 'en'),
        formatList(list, undefined, 'en'),
      ];
      await expect(results.map((r) => typeof r).join(',')).to.equal(
        'string,string,string,string,string,string',
      );
      await expect(`${JSON.stringify(options)} ${date.getTime()} ${list.join(',')}`).to.equal(
        '{"style":"percent"} 0 x,y',
      );
    });
  });

  describe('formatBytes (decision F)', () => {
    it('uses decimal units, long names below 1 kB, and one fraction digit', async () => {
      const unit = (value: number, u: string, display: 'long' | 'short', digits: number) =>
        new Intl.NumberFormat('en', {
          style: 'unit',
          unit: u,
          unitDisplay: display,
          maximumFractionDigits: digits,
        }).format(value);
      await expect(formatBytes(0, undefined, 'en')).to.equal(unit(0, 'byte', 'long', 0));
      await expect(formatBytes(512, undefined, 'en')).to.equal(unit(512, 'byte', 'long', 0));
      await expect(formatBytes(1000, undefined, 'en')).to.equal(unit(1, 'kilobyte', 'short', 1));
      await expect(formatBytes(2_400_000, undefined, 'en')).to.equal(
        unit(2.4, 'megabyte', 'short', 1),
      );
      await expect(formatBytes(3e18, undefined, 'en')).to.equal(unit(3000, 'petabyte', 'short', 1));
      await expect(
        formatBytes(2_456_000, { unitDisplay: 'long', maximumFractionDigits: 2 }, 'en'),
      ).to.equal(unit(2.456, 'megabyte', 'long', 2));
    });

    it('takes narrow units and no fraction, keeps long whole bytes below 1 kB, and signs negatives', async () => {
      const unit = (value: number, u: string, display: string, digits: number, lang = 'en') =>
        new Intl.NumberFormat(lang, {
          style: 'unit',
          unit: u,
          unitDisplay: display as 'long',
          maximumFractionDigits: digits,
        }).format(value);
      await expect(formatBytes(1_500_000, { unitDisplay: 'narrow' }, 'en')).to.equal(
        unit(1.5, 'megabyte', 'narrow', 1),
      );
      await expect(formatBytes(1_500_000, { maximumFractionDigits: 0 }, 'en')).to.equal(
        unit(1.5, 'megabyte', 'short', 0),
      );
      // Below 1 kB the options don't apply: whole bytes, long name.
      await expect(
        formatBytes(999, { unitDisplay: 'narrow', maximumFractionDigits: 2 }, 'en'),
      ).to.equal(unit(999, 'byte', 'long', 0));
      await expect(formatBytes(-2_400_000, undefined, 'en')).to.equal(
        unit(-2.4, 'megabyte', 'short', 1),
      );
      const el = await fixture(html`<p lang="de">x</p>`);
      await expect(formatBytes(2_400_000, undefined, el)).to.equal(
        unit(2.4, 'megabyte', 'short', 1, 'de'),
      );
    });
  });

  describe('language (decisions B, C)', () => {
    it("takes an element's lang, an ancestor's across a shadow root, or the page's", async () => {
      const el = await fixture(html`<p lang="fr">x</p>`);
      await expect(formatNumber(1234.5, undefined, el)).to.equal(
        new Intl.NumberFormat('fr').format(1234.5),
      );
      const host = await fixture(html`<div lang="de"></div>`);
      const inner = document.createElement('span');
      host.attachShadow({ mode: 'open' }).append(inner);
      await expect(resolveLanguage(inner)).to.equal('de');
      const page = document.documentElement.getAttribute('lang');
      document.documentElement.setAttribute('lang', 'es');
      try {
        await expect(resolveLanguage()).to.equal('es');
        await expect(formatNumber(1234.5)).to.equal(new Intl.NumberFormat('es').format(1234.5));
      } finally {
        if (page === null) document.documentElement.removeAttribute('lang');
        else document.documentElement.setAttribute('lang', page);
      }
    });

    it('a tag Intl rejects falls back to its language, warning once per tag', async () => {
      expect(() => new Intl.NumberFormat('fr-CA-x')).to.throw(RangeError);
      const warned = await warnings(async () => {
        await expect(formatNumber(1234.5, undefined, 'fr-CA-x')).to.equal(
          new Intl.NumberFormat('fr').format(1234.5),
        );
        formatNumber(1, undefined, 'fr-CA-x');
        formatDate(0, undefined, 'fr-CA-x');
      });
      await expect(warned.length).to.equal(1);
      expect(warned[0]).to.contain('"fr-CA-x"');
    });

    it("then the page's language, then the browser's default, and never throws for a bad lang", async () => {
      const page = document.documentElement.getAttribute('lang');
      document.documentElement.setAttribute('lang', 'de');
      try {
        await warnings(async () => {
          await expect(resolveLanguage('12-!!')).to.equal('de');
          document.documentElement.setAttribute('lang', '%%');
          await expect(resolveLanguage('34-!!')).to.equal(undefined);
          const el = await fixture(html`<p lang="no good">x</p>`);
          await expect(formatNumber(1234.5, undefined, el)).to.equal(
            new Intl.NumberFormat('no').format(1234.5),
          );
        });
      } finally {
        if (page === null) document.documentElement.removeAttribute('lang');
        else document.documentElement.setAttribute('lang', page);
      }
    });
    it("follows a change to the page's language on the next call (no stale cache)", async () => {
      const page = document.documentElement.getAttribute('lang');
      try {
        document.documentElement.setAttribute('lang', 'en');
        await expect(formatNumber(1234.5)).to.equal(new Intl.NumberFormat('en').format(1234.5));
        document.documentElement.setAttribute('lang', 'de');
        await expect(formatNumber(1234.5)).to.equal(new Intl.NumberFormat('de').format(1234.5));
      } finally {
        if (page === null) document.documentElement.removeAttribute('lang');
        else document.documentElement.setAttribute('lang', page);
      }
    });

    it("formats in the browser's default language when no tag is usable", async () => {
      const page = document.documentElement.getAttribute('lang');
      document.documentElement.setAttribute('lang', '%%');
      try {
        await warnings(async () => {
          await expect(formatNumber(1234.5, undefined, '56-!!')).to.equal(
            new Intl.NumberFormat().format(1234.5),
          );
        });
      } finally {
        if (page === null) document.documentElement.removeAttribute('lang');
        else document.documentElement.setAttribute('lang', page);
      }
    });

    it("reads an element's language in its own document (an iframe)", async () => {
      const frame = document.createElement('iframe');
      document.body.append(frame);
      try {
        const doc = frame.contentDocument!;
        doc.documentElement.setAttribute('lang', 'fr');
        const p = doc.createElement('p');
        doc.body.append(p);
        await expect(resolveLanguage(p)).to.equal('fr');
        p.setAttribute('lang', 'de');
        await expect(resolveLanguage(p)).to.equal('de');
      } finally {
        frame.remove();
      }
    });
  });

  describe('errors (decision D)', () => {
    it('invalid options throw as Intl does, and an invalid date throws RangeError', async () => {
      expect(() => formatNumber(1, { style: 'currency' }, 'en')).to.throw(TypeError);
      expect(() => formatNumber(1, { style: 'unit', unit: 'parsec' }, 'en')).to.throw(RangeError);
      // A constructor that throws caches nothing.
      await expect(formatCache.size).to.equal(0);
      // The date formatter is valid; formatting an invalid date is what throws.
      expect(() => formatDate('not a date', undefined, 'en')).to.throw(RangeError);
    });

    it('every kind throws for invalid options and caches nothing', async () => {
      const thrown = (run: () => unknown) => {
        try {
          run();
          return 'none';
        } catch (error) {
          return (error as Error).name;
        }
      };
      const results = [
        thrown(() => formatDate(0, { timeZone: 'Mars/Olympus' }, 'en')),
        thrown(() => formatRelativeTime(1, 'fortnight' as 'day', undefined, 'en')),
        thrown(() => formatDuration({ hours: 1 }, { style: 'loud' as 'long' }, 'en')),
        thrown(() => formatList(['a'], { type: 'maybe' as 'unit' }, 'en')),
        thrown(() => formatBytes(5000, { maximumFractionDigits: 200 }, 'en')),
      ];
      await expect(results.join(',')).to.equal(
        'RangeError,RangeError,RangeError,RangeError,RangeError',
      );
      // The relative-time formatter itself is valid (the unit is checked when formatting).
      await expect(formatCache.keys().filter((k) => !k.startsWith('relative|')).length).to.equal(0);
    });
  });

  describe('cache (decision E)', () => {
    it('reuses a formatter for the same kind, language, and options in any key order', async () => {
      formatNumber(1, { style: 'percent', maximumFractionDigits: 1 }, 'en');
      formatNumber(2, { maximumFractionDigits: 1, style: 'percent' }, 'en');
      formatNumber(
        3,
        { maximumFractionDigits: 1, style: 'percent', minimumIntegerDigits: undefined },
        'en',
      );
      await expect(formatCache.size).to.equal(1);
      formatNumber(1, { style: 'percent' }, 'fr');
      formatList(['a'], undefined, 'en');
      formatNumber(1, undefined, 'en');
      await expect(formatCache.size).to.equal(4);
    });

    it('keeps at most 100, dropping the least recently used first', async () => {
      for (let i = 0; i < formatCache.limit; i++) {
        formatNumber(1, { minimumIntegerDigits: 1 + (i % 21), maximumFractionDigits: i % 5 }, `en`);
      }
      // 21 × 5 = 105 combinations; the first 100 are distinct.
      await expect(formatCache.size).to.equal(100);
      const [oldest, second] = formatCache.keys();
      // Use the oldest, then add one: the second oldest is dropped, not the oldest.
      formatNumber(1, { minimumIntegerDigits: 1, maximumFractionDigits: 0 }, 'en');
      formatNumber(1, undefined, 'de');
      const keys = formatCache.keys();
      await expect(keys.length).to.equal(100);
      await expect(`${keys.includes(oldest)} ${keys.includes(second)}`).to.equal('true false');
    });

    it('is faster than a new formatter per call', () => {
      const options: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD' };
      const time = (run: () => void) => {
        const start = performance.now();
        for (let i = 0; i < 2000; i++) run();
        return performance.now() - start;
      };
      const fresh = time(() => new Intl.NumberFormat('en', options).format(12.5));
      const viaCache = time(() => formatNumber(12.5, options, 'en'));
      expect(viaCache).to.be.below(fresh);
    });
  });
});
