#!/usr/bin/env node
/**
 * impressum-check — Zero-dependency open-source German § 5 DDG Impressum,
 * Datenschutz (DSGVO) & cookie-banner compliance linter for CLI & GitHub Actions.
 *
 * Interactive browser checker & § 5 DDG starter:
 *   https://www.naturespen.com/tools/gdpr-impressum-qa
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ENGLISH_LEAK_PATTERNS = [
    { id: 'en-privacy-policy', re: /\bPrivacy\s+Policy\b/i, fix: 'Datenschutzerklärung / Datenschutz' },
    { id: 'en-legal-notice', re: /\bLegal\s+Notice\b/i, fix: 'Impressum' },
    { id: 'en-terms-of-service', re: /\bTerms\s+of\s+(?:Service|Use)\b/i, fix: 'AGB / Nutzungsbedingungen' },
    { id: 'en-accept-all', re: /\bAccept\s+All(?:\s+Cookies)?\b/i, fix: 'Alle akzeptieren' },
    { id: 'en-manage-prefs', re: /\bManage\s+Preferences\b/i, fix: 'Einstellungen verwalten' },
    { id: 'en-reject-all', re: /\bReject\s+All\b/i, fix: 'Alle ablehnen / Nur essenzielle Cookies' },
    { id: 'en-all-rights', re: /\bAll\s+rights\s+reserved\b/i, fix: 'Alle Rechte vorbehalten' },
];

export function stripHtmlToText(html) {
    return String(html || '')
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/\s+/g, ' ')
        .trim();
}

export function auditImpressumHtml(rawInput, { label = 'stdin', checkDetails = false } = {}) {
    const raw = String(rawInput || '');
    const text = stripHtmlToText(raw);
    const errors = [];
    const warnings = [];

    const hasImpressumAnchor =
        /\bimpressum\b/i.test(text) || /href\s*=\s*["'][^"']*impressum[^"']*["']/i.test(raw);
    const hasDatenschutzAnchor =
        /\bdatenschutz(?:erkl(?:ä|ae)rung|hinweis(?:e)?)?\b/i.test(text) ||
        /href\s*=\s*["'][^"']*datenschutz[^"']*["']/i.test(raw);

    if (!hasImpressumAnchor) {
        errors.push({
            rule: 'missing-impressum',
            message: 'Missing mandatory "Impressum" link/heading (§ 5 DDG).',
        });
    }

    if (!hasDatenschutzAnchor) {
        errors.push({
            rule: 'missing-datenschutz',
            message: 'Missing mandatory "Datenschutz" / "Datenschutzerklärung" link (DSGVO / Art. 13 GDPR).',
        });
    }

    if (/§\s*5\s*TMG\b/i.test(text)) {
        warnings.push({
            rule: 'outdated-tmg',
            message: 'Outdated "§ 5 TMG" reference found — Germany replaced TMG with "§ 5 DDG" (Digitale-Dienste-Gesetz).',
        });
    }

    for (const pat of ENGLISH_LEAK_PATTERNS) {
        const hit = text.match(pat.re);
        if (hit) {
            warnings.push({
                rule: pat.id,
                message: `English footer/cookie leak "${hit[0]}" detected -> replace with "${pat.fix}".`,
            });
        }
    }

    if (checkDetails || /\/impressum\/?$/i.test(label)) {
        const hasEmail = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text);
        const hasPlz = /\b\d{4,5}\s+[A-ZÄÖÜ][a-zäöüß-]{2,}/.test(text);
        const hasDdg = /§\s*5\s*DDG\b|ECG\b|UGB\b/i.test(text);

        if (!hasEmail) {
            errors.push({
                rule: 'impressum-missing-email',
                message: 'Impressum page is missing a visible electronic contact email address (§ 5 Abs. 1 Nr. 2 DDG).',
            });
        }
        if (!hasPlz) {
            warnings.push({
                rule: 'impressum-missing-address',
                message: 'No DACH postal code + city pattern (ladungsfähige Anschrift) detected on Impressum page.',
            });
        }
        if (!hasDdg) {
            warnings.push({
                rule: 'impressum-missing-ddg',
                message: 'Consider citing "Angaben gemäß § 5 DDG" (DE) or "§ 5 ECG" (AT) clearly at the top.',
            });
        }
    }

    return {
        target: label,
        ok: errors.length === 0,
        errors,
        warnings,
    };
}

function collectLocalHtmlFiles(targetPath) {
    const stat = fs.statSync(targetPath);
    if (stat.isFile()) return [targetPath];
    const files = [];
    const stack = [targetPath];
    while (stack.length > 0) {
        const dir = stack.pop();
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                if (!['node_modules', '.git', '.next'].includes(entry.name)) stack.push(full);
            } else if (/\.(html?|htm)$/i.test(entry.name)) {
                files.push(full);
            }
        }
    }
    return files;
}

async function runCli() {
    const args = process.argv.slice(2);
    if (args.includes('--help') || args.includes('-h')) {
        console.log(`impressum-check — Open-Source § 5 DDG Impressum & DSGVO CI Checker

Usage:
  npx impressum-check https://www.example.com/de https://www.example.com/impressum
  npx impressum-check ./out/de.html --strict
  cat footer.html | npx impressum-check --json

Flags:
  --strict     Fail exit code 1 on warnings (outdated § 5 TMG, English cookie leaks) too
  --details    Enforce Impressum provider checks (email, postal address, § 5 DDG)
  --json       Emit machine-readable JSON for GitHub Actions / CI annotations
  --help       Show this help

Interactive browser checker & § 5 DDG starter:
  https://www.naturespen.com/tools/gdpr-impressum-qa`);
        process.exit(0);
    }

    const strict = args.includes('--strict');
    const details = args.includes('--details');
    const jsonMode = args.includes('--json');
    const targets = args.filter((a) => !a.startsWith('--'));

    const reports = [];

    if (targets.length === 0) {
        if (process.stdin.isTTY) {
            console.error('Provide at least one URL, HTML file/folder, or pipe HTML via stdin. Run --help for examples.');
            process.exit(2);
        }
        const chunks = [];
        for await (const chunk of process.stdin) chunks.push(chunk);
        reports.push(auditImpressumHtml(Buffer.concat(chunks).toString('utf8'), { label: 'stdin', checkDetails: details }));
    } else {
        for (const t of targets) {
            if (/^https?:\/\//i.test(t)) {
                const res = await fetch(t, { redirect: 'follow' });
                if (!res.ok) {
                    reports.push({
                        target: t,
                        ok: false,
                        errors: [{ rule: 'http-status', message: `HTTP ${res.status} fetching ${t}` }],
                        warnings: [],
                    });
                    continue;
                }
                const html = await res.text();
                reports.push(auditImpressumHtml(html, { label: t, checkDetails: details }));
            } else {
                const files = collectLocalHtmlFiles(t);
                for (const file of files) {
                    const html = fs.readFileSync(file, 'utf8');
                    reports.push(auditImpressumHtml(html, { label: file, checkDetails: details }));
                }
            }
        }
    }

    let failed = false;
    for (const r of reports) {
        if (!r.ok || (strict && r.warnings.length > 0)) failed = true;
    }

    if (jsonMode) {
        console.log(JSON.stringify({ ok: !failed, checked: reports.length, reports }, null, 2));
    } else {
        for (const r of reports) {
            const status = !r.ok ? 'FAIL' : r.warnings.length > 0 ? 'WARN' : 'PASS';
            console.log(`[${status}] ${r.target}`);
            for (const e of r.errors) console.log(`  ERROR [${e.rule}]: ${e.message}`);
            for (const w of r.warnings) console.log(`  WARN  [${w.rule}]: ${w.message}`);
        }
        console.log(`\nChecked ${reports.length} target(s). Interactive checker: https://www.naturespen.com/tools/gdpr-impressum-qa`);
    }

    process.exit(failed ? 1 : 0);
}

const isMain =
    Boolean(process.argv[1]) &&
    import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;
if (isMain) {
    runCli().catch((err) => {
        console.error('impressum-check error:', err.message);
        process.exit(1);
    });
}
