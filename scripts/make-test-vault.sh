#!/usr/bin/env bash
# Make a throwaway vault for trying features, separate from real notes.
# Copies the format fixtures into it as sample notes. Never deletes or
# overwrites anything: an existing folder is left as it is.
# Usage: bash scripts/make-test-vault.sh [folder]   (default: ~/VaultOps Test Vault)
set -euo pipefail

cd "$(dirname "$0")/.."

vault="${1:-$HOME/VaultOps Test Vault}"

if [ -e "$vault" ]; then
  echo "\"$vault\" already exists, so it was not touched."
  echo "Open it in VaultOps Dev (npm run dev-app), or pass another folder to make a fresh one."
  exit 0
fi

mkdir -p "$vault/Samples"
for note in test-fixtures/*.vnote; do
  # The template fixture holds {{placeholders}}; it belongs in templates, not notes.
  [ "$(basename "$note")" = "template.vnote" ] && continue
  cp -n "$note" "$vault/Samples/"
done

echo "Made the test vault at \"$vault\" with $(ls "$vault/Samples" | wc -l | tr -d ' ') sample notes."
echo "Start VaultOps Dev with: npm run dev-app   (then open that folder as the vault)."
