# Changesets

Staple versions with [Changesets](https://github.com/changesets/changesets)
(`docs/decisions.md`, decision 5). Every PR that changes published behavior adds a changeset:

```sh
npx changeset
```

Pick the bump (patch, minor, major) and describe the change for the changelog. Breaking
changes to public API, parts, or tokens need a changeset (CLAUDE.md section 8): while the version
is 0.x, bump `minor` and start the text `**Breaking:**`; from 1.0, bump `major`. Name every element
the break affects. CI checks this against the version on npm (`npm run check:api`,
`docs/releasing.md`, "Breaking changes").

Name each element the change affects as `<sta-name>` (or `sta-name` in code): the docs
site files the change under every component it names, in that component's History and with links
on the docs site's Changelog page (`site/scripts/changelog.mjs`). A change that names no element
appears only on the changelog page. When a release note covers several components, give each its
own bullet naming its element; a component's History shows the bullet that names it.

`npx changeset status` shows the pending release. Versioning and publishing happen in GitHub
Actions (`.github/workflows/release.yml`, `docs/releasing.md`): merging the "Version packages"
pull request releases. Do not run `changeset version` or `changeset publish` locally.
