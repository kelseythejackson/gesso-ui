// Runs CI's steps (.github/workflows/ci.yml) in CI's Linux browsers before a push: the Playwright
// Docker image that matches the installed Playwright, so failures that show only in Linux builds
// show here too (CLAUDE.md section 5, "All (testing, Linux)"). Timing races don't fail every
// run, on CI or here: `--repeat` runs the tests more than once.
//
//   npm run ci:local                     every CI step, once
//   npm run ci:local -- --repeat 3       the test step three times (timing races don't fail every run)
//   npm run ci:local -- --tests-only     install, then only the test step
//   npm run ci:local -- --tests-only --files 'src/components/toast/*.test.ts'
//                                        only some test files (to reproduce one CI failure)
//   npm run ci:local -- --cpus 4         fewer CPUs (default: all of Docker's)
//   npm run ci:local -- --amd64          x86-64, as CI's runners are (emulated on Apple silicon:
//                                        slower; the first run downloads that image)
//
// The working tree is copied in as it is, committed or not, without ignored files (node_modules,
// dist): the container runs `npm ci` itself, since the Mac's node_modules hold macOS binaries.
// npm's cache is kept in the Docker volume `staple-ci-npm`, so later runs install faster.
// Differences from CI: the image's Node (CI uses Node 22), a Docker VM's timing, and on Apple
// silicon the processor (arm64) unless `--amd64` is given.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

// Options.
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(name);
  return i === -1 ? fallback : args[i + 1];
};
const repeat = Number(option('--repeat', '1'));
// Every CPU Docker has by default: limited to CI's 4, Docker on a Mac ran the browsers slower than
// CI's runners do, and tests timed out that pass on CI (measured 2026-12-13).
const cpus = Number(option('--cpus', String(dockerCpus())));
const testFiles = option('--files', null);
const testsOnly = args.includes('--tests-only');
const amd64 = args.includes('--amd64');
if (!Number.isInteger(cpus) || cpus < 1) {
  console.error('ci:local: --cpus takes a whole number, 1 or more.');
  process.exit(2);
}
if (!Number.isInteger(repeat) || repeat < 1) {
  console.error('ci:local: --repeat takes a whole number, 1 or more.');
  process.exit(2);
}

/** The CPUs Docker's VM has. */
function dockerCpus() {
  const info = spawnSync('docker', ['info', '--format', '{{.NCPU}}'], { encoding: 'utf8' });
  return Number(info.stdout.trim()) || 4;
}

// Docker, and the image for the installed Playwright (the browsers the test runner launches).
if (spawnSync('docker', ['info'], { stdio: 'ignore' }).status !== 0) {
  console.error('ci:local: Docker is not running. Start Docker Desktop, then try again.');
  process.exit(2);
}
const { version } = require('playwright/package.json');
const image = `mcr.microsoft.com/playwright:v${version}-noble`;

// The files to copy: tracked and untracked, without ignored ones or deleted tracked ones.
const listed = spawnSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
  cwd: root,
  encoding: 'utf8',
});
if (listed.status !== 0) {
  console.error(listed.stderr);
  process.exit(2);
}
const files = [...new Set(listed.stdout.split('\0').filter(Boolean))].filter((f) =>
  existsSync(join(root, f)),
);
const work = mkdtempSync(join(tmpdir(), 'staple-ci-local-'));
const fileList = join(work, 'files');
writeFileSync(fileList, files.join('\0'));

// CI's steps, in its order. The manifest check compares with the copied file (no .git inside).
const step = (title, command) =>
  `echo; echo "== ${title}"; start=$(date +%s); ${command}; echo "   (${title}: $(( $(date +%s) - start ))s)"`;
// `--files` runs only matching test files (a glob, quoted for the shell inside the container).
const testCommand = testFiles ? `npm test -- --files '${testFiles.replace(/'/g, '')}'` : 'npm test';
const tests = Array.from({ length: repeat }, (_, i) =>
  step(
    repeat > 1 ? `Test, run ${i + 1} of ${repeat}` : 'Test (Chromium, Firefox, WebKit)',
    testCommand,
  ),
);
const steps = [
  step('Install dependencies', 'npm ci --no-audit --no-fund --loglevel=error'),
  ...(testsOnly
    ? tests
    : [
        step('Typecheck', 'npm run typecheck'),
        step('Lint', 'npm run lint'),
        ...tests,
        step('Build', 'npm run build'),
        step(
          'Check custom-elements.json is up to date',
          'cp custom-elements.json /tmp/committed.json && npm run docs:manifest && ' +
            '{ cmp -s /tmp/committed.json custom-elements.json || { echo "custom-elements.json is out of date: run npm run docs:manifest and commit it."; exit 1; }; }',
        ),
        step('Build CDN files', 'npm run build:cdn'),
        step('Check CDN files', 'npm run check:cdn'),
        step('Build framework typings', 'npm run build:types'),
        step('Check framework typings', 'npm run check:types'),
        step('Build framework apps', 'npm run build:framework-tests'),
        step(
          'Test in frameworks (Chromium, Firefox, WebKit)',
          'npx wtr --config web-test-runner.frameworks.config.js',
        ),
      ]),
];
const inside = [
  'set -e',
  'mkdir /work',
  'tar -xf - -C /work',
  'cd /work',
  'export CI=true',
  `echo "ci:local: ${files.length} files, ${image} ($(uname -m)), node $(node --version), $(nproc) CPUs"`,
  ...steps,
  'echo; echo "ci:local: every step passed"',
].join('\n');

console.log(`ci:local: copying the working tree into ${image} (${cpus} CPUs)`);
// COPYFILE_DISABLE keeps macOS tar from adding ._ metadata files.
const tar = spawn('tar', ['--null', '-T', fileList, '-cf', '-'], {
  cwd: root,
  env: { ...process.env, COPYFILE_DISABLE: '1' },
  stdio: ['ignore', 'pipe', 'inherit'],
});
const docker = spawn(
  'docker',
  [
    'run',
    '--rm',
    '-i',
    '--init',
    // CI's runners are x86-64; on Apple silicon the image runs as arm64 unless asked, and Chromium's
    // fractional layout differed between them (a 24px button measured 23.99994px on CI only).
    ...(amd64 ? ['--platform=linux/amd64'] : []),
    // The container sees only these CPUs. `--cpus` alone caps CPU time but still reports every
    // CPU, so the test runner opens as many pages at once as for all of them.
    `--cpuset-cpus=0-${cpus - 1}`,
    '--ipc=host',
    '-v',
    'staple-ci-npm:/root/.npm',
    image,
    'bash',
    '-c',
    inside,
  ],
  { stdio: ['pipe', 'inherit', 'inherit'] },
);
tar.stdout.pipe(docker.stdin);

const started = Date.now();
docker.on('close', (code) => {
  rmSync(work, { recursive: true, force: true });
  const minutes = ((Date.now() - started) / 60000).toFixed(1);
  console.log(
    code === 0
      ? `\nci:local: passed in ${minutes} min`
      : `\nci:local: failed (exit ${code}) after ${minutes} min`,
  );
  process.exit(code ?? 1);
});
