#!/usr/bin/env bash
# The project gates, run before every commit (no CI workflow yet):
# vendor check -> astro check -> build -> budget -> pa11y (WCAG AA, light + dark)
# -> responsive (no sideways scroll, targets >= 24 px at 320/390/768/1280).
# Skip in an emergency with: git commit --no-verify
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

# First: bring vendor/ up to date with the factory and stage it with this commit
# (no-op when the factory is not on this machine; blocks on a hand-edited vendor/).
# Before the first sync that brings it into vendor/, the factory's own copy is used.
echo "pre-commit: vendor sync"
if [ -f vendor/scripts/vendor-sync.mjs ]; then node vendor/scripts/vendor-sync.mjs
elif [ -f ../scripts/vendor-sync.mjs ]; then node ../scripts/vendor-sync.mjs
else echo "vendor-sync: not available yet, skipped."
fi

echo "pre-commit: nothing private in the public repo"; pnpm repo:check

# Nothing that affects the built site is staged -> nothing to check.
if ! git diff --cached --name-only | grep -qE '^(site/|vendor/|package\.json|pnpm-(lock|workspace)\.yaml)'; then
  exit 0
fi

echo "pre-commit: vendor check";  pnpm vendor:check
echo "pre-commit: astro check";   pnpm check
echo "pre-commit: build";         pnpm build --silent
echo "pre-commit: budget";      pnpm budget
pnpm a11y
pnpm responsive
