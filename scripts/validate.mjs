#!/usr/bin/env node
/**
 * validate.mjs — strict structural and reference validator for Design Master.
 *
 * Checks:
 *  1. graph.json parses cleanly and satisfies schema invariants.
 *  2. Every owner_source+owner, secondary_pool, support, domain_skills, and
 *     fallback path in graph.json resolves strictly under sources/.
 *  3. Every orchestrator_docs entry exists and SKILL.md version matches graph.json.
 *  4. Every route in graph.json (R0..R34) appears in SKILL.md and INDEX.md.
 *  5. Every explicit `sources/...` path and local markdown image in core docs exists.
 *  6. Root LICENSE and per-collection LICENSE* files exist.
 */

import { checkRoutes } from './route-check.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SOURCES = path.join(ROOT, 'sources');

const errors = [];
let checks = 0;

function fail(msg) {
  errors.push(msg);
}

function assertExists(relFromRoot, label) {
  checks++;
  const clean = relFromRoot.split('#')[0].replace(/\/$/, '');
  if (path.isAbsolute(clean) || clean.split(/[\\/]/).includes('..')) {
    fail(label + ': invalid relative path ' + clean);
    return false;
  }
  const full = path.join(ROOT, clean);
  if (fs.existsSync(full)) return true;
  if (fs.existsSync(full + '.md')) return true;
  if (fs.existsSync(path.join(full, 'SKILL.md'))) return true;
  fail(`${label}: missing path "${relFromRoot}"`);
  return false;
}

function assertSourceRef(relFromSources, label) {
  if (typeof relFromSources !== 'string' || !relFromSources.trim() ||
      path.isAbsolute(relFromSources) || relFromSources.split(/[\\/]/).includes('..')) {
    fail(label + ': invalid source reference');
    return false;
  }
  if (relFromSources.includes('*') || relFromSources.includes('{')) {
    // Validate directory prefix before glob/brace
    const prefix = relFromSources.split(/[*{}]/)[0].replace(/\/$/, '');
    return assertExists(path.join('sources', prefix), label);
  }
  return assertExists(path.join('sources', relFromSources), label);
}

// 1. Parse graph.json
const graphPath = path.join(ROOT, 'graph.json');
if (!fs.existsSync(graphPath)) {
  console.error('FATAL: graph.json not found');
  process.exit(2);
}

let graph;
try {
  graph = JSON.parse(fs.readFileSync(graphPath, 'utf8'));
} catch (err) {
  console.error('FATAL: graph.json invalid JSON:', err.message);
  process.exit(2);
}

// 2. Validate orchestrator_docs & version sync
for (const doc of graph.orchestrator_docs || []) {
  assertExists(doc, 'graph.orchestrator_docs');
}

const skillMd = fs.readFileSync(path.join(ROOT, 'SKILL.md'), 'utf8');
const verMatch = skillMd.match(/^\s*version:\s*([0-9]+\.[0-9]+\.[0-9]+(?:-alpha\.\d+)?)/m);
checks++;
if (!verMatch) {
  fail('SKILL.md: missing frontmatter version');
} else if (verMatch[1] !== graph.orchestrator_version) {
  fail(`Version mismatch: SKILL.md (${verMatch[1]}) !== graph.json (${graph.orchestrator_version})`);
}

// 3. Validate stages (1..7)
const stageKeys = Object.keys(graph.stages || {});
if (stageKeys.join(',') !== '1,2,3,4,5,6,7') {
  fail(`graph.stages: expected 7 stages, got ${stageKeys.length}`);
}
for (const [id, st] of Object.entries(graph.stages || {})) {
  checks++;
  if (!st.owner || !st.owner_source || !st.artifact || !st.name) fail('Incomplete stage '+id);
  if (st.owner_source && st.owner_source !== 'see routes') {
    assertSourceRef(`${st.owner_source}/${st.owner}`, `graph.stages.${id}.owner`);
  }
  if(st.static) assertSourceRef(st.static.owner, 'static stage '+id);
  for (const sec of st.secondary_pool || []) {
    assertSourceRef(sec, `graph.stages.${id}.secondary_pool`);
  }
}

