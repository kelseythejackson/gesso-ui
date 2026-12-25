/**
 * The color model for `<sta-color-picker>` (color-picker.spec.md, decisions E, F, and I, and the
 * API's serialization rules). Package-internal: the picker's own parser, so typed text means the
 * same in every engine (a canvas's `fillStyle` keeps `oklch()` in Chromium and WebKit and converts
 * it in Firefox; spec, Flagged risks).
 *
 * Colors are sRGB with alpha, each channel 0–1. Parsed: hex (3, 4, 6, or 8 digits), `rgb()` /
 * `rgba()`, `hsl()` / `hsla()`, `hwb()`, `oklch()`, `transparent`, and the 148 named colors, in the
 * legacy (comma) and modern (space, `/ alpha`) syntaxes. An `oklch()` outside sRGB is mapped into
 * it with CSS Color 4's chroma reduction (decision I). Anything else is invalid.
 */

/** An sRGB color with alpha; every channel 0–1. */
export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

/** A color in HSV (the picker's axes): hue 0–360, saturation and value 0–1. */
export interface Hsv {
  h: number;
  s: number;
  v: number;
}

/** How a value is written (the `format` attribute). */
export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'oklch';

const NAMED_SOURCE = `
  aliceblue f0f8ff antiquewhite faebd7 aqua 00ffff aquamarine 7fffd4 azure f0ffff beige f5f5dc
  bisque ffe4c4 black 000000 blanchedalmond ffebcd blue 0000ff blueviolet 8a2be2 brown a52a2a
  burlywood deb887 cadetblue 5f9ea0 chartreuse 7fff00 chocolate d2691e coral ff7f50
  cornflowerblue 6495ed cornsilk fff8dc crimson dc143c cyan 00ffff darkblue 00008b darkcyan
  008b8b darkgoldenrod b8860b darkgray a9a9a9 darkgreen 006400 darkgrey a9a9a9 darkkhaki bdb76b
  darkmagenta 8b008b darkolivegreen 556b2f darkorange ff8c00 darkorchid 9932cc darkred 8b0000
  darksalmon e9967a darkseagreen 8fbc8f darkslateblue 483d8b darkslategray 2f4f4f darkslategrey
  2f4f4f darkturquoise 00ced1 darkviolet 9400d3 deeppink ff1493 deepskyblue 00bfff dimgray 696969
  dimgrey 696969 dodgerblue 1e90ff firebrick b22222 floralwhite fffaf0 forestgreen 228b22 fuchsia
  ff00ff gainsboro dcdcdc ghostwhite f8f8ff gold ffd700 goldenrod daa520 gray 808080 green 008000
  greenyellow adff2f grey 808080 honeydew f0fff0 hotpink ff69b4 indianred cd5c5c indigo 4b0082
  ivory fffff0 khaki f0e68c lavender e6e6fa lavenderblush fff0f5 lawngreen 7cfc00 lemonchiffon
  fffacd lightblue add8e6 lightcoral f08080 lightcyan e0ffff lightgoldenrodyellow fafad2
  lightgray d3d3d3 lightgreen 90ee90 lightgrey d3d3d3 lightpink ffb6c1 lightsalmon ffa07a
  lightseagreen 20b2aa lightskyblue 87cefa lightslategray 778899 lightslategrey 778899
  lightsteelblue b0c4de lightyellow ffffe0 lime 00ff00 limegreen 32cd32 linen faf0e6 magenta
  ff00ff maroon 800000 mediumaquamarine 66cdaa mediumblue 0000cd mediumorchid ba55d3 mediumpurple
  9370db mediumseagreen 3cb371 mediumslateblue 7b68ee mediumspringgreen 00fa9a mediumturquoise
  48d1cc mediumvioletred c71585 midnightblue 191970 mintcream f5fffa mistyrose ffe4e1 moccasin
  ffe4b5 navajowhite ffdead navy 000080 oldlace fdf5e6 olive 808000 olivedrab 6b8e23 orange
  ffa500 orangered ff4500 orchid da70d6 palegoldenrod eee8aa palegreen 98fb98 paleturquoise
  afeeee palevioletred db7093 papayawhip ffefd5 peachpuff ffdab9 peru cd853f pink ffc0cb plum
  dda0dd powderblue b0e0e6 purple 800080 rebeccapurple 663399 red ff0000 rosybrown bc8f8f
  royalblue 4169e1 saddlebrown 8b4513 salmon fa8072 sandybrown f4a460 seagreen 2e8b57 seashell
  fff5ee sienna a0522d silver c0c0c0 skyblue 87ceeb slateblue 6a5acd slategray 708090 slategrey
  708090 snow fffafa springgreen 00ff7f steelblue 4682b4 tan d2b48c teal 008080 thistle d8bfd8
  tomato ff6347 turquoise 40e0d0 violet ee82ee wheat f5deb3 white ffffff whitesmoke f5f5f5 yellow
  ffff00 yellowgreen 9acd32
`;

