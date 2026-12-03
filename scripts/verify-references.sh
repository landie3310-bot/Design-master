#!/usr/bin/env bash
# verify-references.sh — delegates to the strict cross-platform validator (scripts/validate.mjs).
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
exec node "$ROOT/scripts/validate.mjs"