// 4. Validate routes (R0..R34) and cross-check SKILL.md + INDEX.md
const indexMd = fs.readFileSync(path.join(ROOT, 'INDEX.md'), 'utf8');
for(const issue of checkRoutes(graph,JSON.parse(fs.readFileSync(path.join(ROOT,'tests/routes.json'),'utf8')))) fail(issue);
const routeIds = Object.keys(graph.routes || {});
for (const [id, r] of Object.entries(graph.routes || {})) {
  checks++;
  if (!/^R(0|[1-9]\d*)$/.test(id) || !r.owner || !r.name || !r.kind ||
      typeof r.full_cycle !== 'boolean' || (id !== 'R0' && !r.owner_source)) fail('Incomplete route '+id);
  for (const field of ['cues','checks']) {
    checks++;
    const values=r[field];
    if (!Array.isArray(values) || !values.length || values.some(x=>typeof x!=='string' || !x.trim()) ||
        new Set(values).size!==values.length) fail(id+' invalid '+field);
  }
  if (r.kind==='pipeline' && Number(id.slice(1))>=22 && (!r.artifact || r.checks?.length<3))
    fail(id+' needs output and three acceptance checks');
  if (r.owner_source) {
    const owner = (r.owner_source+'/'+r.owner).split('#')[0];
    const entry = /\.(md|py)$/.test(owner) ? owner : owner+'/SKILL.md';
    checks++;
    if (!fs.existsSync(path.join(SOURCES,entry))) fail(id+' missing owner entry '+entry);
    assertSourceRef(`${r.owner_source}/${r.owner}`, `graph.routes.${id}.owner`);
  }
  for (const sup of r.support || []) {
    assertSourceRef(sup, `graph.routes.${id}.support`);
  }
  if (r.domain_skills) {
    for (const [k, v] of Object.entries(r.domain_skills)) {
      assertSourceRef(v, `graph.routes.${id}.domain_skills.${k}`);
    }
  }
  if (r.compose_with) {
    for (const target of r.compose_with) {
      checks++;
      if (id===target || !Object.hasOwn(graph.routes,target)) {
        fail(`graph.routes.${id}.compose_with: unknown route "${target}"`);
      }
    }
  }

  // Ensure route is documented in SKILL.md and INDEX.md
  const routeRx = new RegExp(`\\b${id}\\b`);
  checks++;
  if (!routeRx.test(skillMd)) fail(`SKILL.md: missing route ${id}`);
  checks++;
  if (!routeRx.test(indexMd)) fail(`INDEX.md: missing route ${id}`);
}

for (const [key,s] of Object.entries(graph.specialists || {})) {
  assertSourceRef(s.file,'specialist '+key);
  checks++;
  if (!s.file.endsWith('/'+key+'/SKILL.md') || !s.cues?.length) fail('Malformed specialist '+key);
}

// 5. Validate fallbacks
for (const [domain, chain] of Object.entries(graph.fallbacks || {})) {
  if (!Array.isArray(chain)) continue;
  for (const ref of chain) {
    assertSourceRef(ref, `graph.fallbacks.${domain}`);
  }
}

// 6. Validate explicit sources/... references and local markdown images in docs
const docFiles = [
  'SKILL.md',
  'README.md',
  'README.ru.md',
  'orchestrator/field-guide.md',
  'orchestrator/protocol.md',
  'docs/toolkit.md',
  'docs/studio.md',
  'docs/mcp.md',
  'docs/brief-eval.md',
  'docs/release-3.9.0.md',
  'docs/release-4.0.0.md',
  'docs/sources-3.7.md',
  'docs/verification.md',
  'INDEX.md',
  'ORCHESTRATOR-CHANGELOG.md',
  'tests/briefs.md',
  'orchestrator/decision-and-modes.md',
  'orchestrator/stages-playbook.md',
  'orchestrator/review-and-council.md',
];

