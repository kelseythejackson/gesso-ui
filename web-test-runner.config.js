// @ts-check
import { esbuildPlugin } from '@web/dev-server-esbuild';
import { playwrightLauncher } from '@web/test-runner-playwright';

// `npm run test:watch` passes --watch; watch mode runs Chromium only for fast feedback.
const watch = process.argv.includes('--watch');
const products = watch ? ['chromium'] : ['chromium', 'firefox', 'webkit'];

/** @type {import('@web/test-runner').TestRunnerConfig} */
export default {
  files: ['src/**/*.test.ts'],
  nodeResolve: true,
  // Mocha's default 2s was too short on CI's runner, about four times slower than a local run:
  // tests that open and close dialogs a few times timed out at random (CLAUDE.md 5, testing row).
  testFramework: { config: { timeout: 5000 } },
  // Compile TS on the fly; reading tsconfig.json keeps experimentalDecorators and
  // useDefineForClassFields: false consistent with the build (CLAUDE.md section 2).
  plugins: [esbuildPlugin({ ts: true, tsconfig: 'tsconfig.json', target: 'es2022' })],
  browsers: products.map((product) =>
    playwrightLauncher({ product: /** @type {'chromium' | 'firefox' | 'webkit'} */ (product) }),
  ),
};
