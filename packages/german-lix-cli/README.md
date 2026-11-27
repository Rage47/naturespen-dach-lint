# `german-lix-cli`

Zero-dependency German readability CLI, ESM library & GitHub Action computing **Björnsson LIX**, **Wiener Sachtextformel (WSTF-1)**, **Amstad Flesch-Index (`FRE_de`)**, **Schachtelsatz** clause density, and **Nominalstil** (`-ung/-keit/-heit/-tion`) noun ratios in `< 1ms`.

## Interactive Web Checkers & Formula Guides (`naturespen.com`)

- **LIX Readability Calculator (EN):** [naturespen.com/tools/german-lix-calculator](https://www.naturespen.com/tools/german-lix-calculator)
- **LIX Rechner & Wert-Tabelle (DE):** [naturespen.com/de/tools/lix-rechner](https://www.naturespen.com/de/tools/lix-rechner)
- **Wiener Sachtextformel (WSTF-1) Calculator:** [EN](https://www.naturespen.com/tools/wiener-sachtextformel-rechner) · [DE](https://www.naturespen.com/de/tools/wiener-sachtextformel-rechner)
- **Flesch-Index (Amstad) & LIX Guide:** [EN Guide](https://www.naturespen.com/guides/flesch-index-berechnen-amstad-deutsch) · [DE Anleitung](https://www.naturespen.com/de/anleitungen/flesch-index-berechnen-amstad-deutsch)
- **Full Mathematical Spec:** [naturespen.com/methodology](https://www.naturespen.com/methodology)

## CLI Quick Start

```bash
npx german-lix-cli README.de.md --max-lix 55
echo "Durch die Implementierung der Prozessoptimierung..." | npx german-lix-cli --json
```

## GitHub Action Usage (`@v1`)

```yaml
- name: Enforce German readability (LIX <= 55)
  uses: Rage47/naturespen-dach-lint/packages/german-lix-cli@v1
  with:
    file: 'content/de/landing.md'
    max-lix: '55'
```

## Benchmarks (DACH B2B & E-Commerce)

| LIX Score | WSTF-1 | Amstad FRE | Recommended Role |
|---|---|---|---|
| `< 45` | `< 9.0` | `>= 60` | High-converting landing heroes, mobile cards, B2C checkouts |
| `45 – 54.9` | `9.0 – 11.5` | `45 – 59` | B2B SaaS product pages & executive overviews |
| `>= 55.0` | `>= 12.0` | `< 45` | Conversion warning — split nested clauses & replace `-ung` chains |

## License

MIT © [Alex Rotar — NaturesPen](https://www.naturespen.com)
