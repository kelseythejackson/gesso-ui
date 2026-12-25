// Checks the package's public API against the last version on npm (docs/releasing.md, "Breaking
// changes"). Run `npm run build:cdn` and `npm run build:types` first, as for check:package.
//
// It packs the working tree and fetches the published tarball, reads the same public surface from
// both, and compares them:
//
// - package: the `exports` subpaths and their conditions, and the CDN files (dist/cdn/);
// - elements (custom-elements.json): each element, its attributes and their defaults, events,
//   slots, CSS parts, and CSS custom properties (component tokens);
// - TypeScript (the published .d.ts files): every name each entry point exports, the members of
//   string-literal unions (`StaButtonVariant`), the properties of exported interfaces and object
//   types (event details), and each element's public properties and methods with their types;
// - CSS: the global and semantic tokens in tokens.css, and the utility classes.
//
// Something removed, a literal dropped from a union, or an attribute's default changed is a
// breaking change. Each one must be covered by a pending changeset marked breaking (bump `major`,
// or text starting `**Breaking:**` with at least a `minor` bump while the version is 0.x) that
// names the element it affects (`<sta-button>`); a change that belongs to no element needs any
// such changeset. A detected change that isn't breaking (a refactor that rewrote a default's
// text) can be accepted in .changeset/api-accepted.json, for the published version it differs
// from. Other type changes are listed as warnings, for review, and don't fail.
//
// Options: --base <npm spec | .tgz | folder> (default: staple-ui@latest), --current <.tgz |
// folder> (default: the working tree, packed). Before the first publish there is nothing to
// compare, and the check passes.

import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  symlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { changeType, pendingChanges, readReleased, tagOwners } from '../site/scripts/changelog.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const ACCEPTED = join(root, '.changeset', 'api-accepted.json');

/** Custom element and Lit lifecycle methods: the browser and Lit call them, pages don't. */
const LIFECYCLE = new Set([
  'connectedCallback',
  'disconnectedCallback',
  'adoptedCallback',
  'attributeChangedCallback',
  'connectedMoveCallback',
  'formAssociatedCallback',
  'formDisabledCallback',
  'formResetCallback',
  'formStateRestoreCallback',
  'createRenderRoot',
  'firstUpdated',
  'getUpdateComplete',
  'performUpdate',
  'render',
  'scheduleUpdate',
  'shouldUpdate',
  'update',
  'updated',
  'willUpdate',
]);

const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? undefined : args[i + 1];
};

const work = mkdtempSync(join(tmpdir(), 'sta-api-'));

