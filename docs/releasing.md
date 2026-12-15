# Releasing Gesso

Gesso is released from GitHub Actions with Changesets (`docs/decisions.md`, decisions 5 and 8b).
Nobody publishes from their own machine. The workflow is `.github/workflows/release.yml`.

## How a release happens

1. **Every pull request that changes published behavior adds a changeset** (`npx changeset`;
   `.changeset/README.md` says how to write one). CI runs on the pull request as usual.
2. **Each push to `main` runs the Release workflow.** It first runs all of CI (`ci.yml`) on that
   commit, then:
   - **With changesets pending**, it opens or updates a pull request titled **"Version
     packages"**. That pull request runs `npm run version-packages`: it bumps the version in
     `package.json` and the lockfile, writes `CHANGELOG.md` from the changesets, and deletes
     them. More merges to `main` update the same pull request.
   - **With no changesets pending and a version npm doesn't have yet** (right after the version
     pull request is merged), it builds and packs the package, then publishes it to npm with
     provenance, tags the commit `v<version>`, and creates a GitHub release with the changelog.
3. **To release, merge the "Version packages" pull request.** If the `release` environment
   requires a reviewer, approve the publish job when the workflow asks (Actions, the run, "Review
   deployments").

The docs site reads `CHANGELOG.md` for its Changelog page and each component's History, so a
release shows there at the next docs build.

### No CI on the version pull request

GitHub doesn't start workflows for pull requests opened with a workflow's own token, so the
"Version packages" pull request shows no CI checks. Nothing is lost: it changes only the version,
the lockfile's version, `CHANGELOG.md`, and the changesets, and the release still waits for CI on
`main` before it publishes. If branch protection requires checks before merging, either merge it as
an administrator, or give the version job a GitHub App token (`actions/create-github-app-token`,
passed to the version step's `github-token`) so its pull request runs CI.

## One-time setup

Do these once, in this order. Steps 1 and 2 are GitHub settings; steps 3 to 5 are for the first
publish, because npm's trusted publishing can only be set up for a package npm already has.

1. **Let Actions open pull requests.** GitHub, the repository, Settings, Actions, General,
   "Workflow permissions": tick "Allow GitHub Actions to create and approve pull requests".
2. **Create the `release` environment.** Settings, Environments, New environment, `release`. Add
   yourself under "Required reviewers" so every publish waits for your approval, and under
   "Deployment branches and tags" allow only `main`. (Without this the workflow creates the
   environment with no protection on its first publish.)
3. **A token for the first publish only.** On npmjs.com, create a granular access token with
   read and write access to packages (it can't be limited to `gesso-ui` before the package
   exists), a short expiry, and "Bypass two-factor authentication" ticked, since the workflow
   can't answer a 2FA prompt. Add it to the `release` environment's secrets as `NPM_TOKEN`.
4. **Release.** Merge the "Version packages" pull request. The workflow publishes `0.1.0` with
   the token (npm tries trusted publishing first, finds none, and uses the token), with
   provenance.
5. **Switch to trusted publishing.** On npmjs.com, `gesso-ui`, Settings, Trusted publishing,
   GitHub Actions: organization or user `kelseythejackson`, repository `gesso-ui`, workflow
   filename `release.yml`, environment `release`. A new trusted publisher must publish
   successfully within 2 days or it expires, so set it up when the next release is close, or
   release a patch soon after. Once a release has published through it, delete the `NPM_TOKEN`
   secret, revoke the token on npm, and consider the package setting "Require two-factor
   authentication and disallow tokens", which doesn't affect trusted publishing.

## Pre-releases

To publish versions for testing under npm's `next` tag before a stable release:

```bash
npx changeset pre enter next
```

Commit the `.changeset/pre.json` it writes. Version pull requests then produce `0.2.0-next.0`,
`0.2.0-next.1`, …, published under `next` (`npm install gesso-ui@next`), while `latest` stays on
the last stable version. To return to stable releases:

```bash
npx changeset pre exit
```

Commit that too; the next version pull request produces the stable version.

## When something goes wrong

- **The publish job failed** (npm was down, the token expired): re-run the failed job from the
  workflow run. The version on `main` still isn't on npm, so the workflow publishes it.
- **A published version is broken**: npm allows unpublishing only within 72 hours and under
  conditions; prefer `npm deprecate gesso-ui@<version> "<why>"` and release a fix.
- **The version pull request is wrong**: fix the changesets on `main` (edit or delete them in a
  pull request); the workflow updates the version pull request on the next push.

## What the workflow trusts

- Only the `publish` job can publish (`id-token: write`), and only after `pack` built the tarball
  from a clean install of the commit that passed CI. It runs in the `release` environment.
- Each job has only the permissions it needs; the workflow's default is none.
- `changesets/action` is pinned to a commit, since its code runs where publishing is allowed.
- The jobs that version, pack, or publish install dependencies fresh, without the Actions cache.
- Forks never release: the workflow releases only in `kelseythejackson/gesso-ui`.
