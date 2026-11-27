#!/usr/bin/env bash
set -euo pipefail

echo "=== 1. Checking npm authentication ==="
if ! npm whoami >/dev/null 2>&1; then
  echo "Not logged in to npm yet. Running 'npm login'..."
  npm login
fi

echo "=== 2. Running local npm-pack & GitHub Action verification ==="
node scripts/test-packages-and-actions.mjs

echo "=== 3. Publishing all 5 zero-dependency packages to npm ==="
for pkg in impressum-check din5008-lint german-lix-cli dach-checkout-lint hreflang-serp-lint; do
  echo ""
  echo "--- Publishing $pkg ---"
  (cd "packages/$pkg" && npm publish --access public)
done

echo ""
echo "DONE: All 5 packages published to npmjs.com!"
