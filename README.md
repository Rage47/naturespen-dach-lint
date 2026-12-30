# `naturespen-dach-lint` — German & DACH Localization QA CI/CD Suite

[![CI: CLI & GitHub Actions](https://github.com/Rage47/naturespen-dach-lint/actions/workflows/ci-self-check.yml/badge.svg)](https://github.com/Rage47/naturespen-dach-lint/actions/workflows/ci-self-check.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Web Suite](https://img.shields.io/badge/Live_Scanner_&_15_Tools-naturespen.com-0057d9)](https://www.naturespen.com/ci-compliance)

Zero-dependency **GitHub Actions & Node.js CLIs** catching German compliance, checkout, SEO, and linguistic regressions across `/de/`, `de-AT`, and `de-CH` builds in `< 5ms`.

- **Live Single-URL Scanner & CI Docs:** [naturespen.com/ci-compliance](https://www.naturespen.com/ci-compliance)
- **15 Free Browser Checkers (EN / DE):** [naturespen.com/tools](https://www.naturespen.com/tools) · [naturespen.com/de/tools](https://www.naturespen.com/de/tools)
- **Need Every Flagged `/de/` Leak Fixed in 24h ($400 Flat)?** [See Before/After Diffs & Scope →](https://www.naturespen.com/dach-localization-qa)

---

## 1. Quick Start: GitHub Action (`@v1`)

Add `.github/workflows/dach-compliance.yml` to block missing `Impressum` / `Datenschutz` links, outdated `§ 5 TMG` citations (replaced by `§ 5 DDG`), and English cookie-banner leaks (`Accept All`, `Manage Preferences`):

```yaml
name: German Impressum & DSGVO Check

on:
  push:
    branches: [main]
  pull_request:
  schedule:
    - cron: '0 7 * * 1'

jobs:
  impressum-audit:
    runs-on: ubuntu-latest
    steps:
      - name: Check German routes for § 5 DDG Impressum & DSGVO leaks
        uses: Rage47/naturespen-dach-lint@v1
        with:
          targets: 'https://www.example.com/de https://www.example.com/impressum'
          strict: 'true'
```

### All 6 Composite GitHub Actions Included

| GitHub Action (`uses:`) | CI Gate Coverage |
|---|---|
| `Rage47/naturespen-dach-lint@v1` | **§ 5 DDG Impressum**, **Datenschutz**, outdated `§ 5 TMG` & English cookie leaks |
| `Rage47/naturespen-dach-lint/packages/impressum-check@v1` | Explicit sub-action alias for `impressum-check` |
| `Rage47/naturespen-dach-lint/packages/din5008-lint@v1` | **DIN 5008** percent spaces (`40 %`), trailing Euro (`400 €`), units & German quotes |
| `Rage47/naturespen-dach-lint/packages/german-lix-cli@v1` | **Björnsson LIX** (`<= 55`), **Wiener Sachtextformel (WSTF-1)**, Amstad FRE & Nominalstil |
| `Rage47/naturespen-dach-lint/packages/dach-checkout-lint@v1` | **§ 312j BGB** buy buttons, **PAngV** VAT/shipping notes, `Sie`/`Du` drift & Swiss `de-CH` `ss` |
| `Rage47/naturespen-dach-lint/packages/hreflang-serp-lint@v1` | **580px / 920px Google SERP** pixel widths, `hreflang` symmetry & `<html lang>` match |

---

## 2. Zero-Dependency CLI Packages (`packages/*`)

| Package | CLI / Zero-Install Usage | Interactive Web Version (EN / DE) |
|---|---|---|
| [`impressum-check`](./packages/impressum-check) | `npx impressum-check https://example.com/de --strict` | [EN](https://www.naturespen.com/tools/gdpr-impressum-qa) · [DE](https://www.naturespen.com/de/tools/dsgvo-impressum-pruefer) |
| [`din5008-lint`](./packages/din5008-lint) | `npx din5008-lint --fix locales/de.md` | [EN](https://www.naturespen.com/tools/din-5008-checker) · [DE](https://www.naturespen.com/de/tools/din-5008-pruefer) |
| [`german-lix-cli`](./packages/german-lix-cli) | `npx german-lix-cli content/de.md --max-lix 55` | [EN](https://www.naturespen.com/tools/german-lix-calculator) · [DE](https://www.naturespen.com/de/tools/lix-rechner) |
| [`dach-checkout-lint`](./packages/dach-checkout-lint) | `npx dach-checkout-lint locales/de-CH.json --swiss` | [EN](https://www.naturespen.com/tools/shopify-german-checkout-qa) · [DE](https://www.naturespen.com/de/tools/shopify-kasse-pruefer) |
| [`hreflang-serp-lint`](./packages/hreflang-serp-lint) | `npx hreflang-serp-lint out/de/index.html` | [EN](https://www.naturespen.com/tools/dach-seo-snippet-checker) · [DE](https://www.naturespen.com/de/tools/dach-seo-vorschau) |

*(Works today without npm via `gh repo clone Rage47/naturespen-dach-lint /tmp/lqa -- --depth 1 && node /tmp/lqa/packages/impressum-check/bin/impressum-check.js ...`)*

---

## 3. Pre-Launch DACH Compliance & Copy Audit ($400 Flat · 24h Turnaround)

CI linters catch structural regressions—human native engineering fixes broken idioms, split WPML spans, stiff DeepL Nominalstil, and risky checkout copy. Get up to **5 core `/de/` funnel pages (~1,500 words)** audited and returned as an import-ready **WPML XLIFF/CSV, Shopify CSV, or locale JSON patch** within 24 hours:
**[View 3 Anonymized Before/After Teardowns & Book ($400 Flat) →](https://www.naturespen.com/dach-localization-qa)**

## License

MIT © [Alex Rotar — NaturesPen](https://www.naturespen.com)

<!-- NETWORK:START -->
---

### Part of the [funkaey.com Project Network](https://www.funkaey.com/projects)

[TravelPear](https://github.com/Rage47/travelpear) · [FlipEye](https://flipeye.vercel.app) · [Nature's Pen](https://www.naturespen.com) · [NaturesPen DACH Lint](https://www.naturespen.com/ci-compliance) · [ChangePoints](https://cpweb-ebon.vercel.app) · [Chompy](https://chompy.de) · [WeeklyMark](https://store.funkaey.com)
<!-- NETWORK:END -->