function main() {
  const baseSpec = option('base') ?? `${pkg.name}@latest`;
  const base = obtain(baseSpec, 'base');
  if (!base) {
    console.log(
      `check:api: ${baseSpec} isn't on npm yet, so there is no published API to compare.`,
    );
    return 0;
  }
  const current = obtain(option('current'), 'current');
  const baseVersion = readJson(join(base, 'package.json')).version;
  const currentLabel = option('current') ?? 'the working tree';
  console.log(`check:api: ${pkg.name} ${baseVersion} (${baseSpec}) → ${currentLabel}`);

  const before = surface(base);
  const after = surface(current);
  const { breaking, warnings, added } = compare(before, after);
  const counts = new Map();
  for (const item of before.items.values()) counts.set(item.kind, (counts.get(item.kind) ?? 0) + 1);
  console.log(
    `  Compared ${before.items.size} published items (${[...counts].map(([k, n]) => `${n} ${k}`).join(', ')}).`,
  );

  // Owners from both manifests, so a changeset can name an element that was removed.
  const owners = new Map([...before.owners, ...after.owners]);
  // What documents the changes since the published version: pending changesets, and once the
  // "Version packages" pull request has turned them into CHANGELOG.md entries (it deletes them),
  // the entries for versions newer than the published one, so the release itself still passes.
  const pending = [
    ...pendingChanges(root, owners).map((c) => ({ ...c, source: `.changeset/${c.id}.md` })),
    ...readReleased(root, owners)
      .filter(({ version }) => compareVersions(version, baseVersion) > 0)
      .flatMap(({ version, changes }) =>
        changes.map((c) => ({ ...c, source: `CHANGELOG.md ${version}` })),
      ),
  ];
  const major = Number(baseVersion.split('.')[0]) >= 1;
  const strong = (c) =>
    changeType(c) === 'breaking' && (major ? c.bump === 'major' : c.bump !== 'patch');
  const breakingSets = pending.filter(strong);
  const accepted = readAccepted(baseVersion);

  let uncovered = 0;
  if (breaking.length === 0) {
    console.log('  No breaking changes.');
  } else {
    console.log(`\nBreaking changes (${breaking.length}):`);
    for (const [owner, items] of group(breaking)) {
      const covering = breakingSets.filter((c) => (owner ? c.components.includes(owner) : true));
      console.log(`\n  ${owner ? `${owner} (${tagsOf(owner, owners).join(', ')})` : 'Package'}`);
      for (const item of items) {
        const reason = accepted.get(item.id);
        const ok = covering.length > 0 || reason !== undefined;
        if (!ok) uncovered++;
        console.log(
          `    ${ok ? '   ' : '✗  '}${item.id}: ${item.what}${reason ? ` (accepted: ${reason})` : ''}`,
        );
      }
      if (covering.length > 0) {
        console.log(`       covered by ${[...new Set(covering.map((c) => c.source))].join(', ')}`);
      }
    }
  }

  if (warnings.length > 0) {
    console.log(`\nOther type changes to review (${warnings.length}; these don't fail the check):`);
    for (const w of warnings) console.log(`  - ${w.id}: ${w.what}`);
  }

  if (added.length > 0 && !pending.some((c) => c.bump !== 'patch')) {
    console.log(
      `\nNote: ${added.length} addition(s) to the API (${added
        .slice(0, 3)
        .map((a) => a.id)
        .join(
          '; ',
        )}${added.length > 3 ? '; …' : ''}), but every pending changeset is a patch. Additions are usually a minor change.`,
    );
  }

  if (uncovered > 0) {
    console.log(
      `\n✗ ${uncovered} breaking change(s) with no changeset that covers them.\n` +
        `  Add a changeset (npx changeset) that names each affected element (<sta-name>), with bump ` +
        `${major ? '"major"' : '"minor" and text starting "**Breaking:**"'} and what users must change.\n` +
        `  If a change isn't breaking (a default rewritten without changing behavior), accept it in ` +
        `.changeset/api-accepted.json instead (docs/releasing.md, "Breaking changes").`,
    );
    return 1;
  }
  console.log(`\n✓ API check passed.`);
  return 0;
}

// ---------------------------------------------------------------------------------------------
// Getting the two packages

/** A package folder from an npm spec, a tarball, or a folder; undefined if npm has no such package. */
function obtain(spec, label) {
  const dest = join(work, label);
  mkdirSync(dest);
  let tarball;
  if (spec === undefined) {
    for (const file of ['custom-elements.json', 'dist/index.d.ts', 'dist/types/elements.d.ts']) {
      if (!existsSync(join(root, file))) {
        throw new Error(
          `${file} is missing: run \`npm run build:cdn && npm run build:types\` first.`,
        );
      }
    }
    tarball = pack(['--ignore-scripts'], root);
  } else if (existsSync(spec) && statSync(spec).isDirectory()) {
    return linkModules(resolve(spec));
  } else if (existsSync(spec)) {
    tarball = resolve(spec);
  } else {
    try {
      tarball = pack([spec], work);
    } catch (error) {
      if (/E404|404 Not Found|is not in this registry/.test(error.message)) return undefined;
      throw error;
    }
  }
  execFileSync('tar', ['-xzf', tarball, '-C', dest]);
  return linkModules(join(dest, 'package'));
}

function pack(extra, cwd) {
  try {
    const out = execFileSync('npm', ['pack', ...extra, '--json', '--pack-destination', work], {
      cwd,
      encoding: 'utf8',
      stdio: 'pipe',
    });
    // npm 12 prints an object keyed by package name, earlier versions an array.
    return join(work, Object.values(JSON.parse(out))[0].filename);
  } catch (error) {
    throw new Error(`npm pack ${extra.join(' ')} failed:\n${error.stderr ?? error.message}`, {
      cause: error,
    });
  }
}

