// @ts-check
// The framework suite (framework-tests/README.md): each framework's app, bundled by
// scripts/build-framework-tests.mjs, runs the same tests in Chromium, Firefox, and WebKit.
// `npm run test:frameworks` builds the bundles first.
import { esbuildPlugin } from '@web/dev-server-esbuild';
import { playwrightLauncher } from '@web/test-runner-playwright';

/** @type {import('@web/test-runner').TestRunnerConfig} */
export default {
  files: ['framework-tests/*.test.ts'],
  nodeResolve: true,
  testFramework: { config: { timeout: 5000 } },
  plugins: [esbuildPlugin({ ts: true, tsconfig: 'tsconfig.json', target: 'es2022' })],
  browsers: ['chromium', 'firefox', 'webkit'].map((product) =>
    playwrightLauncher({ product: /** @type {'chromium' | 'firefox' | 'webkit'} */ (product) }),
  ),
};
