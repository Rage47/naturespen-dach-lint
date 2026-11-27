# `din5008-lint`

Zero-dependency CLI linter, `--fix` auto-formatter & GitHub Action catching **German DIN 5008 business typography** mistakes in CI/CD, Markdown, JSON locales, and landing-page copy:

- Missing spaces before percent (`40%` -> `40 %`)
- Leading or tight currency placement (`€400` -> `400 €`)
- Metric & IT unit spacing (`15ms` -> `15 ms`, `50GB` -> `50 GB`)
- Straight English ASCII quotes (`"..."` -> German `„..."`)
- Abbreviation spacing (`z.B.` -> `z. B.`, `u.a.` -> `u. a.`)

## Interactive Web Checkers & Guides (`naturespen.com`)

- **DIN 5008 Checker & Auto-Fixer (EN):** [naturespen.com/tools/din-5008-checker](https://www.naturespen.com/tools/din-5008-checker)
- **DIN 5008 Test & Online-Prüfer (DE):** [naturespen.com/de/tools/din-5008-pruefer](https://www.naturespen.com/de/tools/din-5008-pruefer)
- **German Date, Time & Number Converter:** [EN](https://www.naturespen.com/tools/german-date-number-converter) · [DE](https://www.naturespen.com/de/tools/datum-zahlen-pruefer)
- **DIN 5008 B2B Email & Copy Guide:** [EN Guide](https://www.naturespen.com/guides/german-b2b-emails-newsletters-din-5008-guide) · [DE Anleitung](https://www.naturespen.com/de/anleitungen/german-b2b-emails-newsletters-din-5008-guide)

## CLI Quick Start

```bash
echo 'Sparen Sie 40% ab €400 bei 15ms.' | npx din5008-lint
npx din5008-lint --fix path/to/de-copy.md
npx din5008-lint --json path/to/locale.json
```

## GitHub Action Usage (`@v1`)

```yaml
- name: Check German DIN 5008 typography
  uses: Rage47/naturespen-dach-lint/packages/din5008-lint@v1
  with:
    file: 'locales/de.json'
```

## License

MIT © [Alex Rotar — NaturesPen](https://www.naturespen.com)