/** The package's types import lit (and the framework typings their frameworks): use ours. */
function linkModules(dir) {
  const target = join(dir, 'node_modules');
  if (!existsSync(target)) symlinkSync(join(root, 'node_modules'), target, 'dir');
  return dir;
}

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

// ---------------------------------------------------------------------------------------------
// Reading a package's public surface

/**
 * Every public API item of a package, by a readable id: `{ id, owner, kind, ... }`. `owner` is
 * the component folder an item belongs to, or null for the package as a whole.
 */
function surface(dir) {
  const items = new Map();
  const add = (item) => items.set(item.id, item);
  const manifest = readJson(join(dir, 'custom-elements.json'));
  const owners = tagOwners(manifest);
  const exportsMap = readJson(join(dir, 'package.json')).exports ?? {};

  // Package: export subpaths, their conditions, and the CDN files.
  for (const [path, target] of Object.entries(exportsMap)) {
    add({
      id: `export "${path}"`,
      owner: ownerOfPath(path, owners),
      kind: 'export',
      conditions: typeof target === 'string' ? ['default'] : Object.keys(target),
    });
  }
  const cdn = join(dir, 'dist', 'cdn');
  if (existsSync(cdn)) {
    // Chunks have hashed names and are loaded by the other files, never by URL.
    for (const file of readdirSync(cdn, { recursive: true })) {
      const path = file.split(sep).join('/');
      if (
        statSync(join(cdn, file)).isFile() &&
        !path.endsWith('.map') &&
        !path.startsWith('chunks/')
      ) {
        add({ id: `CDN file dist/cdn/${path}`, owner: null, kind: 'file' });
      }
    }
  }

  // Elements, from the manifest.
  const classes = new Map();
  for (const mod of manifest.modules) {
    for (const decl of mod.declarations ?? []) {
      if (!decl.tagName) continue;
      const owner = owners.get(decl.tagName);
      const el = `<${decl.tagName}>`;
      classes.set(decl.name, { el, owner });
      add({ id: `${el}`, owner, kind: 'element' });
      for (const a of decl.attributes ?? []) {
        add({ id: `${el} attribute "${a.name}"`, owner, kind: 'attribute', default: a.default });
      }
      for (const e of decl.events ?? []) {
        if (e.name)
          add({ id: `${el} event "${e.name}"`, owner, kind: 'event', type: e.type?.text });
      }
      for (const s of decl.slots ?? []) {
        add({ id: `${el} ${s.name ? `slot "${s.name}"` : 'default slot'}`, owner, kind: 'slot' });
      }
      for (const p of decl.cssParts ?? [])
        add({ id: `${el} part "${p.name}"`, owner, kind: 'part' });
      for (const p of decl.cssProperties ?? []) {
        add({ id: `${el} CSS property ${p.name}`, owner, kind: 'cssprop' });
      }
    }
  }

  // TypeScript: names exported from each entry point, union members, interface properties, and
  // each element class's public members.
  const entries = Object.entries(exportsMap)
    .map(([path, target]) => [path, typeof target === 'object' ? target.types : undefined])
    .filter(([, types]) => types)
    .map(([path, types]) => [path, resolve(dir, types)]);
  const program = ts.createProgram(
    entries.map(([, file]) => file),
    {
      noEmit: true,
      skipLibCheck: true,
      types: [],
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
    },
  );
  const checker = program.getTypeChecker();
  const own = (decl) => {
    const file = decl.getSourceFile().fileName;
    return (
      !file.includes('/node_modules/') && !program.isSourceFileDefaultLibrary(decl.getSourceFile())
    );
  };
  const ownerOfDecl = (decl) =>
    decl.getSourceFile().fileName.match(/\/dist\/components\/([^/]+)\//)?.[1] ?? null;
  const describedTypes = new Set();

  for (const [path, file] of entries) {
    const source = program.getSourceFile(file);
    const moduleSymbol = source && checker.getSymbolAtLocation(source);
    if (!moduleSymbol) continue; // a typings file with no exports (module augmentation only)
    for (const exported of checker.getExportsOfModule(moduleSymbol)) {
      const symbol =
        exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
      const decl = symbol.declarations?.[0];
      const owner = (decl && ownerOfDecl(decl)) ?? ownerOfPath(path, owners);
      add({ id: `export "${path}" name ${exported.name}`, owner, kind: 'name' });

      // Types: once per declaration, by name (they are re-exported from several entry points).
      if (!decl || describedTypes.has(symbol)) continue;
      describedTypes.add(symbol);
      if (symbol.flags & (ts.SymbolFlags.TypeAlias | ts.SymbolFlags.Interface)) {
        const type = checker.getDeclaredTypeOfSymbol(symbol);
        const shape = typeShape(checker, type);
        if (shape.literals.length > 0) {
          add({ id: `type ${exported.name}`, owner, kind: 'type', ...shape });
        } else if (type.flags & ts.TypeFlags.Object) {
          for (const prop of checker.getPropertiesOfType(type)) {
            const propDecl = prop.declarations?.[0];
            if (!propDecl || !own(propDecl)) continue;
            add({
              id: `type ${exported.name} property "${prop.name}"`,
              owner,
              kind: 'type-property',
              optional: Boolean(prop.flags & ts.SymbolFlags.Optional),
              ...typeShape(checker, checker.getTypeOfSymbolAtLocation(prop, propDecl)),
            });
          }
        }
      }
      const element = classes.get(exported.name);
      if (element && symbol.flags & ts.SymbolFlags.Class) {
        const instance = checker.getDeclaredTypeOfSymbol(symbol);
        for (const prop of checker.getPropertiesOfType(instance)) {
          const propDecl = prop.declarations?.find(own);
          if (!propDecl || prop.name.startsWith('#') || prop.name.startsWith('__')) continue;
          if (LIFECYCLE.has(prop.name)) continue;
          const flags = ts.getCombinedModifierFlags(propDecl);
          if (flags & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected)) continue;
          const method = Boolean(prop.flags & ts.SymbolFlags.Method);
          add({
            id: `${element.el} ${method ? 'method' : 'property'} "${prop.name}"`,
            owner: element.owner,
            kind: method ? 'method' : 'property',
            ...typeShape(checker, checker.getTypeOfSymbolAtLocation(prop, propDecl)),
          });
        }
      }
    }
  }

  // CSS: global and semantic tokens, and utility classes.
  const tokens = join(dir, 'src', 'tokens', 'tokens.css');
  if (existsSync(tokens)) {
    for (const [, name] of readFileSync(tokens, 'utf8').matchAll(/(--sta-[\w-]+)\s*:/g)) {
      add({ id: `token ${name}`, owner: null, kind: 'token' });
    }
  }
  for (const sheet of ['layout.css', 'style.css']) {
    const path = join(dir, 'src', 'utilities', sheet);
    if (!existsSync(path)) continue;
    const css = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, name] of css.matchAll(/\.(sta-(?:[\w-]|\\.)+)/g)) {
      add({ id: `utility class .${name.replace(/\\(.)/g, '$1')}`, owner: null, kind: 'utility' });
    }
  }

  return { items, owners };
}

