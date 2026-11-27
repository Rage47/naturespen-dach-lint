#!/usr/bin/env node
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

function lintDin5008(input) {
    const issues = [];
    let fixed = String(input || '');

    for (const m of fixed.matchAll(/\d+%/g)) {
        issues.push({ rule: 'din-percent-space', found: m[0], fix: m[0].replace('%', ' %') });
    }
    fixed = fixed.replace(/(\d+)%/g, '$1 %');

    for (const m of fixed.matchAll(/€\s?\d+(?:[.,]\d+)*/g)) {
        issues.push({ rule: 'din-euro-order', found: m[0], fix: `${m[0].replace(/€\s?/, '')} €` });
    }
    fixed = fixed.replace(/€\s?(\d+(?:[.,]\d+)*)/g, '$1 €');

    for (const m of fixed.matchAll(/\d+(?:[.,]\d+)*€/g)) {
        issues.push({ rule: 'din-euro-space', found: m[0], fix: m[0].replace('€', ' €') });
    }
    fixed = fixed.replace(/(\d+(?:[.,]\d+)*)€/g, '$1 €');

    for (const m of fixed.matchAll(/\b\d+(?:ms|kg|km|cm|mm|GB|MB|KB|TB|kW|MHz|GHz)\b/g)) {
        issues.push({ rule: 'din-unit-space', found: m[0], fix: m[0].replace(/^(\d+)([A-Za-z]+)/, '$1 $2') });
    }
    fixed = fixed.replace(/\b(\d+)(ms|kg|km|cm|mm|GB|MB|KB|TB|kW|MHz|GHz)\b/g, '$1 $2');

    for (const m of fixed.matchAll(/"[^"\n]+"/g)) {
        issues.push({ rule: 'din-quotes', found: m[0], fix: `„${m[0].slice(1, -1)}“` });
    }
    fixed = fixed.replace(/"([^"\n]+)"/g, '„$1“');

    for (const m of fixed.matchAll(/\b(?:z\.B\.|u\.a\.|d\.h\.)/g)) {
        const pair = `${m[0][0]}. ${m[0].slice(2)}`;
        issues.push({ rule: 'din-abbr-space', found: m[0], fix: pair });
        fixed = fixed.replace(m[0], pair);
    }

    return { issueCount: issues.length, issues, fixed };
}

function main() {
    const args = process.argv.slice(2);
    const fixMode = args.includes('--fix');
    const jsonMode = args.includes('--json');
    const target = args.find((a) => !a.startsWith('-'));

    let text = '';
    if (target) {
        text = fs.readFileSync(target, 'utf8');
    } else if (!process.stdin.isTTY) {
        text = fs.readFileSync(0, 'utf8');
    } else {
        console.log('Usage: echo "Sparen Sie 40% ab €400" | din5008-lint [--fix] [--json]');
        console.log('Interactive Web Workbench & LIX/WSTF-1 Checker: https://www.naturespen.com/tools/din-5008-checker');
        process.exit(0);
    }

    const result = lintDin5008(text);
    if (fixMode) {
        process.stdout.write(result.fixed);
        return;
    }
    if (jsonMode) {
        console.log(JSON.stringify(result, null, 2));
    } else if (result.issueCount === 0) {
        console.log('OK: Zero DIN 5008 typography issues found.');
    } else {
        console.error(`Found ${result.issueCount} DIN 5008 issue(s):`);
        for (const i of result.issues) {
            console.error(`  - [${i.rule}] ${i.found}  ->  ${i.fix}`);
        }
        console.error('\nRun interactive readability & DACH checks at https://www.naturespen.com/tools/din-5008-checker');
    }

    if (result.issueCount > 0) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
    main();
}

export { lintDin5008 };