const srcRefRx = /sources\/[A-Za-z0-9_.\-/]+/g;
const imgRefRx = /!\[[^\]]*\]\(([^)]+)\)/g;

for (const relDoc of docFiles) {
  const fullDoc = path.join(ROOT, relDoc);
  if (!fs.existsSync(fullDoc)) {
    fail(`Missing expected doc file: ${relDoc}`);
    continue;
  }
  const text = fs.readFileSync(fullDoc, 'utf8');

  if (['README.md','README.ru.md','INDEX.md'].includes(relDoc) && !text.includes('v'+graph.orchestrator_version))
    fail(relDoc+' stale version');
  for (const m of text.matchAll(srcRefRx)) {
    const ref = m[0].replace(/[.,;:)\]`'"]+$/, '');
    if (ref.includes('*') || ref.includes('<') || ref.includes('…') || ref === 'sources/') continue;
    assertExists(ref, `${relDoc} ref`);
  }

  for (const m of text.matchAll(imgRefRx)) {
    const target = m[1].trim();
    if (/^https?:\/\//i.test(target)) continue;
    assertExists(target, `${relDoc} image`);
  }
}

// 7. License hygiene: root LICENSE + every collection in sources/
assertExists('LICENSE', 'root LICENSE');
const collections = fs
  .readdirSync(SOURCES, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const lock = fs.readFileSync(path.join(ROOT,'SOURCES.lock.md'),'utf8');
const pinned = [...lock.matchAll(/^\|\s*\d+\s*\|\s*`([^`]+)`/gm)].map(m=>m[1]);
for (const slug of pinned) if (!collections.includes(slug)) fail('Stale source pin '+slug);
for (const col of collections) {
  checks++;
  if (pinned.filter(s=>s===col).length!==1) fail('Expected one pin for '+col);
  checks++;
  const colDir = path.join(SOURCES, col);
  const entries = fs.readdirSync(colDir);
  const hasTopLicense = entries.some((e) => /^licen[sc]e/i.test(e));
  if (!hasTopLicense) {
    // Check one level deeper (e.g. anthropics-skills/skills/*/LICENSE.txt)
    let foundNested = false;
    const stack = [colDir];
    while (stack.length && !foundNested) {
      const cur = stack.pop();
      for (const e of fs.readdirSync(cur, { withFileTypes: true })) {
        if (e.isFile() && /^licen[sc]e/i.test(e.name)) {
          foundNested = true;
          break;
        }
        if (e.isDirectory()) stack.push(path.join(cur, e.name));
      }
    }
    if (!foundNested) {
      fail(`sources/${col}: no LICENSE file found`);
    }
  }
}

console.log(
  `Validated ${checks} checks across graph.json (${routeIds.length} routes, ${stageKeys.length} stages), ${docFiles.length} docs, and ${collections.length} collections.`
);

if (errors.length > 0) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}

const suite=spawnSync(process.execPath,['--test','tests/dm.test.mjs','tests/context.test.mjs','tests/production.test.mjs','tests/constraints.test.mjs','tests/scope.test.mjs','tests/mcp.test.mjs','tests/brief-eval.test.mjs','tests/updates.test.mjs','tests/release360.test.mjs','tests/release370.test.mjs','tests/release380.test.mjs','tests/release390.test.mjs','tests/studio.test.mjs','tests/creative.test.mjs','tests/study.test.mjs','tests/stable.test.mjs','tests/lab.test.mjs'],{cwd:ROOT,stdio:'inherit'});
if (suite.error) throw suite.error;
if (suite.status!==0) process.exit(1);
console.log('ALL CHECKS PASSED.');