/** A type's text, and its literal members (`'a' | 'b' | undefined` has 'a' and 'b'). */
function typeShape(checker, type) {
  const text = checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation);
  const parts = type.isUnion() ? type.types : [type];
  const literals = [];
  const others = [];
  for (const part of parts) {
    const partText = checker.typeToString(part, undefined, ts.TypeFormatFlags.NoTruncation);
    if (part.flags & (ts.TypeFlags.StringLiteral | ts.TypeFlags.NumberLiteral))
      literals.push(partText);
    else others.push(partText);
  }
  // Union members print in the order the checker created them, which differs between two
  // programs: compare a sorted key, show the text. (`boolean` is `false | true`, in others.)
  const key = [...literals.sort(), ...others.sort()].join(' | ');
  return { text, key, literals, others };
}

/** The component an export subpath belongs to (`./button` → button), or null. */
function ownerOfPath(path, owners) {
  const name = path.replace(/^\.\//, '');
  return [...owners.values()].includes(name) ? name : null;
}

// ---------------------------------------------------------------------------------------------
// Comparing

function compare(before, after) {
  const breaking = [];
  const warnings = [];
  const added = [];
  for (const [id, item] of before.items) {
    const now = after.items.get(id);
    const push = (list, what) => list.push({ id, owner: item.owner, what });
    if (!now) {
      // An element's removal says it all: don't list each of its parts as well.
      const parent = item.kind !== 'element' && id.match(/^<[\w-]+>/)?.[0];
      if (parent && before.items.has(parent) && !after.items.has(parent)) continue;
      // Likewise an entry point's removal, or the loss of its types, for the names it exported.
      const entry = item.kind === 'name' && id.match(/^export "[^"]+"/)?.[0];
      const entryNow = entry && after.items.get(entry);
      if (entry && (!entryNow || !entryNow.conditions.includes('types'))) continue;
      push(breaking, 'removed');
      continue;
    }
    if (item.kind === 'export') {
      const lost = item.conditions.filter((c) => !now.conditions.includes(c));
      if (lost.length > 0)
        push(breaking, `condition ${lost.map((c) => `"${c}"`).join(', ')} removed`);
    }
    if (item.kind === 'attribute' && norm(item.default) !== norm(now.default)) {
      push(
        breaking,
        `default changed from ${item.default ?? '(none)'} to ${now.default ?? '(none)'}`,
      );
    }
    if (item.kind === 'type-property' && item.optional && !now.optional) {
      push(warnings, 'now required');
    }
    if (item.key !== undefined && item.key !== now.key) {
      const widened = (lit) =>
        now.others.includes(lit.startsWith("'") || lit.startsWith('"') ? 'string' : 'number');
      const lost = item.literals.filter((l) => !now.literals.includes(l) && !widened(l));
      if (lost.length > 0) push(breaking, `value ${lost.join(', ')} removed (now ${now.text})`);
      else push(warnings, `type changed from ${item.text} to ${now.text}`);
    }
    if (item.kind === 'event' && item.type !== now.type) {
      push(warnings, `type changed from ${item.type} to ${now.type}`);
    }
  }
  for (const [id, item] of after.items) {
    if (!before.items.has(id)) added.push({ id, owner: item.owner });
  }
  return { breaking, warnings, added };
}

/** Compares two semver versions: negative, zero, or positive. A pre-release sorts first. */
function compareVersions(a, b) {
  const [coreA, preA] = a.split('-');
  const [coreB, preB] = b.split('-');
  const numsA = coreA.split('.').map(Number);
  const numsB = coreB.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (numsA[i] !== numsB[i]) return numsA[i] - numsB[i];
  if (preA === preB) return 0;
  if (preA === undefined) return 1;
  if (preB === undefined) return -1;
  return preA.localeCompare(preB, 'en', { numeric: true });
}

const norm = (text) => (text === undefined ? undefined : text.replace(/\s+/g, ' ').trim());

/** Items grouped by owner: components alphabetically, then the package-wide ones. */
function group(items) {
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.owner)) groups.set(item.owner, []);
    groups.get(item.owner).push(item);
  }
  return [...groups].sort(
    ([a], [b]) => (a === null) - (b === null) || String(a).localeCompare(String(b)),
  );
}

const tagsOf = (owner, owners) =>
  [...owners].filter(([, o]) => o === owner).map(([tag]) => `<${tag}>`);

/** Accepted differences for this published version: id → reason. */
function readAccepted(version) {
  if (!existsSync(ACCEPTED)) return new Map();
  const list = readJson(ACCEPTED);
  if (!Array.isArray(list)) throw new Error(`${relative(root, ACCEPTED)} must be an array.`);
  return new Map(list.filter((a) => a.version === version).map((a) => [a.change, a.reason]));
}

// Run after every module-level constant above is initialized.
try {
  process.exitCode = main();
} catch (error) {
  console.error(`check:api: ${error.message}`);
  process.exitCode = 1;
} finally {
  rmSync(work, { recursive: true, force: true });
}
