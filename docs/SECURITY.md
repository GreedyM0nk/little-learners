# Security & Dependency Baseline (Phase 4)

## Audit Execution

- `npm audit` and `npm audit --omit=dev` were executed on branch `feat/phase-4-vocabulary-animals`.
- GitHub Dependabot API (`gh api repos/GreedyM0nk/little-learners/dependabot/alerts`) returned `403 Resource not accessible by integration` because the environment token does not carry `security_events` scope; advisories were therefore analyzed locally via `npm audit`.
- Safe non-breaking updates were applied using `npm audit fix` (without `--force`).

## Resolved via Safe Update

- Upgraded `vite-plugin-pwa` / `workbox-build` transitive `glob` and `minimatch` advisories without breaking changes.

## Remaining Vulnerabilities Requiring Explicit Major Upgrades

None of these were forced with `npm audit fix --force` to avoid unapproved breaking changes:

### Production Dependencies (`--omit=dev`)

| Package | Severity | Advisory | Notes / Mitigation |
| --- | --- | --- | --- |
| `i18next` (`<26.3.4`) | Moderate | `GHSA-6jcc-5g8w-32mx` (`deepExtend` recursion on inherited built-ins) | Little Learners loads only static, trusted, build-time bundled language packs — no untrusted user JSON is ever passed to `i18next`. Fix requires major upgrade to `i18next@27.x`. |

### Development / Build-Time Dependencies (`devDependencies` — Not Shipped to Users)

| Package | Severity | Advisory | Fix Path |
| --- | --- | --- | --- |
| `vitest` / `tinypool` / `@vitest/mocker` | Critical / Moderate | `GHSA-5gmw-xhrv-c9v3`, `GHSA-85c8-ppgw-ccpr`, `GHSA-82fw-gwwq-j7x9`, `GHSA-qxg6-89mg-rqv8` | Major upgrade to `vitest@5.x` (plan in dedicated upgrade PR with full test verification). |
| `jsdom` / `parse5` | High | `GHSA-wp8c-jm64-5g84` | Major upgrade to `jsdom@31.x`. |
| `workbox-build` → `@rollup/plugin-terser` → `serialize-javascript` | High | `GHSA-5c6j-r48x-rmvq`, `GHSA-qj8w-gfj5-8c6v`, `GHSA-m5mm-p8h7-m29v` | Build-time only; tracked upstream in `workbox-build`. |

## Runtime Privacy & Safety Guarantees

- Zero backend, zero user accounts, zero analytics/ads/tracking scripts.
- Zero paid runtime APIs or exposed API keys in frontend bundles.
- All user preferences remain strictly in local browser storage.
