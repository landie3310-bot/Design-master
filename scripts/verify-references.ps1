# verify-references.ps1 — checks that every source path named in SKILL.md,
# INDEX.md and README.md exists under sources/. See SOURCES.lock.md → "How to update".
param([string]$Root = '')
$ErrorActionPreference = 'Stop'
if (-not $Root) {
    if ($PSScriptRoot) { $Root = Split-Path -Parent $PSScriptRoot } else { $Root = (Get-Location).Path }
}
$srcRoot = Join-Path $root 'sources'
if (-not (Test-Path $srcRoot)) { Write-Error "sources/ not found under $root" }

$slugs = Get-ChildItem $srcRoot -Directory | Select-Object -ExpandProperty Name
if (-not $slugs) { Write-Error 'no collections under sources/' }
$slugPattern = ($slugs | ForEach-Object { [regex]::Escape($_) }) -join '|'

# index of all files under sources/ (relative, lowercased, forward slashes) for prefix checks
$allFiles = Get-ChildItem $srcRoot -Recurse -File | ForEach-Object {
    ('sources/' + $_.FullName.Substring($srcRoot.Length + 1)).Replace('\', '/').ToLowerInvariant()
}

$filesToCheck = @('SKILL.md', 'INDEX.md', 'README.md', 'graph.json', 'tests/briefs.md', 'ORCHESTRATOR-CHANGELOG.md')
$missing = @{}
$checked = 0

function Test-SourcePath([string]$rel) {
    $cands = @($rel, ($rel -replace '/$', ''))
    foreach ($c in $cands) {
        $p = Join-Path $root ($c -replace '/', '\')
        if (Test-Path $p) { return $true }
        if (Test-Path ($p + '.md')) { return $true }
    }
    $low = $rel.ToLowerInvariant().TrimEnd('/')
    foreach ($f in $allFiles) {
        if ($f -eq $low -or $f -eq ($low + '.md') -or $f.StartsWith($low + '/') -or $f.StartsWith($low + '.')) { return $true }
    }
    # shorthand resolution: the reference may omit intermediate segments that the
    # collection's layout inserts (skills/, .claude/, plugins/, codex mirrors, ...).
    # Try up to three wildcard segments between the slug and the referenced tail.
    if ($low -match '^sources/([^/]+)/(.+)$') {
        $slug = [regex]::Escape($Matches[1]); $tail = [regex]::Escape($Matches[2])
        $rx = [regex]('(?i)^sources/' + $slug + '/([^/]+/){0,3}' + $tail + '(\.md)?(/.*)?$')
        foreach ($f in $allFiles) { if ($rx.IsMatch($f)) { return $true } }
    }
    return $false
}

foreach ($name in $filesToCheck) {
    $path = Join-Path $root $name
    if (-not (Test-Path $path)) { Write-Warning "skip: $name not found"; continue }
    $text = Get-Content $path -Raw -Encoding UTF8
    # a slug preceded by a dot is a runtime project path (e.g. .interface-design/system.md), not a library path
    $rx = [regex]"(?<![\w/\-.])(?<slug>$slugPattern)(?<rest>(?:/[A-Za-z0-9_\-\.\*\{\}\[\]]+)+|/)?"
    foreach ($m in $rx.Matches($text)) {
        $token = $m.Value.TrimEnd('/')
        if (-not $token) { continue }
        if ($token -match '[<>…]') { continue }
        $checked++
        if (-not (Test-SourcePath ('sources/' + $token))) {
            if (-not $missing.ContainsKey($name)) { $missing[$name] = @() }
            if ($missing[$name] -notcontains $token) { $missing[$name] += $token }
        }
    }
}

Write-Host "Checked $checked source path references across $($filesToCheck.Count) files."
if ($missing.Count -gt 0) {
    Write-Host 'MISSING REFERENCES:' -ForegroundColor Red
    foreach ($k in $missing.Keys) { $missing[$k] | ForEach-Object { Write-Host "  $k -> sources/$_" } }
    exit 1
} else {
    Write-Host 'All references OK.' -ForegroundColor Green
}
