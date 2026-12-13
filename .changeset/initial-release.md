---
'gesso-ui': minor
---

Initial release.

- `<gs-button>`: native `<button>` in shadow DOM following the WAI-ARIA APG Button pattern.
  Form-associated (`type` submit/reset/button, `name`, `value`, `form`), toggle mode (`toggle`,
  `pressed`, `gs-toggle` event), `label` for icon-only buttons, `start`/`end` slots, parts,
  and `--gs-button-*` tokens. Default `type` is `"button"`.
- Design tokens in `tokens.css` (global and semantic tiers, placeholder values).
- Custom Elements Manifest (`custom-elements.json`).
