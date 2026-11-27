# `dach-checkout-lint`

Zero-dependency German e-commerce & SaaS localization linter + GitHub Action checking:
- **§ 312j Abs. 3 BGB** risky buy buttons (`Jetzt bestellen`, `Bestellen` -> `Zahlungspflichtig bestellen`)
- **PAngV** missing VAT/shipping notices next to `€` / `CHF` prices
- **Sie / Du** formal vs. informal register collisions within the same funnel copy
- **Denglisch & broken compound calques** (`Sinn machen`, `in 2026`, `Cloud Plattform`)
- **Swiss Standard German (`de-CH`)** `ß` detection & automatic `ss` conversion (`--swiss` / `--fix-swiss`)

## Interactive Web Checkers & Guides (`naturespen.com`)

- **Shopify & German Checkout QA (§ 312j & PAngV):** [EN](https://www.naturespen.com/tools/shopify-german-checkout-qa) · [DE](https://www.naturespen.com/de/tools/shopify-kasse-pruefer)
- **Swiss German (`de-CH` `ß` to `ss`) Converter:** [EN](https://www.naturespen.com/tools/swiss-german-ss-converter) · [DE](https://www.naturespen.com/de/tools/schweiz-ss-konverter)
- **German `Sie` / `Du` & Denglisch Checker:** [EN](https://www.naturespen.com/tools/denglisch-sie-du-checker) · [DE](https://www.naturespen.com/de/tools/denglisch-sie-du-pruefer)
- **German Checkout, VAT & Legal Checklist:** [EN Guide](https://www.naturespen.com/guides/german-ecommerce-checkout-vat-legal-checklist) · [DE Anleitung](https://www.naturespen.com/de/anleitungen/german-ecommerce-checkout-vat-legal-checklist)

## CLI Quick Start

```bash
echo "Starten Sie jetzt! Gib hier deine E-Mail ein und klicke auf Jetzt bestellen (49 €)." | npx dach-checkout-lint
echo "Große Auswahl an Straßenkarten" | npx dach-checkout-lint --fix-swiss
```

## GitHub Action Usage (`@v1`)

```yaml
- name: Audit DACH checkout & Swiss de-CH copy
  uses: Rage47/naturespen-dach-lint/packages/dach-checkout-lint@v1
  with:
    file: 'locales/de-CH.json'
    swiss: 'true'
```

## License

MIT © [Alex Rotar — NaturesPen](https://www.naturespen.com)
