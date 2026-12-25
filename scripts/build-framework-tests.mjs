// Bundles each framework app in framework-tests/apps/ into framework-tests/.build/<name>.js, which
// the framework suite imports (web-test-runner.frameworks.config.js). Run after `npm run build`:
// the apps import Staple as `staple-ui/<component>`, which resolves through the package's own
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
// The hydration apps (framework-tests/apps/hydrate/, framework-tests/hydration.ts) are built twice:
// for Node, where the build renders the page with the framework's own server renderer to
// framework-tests/.build/<name>.hydrate.json (`body`, and the `head` markup it needs, if any), and for the browser (.build/<name>.hydrate.js), whose
// `hydrate` the hydration suite calls on that markup. Svelte and Solid compile the page for each.
//
// Usage: node scripts/build-framework-tests.mjs [name ...]  (default: every app)

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'framework-tests');
const out = join(dir, '.build');
const react18 = join(dir, 'react-18');

if (!existsSync(join(root, 'dist', 'index.js'))) {
  console.error('dist/ is missing: run `npm run build` first.');
  process.exit(1);
}

/** Compiles .svelte files with Svelte's own compiler, for the client or the server. */
const sveltePlugin = (generate = 'client') => ({
  name: 'svelte',
  setup(b) {
    b.onLoad({ filter: /\.svelte$/ }, async (args) => {
      const { compile } = await import('svelte/compiler');
      const source = readFileSync(args.path, 'utf8');
      const { js, warnings } = compile(source, { filename: args.path, generate });
      return {
        contents: js.code,
        loader: 'js',
        warnings: warnings.map((w) => ({ text: `${w.code}: ${w.message}` })),
      };
    });
  },
});

/** Compiles Solid's .jsx with Solid's own JSX transform; `hydratable` for the hydration apps. */
const solidPlugin = (generate = 'dom', hydratable = false) => ({
  name: 'solid',
  setup(b) {
    b.onLoad({ filter: /\.jsx$/ }, async (args) => {
      const { transform } = await import('@solidjs/compiler');
      const source = readFileSync(args.path, 'utf8');
      const { code } = transform(source, {
        filename: args.path,
        generate,
        hydratable,
        moduleName: '@solidjs/web',
      });
      return { contents: code, loader: 'js' };
    });
  },
});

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
  svelte: { entry: 'apps/svelte.ts', plugins: [sveltePlugin()], conditions: ['svelte', 'browser'] },
  solid: { entry: 'apps/solid.jsx', plugins: [solidPlugin()], conditions: ['solid', 'browser'] },
  angular: { entry: 'apps/angular.ts' },
};

const react18Alias = apps['react-18'].alias;
const vueDefine = apps.vue.define;

/**
 * The hydration apps. `server` is the source of a Node module, bundled with the app's server
 * options, whose `render()` returns the page's body and `head()`, if exported, what the page's
 * head needs; `client` the browser bundle's options.
 */
const hydrationApps = {
  'react-19': {
    entry: 'apps/hydrate/react.tsx',
    shared: { jsx: 'automatic', jsxImportSource: 'react' },
    server: `import { createElement } from 'react';
      import { renderToString } from 'react-dom/server';
      import { Page } from 'PAGE';
      export const render = () => renderToString(createElement(Page));`,
  },
  'react-18': {
    entry: 'apps/hydrate/react.tsx',
    shared: { jsx: 'automatic', jsxImportSource: 'react', alias: react18Alias },
    before: apps['react-18'].before,
    server: `import { createElement } from 'react';
      import { renderToString } from 'react-dom/server';
      import { Page } from 'PAGE';
      export const render = () => renderToString(createElement(Page));`,
  },
  preact: {
    entry: 'apps/hydrate/preact.tsx',
    shared: { jsx: 'automatic', jsxImportSource: 'preact' },
    server: `import { h } from 'preact';
      import { renderToString } from 'preact-render-to-string';
      import { Page } from 'PAGE';
      export const render = () => renderToString(h(Page, {}));`,
  },
  vue: {
    entry: 'apps/hydrate/vue.ts',
    shared: { define: vueDefine },
    // In the browser, Vue's full build compiles the template; in Node, Vue's own build does
    // (an alias would also catch `vue/server-renderer`).
    client: { alias: { vue: 'vue/dist/vue.esm-bundler.js' } },
    server: `import { renderToString } from 'vue/server-renderer';
      import { createPage } from 'PAGE';
      export const render = () => renderToString(createPage());`,
  },
  svelte: {
    entry: 'apps/hydrate/svelte.ts',
    client: { plugins: [sveltePlugin('client')], conditions: ['svelte', 'browser'] },
    serverOptions: { plugins: [sveltePlugin('server')], conditions: ['svelte', 'node'] },
    server: `import { render as renderPage } from 'svelte/server';
      import { Page } from 'PAGE';
      export const render = () => renderPage(Page).body;`,
  },
  solid: {
    entry: 'apps/hydrate/solid.jsx',
    client: { plugins: [solidPlugin('dom', true)], conditions: ['solid', 'browser'] },
    serverOptions: { plugins: [solidPlugin('ssr', true)], conditions: ['solid', 'node'] },
    // A Solid page sends its hydration script in the head (HydrationScript).
    server: `import { generateHydrationScript, renderToString } from '@solidjs/web';
      import { Page } from 'PAGE';
      export const render = () => renderToString(() => Page());
      export const head = () => generateHydrationScript();`,
  },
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
    // Angular's decorators, and Staple's own TS settings (CLAUDE.md section 2).
    tsconfigRaw: {
      compilerOptions: { experimentalDecorators: true, useDefineForClassFields: false },
    },
    ...options,
  });
  console.log(`  built framework-tests/.build/${name}.js`);

  const hydration = hydrationApps[name];
  if (!hydration) continue;
  const page = join(dir, hydration.entry);
  const common = {
    bundle: true,
    format: 'esm',
    target: 'es2022',
    logLevel: 'warning',
    tsconfigRaw: {
      compilerOptions: { experimentalDecorators: true, useDefineForClassFields: false },
    },
  };
  // The server render: a Node bundle of the page and the framework's renderer, run here.
  const serverFile = join(out, `${name}.hydrate.server.mjs`);
  await build({
    ...common,
    ...hydration.shared,
    ...hydration.serverOptions,
    stdin: { contents: hydration.server.replace('PAGE', page), resolveDir: dir, loader: 'ts' },
    outfile: serverFile,
    platform: 'node',
    // The bundled CommonJS renderers (React's) call require() for Node's own modules.
    banner: {
      js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
    },
    define: { 'process.env.NODE_ENV': '"development"', ...hydration.shared?.define },
  });
  // In a process of its own: each bundle has its own copy of Staple, and a second copy in one
  // process would be told the elements are already defined.
  const html = execFileSync(process.execPath, [
    '--input-type=module',
    '-e',
    `const { render, head } = await import(${JSON.stringify(pathToFileURL(serverFile).href)});
     process.stdout.write(JSON.stringify({ head: head ? await head() : '', body: await render() }));`,
  ]);
  writeFileSync(join(out, `${name}.hydrate.json`), html);
  rmSync(serverFile);
  // The browser bundle, whose `hydrate` the hydration suite calls on that markup.
  await build({
    ...common,
    ...hydration.shared,
    ...hydration.client,
    entryPoints: { [`${name}.hydrate`]: page },
    outdir: out,
    sourcemap: 'inline',
    define: { 'process.env.NODE_ENV': '"development"', ...hydration.shared?.define },
  });
  console.log(`  built framework-tests/.build/${name}.hydrate.js and .json`);
}