let named: Map<string, string> | undefined;
function namedColors(): Map<string, string> {
  if (!named) {
    const words = NAMED_SOURCE.trim().split(/\s+/);
    named = new Map();
    for (let i = 0; i < words.length; i += 2) named.set(words[i], words[i + 1]);
  }
  return named;
}

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

/** A number, or `undefined` for anything that isn't one. */
function num(text: string): number | undefined {
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(text)) return undefined;
  return Number(text);
}

/** A number or a percentage, as a fraction of `full` for a percentage. */
function numOrPercent(text: string, full: number): number | undefined {
  if (text.endsWith('%')) {
    const n = num(text.slice(0, -1));
    return n === undefined ? undefined : (n / 100) * full;
  }
  return num(text);
}

/** A percentage only, as 0–1 (legacy `hsl()`'s saturation and lightness). */
function percent(text: string): number | undefined {
  if (!text.endsWith('%')) return undefined;
  const n = num(text.slice(0, -1));
  return n === undefined ? undefined : n / 100;
}

/** An angle in degrees: a bare number, or `deg`, `grad`, `rad`, or `turn`. */
function angle(text: string): number | undefined {
  const m = /^(.*?)(deg|grad|rad|turn)?$/i.exec(text);
  if (!m) return undefined;
  const n = num(m[1]);
  if (n === undefined) return undefined;
  const unit = (m[2] ?? 'deg').toLowerCase();
  const deg =
    unit === 'grad'
      ? n * 0.9
      : unit === 'rad'
        ? (n * 180) / Math.PI
        : unit === 'turn'
          ? n * 360
          : n;
  return ((deg % 360) + 360) % 360;
}

/** An alpha: a number 0–1 or a percentage. */
function alphaOf(text: string | undefined): number | undefined {
  if (text === undefined) return 1;
  const n = numOrPercent(text, 1);
  return n === undefined ? undefined : clamp(n);
}

/**
 * The arguments of a color function: three channels and an optional alpha, from either syntax.
 * `none` reads as 0 (CSS Color 4). Returns `undefined` when the shape is wrong.
 */
function args(body: string, legacyAllowed: boolean): [string[], string | undefined] | undefined {
  const text = body.trim();
  if (text.includes(',')) {
    if (!legacyAllowed) return undefined;
    const parts = text.split(',').map((p) => p.trim());
    if (parts.length < 3 || parts.length > 4 || parts.some((p) => p === '' || /\s/.test(p))) {
      return undefined;
    }
    return [parts.slice(0, 3), parts[3]];
  }
  const [main, alpha, extra] = text.split('/').map((p) => p.trim());
  if (extra !== undefined || alpha === '') return undefined;
  const channels = main.split(/\s+/);
  if (channels.length !== 3) return undefined;
  const zero = (p: string) => (p.toLowerCase() === 'none' ? '0' : p);
  return [channels.map(zero), alpha === undefined ? undefined : zero(alpha)];
}

function fromHex(hex: string): Rgba | null {
  if (!/^[0-9a-f]+$/i.test(hex) || ![3, 4, 6, 8].includes(hex.length)) return null;
  const full = hex.length <= 4 ? [...hex].map((c) => c + c).join('') : hex;
  const byte = (i: number) => parseInt(full.slice(i, i + 2), 16) / 255;
  return { r: byte(0), g: byte(2), b: byte(4), a: full.length === 8 ? byte(6) : 1 };
}

/** HSL (hue in degrees, saturation and lightness 0–1) to sRGB. */
export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
}

/** sRGB to HSL: hue in degrees, saturation and lightness 0–1. */
export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  return [hueOf(r, g, b, max, d), s, l];
}

