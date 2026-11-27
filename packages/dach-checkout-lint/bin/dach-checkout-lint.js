#!/usr/bin/env node
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const RISKY_BUTTONS = [
    { re: /\b(?:Jetzt\s+bestellen|Bestellen|Bestellung\s+abschließen|Anmelden|Weiter\s+zur\s+Bestellung|Order\s+now|Buy\s+now)\b/gi, rule: 'bgb-312j-button', fix: 'Zahlungspflichtig bestellen' },
];

const DENGLISCH_PATTERNS = [
    { re: /\bSinn\s+machen\b/gi, rule: 'denglisch-calque', fix: 'sinnvoll sein / Sinn ergeben' },
    { re: /\bin\s+20\d{2}\b/g, rule: 'denglisch-year', fix: 'im Jahr 20XX (oder Jahreszahl ohne „in“)' },
    { re: /\bkostenlose[rns]?\s+Trial\b/gi, rule: 'denglisch-loanword', fix: 'kostenlose Testphase' },
    { re: /\bSupport\s+Team\b/g, rule: 'denglisch-compound', fix: 'Support-Team' },
    { re: /\bCloud\s+Plattform\b/g, rule: 'denglisch-compound', fix: 'Cloud-Plattform' },
];

function lintDachCheckout(input, options = {}) {
    const text = String(input || '');
    const swissMode = Boolean(options.swiss);
    const issues = [];

    for (const item of RISKY_BUTTONS) {
        for (const m of text.matchAll(item.re)) {
            issues.push({
                rule: item.rule,
                severity: 'error',
                found: m[0],
                fix: item.fix,
                note: '§ 312j Abs. 3 BGB requires unambiguous payment-obligation CTA wording.',
            });
        }
    }

    const hasPrice = /(?:\d[\d.,]*\s?(?:€|EUR|CHF)|(?:€|CHF)\s?\d[\d.,]*)/.test(text);
    const hasVatNote = /\b(?:inkl\.?\s*(?:gesetzl\.?\s*)?MwSt|zzgl\.?\s*(?:MwSt|Versand)|USt|Mehrwertsteuer)\b/i.test(text);
    if (hasPrice && !hasVatNote) {
        issues.push({
            rule: 'pangv-missing-vat',
            severity: 'warning',
            found: 'Price detected without MwSt./Versand disclosure',
            fix: 'Add „inkl. MwSt., zzgl. Versandkosten“ (B2C) or „zzgl. gesetzl. MwSt.“ (B2B)',
            note: 'PAngV requires transparent VAT and shipping notice near consumer prices.',
        });
    }

    const formalHits = text.match(/\b(?:Sie|Ihnen|Ihr|Ihre|Ihrem|Ihren|Ihrer)\b/g) || [];
    const informalHits = text.match(/\b(?:du|dir|dich|dein|deine|deinem|deinen|deiner|euch|euer)\b/gi) || [];
    if (formalHits.length > 0 && informalHits.length > 0) {
        issues.push({
            rule: 'sie-du-collision',
            severity: 'error',
            found: `Mixed formal (${formalHits.slice(0, 3).join(', ')}) + informal (${informalHits.slice(0, 3).join(', ')})`,
            fix: 'Standardize entire funnel on either formal Sie or informal Du.',
            note: 'Mixing Sie in body copy with Du in forms/buttons drops DACH B2B trust.',
        });
    }

    for (const item of DENGLISCH_PATTERNS) {
        for (const m of text.matchAll(item.re)) {
            issues.push({
                rule: item.rule,
                severity: 'warning',
                found: m[0],
                fix: item.fix,
            });
        }
    }

    let swissConverted = text;
    if (swissMode) {
        for (const m of text.matchAll(/[A-Za-zÄÖÜäöü]*ß[A-Za-zÄÖÜäöü]*/g)) {
            issues.push({
                rule: 'de-ch-eszett',
                severity: 'error',
                found: m[0],
                fix: m[0].replace(/ß/g, 'ss'),
                note: 'Swiss High German (de-CH) never uses ß (Eszett).',
            });
        }
        swissConverted = text.replace(/ß/g, 'ss');
    }

    return {
        issueCount: issues.length,
        issues,
        swissConverted: swissMode ? swissConverted : undefined,
    };
}

function main() {
    const args = process.argv.slice(2);
    if (args.includes('--help') || args.includes('-h')) {
        console.log('Usage: echo "Jetzt bestellen für 49 €" | dach-checkout-lint [--swiss] [--fix-swiss] [--json] [file]');
        console.log('Browser Shopify & DACH Checkout QA: https://www.naturespen.com/tools/shopify-german-checkout-qa');
        return;
    }

    const swissMode = args.includes('--swiss') || args.includes('--fix-swiss');
    const fixSwiss = args.includes('--fix-swiss');
    const jsonMode = args.includes('--json');
    const target = args.find((a) => !a.startsWith('-'));

    let text = '';
    if (target) {
        text = fs.readFileSync(target, 'utf8');
    } else if (!process.stdin.isTTY) {
        text = fs.readFileSync(0, 'utf8');
    } else {
        console.log('Usage: echo "Jetzt bestellen für 49 €" | dach-checkout-lint [--swiss] [--fix-swiss] [--json] [file]');
        console.log('Browser Shopify & DACH Checkout QA: https://www.naturespen.com/tools/shopify-german-checkout-qa');
        return;
    }

    const result = lintDachCheckout(text, { swiss: swissMode });
    if (fixSwiss) {
        process.stdout.write(result.swissConverted);
        return;
    }

    if (jsonMode) {
        console.log(JSON.stringify(result, null, 2));
    } else if (result.issueCount === 0) {
        console.log('OK: Zero DACH checkout, register, or Swiss localization defects found.');
    } else {
        console.error(`Found ${result.issueCount} DACH checkout/localization issue(s):`);
        for (const i of result.issues) {
            console.error(`  - [${i.rule}] ${i.found}  ->  ${i.fix}`);
        }
        console.error('\nRun visual § 312j BGB, Sie/Du & Swiss checks at https://www.naturespen.com/tools/shopify-german-checkout-qa');
    }

    if (result.issueCount > 0) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
    main();
}

export { lintDachCheckout };
