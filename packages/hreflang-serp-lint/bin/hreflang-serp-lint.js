#!/usr/bin/env node
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

function estimatePixelWidth(text, fontSizePx = 20) {
    const scale = fontSizePx / 20;
    let px = 0;
    for (const ch of String(text || '')) {
        if ('ilI|!.,;:\' '.includes(ch)) px += 5.2;
        else if ('fjrt()-/'.includes(ch)) px += 6.8;
        else if ('MWÖÜÄ@%'.includes(ch)) px += 15.8;
        else if (/[A-Z]/.test(ch)) px += 12.6;
        else if ('mw'.includes(ch)) px += 14.2;
        else px += 10.2;
    }
    return Math.round(px * scale);
}

function lintHreflangSerp({ html = '', title = '', desc = '' }) {
    const issues = [];
    let resolvedTitle = title;
    let resolvedDesc = desc;

    if (html) {
        if (!resolvedTitle) {
            const tm = html.match(/<title[^>]*>([^<]+)<\/title>/i);
            if (tm) resolvedTitle = tm[1].trim();
        }
        if (!resolvedDesc) {
            const dm =
                html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
                html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
            if (dm) resolvedDesc = dm[1].trim();
        }
    }

    const titlePx = estimatePixelWidth(resolvedTitle, 20);
    const descPx = estimatePixelWidth(resolvedDesc, 14);

    if (resolvedTitle && titlePx > 580) {
        issues.push({
            rule: 'serp-title-truncation',
            severity: 'warning',
            found: `${titlePx}px (${resolvedTitle.length} chars)`,
            fix: 'Trim title under ~580px (~55–60 chars) to prevent Google.de mid-word ellipsis.',
        });
    }

    if (resolvedDesc && descPx > 920) {
        issues.push({
            rule: 'serp-desc-truncation',
            severity: 'warning',
            found: `${descPx}px (${resolvedDesc.length} chars)`,
            fix: 'Trim meta description under ~920px (~145–155 chars) so the CTA stays visible.',
        });
    }

    const hreflangs = [];
    let canonical = null;
    if (html) {
        const canonMatch =
            html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ||
            html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i);
        canonical = canonMatch ? canonMatch[1].trim() : null;

        if (!canonical) {
            issues.push({
                rule: 'missing-canonical',
                severity: 'error',
                found: 'No <link rel="canonical"> found',
                fix: 'Add a self-referencing canonical URL with consistent www & trailing-slash rules.',
            });
        } else if (/^https?:\/\/[^/]+\/.+\/$/.test(canonical)) {
            issues.push({
                rule: 'canonical-trailing-slash',
                severity: 'warning',
                found: canonical,
                fix: 'Verify 301/308 redirect enforces one trailing-slash format to avoid duplicate indexing.',
            });
        }

        const linkTags = html.match(/<link\b[^>]*rel=["']alternate["'][^>]*>/gi) || [];
        for (const tag of linkTags) {
            const langM = tag.match(/hreflang=["']([^"']+)["']/i);
            const hrefM = tag.match(/href=["']([^"']+)["']/i);
            if (!langM || !hrefM) continue;
            const lang = langM[1].trim();
            const href = hrefM[1].trim();
            hreflangs.push({ lang, href });

            if (lang.includes('_')) {
                issues.push({
                    rule: 'hreflang-underscore',
                    severity: 'error',
                    found: lang,
                    fix: `Use hyphen ISO format: ${lang.replace('_', '-')}`,
                });
            }
            if (!/^https:\/\//i.test(href)) {
                issues.push({
                    rule: 'hreflang-non-absolute',
                    severity: 'error',
                    found: href,
                    fix: 'Use full absolute https:// URLs in hreflang links.',
                });
            }
        }

        if (hreflangs.length > 0 && !hreflangs.some((h) => h.lang.toLowerCase() === 'x-default')) {
            issues.push({
                rule: 'hreflang-missing-x-default',
                severity: 'warning',
                found: hreflangs.map((h) => h.lang).join(', '),
                fix: 'Add hreflang="x-default" fallback pointing to your primary international route.',
            });
        }
    }

    return {
        title: resolvedTitle,
        titlePx,
        desc: resolvedDesc,
        descPx,
        canonical,
        hreflangCount: hreflangs.length,
        issueCount: issues.length,
        issues,
    };
}

function main() {
    const args = process.argv.slice(2);
    if (args.includes('--help') || args.includes('-h')) {
        console.log('Usage: hreflang-serp-lint [page.html] [--title "..."] [--desc "..."] [--json]');
        console.log('Visual Google.de SERP & Hreflang Checker: https://www.naturespen.com/tools/dach-seo-snippet-checker');
        return;
    }

    const jsonMode = args.includes('--json');
    const titleIdx = args.indexOf('--title');
    const descIdx = args.indexOf('--desc');
    const titleArg = titleIdx !== -1 ? args[titleIdx + 1] || '' : '';
    const descArg = descIdx !== -1 ? args[descIdx + 1] || '' : '';
    const target = args.find(
        (a, idx) => !a.startsWith('-') && idx !== titleIdx + 1 && idx !== descIdx + 1
    );

    let html = '';
    if (target) {
        html = fs.readFileSync(target, 'utf8');
    } else if (!titleArg && !descArg && !process.stdin.isTTY) {
        html = fs.readFileSync(0, 'utf8');
    } else if (!titleArg && !descArg) {
        console.log('Usage: hreflang-serp-lint [page.html] [--title "..."] [--desc "..."] [--json]');
        console.log('Visual Google.de SERP & Hreflang Checker: https://www.naturespen.com/tools/dach-seo-snippet-checker');
        return;
    }

    const result = lintHreflangSerp({ html, title: titleArg, desc: descArg });
    if (jsonMode) {
        console.log(JSON.stringify(result, null, 2));
    } else {
        if (result.title) console.log(`Title: ${result.titlePx}px / 580px (${result.title.length} chars)`);
        if (result.desc) console.log(`Desc:  ${result.descPx}px / 920px (${result.desc.length} chars)`);
        if (result.issueCount === 0) {
            console.log('OK: Title/meta pixel widths and hreflang/canonical checks passed.');
        } else {
            console.error(`Found ${result.issueCount} SERP/hreflang issue(s):`);
            for (const i of result.issues) {
                console.error(`  - [${i.rule}] ${i.found}  ->  ${i.fix}`);
            }
            console.error('\nPreview live desktop & mobile Google.de snippets at https://www.naturespen.com/tools/dach-seo-snippet-checker');
        }
    }

    if (result.issueCount > 0) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
    main();
}

export { estimatePixelWidth, lintHreflangSerp };