function hueOf(r: number, g: number, b: number, max: number, d: number): number {
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

/** HSV (hue in degrees, saturation and value 0–1) to sRGB. */
export function hsvToRgb({ h, s, v }: Hsv): [number, number, number] {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [f(5), f(3), f(1)];
}

/**
 * sRGB to HSV. A gray has no hue, and black no saturation either: `previousHue` and
 * `previousSaturation` are kept for them, so the area and hue stay where the user left them (spec,
 * round trips).
 */
export function rgbToHsv(
  r: number,
  g: number,
  b: number,
  previousHue = 0,
  previousSaturation = 0,
): Hsv {
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  return {
    h: d === 0 ? previousHue : hueOf(r, g, b, max, d),
    s: max === 0 ? previousSaturation : d / max,
    v: max,
  };
}

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
// Odd extension below zero (CSS Color 4), so out-of-gamut candidates in gamut mapping measure
// their real distance.
const fromLinear = (c: number) =>
  Math.abs(c) <= 0.0031308 ? 12.92 * c : Math.sign(c) * (1.055 * Math.abs(c) ** (1 / 2.4) - 0.055);

/** OKLCH (L 0–1, chroma, hue in degrees) to sRGB, not clamped: channels outside 0–1 are out of gamut. */
function oklchToSrgb(l: number, c: number, h: number): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    fromLinear(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_),
    fromLinear(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_),
    fromLinear(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_),
  ];
}

