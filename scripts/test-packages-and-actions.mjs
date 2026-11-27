#!/usr/bin/env node
/**
 * End-to-end verification for all 5 npm CLI packages (real npm pack + symlinked .bin execution)
 * and all 6 composite GitHub Action YAMLs (root + packages/* /action.yml).
 */

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const REPO_ROOT = process.cwd();
const PKGS = [
    'impressum-check',
    'din5008-lint',
    'german-lix-cli',
    'dach-checkout-lint',
    'hreflang-serp-lint',
];

function assert(cond, msg) {
    if (!cond) {
        console.error('FAIL:', msg);
        process.exit(1);
    }
}

function main() {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'naturespen-pkg-verify-'));
    const tarballs = [];

    try {
        console.log('1) Packing all 5 packages via npm pack...');
        for (const pkg of PKGS) {
            const pkgDir = path.join(REPO_ROOT, 'packages', pkg);
            const tgzName = execFileSync('npm', ['pack', '--pack-destination', tmpDir], {
                cwd: pkgDir,
                encoding: 'utf8',
            })
                .trim()
                .split(/\r?\n/)
                .pop();
            assert(tgzName && tgzName.endsWith('.tgz'), `npm pack failed for ${pkg}`);
            tarballs.push(path.join(tmpDir, tgzName));
        }

        console.log('2) Installing packed tarballs into isolated sandbox via npm install...');
        fs.writeFileSync(
            path.join(tmpDir, 'package.json'),
            JSON.stringify({ name: 'verify-sandbox', private: true }, null, 2)
        );
        execFileSync('npm', ['install', '--no-audit', '--no-fund', '--offline', ...tarballs], {
            cwd: tmpDir,
            stdio: 'pipe',
        });

        const binDir = path.join(tmpDir, 'node_modules', '.bin');

        console.log('3) Executing every symlinked npm .bin entrypoint (simulating npx / npm i -g)...');

        // impressum-check pass + fail
        const impPass = spawnSync(path.join(binDir, 'impressum-check'), ['--json'], {
            input: '<a href="/impressum">Impressum</a> <a href="/datenschutz">Datenschutz</a>',
            encoding: 'utf8',
        });
        assert(impPass.status === 0 && JSON.parse(impPass.stdout).ok === true, 'impressum-check symlink pass failed');
        const impFail = spawnSync(path.join(binDir, 'impressum-check'), ['--strict', '--json'], {
            input: '<a href="/privacy">Privacy Policy</a> § 5 TMG Accept All',
            encoding: 'utf8',
        });
        assert(impFail.status === 1 && JSON.parse(impFail.stdout).ok === false, 'impressum-check symlink fail check failed');

        // din5008-lint fix
        const din = spawnSync(path.join(binDir, 'din5008-lint'), ['--fix'], {
            input: 'Sparen Sie 40% ab €400.',
            encoding: 'utf8',
        });
        assert(din.status === 0 && din.stdout.includes('40 %') && din.stdout.includes('400 €'), `din5008-lint failed: ${din.stdout}`);

        // german-lix-cli + alias lix-de
        const lix = spawnSync(path.join(binDir, 'german-lix-cli'), ['--json'], {
            input: 'Klare kurze Sätze helfen sofort.',
            encoding: 'utf8',
        });
        assert(lix.status === 0 && typeof JSON.parse(lix.stdout).lix === 'number', 'german-lix-cli symlink failed');
        const lixAlias = spawnSync(path.join(binDir, 'lix-de'), ['--json'], {
            input: 'Klare kurze Sätze helfen sofort.',
            encoding: 'utf8',
        });
        assert(lixAlias.status === 0, 'lix-de alias symlink failed');

        // dach-checkout-lint swiss
        const dach = spawnSync(path.join(binDir, 'dach-checkout-lint'), ['--swiss', '--fix-swiss'], {
            input: 'Große Auswahl auf der Straße.',
            encoding: 'utf8',
        });
        assert(dach.status === 0 && dach.stdout.includes('Grosse') && dach.stdout.includes('Strasse'), `dach-checkout-lint failed: ${dach.stdout}`);

        // hreflang-serp-lint
        const serp = spawnSync(
            path.join(binDir, 'hreflang-serp-lint'),
            ['--title', 'SERP Snippet Checker & Hreflang Generator', '--json'],
            { encoding: 'utf8' }
        );
        assert(serp.status === 0 && JSON.parse(serp.stdout).titlePx <= 580, 'hreflang-serp-lint symlink failed');

        console.log('4) Verifying all 6 composite GitHub Action YAMLs exist & pass structural checks...');
        const actionFiles = ['action.yml', ...PKGS.map((p) => path.join('packages', p, 'action.yml'))];
        for (const rel of actionFiles) {
            const full = path.join(REPO_ROOT, rel);
            assert(fs.existsSync(full), `Missing ${rel}`);
            const yml = fs.readFileSync(full, 'utf8');
            assert(yml.includes("using: 'composite'"), `${rel} missing composite runner`);
            assert(yml.includes('github.action_path'), `${rel} missing github.action_path`);
        }

        // Simulate composite root action.yml script execution against a temp HTML fixture
        const fixtureHtml = path.join(tmpDir, 'de.html');
        fs.writeFileSync(fixtureHtml, '<footer><a href="/impressum">Impressum</a> <a href="/datenschutz">Datenschutz</a></footer>');
        const actRun = spawnSync(
            'bash',
            [
                '-c',
                'FLAGS=(); if [ "$INPUT_STRICT" = "true" ]; then FLAGS+=(--strict); fi; node "$ACTION_PATH/packages/impressum-check/bin/impressum-check.js" $INPUT_TARGETS "${FLAGS[@]}"',
            ],
            {
                env: {
                    ...process.env,
                    ACTION_PATH: REPO_ROOT,
                    INPUT_TARGETS: fixtureHtml,
                    INPUT_STRICT: 'true',
                },
                encoding: 'utf8',
            }
        );
        assert(actRun.status === 0 && actRun.stdout.includes('[PASS]'), `Root composite action simulation failed: ${actRun.stdout} ${actRun.stderr}`);

        console.log('\nPASS: All 5 npm symlink binaries and all 6 composite GitHub Actions verified cleanly!');
    } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
    }
}

main();
