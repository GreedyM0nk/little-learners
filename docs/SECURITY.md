# Security & Dependency Status (Phase 4 Release Audit)

## Audit Results After Compatible Upgrades

Upgraded deliberately without `npm audit fix --force`:

- `i18next`: `25.x` → `27.2.17` + `react-i18next`: `15.x` → `18.0.5`
- `vitest`: `3.x` → `5.1.2`
- `jsdom`: `26.x` → `31.3.0`
- `vite-plugin-pwa`: `1.x` → `2.0.0`

### Verification

- `npm audit --omit=dev`: **0 vulnerabilities** (`found 0 vulnerabilities` — production runtime dependencies shipped to browsers are completely clean).
- `npm audit` (all deps including dev/build tools): **4 moderate vulnerabilities** (0 critical, 0 high, 0 low).

## Remaining Build-Time Advisories & Override Analysis

All 4 remaining moderate advisories trace through a single build-time dependency chain:

```text
vite-plugin-pwa@2.0.0
└── workbox-build@7.4.1
    └── glob@11.1.0
        └── minimatch@10.2.6
```

*(Note: `eslint@10.17.0` and `typescript-eslint@8.79.0` already resolve to patched `minimatch@11.0.31`.)*

| Package | Installed | Vulnerable Range | Advisory Scope | Why Not Overridden / Patched |
| --- | --- | --- | --- | --- |
| `glob` | `11.1.0` | `9.0.0 – 15.0.13` | Build-time only | First patched release is `15.0.14+` (**4 major versions** ahead). Cross-major `npm` overrides risk breaking Workbox globbing APIs. |
| `minimatch` | `10.2.6` | `7.0.0 – 11.0.7` | Build-time only (via `glob`) | First patched release is `11.0.8+` (**1 major version** ahead). Wait for upstream `workbox-build` upgrade. |
| `workbox-build` | `7.4.1` | `>=7.4.0` | Build-time only (transitive `glob`) | `7.4.1` is the latest upstream release. |
| `vite-plugin-pwa` | `2.0.0` | `>=1.2.0` | Build-time only (transitive `workbox-build`) | `npm audit fix --force` downgrades to `vite-plugin-pwa@1.1.0`, which reintroduces high-severity `serialize-javascript` vulnerabilities. Retaining `2.0.0` is safer. |

**Risk Assessment:** None of these packages run in the browser or process untrusted user input; they only execute during `vite build` over trusted static repository assets.

## Privacy & Child Safety

- Zero backend, zero user accounts, zero ads, zero analytics/tracking scripts, zero paid APIs.
- All preferences (`localStorage`) and learning progress (`IndexedDB`) remain strictly local on the device.
- Accessible adult verification gate (`ParentGate`) protects **both** the Parent Dashboard (`/dashboard`) and Parent Settings (`/settings`) with a shared in-memory session lock (re-locks on reload or explicit Lock button).
- Both **Reset Progress** and **Reset Defaults** require an explicit double-tap confirmation with a 5-second auto-cancel timeout to prevent accidental toddler resets.
