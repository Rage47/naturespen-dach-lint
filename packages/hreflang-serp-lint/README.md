# `hreflang-serp-lint`

Zero-dependency international SEO CLI & GitHub Action checking **Google desktop title (`580px`) & meta description (`920px`) pixel truncation**, **hreflang ISO format, `<html lang>` match & `x-default` coverage**, and **canonical URL trailing-slash consistency**.

## Interactive Web Checkers & Guides (`naturespen.com`)

- **Google Snippet Checker, SERP Simulator & Hreflang Tool (EN):** [naturespen.com/tools/dach-seo-snippet-checker](https://www.naturespen.com/tools/dach-seo-snippet-checker)
- **Google Snippet Generator & Hreflang Prüfer (DE):** [naturespen.com/de/tools/dach-seo-vorschau](https://www.naturespen.com/de/tools/dach-seo-vorschau)
- **Google Hreflang Guide (HTML, HTTP Header & XML Sitemap):** [EN Guide](https://www.naturespen.com/guides/google-de-seo-german-titles-hreflang-guide) · [DE Anleitung](https://www.naturespen.com/de/anleitungen/google-de-seo-german-titles-hreflang-guide)
- **Hreflang Implementation & Testing Guide:** [EN Guide](https://www.naturespen.com/guides/hreflang-implementation-testing-guide) · [DE Anleitung](https://www.naturespen.com/de/anleitungen/hreflang-implementation-testing-guide)

## CLI Quick Start

```bash
npx hreflang-serp-lint --title "Unternehmensweite Automatisierungsplattform für digitale Geschäftsprozesse"
curl -sS https://www.naturespen.com/de | npx hreflang-serp-lint --json
```

## GitHub Action Usage (`@v1`)

```yaml
- name: Lint SERP pixel budget & hreflang tags
  uses: Rage47/naturespen-dach-lint/packages/hreflang-serp-lint@v1
  with:
    file: 'out/de/index.html'
```

## License

MIT © [Alex Rotar — NaturesPen](https://www.naturespen.com)
