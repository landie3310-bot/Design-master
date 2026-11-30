#!/usr/bin/env bash
# verify-references.sh — checks that every source path named in SKILL.md,
# INDEX.md and README.md exists under sources/. See SOURCES.lock.md → "How to update".
# (Companion of verify-references.ps1; same resolution rules.)
set -euo pipefail

ROOT="${1:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
SRC="$ROOT/sources"
[ -d "$SRC" ] || { echo "sources/ not found under $ROOT" >&2; exit 2; }

mapfile -t slugs < <(find "$SRC" -mindepth 1 -maxdepth 1 -type d -printf '%f\n')
[ ${#slugs[@]} -gt 0 ] || { echo "no collections under sources/" >&2; exit 2; }
slug_pat=$(printf '%s|' "${slugs[@]}"); slug_pat="${slug_pat%|}"

# index of files under sources/ (relative, lowercase, forward slashes)
allfiles=$(find "$SRC" -type f -printf 'P/%P\n' | sed -e 's|^P/sources/|sources/|' -e 's|\\|/|g' | tr '[:upper:]' '[:lower:]')

check() { # $1 = "sources/<token>"
  local low="${1,,}" p
  p="$ROOT/${low//^sources\//}" ; p="$ROOT/$low"
  [ -e "$p" ] && return 0
  [ -e "$p.md" ] && return 0
  if grep -qxF "$low" <<<"$allfiles" || grep -qxF "$low.md" <<<"$allfiles"; then return 0; fi
  if grep -qE "^${low}(/|\.)" <<<"$allfiles"; then return 0; fi
  # shorthand: allow up to 3 inserted segments between slug and tail
  if [[ "$low" =~ ^sources/([^/]+)/(.+)$ ]]; then
    local slug="${BASH_REMATCH[1]}" tail="${BASH_REMATCH[2]}"
    tail="${tail//\\/\\\\}"; tail="${tail//./\\.}"
    if grep -qE "^sources/${slug}/([^/]+/){0,3}${tail}(\.md)?(/.*)?$" <<<"$allfiles"; then return 0; fi
  fi
  return 1
}

missing=0; checked=0
for f in SKILL.md INDEX.md README.md; do
  [ -f "$ROOT/$f" ] || continue
  while IFS= read -r m; do
    token="${m%%)}"
    token="${token%%\`}"
    [ -z "$token" ] && continue
    case "$token" in *[<>…]*|*.interface-design*) continue;; esac
    checked=$((checked+1))
    if ! check "sources/$token"; then
      echo "MISSING: $f -> sources/$token"; missing=$((missing+1))
    fi
  done < <(grep -oE "\b(${slug_pat})(/[A-Za-z0-9_.\-*{}[]]+)+|/?\b" "$ROOT/$f" | sed 's/[),;]*$//' | sort -u)
done

echo "Checked $checked source path references."
if [ "$missing" -gt 0 ]; then echo "$missing missing references." >&2; exit 1; fi
echo "All references OK."
