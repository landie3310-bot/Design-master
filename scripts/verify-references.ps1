# verify-references.ps1 — delegates to the strict cross-platform validator (scripts/validate.mjs).
$ErrorActionPreference = 'Stop'
$root = if ($PSScriptRoot) { Split-Path -Parent $PSScriptRoot } else { (Get-Location).Path }
$script = Join-Path $root 'scripts\validate.mjs'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error 'Node.js is required to run scripts/validate.mjs'
}
& node $script
exit $LASTEXITCODE