/** sRGB to OKLab. */
function srgbToOklab(r: number, g: number, b: number): [number, number, number] {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** sRGB to OKLCH: L 0–1, chroma, hue in degrees (0 for a gray). */
export function rgbToOklch(r: number, g: number, b: number): [number, number, number] {
  const [l, a, bb] = srgbToOklab(r, g, b);
  const c = Math.hypot(a, bb);
  const h = c < 1e-4 ? 0 : ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360;
  return [l, c, h];
}

const inGamut = (rgb: number[]) => rgb.every((c) => c >= -1e-6 && c <= 1 + 1e-6);

/**
 * An `oklch()` color in sRGB, gamut-mapped by CSS Color 4's algorithm: chroma is reduced by
 * binary search until the clipped color is within a just-noticeable difference (deltaE OK 0.02)
 * of the unclipped one.
 */
export function gamutMapOklch(l: number, c: number, h: number): [number, number, number] {
  if (l >= 1) return [1, 1, 1];
  if (l <= 0) return [0, 0, 0];
  const direct = oklchToSrgb(l, c, h);
  if (inGamut(direct)) return direct.map((v) => clamp(v)) as [number, number, number];
  const jnd = 0.02;
  const clip = (rgb: number[]) => rgb.map((v) => clamp(v)) as [number, number, number];
  const deltaE = (x: [number, number, number], y: [number, number, number]) => {
    const [l1, a1, b1] = srgbToOklabUnclamped(x);
    const [l2, a2, b2] = srgbToOklabUnclamped(y);
    return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
  };
  let min = 0;
  let max = c;
  let clipped = clip(direct);
  if (deltaE(clipped, direct) < jnd) return clipped;
  while (max - min > 1e-4) {
    const mid = (min + max) / 2;
    const candidate = oklchToSrgb(l, mid, h);
    if (inGamut(candidate)) {
      min = mid;
      continue;
    }
    clipped = clip(candidate);
    const e = deltaE(clipped, candidate);
    if (e < jnd) {
      if (jnd - e < 1e-4) return clipped;
      min = mid;
    } else {
      max = mid;
    }
  }
  return clip(oklchToSrgb(l, min, h));
}

/** OKLab of an sRGB triple whose channels may lie outside 0–1 (gamut mapping). */
function srgbToOklabUnclamped([r, g, b]: [number, number, number]): [number, number, number] {
  const lin = (c: number) => Math.sign(c) * toLinear(Math.abs(c));
  const [lr, lg, lb] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Parses a CSS color the picker accepts, or returns `null` (decision F). */
export function parseColor(input: string): Rgba | null {
  const text = String(input).trim().toLowerCase();
  if (text === '') return null;
  if (text.startsWith('#')) return fromHex(text.slice(1));
  if (text === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  const hex = namedColors().get(text);
  if (hex) return fromHex(hex);
  const m = /^([a-z]+)\((.*)\)$/.exec(text);
  if (!m) return null;
  const [, fn, body] = m;
  if (fn === 'rgb' || fn === 'rgba') {
    const parsed = args(body, true);
    if (!parsed) return null;
    const [ch, alphaText] = parsed;
    // Legacy syntax: all numbers or all percentages (CSS Color 4).
    if (body.includes(',') && new Set(ch.map((p) => p.endsWith('%'))).size > 1) return null;
    const values = ch.map((p) => numOrPercent(p, 255));
    const a = alphaOf(alphaText);
    if (values.some((v) => v === undefined) || a === undefined) return null;
    const [r, g, b] = values.map((v) => clamp(v! / 255));
    return { r, g, b, a };
  }
  if (fn === 'hsl' || fn === 'hsla' || fn === 'hwb') {
    const parsed = args(body, fn !== 'hwb');
    if (!parsed) return null;
    const [[hText, xText, yText], alphaText] = parsed;
    const legacy = body.includes(',');
    const h = angle(hText);
    const x = legacy ? percent(xText) : numOrPercent(xText, 100);
    const y = legacy ? percent(yText) : numOrPercent(yText, 100);
    const a = alphaOf(alphaText);
    if (h === undefined || x === undefined || y === undefined || a === undefined) return null;
    // Modern bare numbers are percentages' numbers (`hsl(200 50 40)`).
    const xs = clamp(legacy ? x : x / 100);
    const ys = clamp(legacy ? y : y / 100);
    if (fn === 'hwb') {
      if (xs + ys >= 1) {
        const gray = xs / (xs + ys);
        return { r: gray, g: gray, b: gray, a };
      }
      const [r, g, b] = hslToRgb(h, 1, 0.5).map((c) => c * (1 - xs - ys) + xs);
      return { r, g, b, a };
    }
    const [r, g, b] = hslToRgb(h, xs, ys);
    return { r, g, b, a };
  }
  if (fn === 'oklch') {
    const parsed = args(body, false);
    if (!parsed) return null;
    const [[lText, cText, hText], alphaText] = parsed;
    const l = numOrPercent(lText, 1);
    const c = numOrPercent(cText, 0.4);
    const h = angle(hText);
    const a = alphaOf(alphaText);
    if (l === undefined || c === undefined || h === undefined || a === undefined) return null;
    const [r, g, b] = gamutMapOklch(clamp(l), Math.max(0, c), h);
    return { r, g, b, a };
  }
  return null;
}

const byte = (c: number) => Math.round(clamp(c) * 255);

/** Alpha with at most two decimals, as written in a value. */
function alphaText(a: number): string {
  return String(Math.round(clamp(a) * 100) / 100);
}

/** The 8-bit form of a color, `#rrggbbaa`: how swatches and values are compared. */
export function colorKey(color: Rgba): string {
  return '#' + [color.r, color.g, color.b, color.a].map((c) => hex2(byte(c))).join('');
}

const hex2 = (n: number) => n.toString(16).padStart(2, '0');

/**
 * Writes a color in `format` (the API's serialization rules). Without `alpha`, transparency is
 * dropped, as a native color input does.
 */
export function formatColor(color: Rgba, format: ColorFormat, alpha: boolean): string {
  const a = alpha ? Math.round(clamp(color.a) * 100) / 100 : 1;
  const translucent = a < 1;
  if (format === 'rgb') {
    const [r, g, b] = [color.r, color.g, color.b].map(byte);
    return translucent ? `rgba(${r}, ${g}, ${b}, ${alphaText(a)})` : `rgb(${r}, ${g}, ${b})`;
  }
  if (format === 'hsl') {
    // From the exact color, not the 8-bit one: a value parsed from hsl() then reads back as
    // written (round trips). For an 8-bit color the numbers are the same.
    const [h, s, l] = rgbToHsl(clamp(color.r), clamp(color.g), clamp(color.b));
    const body = `${Math.round(h) % 360}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%`;
    return translucent ? `hsla(${body}, ${alphaText(a)})` : `hsl(${body})`;
  }
  if (format === 'oklch') {
    const [l, c, h] = rgbToOklch(color.r, color.g, color.b);
    const fixed = (n: number, digits: number) => String(Number(n.toFixed(digits)));
    // Rounded first, then wrapped, so 359.97 is written 0, not 360.
    const body = `${fixed(l, 3)} ${fixed(c, 3)} ${Number(h.toFixed(1)) % 360}`;
    return translucent ? `oklch(${body} / ${alphaText(a)})` : `oklch(${body})`;
  }
  // Hex keeps the alpha byte itself, so an eight-digit value reads back as written.
  const rgb = '#' + [color.r, color.g, color.b].map((c) => hex2(byte(c))).join('');
  const alphaByte = alpha ? byte(color.a) : 255;
  return alphaByte < 255 ? rgb + hex2(alphaByte) : rgb;
}

/** WCAG relative luminance of an sRGB color. */
export function luminance({ r, g, b }: Pick<Rgba, 'r' | 'g' | 'b'>): number {
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** WCAG contrast ratio between two luminances. */
export function contrastRatio(l1: number, l2: number): number {
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}
