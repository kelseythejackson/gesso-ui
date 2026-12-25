# Name candidates: visual identity kits

**Decision (2026-12-11): Gesso, with palette G3 Paint Pot and type T2 Poster serif** (Young Serif 400 headings, Instrument Sans body, IBM Plex Mono code). No logo mark: the name set in Young Serif is the identity, so the logo concepts below are kept for the record only. The name still needs its npm, GitHub, `.dev` domain, and trademark checks. Cuttle and Plinth are kept below for the record.

**Amended 2026-12-21:** Paint Pot is no longer the components' built-in palette. `src/tokens/tokens.css` is neutral grays with a blue accent; the type and the rest of the identity still apply to the docs site.

**Amended 2026-12-24:** The library is now **Staple** (`staple-ui`, prefix `sta-`), because Gesso is widely used by other UI projects. The type and palette still apply; the primer-and-paint metaphor doesn't. This folder is kept as the record of the earlier choice.

Exploration for three candidate names: **Gesso**, **Cuttle**, and **Plinth**. Each section has four palettes, four type pairings, four logo concepts, a visual-language summary, the naming notes, and a Figma moodboard spec. Token files for each name are in [`tokens/`](tokens/) (W3C design tokens format, readable by Tokens Studio and Figma variable importers). The built boards are on the **Naming – identity moodboards** page of the Minnow UI Figma file.

