// Bundles each framework app in framework-tests/apps/ into framework-tests/.build/<name>.js, which
// the framework suite imports (web-test-runner.frameworks.config.js). Run after `npm run build`:
// the apps import Gesso as `gesso-ui/<component>`, which resolves through the package's own
// exports to dist/, as it would in a user's project. `npm run build:framework-tests` type-checks
// the apps first (framework-tests/tsconfig.json), which needs `npm run build:types` too.
//
// Each framework is compiled its own way, with no framework build tool (Vite, the Angular CLI):
// - React 19 and Preact: esbuild's automatic JSX runtime.
// - React 18: the same, with `react` and `react-dom` taken from framework-tests/react-18/, a
//   package of its own (React DOM 18 needs React 18 as a peer, which the root's React 19 blocks);
//   `npm ci` runs there first if it hasn't been installed.
// - Vue 3: Vue's full build, which compiles the template at run time, with `isCustomElement` set.
// - Svelte 5: `svelte/compiler`, in an esbuild plugin.
// - Solid 2: `@solidjs/compiler` (Solid's own JSX transform), in an esbuild plugin.
// - Angular: JIT (the compiler in the bundle), standalone and zoneless.
//
// Usage: node scripts/build-framework-tests.mjs [name ...]  (default: every app)

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'framework-tests');
const out = join(dir, '.build');
const react18 = join(dir, 'react-18');

if (!existsSync(join(root, 'dist', 'index.js'))) {
  console.error('dist/ is missing: run `npm run build` first.');
  process.exit(1);
}

/** Compiles .svelte files with Svelte's own compiler. */
const sveltePlugin = {
  name: 'svelte',
  setup(b) {
    b.onLoad({ filter: /\.svelte$/ }, async (args) => {
      const { compile } = await import('svelte/compiler');
      const source = readFileSync(args.path, 'utf8');
      const { js, warnings } = compile(source, { filename: args.path, generate: 'client' });
      return {
        contents: js.code,
        loader: 'js',
        warnings: warnings.map((w) => ({ text: `${w.code}: ${w.message}` })),
      };
    });
  },
};

/** Compiles Solid's .jsx with Solid's own JSX transform. */
const solidPlugin = {
  name: 'solid',
  setup(b) {
    b.onLoad({ filter: /\.jsx$/ }, async (args) => {
      const { transform } = await import('@solidjs/compiler');
      const source = readFileSync(args.path, 'utf8');
      const { code } = transform(source, {
        filename: args.path,
        generate: 'dom',
        moduleName: '@solidjs/web',
      });
      return { contents: code, loader: 'js' };
    });
  },
};

const apps = {
  html: { entry: 'apps/html.ts' },
  'react-19': { entry: 'apps/react-19.tsx', jsx: 'automatic', jsxImportSource: 'react' },
  'react-18': {
    entry: 'apps/react-18.tsx',
    jsx: 'automatic',
    jsxImportSource: 'react',
    alias: {
      react: join(react18, 'node_modules', 'react'),
      'react-dom': join(react18, 'node_modules', 'react-dom'),
    },
    before() {
      if (!existsSync(join(react18, 'node_modules', 'react-dom'))) {
        execFileSync('npm', ['ci', '--no-audit', '--no-fund'], { cwd: react18, stdio: 'inherit' });
      }
    },
  },
  preact: { entry: 'apps/preact.tsx', jsx: 'automatic', jsxImportSource: 'preact' },
  vue: {
    entry: 'apps/vue.ts',
    alias: { vue: 'vue/dist/vue.esm-bundler.js' },
    define: {
      __VUE_OPTIONS_API__: 'true',
      __VUE_PROD_DEVTOOLS__: 'false',
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
    },
  },
  svelte: { entry: 'apps/svelte.ts', plugins: [sveltePlugin], conditions: ['svelte', 'browser'] },
  solid: { entry: 'apps/solid.jsx', plugins: [solidPlugin], conditions: ['solid', 'browser'] },
  angular: { entry: 'apps/angular.ts' },
};

const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(apps);
const unknown = names.filter((n) => !(n in apps));
if (unknown.length) {
  console.error(`Unknown app: ${unknown.join(', ')}. Apps: ${Object.keys(apps).join(', ')}`);
  process.exit(1);
}
if (names.length === Object.keys(apps).length) rmSync(out, { recursive: true, force: true });

for (const name of names) {
  const { entry, before, ...options } = apps[name];
  before?.();
  await build({
    entryPoints: { [name]: join(dir, entry) },
    outdir: out,
    bundle: true,
    format: 'esm',
    target: 'es2022',
    sourcemap: 'inline',
    logLevel: 'warning',
    // Development builds, which warn the most (React and Vue's warnings go to console.error,
    // which the suite fails on).
    define: { 'process.env.NODE_ENV': '"development"', ...options.define },
    // Angular's decorators, and Gesso's own TS settings (CLAUDE.md section 2).
    tsconfigRaw: {
      compilerOptions: { experimentalDecorators: true, useDefineForClassFields: false },
    },
    ...options,
  });
  console.log(`  built framework-tests/.build/${name}.js`);
}
