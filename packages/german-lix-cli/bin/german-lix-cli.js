#!/usr/bin/env node
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

function countGermanSyllables(word) {
    const clean = word.toLowerCase().replace(/[^a-zäöüß]/g, '');
    if (!clean) return 0;
    const normalized = clean
        .replace(/ei|ie|eu|äu|au|ai|oi|ui|aa|ee|oo/g, 'V')
        .replace(/[aeiouyäöü]/g, 'V');
    const groups = normalized.match(/V+/g);
    return Math.max(1, groups ? groups.length : 1);
}

function analyzeGermanReadability(input) {
    const text = String(input || '').trim();
    const sentences = text
        .split(/[.!?]+(?:\s+|$)/)
        .map((s) => s.trim())
        .filter(Boolean);
    const words = text.match(/[A-Za-zÄÖÜäöüß0-9-]+/g) || [];

    const sentenceCount = Math.max(1, sentences.length);
    const wordCount = words.length;
    if (wordCount === 0) {
        return {
            wordCount: 0,
            sentenceCount: 0,
            avgSentenceLength: 0,
            lix: 0,
            wstf1: 0,
            amstadFre: 0,
            longWordPct: 0,
            nominalCount: 0,
            schachtelsatzSentences: 0,
            grade: 'empty',
        };
    }

    let longWords = 0; // > 6 letters (Björnsson LIX)
    let sixPlusChars = 0; // >= 6 letters (WSTF-1)
    let threePlusSyllables = 0;
    let oneSyllable = 0;
    let totalSyllables = 0;
    let nominalCount = 0;

    const nominalRe = /(?:ung|ungen|keit|keiten|heit|heiten|tion|tionen|ität|itäten|schaft|schaften|nis|nisse)$/i;

    for (const w of words) {
        const letters = w.replace(/[^A-Za-zÄÖÜäöüß]/g, '');
        const len = letters.length;
        if (len > 6) longWords++;
        if (len >= 6) sixPlusChars++;
        const syl = countGermanSyllables(letters);
        totalSyllables += syl;
        if (syl >= 3) threePlusSyllables++;
        if (syl === 1) oneSyllable++;
        if (len >= 7 && nominalRe.test(letters)) nominalCount++;
    }

    const avgSentenceLength = wordCount / sentenceCount;
    const longWordPct = (longWords / wordCount) * 100;
    const lix = avgSentenceLength + longWordPct;

    const ms = (threePlusSyllables / wordCount) * 100;
    const sl = avgSentenceLength;
    const iw = (sixPlusChars / wordCount) * 100;
    const es = (oneSyllable / wordCount) * 100;
    const wstf1 = 0.1935 * ms + 0.1672 * sl + 0.1297 * iw - 0.0327 * es - 0.875;

    const asw = totalSyllables / wordCount;
    const amstadFre = 180 - avgSentenceLength - 58.5 * asw;

    const schachtelsatzSentences = sentences.filter((s) => {
        const commas = (s.match(/,/g) || []).length;
        const wLen = (s.match(/[A-Za-zÄÖÜäöüß0-9-]+/g) || []).length;
        return commas >= 2 || wLen >= 24;
    }).length;

    let grade = 'clear-conversion';
    if (lix >= 60) grade = 'academic-bureaucratic';
    else if (lix >= 55) grade = 'dense-warning';
    else if (lix >= 45) grade = 'b2b-standard';

    return {
        wordCount,
        sentenceCount,
        avgSentenceLength: Number(avgSentenceLength.toFixed(1)),
        lix: Number(lix.toFixed(1)),
        wstf1: Number(wstf1.toFixed(1)),
        amstadFre: Number(amstadFre.toFixed(1)),
        longWordPct: Number(longWordPct.toFixed(1)),
        nominalCount,
        schachtelsatzSentences,
        grade,
    };
}

function main() {
    const args = process.argv.slice(2);
    if (args.includes('--help') || args.includes('-h')) {
        console.log('Usage: echo "Ihr deutscher Text..." | german-lix-cli [--max-lix 55] [--json] [file]');
        console.log('Interactive Browser Suite (LIX, WSTF-1, Amstad FRE): https://www.naturespen.com/tools/german-lix-calculator');
        return;
    }

    const jsonMode = args.includes('--json');
    const maxLixIdx = args.indexOf('--max-lix');
    const maxLix = maxLixIdx !== -1 && args[maxLixIdx + 1] ? Number(args[maxLixIdx + 1]) : null;
    const target = args.find((a, idx) => !a.startsWith('-') && idx !== maxLixIdx + 1);

    let text = '';
    if (target) {
        text = fs.readFileSync(target, 'utf8');
    } else if (!process.stdin.isTTY) {
        text = fs.readFileSync(0, 'utf8');
    } else {
        console.log('Usage: echo "Ihr deutscher Text..." | german-lix-cli [--max-lix 55] [--json] [file]');
        console.log('Browser LIX & WSTF-1 Calculator: https://www.naturespen.com/tools/german-lix-calculator');
        return;
    }

    const result = analyzeGermanReadability(text);
    if (jsonMode) {
        console.log(JSON.stringify(result, null, 2));
    } else {
        console.log(`Words: ${result.wordCount} | Sentences: ${result.sentenceCount} | Avg Len: ${result.avgSentenceLength}`);
        console.log(`LIX: ${result.lix} (${result.grade}) | WSTF-1: ${result.wstf1} | Amstad FRE: ${result.amstadFre}`);
        console.log(`Nominalstil nouns: ${result.nominalCount} | Nested Schachtelsatz sentences: ${result.schachtelsatzSentences}`);
        if (maxLix !== null && result.lix > maxLix) {
            console.error(`FAIL: LIX ${result.lix} exceeds threshold ${maxLix}.`);
            console.error('Inspect live highlights & active rewrites at https://www.naturespen.com/tools/german-lix-calculator');
        }
    }

    if (maxLix !== null && result.lix > maxLix) {
        process.exitCode = 1;
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
    main();
}

export { analyzeGermanReadability, countGermanSyllables };