**How contrast was checked.** Every ratio below was computed with the WCAG 2.2 relative-luminance formula, not estimated. Required pairs: text on background ≥ 4.5:1, button label on the action color ≥ 4.5:1 in default, hover, and pressed, and action color on background ≥ 3:1 (the button's edge, WCAG 1.4.11). Hover and pressed are the action color mixed 14% and 26% toward black (light themes) or white (dark themes). Accents aren't text colors: an accent under 3:1 on the background is marked **fill only** (use it behind text-colored content, never as text or as the only edge of a control).

**Type scale (all options).** Heading 40/48px, tracking -1%; subheading 24/32px; body 16/24px; code 14/20px. Body never goes below 16px (iOS zoom, and Minnow's own rule). Every font is under the SIL Open Font License on Google Fonts.

Contents: [Gesso](#gesso) · [Cuttle](#cuttle) · [Plinth](#plinth) · [Moodboard build notes](#moodboard-build-notes-all-three)

---

## Gesso

_Primer under paint · for design system teams and creative developers · playful and crafty_

### Naming context

- **Element tags:** `gesso-button`, `gesso-dialog`, `gesso-tab-panel`
- **Short prefix (utilities):** `gs-` (preferred: two consonants, no clash with common prefixes) or `ge-`. Example: `gs-stack`, `gs-grid--cols-3@md`
- **Custom properties:** `--gesso-color-action-bg`
- **Pronunciation:** Say it "JESS-oh" (the art-supply pronunciation). Put a phonetic line on the home page and README; "GESS-oh" is common enough that it should not read as wrong, just alternative.
- **Known conflicts:** Gesso is a generic art-supply term used in many product names; I know of no software library using it. Verify npm `gesso`, the GitHub org, and `gesso.dev`.

### 1. Color palettes

#### G1 Studio Ground

Warm gesso white with a burnt-sienna action: the first stroke on a primed canvas.

| Role                 | Hex       | Contrast                                              |
| -------------------- | --------- | ----------------------------------------------------- |
| Background           | `#FAF7F2` |                                                       |
| Text                 | `#2B2522` | 14.1:1 on background ✅                               |
| Action (button)      | `#A63D1C` | 5.9:1 on background ✅                                |
| Action hover         | `#8F3418` | label 7.9:1 ✅                                        |
| Action pressed       | `#7B2D15` | label 9.4:1 ✅                                        |
| Label on action      | `#FFFFFF` | 6.4:1 on action ✅                                    |
| Accent: Ultramarine  | `#3B4CC0` | 6.6:1 on background; text on it 2.1:1                 |
| Accent: Yellow ochre | `#C98A1B` | 2.8:1 on background · **fill only**; text on it 5.1:1 |
| Accent: Sap green    | `#4F7A3A` | 4.7:1 on background; text on it 3.0:1                 |

#### G2 Raw Canvas

Unbleached linen and a deep ultramarine action; cooler and more editorial.

| Role                | Hex       | Contrast                              |
| ------------------- | --------- | ------------------------------------- |
| Background          | `#F3EDE3` |                                       |
| Text                | `#1F2430` | 13.3:1 on background ✅               |
| Action (button)     | `#2F3FB5` | 7.2:1 on background ✅                |
| Action hover        | `#28369C` | label 10.0:1 ✅                       |
| Action pressed      | `#232F86` | label 11.5:1 ✅                       |
| Label on action     | `#FFFFFF` | 8.4:1 on action ✅                    |
| Accent: Cadmium red | `#D9472B` | 3.7:1 on background; text on it 3.6:1 |
| Accent: Cerulean    | `#2F7FB5` | 3.7:1 on background; text on it 3.6:1 |
| Accent: Raw umber   | `#7A5C3E` | 5.3:1 on background; text on it 2.5:1 |

#### G3 Paint Pot

Bright white ground, magenta action, and loud accents: the most playful option.

| Role              | Hex       | Contrast                                               |
| ----------------- | --------- | ------------------------------------------------------ |
| Background        | `#FFFDF8` |                                                        |
| Text              | `#262338` | 15.0:1 on background ✅                                |
| Action (button)   | `#B0266F` | 6.2:1 on background ✅                                 |
| Action hover      | `#97215F` | label 7.8:1 ✅                                         |
| Action pressed    | `#821C52` | label 9.4:1 ✅                                         |
| Label on action   | `#FFFFFF` | 6.3:1 on action ✅                                     |
| Accent: Tangerine | `#E8772E` | 2.9:1 on background · **fill only**; text on it 5.2:1  |
| Accent: Teal      | `#1F8A7D` | 4.1:1 on background; text on it 3.6:1                  |
| Accent: Lemon     | `#F4D35E` | 1.4:1 on background · **fill only**; text on it 10.4:1 |

#### G4 Night Studio

Dark theme: charcoal ground with a Naples-yellow action and muted pigments.

| Role               | Hex       | Contrast                              |
| ------------------ | --------- | ------------------------------------- |
| Background         | `#1E1B18` |                                       |
| Text               | `#F3EEE7` | 14.9:1 on background ✅               |
| Action (button)    | `#F2B33D` | 9.2:1 on background ✅                |
| Action hover       | `#F4BE58` | label 10.1:1 ✅                       |
| Action pressed     | `#F5C76F` | label 10.8:1 ✅                       |
| Label on action    | `#1E1B18` | 9.2:1 on action ✅                    |
| Accent: Terracotta | `#E07A5F` | 5.8:1 on background; text on it 2.6:1 |
| Accent: Celadon    | `#81B29A` | 7.2:1 on background; text on it 2.1:1 |
| Accent: Periwinkle | `#9AA8F5` | 7.6:1 on background; text on it 2.0:1 |

### 2. Typography

| Option                    | Heading                 | Body                | Code               | Why                                                                                           |
| ------------------------- | ----------------------- | ------------------- | ------------------ | --------------------------------------------------------------------------------------------- |
| **T1 Soft serif**         | Fraunces 600            | Work Sans 400       | JetBrains Mono 400 | Fraunces's soft, slightly wonky serifs feel hand-made; Work Sans stays neutral.               |
| **T2 Poster serif**       | Young Serif 400         | Instrument Sans 400 | IBM Plex Mono 400  | A single-weight display serif with art-school character over a crisp sans.                    |
| **T3 Workshop grotesque** | Bricolage Grotesque 700 | Inter 400           | Fira Code 400      | Bricolage's ink-trap quirks say "made by hand" without a serif.                               |
| **T4 One family**         | Recursive 700           | Recursive 400       | Recursive Mono 400 | Recursive's Casual axis for headings, Linear for body, Mono for code: one file, three voices. |

Sizes: heading 40/48 (subheading 24/32) in the heading weight shown; body 16/24 at 400 (600 for emphasis); code 14/20 at 400, used for tags and custom properties such as `--gesso-color-action-bg`.

### 3. Logo concepts

**L1 Primed corner**

- Mark: A rounded-square canvas filled with gesso white; one diagonal brushstroke of the action color covers all but the top-left corner, which stays raw (outline only).
- Wordmark: Lowercase "gesso" in the heading face, semibold, tight tracking (-1%).
- Metaphor: The raw corner shows the primer under the paint.
- Favicon: Works at 16px: the square and one diagonal read clearly.
- Monochrome: Stroke solid, corner as outline: survives one ink.

**L2 Layer stack**

- Mark: Three offset rounded rectangles: the bottom one solid and neutral (the ground), the top two in accent colors at partial overlap.
- Wordmark: "gesso" lowercase with the two s's set slightly tighter, like stacked layers.
- Metaphor: Layers of paint on a constant ground; your theme is the top layers.
- Favicon: Use only the two lowest layers at 16px.
- Monochrome: Layers as solid, outline, and 50% tint.

**L3 Drip g**

- Mark: A lowercase double-story "g" whose lower bowl ends in a single paint drip.
- Wordmark: The drip "g" leads the word; the rest of "esso" is plain.
- Metaphor: Wet paint running over a primed surface.
- Favicon: The "g" alone; the drip stays at 1px+ at 32px, merges at 16px (fine).
- Monochrome: A single-color glyph by nature.

**L4 Knife brackets**

- Mark: Angle brackets `< >` drawn as two palette-knife smears on a white swatch.
- Wordmark: "gesso" set in the monospace face, as if typed in an editor.
- Metaphor: Code applied with a painter's tool: craft over the platform.
- Favicon: Brackets only, thickened 1.5x for 16px.
- Monochrome: Smear texture drops to flat strokes.

### 4. Visual-language summary

Every Gesso option starts from an off-white or charcoal "ground" and adds one confident pigment as the action color, so the brand looks like a primed canvas waiting for your design system. The type pairs a characterful heading face with a neutral body face: crafty at display sizes, invisible in docs. The logos all show a layer under a layer. For design system teams this says "we are the surface, you are the paint"; for creative developers it signals taste without telling them what their product should look like.

### 5. Figma moodboard spec

Built from palette G1 and type T1 (the lead options); the other options appear as cards on the board.

**Frame:** `Gesso / Moodboard`, 1440 wide, height hugs content (minimum 1024; the built boards are 1136–1165 tall, since four options per row don't fit 1024 without cramping), fill `gesso/g1/bg`, vertical auto-layout, padding 48, gap 32, clip content off.

| Layer (in order) | Auto-layout                           | Contents                                                                                                                                                                                                                                                                                                                            |
| ---------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01 Header`      | Horizontal, space between, fill width | `Title` (“Gesso”, `Gesso/T1/Heading`) and `Subtitle` (metaphor · audience) in a vertical stack, gap 4; `Naming` (tag, prefix, pronunciation) right-aligned, `Gesso/T1/Code`                                                                                                                                                         |
| `02 Palettes`    | Horizontal, gap 24                    | 4 × `Palette / G1 Studio Ground` … cards: 318 wide, radius 12, padding 16, vertical gap 12, fill = that palette's bg. Each has `Label`, `Swatches` (horizontal, gap 6: `Swatch / bg`, `/ text`, `/ action`, `/ accent-1`…`3`, each a 40 × 40 rectangle radius 8 above its hex in 10px code), and `Contrast` (text and label ratios) |
| `03 Type`        | Horizontal, gap 24                    | 4 × `Type / T1 …` cards, 318 wide, padding 16, gap 8: `Heading` (“Aa Gesso”), `Body` (one sentence), `Code` (`<gesso-button>` and `--gesso-color-action-bg`), `Spec` (families and weights, 11px)                                                                                                                                   |
| `04 Identity`    | Horizontal, gap 24                    | `Logos` (horizontal, gap 16: 4 × `Logo / L1 …` cards, 228 wide, a 64 × 64 `Mark`, `Wordmark`, `Caption`) and `Sample component` (360 wide, vertical: `Button / Default`, `Button / Hover`, `Button / Focus-visible` with a state caption under each)                                                                                |
| `05 Tone strip`  | Horizontal, gap 12                    | `Tone / Primed` … pills: padding 8 × 16, radius 999, 1px stroke `gesso/g1/text`                                                                                                                                                                                                                                                     |

**Button states (sample component):** 40px tall, padding 0 × 20, radius 8, label 16px in the body face at 600.

- Default: fill `#A63D1C`, label `#FFFFFF` (6.4:1)
- Hover: fill `#8F3418` (7.9:1)
- Focus-visible: default fill plus a 2px `#A63D1C` ring offset 2px (ring 5.9:1 on background). In Figma the variant is a wrapper with 2px padding (the offset gap, no fill) and a 2px outside stroke, around a `Body` frame holding the fill and label; spread shadows don't render reliably for this.

Built as the component set `Gesso / Button` with a `State` property (`Default`, `Hover`, `Focus-visible`), fills and the ring bound to the color styles.

**Color styles:** `gesso/<palette>/<role>` for every palette, for example `gesso/g1/bg`, `gesso/g1/text`, `gesso/g1/action`, `gesso/g1/action-hover`, `gesso/g1/action-pressed`, `gesso/g1/on-action`, `gesso/g1/accent-1`…`3` (36 styles).

**Text styles:** `Gesso/<type option>/<role>`, for example `Gesso/T1/Heading`, `Gesso/T1/Subheading`, `Gesso/T1/Body`, `Gesso/T1/Code` (16 styles).

**Token export:** [`tokens/gesso.tokens.json`](tokens/gesso.tokens.json).

---

## Cuttle

_Takes on the color around it · for indie developers and schools · the most playful_

### Naming context

- **Element tags:** `cuttle-button`, `cuttle-dialog`, `cuttle-tab-panel`
- **Short prefix (utilities):** `ct-` (preferred: reads as an abbreviation) or `cu-` (reads as "see you", and "cu" is copper). Example: `ct-stack`, `ct-grid--cols-3@md`
- **Custom properties:** `--cuttle-color-action-bg`
- **Pronunciation:** Easy: "CUT-ul". Some people will hear "cuttlefish"; that helps the metaphor, so lean into it.
- **Known conflicts:** Cuttle is also a card game (and there are a few small apps named after it). I know of no web component library using it. Verify npm `cuttle`, the GitHub org, and `cuttle.dev`.

### 1. Color palettes

#### C1 Reef

Pale sea-glass ground, deep teal action, coral and violet accents.

| Role            | Hex       | Contrast                                              |
| --------------- | --------- | ----------------------------------------------------- |
| Background      | `#F4FBFA` |                                                       |
| Text            | `#10302E` | 13.5:1 on background ✅                               |
| Action (button) | `#0B6E6D` | 5.8:1 on background ✅                                |
| Action hover    | `#095F5E` | label 7.5:1 ✅                                        |
| Action pressed  | `#085151` | label 9.1:1 ✅                                        |
| Label on action | `#FFFFFF` | 6.1:1 on action ✅                                    |
| Accent: Coral   | `#FF7A59` | 2.4:1 on background · **fill only**; text on it 5.5:1 |
| Accent: Violet  | `#7C5CFF` | 4.1:1 on background; text on it 3.3:1                 |
| Accent: Sun     | `#FFC94A` | 1.5:1 on background · **fill only**; text on it 9.2:1 |

#### C2 Chromatophore

Warm shell ground and a purple action, with the pink-orange flashes of a color-changing skin.

| Role               | Hex       | Contrast                                              |
| ------------------ | --------- | ----------------------------------------------------- |
| Background         | `#FFF8F3` |                                                       |
| Text               | `#2A1A2E` | 15.5:1 on background ✅                               |
| Action (button)    | `#7A33C7` | 6.4:1 on background ✅                                |
| Action hover       | `#692CAB` | label 8.2:1 ✅                                        |
| Action pressed     | `#5A2693` | label 9.8:1 ✅                                        |
| Label on action    | `#FFFFFF` | 6.7:1 on action ✅                                    |
| Accent: Flash pink | `#FF6B8B` | 2.6:1 on background · **fill only**; text on it 6.0:1 |
| Accent: Amber      | `#FFB23F` | 1.7:1 on background · **fill only**; text on it 9.1:1 |
| Accent: Lagoon     | `#2EC4B6` | 2.1:1 on background · **fill only**; text on it 7.5:1 |

#### C3 Ink

Cuttlefish ink: an indigo action on a near-white ground, bright accents for classrooms.

| Role              | Hex       | Contrast                                              |
| ----------------- | --------- | ----------------------------------------------------- |
| Background        | `#FBFAFF` |                                                       |
| Text              | `#1B1B3A` | 16.0:1 on background ✅                               |
| Action (button)   | `#3D3BD6` | 7.2:1 on background ✅                                |
| Action hover      | `#3433B8` | label 9.1:1 ✅                                        |
| Action pressed    | `#2D2C9E` | label 10.7:1 ✅                                       |
| Label on action   | `#FFFFFF` | 7.5:1 on action ✅                                    |
| Accent: Seafoam   | `#00B3A4` | 2.5:1 on background · **fill only**; text on it 6.3:1 |
| Accent: Tangerine | `#FF8A3D` | 2.3:1 on background · **fill only**; text on it 7.1:1 |
| Accent: Orchid    | `#E85BB0` | 3.1:1 on background; text on it 5.2:1                 |

#### C4 Deep Water

Dark theme: night-sea ground with a glowing aqua action.

| Role            | Hex       | Contrast                               |
| --------------- | --------- | -------------------------------------- |
| Background      | `#0E1E2B` |                                        |
| Text            | `#E8F4F5` | 15.1:1 on background ✅                |
| Action (button) | `#5EEAD4` | 11.5:1 on background ✅                |
| Action hover    | `#75EDDA` | label 12.0:1 ✅                        |
| Action pressed  | `#88EFDF` | label 12.5:1 ✅                        |
| Label on action | `#0E1E2B` | 11.5:1 on action ✅                    |
| Accent: Salmon  | `#FF9F80` | 8.5:1 on background; text on it 1.8:1  |
| Accent: Lilac   | `#C4A7FF` | 8.3:1 on background; text on it 1.8:1  |
| Accent: Glow    | `#FFE066` | 13.0:1 on background; text on it 1.2:1 |

### 2. Typography

| Option                  | Heading     | Body                      | Code               | Why                                                                                                                                             |
| ----------------------- | ----------- | ------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **T1 Rounded friendly** | Fredoka 600 | Nunito 400                | Space Mono 400     | Rounded terminals everywhere: soft, approachable, good for young readers.                                                                       |
| **T2 Legible first**    | Baloo 2 700 | Atkinson Hyperlegible 400 | JetBrains Mono 400 | Atkinson was designed for low-vision readers; Baloo keeps it playful. Atkinson Hyperlegible Mono is a matching code face if your tools have it. |
| **T3 Reading ease**     | Lexend 600  | Lexend 400                | Red Hat Mono 400   | Lexend was designed to reduce reading strain; a strong fit for schools.                                                                         |
| **T4 Geometric pop**    | Sora 700    | DM Sans 400               | DM Mono 400        | Clean geometric shapes for indie product sites; the DM pair keeps body and code in one voice.                                                   |

Sizes: heading 40/48 (subheading 24/32) in the heading weight shown; body 16/24 at 400 (600 for emphasis); code 14/20 at 400, used for tags and custom properties such as `--cuttle-color-action-bg`.

### 3. Logo concepts

**L1 W-pupil eye**

- Mark: A circle (the eye) with a W-shaped pupil, the cuttlefish's signature. The iris ring uses whatever accent the host page sets.
- Wordmark: Lowercase "cuttle" in the heading face; the dot-less "tt" crossbars joined into one stroke.
- Metaphor: The eye that sees its surroundings and matches them.
- Favicon: Excellent: a circle and a W read at 16px.
- Monochrome: Ring outline + solid W.

**L2 Host-colored fish**

- Mark: A simple cuttlefish silhouette (oval mantle, fin edge, short tentacles) filled with `currentColor`.
- Wordmark: "cuttle" in the heading face, also `currentColor`, so the whole lockup takes the page's color.
- Metaphor: Literally takes on the surrounding color: theming as the logo's behavior.
- Favicon: Simplify to the mantle oval and fin at 16px.
- Monochrome: One color by design.

**L3 Chromatophore dots**

- Mark: Five dots of three sizes arranged in a "c", each in a different accent.
- Wordmark: "cuttle" with three small accent dots resting on the joined "tt" crossbar.
- Metaphor: The color cells in cuttlefish skin that change what it shows.
- Favicon: Three largest dots only.
- Monochrome: Dots in one color at three sizes still read as the pattern.

**L4 Wave tags**

- Mark: Angle brackets `< >` whose strokes are a gentle wave, like fins.
- Wordmark: "cuttle" with a wavy underline in the action color.
- Metaphor: A creature that moves through code; friendly and a little silly.
- Favicon: Wavy brackets at 2px stroke.
- Monochrome: Strokes only; works in one ink.

### 4. Visual-language summary

Cuttle is the most playful of the three: bright, saturated accents on pale sea grounds, with one clear action color that always passes AA. The type is rounded or reading-focused (Fredoka, Atkinson, Lexend) because schools and new developers read a lot of docs. The logos borrow the cuttlefish's tricks (its W-shaped pupil, its color-changing skin), and option two makes theming the logo's own behavior by drawing it in `currentColor`. The message: this library adapts to you, and it is fun to use.

### 5. Figma moodboard spec

Built from palette C1 and type T1 (the lead options); the other options appear as cards on the board.

**Frame:** `Cuttle / Moodboard`, 1440 wide, height hugs content (minimum 1024; the built boards are 1136–1165 tall, since four options per row don't fit 1024 without cramping), fill `cuttle/c1/bg`, vertical auto-layout, padding 48, gap 32, clip content off.

| Layer (in order) | Auto-layout                           | Contents                                                                                                                                                                                                                                                                                                                   |
| ---------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01 Header`      | Horizontal, space between, fill width | `Title` (“Cuttle”, `Cuttle/T1/Heading`) and `Subtitle` (metaphor · audience) in a vertical stack, gap 4; `Naming` (tag, prefix, pronunciation) right-aligned, `Cuttle/T1/Code`                                                                                                                                             |
| `02 Palettes`    | Horizontal, gap 24                    | 4 × `Palette / C1 Reef` … cards: 318 wide, radius 12, padding 16, vertical gap 12, fill = that palette's bg. Each has `Label`, `Swatches` (horizontal, gap 6: `Swatch / bg`, `/ text`, `/ action`, `/ accent-1`…`3`, each a 40 × 40 rectangle radius 8 above its hex in 10px code), and `Contrast` (text and label ratios) |
| `03 Type`        | Horizontal, gap 24                    | 4 × `Type / T1 …` cards, 318 wide, padding 16, gap 8: `Heading` (“Aa Cuttle”), `Body` (one sentence), `Code` (`<cuttle-button>` and `--cuttle-color-action-bg`), `Spec` (families and weights, 11px)                                                                                                                       |
| `04 Identity`    | Horizontal, gap 24                    | `Logos` (horizontal, gap 16: 4 × `Logo / L1 …` cards, 228 wide, a 64 × 64 `Mark`, `Wordmark`, `Caption`) and `Sample component` (360 wide, vertical: `Button / Default`, `Button / Hover`, `Button / Focus-visible` with a state caption under each)                                                                       |
| `05 Tone strip`  | Horizontal, gap 12                    | `Tone / Adaptive` … pills: padding 8 × 16, radius 999, 1px stroke `cuttle/c1/text`                                                                                                                                                                                                                                         |

**Button states (sample component):** 40px tall, padding 0 × 20, radius 8, label 16px in the body face at 600.

- Default: fill `#0B6E6D`, label `#FFFFFF` (6.1:1)
- Hover: fill `#095F5E` (7.5:1)
- Focus-visible: default fill plus a 2px `#0B6E6D` ring offset 2px (ring 5.8:1 on background). In Figma the variant is a wrapper with 2px padding (the offset gap, no fill) and a 2px outside stroke, around a `Body` frame holding the fill and label; spread shadows don't render reliably for this.

Built as the component set `Cuttle / Button` with a `State` property (`Default`, `Hover`, `Focus-visible`), fills and the ring bound to the color styles.

**Color styles:** `cuttle/<palette>/<role>` for every palette, for example `cuttle/c1/bg`, `cuttle/c1/text`, `cuttle/c1/action`, `cuttle/c1/action-hover`, `cuttle/c1/action-pressed`, `cuttle/c1/on-action`, `cuttle/c1/accent-1`…`3` (36 styles).

**Text styles:** `Cuttle/<type option>/<role>`, for example `Cuttle/T1/Heading`, `Cuttle/T1/Subheading`, `Cuttle/T1/Body`, `Cuttle/T1/Code` (16 styles).

**Token export:** [`tokens/cuttle.tokens.json`](tokens/cuttle.tokens.json).

---

## Plinth

_Plain solid base · for enterprise and government · calm and solid_

### Naming context

- **Element tags:** `plinth-button`, `plinth-dialog`, `plinth-tab-panel`
- **Short prefix (utilities):** `pl-` is taken in spirit (Polymer used it); prefer `pn-` or `plt-` for utilities, and keep `plinth-` for elements. Example: `pn-stack`, `pn-grid--cols-3@md`
- **Custom properties:** `--plinth-color-action-bg`
- **Pronunciation:** Easy: "PLINTH". Watch the spelling: people type "plinthe", "plith", or "plint". Register the common misspellings as npm and domain redirects if they are cheap.
- **Known conflicts:** Some small companies (design studios, fitness, furniture) use "Plinth". I know of no major library using it. Polymer used `pl-`. Verify npm `plinth`, the GitHub org, and `plinth.dev`.

### 1. Color palettes

#### P1 Limestone

White ground, navy action, sandstone and slate accents: the default for public-sector sites.

| Role              | Hex       | Contrast                                              |
| ----------------- | --------- | ----------------------------------------------------- |
| Background        | `#FFFFFF` |                                                       |
| Text              | `#1F2328` | 15.8:1 on background ✅                               |
| Action (button)   | `#1F4E8C` | 8.3:1 on background ✅                                |
| Action hover      | `#1B4378` | label 9.9:1 ✅                                        |
| Action pressed    | `#173A68` | label 11.4:1 ✅                                       |
| Label on action   | `#FFFFFF` | 8.3:1 on action ✅                                    |
| Accent: Slate     | `#5B6770` | 5.8:1 on background; text on it 2.7:1                 |
| Accent: Sandstone | `#C9B99A` | 1.9:1 on background · **fill only**; text on it 8.2:1 |
| Accent: Verdigris | `#2E7D5B` | 5.0:1 on background; text on it 3.2:1                 |

#### P2 Granite

Light stone ground with a charcoal-slate action; the most restrained.

| Role               | Hex       | Contrast                              |
| ------------------ | --------- | ------------------------------------- |
| Background         | `#F5F5F3` |                                       |
| Text               | `#191C1F` | 15.7:1 on background ✅               |
| Action (button)    | `#2B3A4A` | 10.6:1 on background ✅               |
| Action hover       | `#253240` | label 13.1:1 ✅                       |
| Action pressed     | `#202B37` | label 14.4:1 ✅                       |
| Label on action    | `#FFFFFF` | 11.6:1 on action ✅                   |
| Accent: Steel blue | `#3B6EA8` | 4.8:1 on background; text on it 3.2:1 |
| Accent: Bronze     | `#A07B4F` | 3.5:1 on background; text on it 4.4:1 |
| Accent: Lichen     | `#6B8E7F` | 3.3:1 on background; text on it 4.7:1 |

#### P3 Civic

Off-white ground, civic blue action, oxblood and gold accents for seals and status.

| Role            | Hex       | Contrast                                              |
| --------------- | --------- | ----------------------------------------------------- |
| Background      | `#FAFAF7` |                                                       |
| Text            | `#1A1A1A` | 16.6:1 on background ✅                               |
| Action (button) | `#005A9C` | 6.8:1 on background ✅                                |
| Action hover    | `#004D86` | label 8.7:1 ✅                                        |
| Action pressed  | `#004373` | label 10.2:1 ✅                                       |
| Label on action | `#FFFFFF` | 7.1:1 on action ✅                                    |
| Accent: Oxblood | `#8A1C2B` | 8.8:1 on background; text on it 1.9:1                 |
| Accent: Laurel  | `#4A6741` | 6.1:1 on background; text on it 2.7:1                 |
| Accent: Gilt    | `#C99A1E` | 2.5:1 on background · **fill only**; text on it 6.7:1 |

#### P4 Basalt

Dark theme: basalt ground with a pale-blue action and stone accents.

| Role               | Hex       | Contrast                               |
| ------------------ | --------- | -------------------------------------- |
| Background         | `#15181C` |                                        |
| Text               | `#E9ECEF` | 15.0:1 on background ✅                |
| Action (button)    | `#8AB4F8` | 8.4:1 on background ✅                 |
| Action hover       | `#9ABFF9` | label 9.5:1 ✅                         |
| Action pressed     | `#A8C8FA` | label 10.4:1 ✅                        |
| Label on action    | `#15181C` | 8.4:1 on action ✅                     |
| Accent: Travertine | `#D9C8A9` | 10.8:1 on background; text on it 1.4:1 |
| Accent: Jade       | `#7FB8A4` | 7.9:1 on background; text on it 1.9:1  |
| Accent: Wisteria   | `#B9A3E3` | 8.0:1 on background; text on it 1.9:1  |

### 2. Typography

| Option              | Heading            | Body              | Code                | Why                                                                                                       |
| ------------------- | ------------------ | ----------------- | ------------------- | --------------------------------------------------------------------------------------------------------- |
| **T1 Public**       | Public Sans 700    | Public Sans 400   | IBM Plex Mono 400   | Public Sans comes from the U.S. Web Design System: familiar to government teams, neutral everywhere else. |
| **T2 Plex**         | IBM Plex Serif 600 | IBM Plex Sans 400 | IBM Plex Mono 400   | One superfamily with serif headings: institutional and very complete.                                     |
| **T3 Source**       | Source Serif 4 600 | Source Sans 3 400 | Source Code Pro 400 | Adobe's open Source family: classic, sober, wide language support.                                        |
| **T4 Multilingual** | Noto Sans 700      | Noto Sans 400     | Noto Sans Mono 400  | Noto covers nearly every script, which matters for government services in many languages.                 |

Sizes: heading 40/48 (subheading 24/32) in the heading weight shown; body 16/24 at 400 (600 for emphasis); code 14/20 at 400, used for tags and custom properties such as `--plinth-color-action-bg`.

### 3. Logo concepts

**L1 Empty pedestal**

- Mark: Two stacked horizontal slabs (the top one narrower) with deliberate empty space above them.
- Wordmark: "Plinth" in title case, heading face, bold, +2% tracking.
- Metaphor: The base is ours; what stands on it is yours.
- Favicon: Two bars inside a rounded square; clear at 16px.
- Monochrome: Solid bars, one ink.

**L2 Grounded P**

- Mark: A capital "P" whose stem stands on a short plinth block.
- Wordmark: The grounded "P" begins the word; "linth" in the same face.
- Metaphor: A letter on a pedestal: solid footing.
- Favicon: The P and block at 2px minimum stroke.
- Monochrome: Single color.

**L3 Brackets on a base**

- Mark: Angle brackets `< >` standing on one horizontal bar.
- Wordmark: "plinth" lowercase in the monospace face.
- Metaphor: Your components rest on a stable foundation.
- Favicon: Brackets + bar, heavy weight.
- Monochrome: Strokes only.

**L4 Slab monogram**

- Mark: A solid square slab with a lowercase "p" counter cut out of it.
- Wordmark: "PLINTH" in small caps with wide tracking (+8%).
- Metaphor: Carved stone: durable, permanent, plain.
- Favicon: The slab is the favicon; works at 16px.
- Monochrome: Knock-out shape, one ink.

### 4. Visual-language summary

Plinth reads as infrastructure: stone and civic-blue palettes on white or light-stone grounds, with accents taken from building materials (sandstone, bronze, verdigris) used sparingly for status. The type comes from families that procurement and accessibility teams already trust (Public Sans, Plex, Source, Noto) and that cover many languages. The logos are all a plain base with room above it. The message for enterprise and government: dependable, accessible, and unobtrusive, so their own brand stands on top.

### 5. Figma moodboard spec

Built from palette P1 and type T1 (the lead options); the other options appear as cards on the board.

**Frame:** `Plinth / Moodboard`, 1440 wide, height hugs content (minimum 1024; the built boards are 1136–1165 tall, since four options per row don't fit 1024 without cramping), fill `plinth/p1/bg`, vertical auto-layout, padding 48, gap 32, clip content off.

| Layer (in order) | Auto-layout                           | Contents                                                                                                                                                                                                                                                                                                                        |
| ---------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01 Header`      | Horizontal, space between, fill width | `Title` (“Plinth”, `Plinth/T1/Heading`) and `Subtitle` (metaphor · audience) in a vertical stack, gap 4; `Naming` (tag, prefix, pronunciation) right-aligned, `Plinth/T1/Code`                                                                                                                                                  |
| `02 Palettes`    | Horizontal, gap 24                    | 4 × `Palette / P1 Limestone` … cards: 318 wide, radius 12, padding 16, vertical gap 12, fill = that palette's bg. Each has `Label`, `Swatches` (horizontal, gap 6: `Swatch / bg`, `/ text`, `/ action`, `/ accent-1`…`3`, each a 40 × 40 rectangle radius 8 above its hex in 10px code), and `Contrast` (text and label ratios) |
| `03 Type`        | Horizontal, gap 24                    | 4 × `Type / T1 …` cards, 318 wide, padding 16, gap 8: `Heading` (“Aa Plinth”), `Body` (one sentence), `Code` (`<plinth-button>` and `--plinth-color-action-bg`), `Spec` (families and weights, 11px)                                                                                                                            |
| `04 Identity`    | Horizontal, gap 24                    | `Logos` (horizontal, gap 16: 4 × `Logo / L1 …` cards, 228 wide, a 64 × 64 `Mark`, `Wordmark`, `Caption`) and `Sample component` (360 wide, vertical: `Button / Default`, `Button / Hover`, `Button / Focus-visible` with a state caption under each)                                                                            |
| `05 Tone strip`  | Horizontal, gap 12                    | `Tone / Steady` … pills: padding 8 × 16, radius 999, 1px stroke `plinth/p1/text`                                                                                                                                                                                                                                                |

**Button states (sample component):** 40px tall, padding 0 × 20, radius 8, label 16px in the body face at 600.

- Default: fill `#1F4E8C`, label `#FFFFFF` (8.3:1)
- Hover: fill `#1B4378` (9.9:1)
- Focus-visible: default fill plus a 2px `#1F4E8C` ring offset 2px (ring 8.3:1 on background). In Figma the variant is a wrapper with 2px padding (the offset gap, no fill) and a 2px outside stroke, around a `Body` frame holding the fill and label; spread shadows don't render reliably for this.

Built as the component set `Plinth / Button` with a `State` property (`Default`, `Hover`, `Focus-visible`), fills and the ring bound to the color styles.

**Color styles:** `plinth/<palette>/<role>` for every palette, for example `plinth/p1/bg`, `plinth/p1/text`, `plinth/p1/action`, `plinth/p1/action-hover`, `plinth/p1/action-pressed`, `plinth/p1/on-action`, `plinth/p1/accent-1`…`3` (36 styles).

**Text styles:** `Plinth/<type option>/<role>`, for example `Plinth/T1/Heading`, `Plinth/T1/Subheading`, `Plinth/T1/Body`, `Plinth/T1/Code` (16 styles).

**Token export:** [`tokens/plinth.tokens.json`](tokens/plinth.tokens.json).

---

## Moodboard build notes (all three)

- Same structure on every board, so the three can be compared side by side; boards sit 160px apart on the page.
- Logo marks on the boards are rough concept sketches drawn from the descriptions above, to be redrawn by a designer.
- Three fonts aren't available in Figma, so their boards show a stand-in: Recursive → Bricolage Grotesque and Recursive Mono → JetBrains Mono (Gesso T4), and Noto Sans Mono → Source Code Pro (Plinth T4). The `Spec` caption on those cards says so, and the text styles use the stand-in until the real font is installed.
- Before any of this goes further: check the unscoped npm name, the GitHub org, the `.dev` domain, and trademarks for the chosen name. My conflict notes are from memory and may be out of date.
