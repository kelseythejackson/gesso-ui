import { expect } from '@open-wc/testing';
import {
  colorKey,
  formatColor,
  gamutMapOklch,
  hsvToRgb,
  parseColor,
  rgbToHsv,
  type Rgba,
} from './color.js';

// The color model of sta-color-picker (color-picker.spec.md, decisions E, F, I, and the
// serialization rules). Parsing is compared with what the engine itself computes for the same
// text, read back as `rgb()` from `getComputedStyle()`, wherever the engine serializes sRGB.

const key = (text: string) => {
  const c = parseColor(text);
  return c ? colorKey(c) : 'null';
};

/** The engine's own 8-bit result for an sRGB color function or name. */
function engineKey(text: string): string {
  const el = document.createElement('div');
  el.style.color = text;
  document.body.append(el);
  const value = getComputedStyle(el).color;
  el.remove();
  const m = /^rgba?\(([^)]+)\)$/.exec(value);
  if (!m) return value;
  const parts = m[1]
    .split(/[,\s/]+/)
    .filter(Boolean)
    .map(Number);
  const [r, g, b, a = 1] = parts;
  const hex = (n: number) => Math.round(n).toString(16).padStart(2, '0');
  return '#' + [r, g, b, a * 255].map(hex).join('');
}

describe('color model (internal/color.ts)', () => {
  it('parses hex in 3, 4, 6, and 8 digits, in any case', async () => {
    await expect(key('#1e40af')).to.equal('#1e40afff');
    await expect(key('#1E40AF')).to.equal('#1e40afff');
    await expect(key('#abc')).to.equal('#aabbccff');
    await expect(key('#abc8')).to.equal('#aabbcc88');
    await expect(key('#11223344')).to.equal('#11223344');
    await expect(key('#12345')).to.equal('null');
    await expect(key('#ggg')).to.equal('null');
  });

  it('parses functions and names as the engine does', async () => {
    const samples = [
      'rgb(30, 64, 175)',
      'rgba(30, 64, 175, 0.5)',
      'rgb(30 64 175 / 50%)',
      'rgb(10% 20% 30%)',
      'rgb(300 -5 64)',
      'hsl(226, 71%, 40%)',
      'hsla(226, 71%, 40%, 0.25)',
      'hsl(226 71% 40% / 0.5)',
      'hsl(0.5turn 50% 50%)',
      'hsl(100grad 40% 60%)',
      'hwb(226 12% 31%)',
      'hwb(90 60% 60%)',
      'rebeccapurple',
      'transparent',
      'Gray',
    ];
    for (const text of samples)
      await expect(`${text} ${key(text)}`).to.equal(`${text} ${engineKey(text)}`);
  });

  it('rejects what CSS rejects', async () => {
    for (const text of [
      '',
      'blurple',
      'rgb(1, 2)',
      'rgb(1, 2%, 3)',
      'rgb(1 2, 3)',
      'hsl(1, 2, 3)',
      'oklch(0.5, 0.1, 20)',
      'color(srgb 1 0 0)',
      'rgb(1 2 3 / )',
    ]) {
      await expect(`${text}: ${key(text)}`).to.equal(`${text}: null`);
    }
  });

  it('parses oklch() in sRGB and maps an out-of-gamut one into it (decision I)', async () => {
    // In gamut: the same color written as hex and as oklch().
    await expect(key('oklch(0.4 0.17 264)')).to.equal(
      key(formatColor(parseColor('oklch(0.4 0.17 264)')!, 'hex', false)),
    );
    const wide = gamutMapOklch(0.7, 0.4, 150);
    await expect(wide.every((c) => c >= 0 && c <= 1)).to.equal(true);
    // Lightness 1 and 0 are white and black.
    await expect(key('oklch(1 0.3 40)')).to.equal('#ffffffff');
    await expect(key('oklch(0% 0.3 40)')).to.equal('#000000ff');
  });

  it('writes each format by the serialization rules', async () => {
    const blue = parseColor('#1e40af')!;
    await expect(formatColor(blue, 'hex', false)).to.equal('#1e40af');
    await expect(formatColor(blue, 'rgb', false)).to.equal('rgb(30, 64, 175)');
    await expect(formatColor(blue, 'hsl', false)).to.equal('hsl(226, 71%, 40%)');
    await expect(
      /^oklch\(0\.\d{1,3} 0\.\d{1,3} \d{1,3}(\.\d)?\)$/.test(formatColor(blue, 'oklch', false)),
    ).to.equal(true);
    const half: Rgba = { ...blue, a: 0.5 };
    await expect(formatColor(half, 'hex', true)).to.equal('#1e40af80');
    await expect(formatColor(half, 'rgb', true)).to.equal('rgba(30, 64, 175, 0.5)');
    await expect(formatColor(half, 'hsl', true)).to.equal('hsla(226, 71%, 40%, 0.5)');
    await expect(formatColor(half, 'oklch', true).endsWith(' / 0.5)')).to.equal(true);
    // Without alpha, transparency is dropped, as a native color input does.
    await expect(formatColor(half, 'hex', false)).to.equal('#1e40af');
    // Alpha has at most two decimals.
    await expect(formatColor({ ...blue, a: 0.33333 }, 'rgb', true)).to.equal(
      'rgba(30, 64, 175, 0.33)',
    );
  });

  it('round-trips every format through parsing', async () => {
    const samples = ['#1e40af', '#b0266f', '#047857', '#fffdf8', '#000000', '#ff0000'];
    for (const hex of samples) {
      const color = parseColor(hex)!;
      for (const format of ['hex', 'rgb', 'hsl', 'oklch'] as const) {
        const back = parseColor(formatColor(color, format, false))!;
        // hsl() is written in whole numbers, so it may move a channel by a step or two.
        const tolerance = format === 'hsl' ? 3 / 255 : 1 / 255;
        const close = (['r', 'g', 'b'] as const).every(
          (c) => Math.abs(back[c] - color[c]) <= tolerance,
        );
        await expect(`${hex} ${format} ${close}`).to.equal(`${hex} ${format} true`);
      }
    }
  });

  it('converts HSV both ways and keeps the hue of a gray', async () => {
    const [r, g, b] = hsvToRgb({ h: 226, s: 0.829, v: 0.686 });
    await expect(colorKey({ r, g, b, a: 1 })).to.equal('#1e40afff');
    const hsv = rgbToHsv(r, g, b);
    await expect(Math.round(hsv.h)).to.equal(226);
    await expect(rgbToHsv(0.5, 0.5, 0.5, 120).h).to.equal(120);
    await expect(rgbToHsv(0, 0, 0, 40).s).to.equal(0);
  });

  // Pre-review (Stage 10, 2026-12-17) regressions.
  it('gamut-maps out-of-gamut oklch() with CSS Color 4 results', async () => {
    const hex = (l: number, c: number, h: number) => {
      const [r, g, b] = gamutMapOklch(l, c, h);
      return formatColor({ r, g, b, a: 1 }, 'hex', false);
    };
    await expect(hex(0.5, 0.3, 260)).to.equal('#0046fe');
    await expect(hex(0.8, 0.37, 140)).to.equal('#24e500');
    await expect(hex(0.7, 0.4, 150)).to.equal('#00c248');
  });

  it('writes the alpha byte of hex as given, and wraps an oklch hue that rounds to 360', async () => {
    for (const value of ['#ff000081', '#00000001', '#123456fe']) {
      await expect(formatColor(parseColor(value)!, 'hex', true)).to.equal(value);
    }
    expect(formatColor(parseColor('oklch(0.6 0.1 359.97)')!, 'oklch', false)).to.match(/ 0\)$/);
  });

  it('keeps the saturation of black', async () => {
    await expect(rgbToHsv(0, 0, 0, 200, 0.7).s).to.equal(0.7);
    await expect(rgbToHsv(0.5, 0.5, 0.5, 200, 0.7).s).to.equal(0);
  });
});
