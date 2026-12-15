#!/usr/bin/env node
/**
 * prune-sources.mjs — reproducibly strips non-skill bloat, duplicate per-agent
 * mirrors, upstream test suites, demo videos/galleries, and non-design skills
 * from sources/ while keeping every skill, reference, data file, script, and
 * LICENSE intact.
 *
 * Usage:
 *   node scripts/prune-sources.mjs --dry-run
 *   node scripts/prune-sources.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SOURCES = path.join(ROOT, 'sources');
const DRY_RUN = process.argv.includes('--dry-run');

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

function sizeOf(target) {
  if (!fs.existsSync(target)) return { bytes: 0, files: 0 };
  const st = fs.lstatSync(target);
  if (!st.isDirectory()) return { bytes: st.size, files: 1 };
  const files = walkFiles(target);
  return {
    bytes: files.reduce((s, f) => s + fs.lstatSync(f).size, 0),
    files: files.length,
  };
}

let removedBytes = 0;
let removedFiles = 0;

function removeTarget(relPath) {
  const full = path.join(SOURCES, relPath);
  if (!fs.existsSync(full)) return;
  const { bytes, files } = sizeOf(full);
  removedBytes += bytes;
  removedFiles += files;
  if (DRY_RUN) {
    console.log(`[dry-run] rm ${relPath} (${(bytes / 1048576).toFixed(2)} MB, ${files} files)`);
  } else {
    fs.rmSync(full, { recursive: true, force: true });
  }
}

function childrenIfPresent(slug) {
  const dir=path.join(SOURCES,slug);
  return fs.existsSync(dir) ? fs.readdirSync(dir) : [];
}

function keepOnlyChildren(colRel, keepSet) {
  const dir = path.join(SOURCES, colRel);
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir)) {
    if (!keepSet.has(entry)) {
      removeTarget(path.join(colRel, entry));
    }
  }
}

// 1. Global cleanup across every collection: upstream CI and test folders
for (const col of fs.readdirSync(SOURCES)) {
  const colPath = path.join(SOURCES, col);
  if (!fs.statSync(colPath).isDirectory()) continue;
  for (const junk of ['.github', 'tests', 'test']) {
    removeTarget(path.join(col, junk));
  }
}

// 2. impeccable: keep only .claude/ (the canonical skill + 47 playbooks) + docs/license
//    Drops Rust crates/ (18.5 MB), tests/ (16.7 MB), and 25+ duplicate agent mirrors (~55 MB).
keepOnlyChildren('impeccable', new Set(['.claude', 'LICENSE', 'README.md']));

// 3. world-class-web-design-os: keep .codex/ skills + docs/scripts/config + README demo webp
//    Drops experiments/ (10.4 MB), tests/ (20.6 MB), and MP4 videos in site/ (~8 MB).
keepOnlyChildren(
  'world-class-web-design-os',
  new Set(['.codex', 'docs', 'scripts', 'config', 'site', 'LICENSE', 'README.md', 'CODEX_HANDOFF.md'])
);
keepOnlyChildren('world-class-web-design-os/site', new Set(['assets']));
keepOnlyChildren('world-class-web-design-os/site/assets', new Set(['web-design-os-demo.webp']));

// 4. diagram-design: drop docs/ (16.1 MB GIFs/galleries); keep skills/, scripts/, assets/, commands/, prompts/
removeTarget('diagram-design/docs');

// 5. ui-ux-pro-max: drop cli/, stack/, screenshots/, projects/, gallery/, localized READMEs
for (const p of ['cli', 'stack', 'screenshots', 'projects', 'gallery']) {
  removeTarget(path.join('ui-ux-pro-max', p));
}
for (const entry of childrenIfPresent('ui-ux-pro-max')) {
  if (/^README\.[a-zA-Z-]+\.md$/.test(entry)) {
    removeTarget(path.join('ui-ux-pro-max', entry));
  }
}

// 6. wondelai-skills: keep only plugins/ux-design/ (all UX/design skills) + LICENSE/README
//    Drops plugins/wondelai-skills/ mirror (5.5 MB), non-design business books, and root duplicates.
keepOnlyChildren('wondelai-skills', new Set(['plugins', 'LICENSE', 'README.md']));
keepOnlyChildren('wondelai-skills/plugins', new Set(['ux-design']));

// 7. anthropics-skills: keep only design-relevant skills (+ licenses/README)
//    Drops docx, xlsx, pptx, pdf, claude-api, mcp-builder, academy-guide, internal-comms, etc.
keepOnlyChildren(
  'anthropics-skills/skills',
  new Set([
    'frontend-design',
    'canvas-design',
    'brand-guidelines',
    'theme-factory',
    'algorithmic-art',
    'web-artifacts-builder',
    'webapp-testing',
  ])
);
removeTarget('anthropics-skills/template');

// 8. hig-agent-skills: drop raw HTML scrape sources/ (2.5 MB) and docs/ (3.0 MB); keep SKILL.md + references/ + distilled/
removeTarget('hig-agent-skills/docs');
removeTarget('hig-agent-skills/sources');

// 9. global-design-skill: drop docs/ (1.85 MB), pic.png (1.42 MB), demo/
for (const p of ['docs', 'pic.png', 'demo']) {
  removeTarget(path.join('global-design-skill', p));
}

// 10. dashboard-design-skill: drop docs/ except docs/images/example-sales.jpg (used in README)
keepOnlyChildren('dashboard-design-skill/docs', new Set(['images']));
keepOnlyChildren('dashboard-design-skill/docs/images', new Set(['example-sales.jpg']));

// 11. ibelick-ui-skills: drop Astro marketing site (public/, most of src/, lockfile), keep skills/ + src/content/design-md/
for (const p of ['public', 'package-lock.json', 'migrations']) {
  removeTarget(path.join('ibelick-ui-skills', p));
}
keepOnlyChildren('ibelick-ui-skills/src', new Set(['content']));
keepOnlyChildren('ibelick-ui-skills/src/content', new Set(['design-md']));

// 12. oil-ui: drop demo assets/ (1.87 MB) and localized READMEs
removeTarget('oil-ui/assets');

// 13. platform-design-skills: drop copyrighted Apple_HIG.pdf (2.29 MB; all rules live in skills/)
removeTarget('platform-design-skills/Apple_HIG.pdf');

// 14. karthik-dataviz: drop DEVLOG/CHANGELOG/docs and duplicate */codex/ mirrors (graph.json routes to */claude/)
for (const p of ['DEVLOG.md', 'CHANGELOG.md', 'docs']) {
  removeTarget(path.join('karthik-dataviz', p));
}
for (const entry of childrenIfPresent('karthik-dataviz')) {
  const codexDir = path.join('karthik-dataviz', entry, 'codex');
  if (fs.existsSync(path.join(SOURCES, codexDir))) {
    removeTarget(codexDir);
  }
}

// 15. Reference-only adapters. Retain the licenses and relevant Markdown.
for (const slug of ['gsap-skills','threejs-skills','web-quality-skills']) {
  keepOnlyChildren(slug,new Set(['skills','LICENSE']));
  const dir=path.join(SOURCES,slug,'skills');
  if (slug==='web-quality-skills') keepOnlyChildren(path.join(slug,'skills'),new Set(['performance','core-web-vitals']));
  for(const file of walkFiles(dir)) if (!file.endsWith('.md')) removeTarget(path.relative(SOURCES,file));
}

const after = sizeOf(SOURCES);
console.log(
  `${DRY_RUN ? '[dry-run] Would remove' : 'Removed'}: ${(removedBytes / 1048576).toFixed(2)} MB (${removedFiles} files)`
);
console.log(
  `sources/ ${DRY_RUN ? 'current' : 'now'}: ${(after.bytes / 1048576).toFixed(2)} MB (${after.files} files)`
);
