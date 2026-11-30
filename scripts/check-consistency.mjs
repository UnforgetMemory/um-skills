#!/usr/bin/env node
// Rule-repo consistency checks: links, anchors, tables, fences, stale words,
// version triple, token ledger, tree invariants, deploy-copy drift.
// No dependencies. Requires Node >= 20.11 (import.meta.dirname).
// Run: node scripts/check-consistency.mjs  (exit 0 = all checks passed)
import { readFileSync, existsSync, readdirSync, lstatSync } from 'node:fs';
import { join, resolve, dirname, relative, extname } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const SKILL = join(ROOT, 'skills', 'um');
const REFS = join(SKILL, 'references');
const SKIP_DIRS = ['.git', 'node_modules', 'docs/archive', '.um.agents'];

const L0 = [
  'base-constraints.md', 'prohibitions.md', 'capability-discovery.md',
  'context-adaptation.md', 'decision-panel.md', 'subagent-orchestration.md', 'project-memory.md',
];
const UMCCOMMIT_SET = [
  'skills/um/SKILL.md', 'skills/um/references/base-constraints.md', 'skills/um/references/prohibitions.md',
  'skills/um/references/capability-discovery.md', 'skills/um/references/changelog.md',
  'skills/um/references/conventional-commits.md', 'skills/um/references/version-detection.md',
];

// Historical or explicitly-prohibiting mentions are expected.
// Historical records (ADRs, changelog) and the evidence table are expected to name retired artifacts.
const STALE_SKIP_PATH = [/^docs\/adr\//, /^CHANGELOG\.md$/];
const STALE_ALLOW = [
  { file: 'capability-discovery.md', pattern: /adapters\/|environment-routing/ },
  { file: 'version-tag.md', pattern: /\+HHMM/ },
  { file: 'ARCHITECTURE.md', pattern: /adapters\/|interrupt_agent|外部适配/ },
  { file: 'README.md', pattern: /删除|归档/ },
  { file: 'README.en.md', pattern: /removed|archived|delete/i },
];
const STALE = [
  ['platform adapter dir', /adapters\//],
  ['legacy env routing', /environment-routing/],
  ['legacy layer name', /L3 环境/],
  ['legacy layer count', /四层架构/],
  ['platform tool name', /\btodo_write\b|\binterrupt_agent\b|\bsubagent\/workflow\b/],
  ['legacy term', /环境命令|环境工具|文件工具|交互工具/],
  ['contradictory confirm rule', /面板是唯一|唯一且必须的确认通道/],
  ['legacy memory file', /environment\.local/],
  ['adapter wording', /external adapter layer/],
];

const results = [];
const fail = (name, msg) => results.push({ ok: false, name, msg });
const pass = (name, msg = '') => results.push({ ok: true, name, msg });
const safeRead = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : null);

function walk(dir, out = [], rootDir = dir) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    const relPath = relative(rootDir, p).split('\\').join('/');
    if (SKIP_DIRS.includes(relPath) || entry === '.git' || entry === 'node_modules') continue;
    const st = lstatSync(p);
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) walk(p, out, rootDir);
    else out.push(p);
  }
  return out;
}

const mdFiles = walk(ROOT).filter((f) => extname(f) === '.md');
const criticalDirs = [SKILL, REFS, join(SKILL, 'professions')];
if (criticalDirs.some((d) => !existsSync(d))) {
  console.error(`[FAIL] inputs (missing skill dirs: ${criticalDirs.filter((d) => !existsSync(d)).map((d) => relative(ROOT, d)).join(', ')})`);
  process.exit(1);
}
const rel = (p) => relative(ROOT, p).split('\\').join('/');
const chars = (p) => (safeRead(p) ?? '').replace(/\r\n/g, '\n').length;

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[\u{1F000}-\u{1FAFF}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`/g, '')
    .replace(/[*_~]{1,3}/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-');
}

function headingsOf(file) {
  const text = readFileSync(file, 'utf8');
  return [...text.matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => slugify(m[1].trim()));
}

// 1. relative links + anchors
const linkProblems = [];
let linkCount = 0;
for (const file of mdFiles) {
  const text = readFileSync(file, 'utf8')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\n]*`/g, '');
  for (const m of text.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
    const target = m[1];
    if (/^(https?:|mailto:)/.test(target)) continue;
    linkCount++;
    const [pathPart, anchor] = target.split('#');
    const file_ = pathPart ? resolve(dirname(file), pathPart) : file;
    if (pathPart && !existsSync(file_)) { linkProblems.push(`${rel(file)} -> ${target} (missing file)`); continue; }
    if (anchor && extname(file_) === '.md') {
      const ids = headingsOf(file_);
      if (!ids.includes(anchor)) linkProblems.push(`${rel(file)} -> ${target} (anchor not found)`);
    }
  }
}
linkProblems.length ? fail('links', linkProblems.slice(0, 20).join('\n  ')) : pass('links', `${linkCount} relative links`);

// 2. tables outside fences (escaped pipes ignored)
const tableProblems = [];
const fences = [];
for (const file of mdFiles) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  let inFence = false;
  let prevCols = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*(?:[-*+]\s+)?```/.test(line)) { inFence = !inFence; continue; }
    if (inFence) continue;
    if (/^\s*\|/.test(line)) {
      const cols = line.replace(/\\\|/g, '~').replace(/\|\s*$/, '').split('|').length;
      if (prevCols === -1) prevCols = cols;
      else if (cols !== prevCols) tableProblems.push(`${rel(file)}:${i + 1} (${cols} vs ${prevCols})`);
    } else prevCols = -1;
  }
  const count = readFileSync(file, 'utf8').match(/^\s*(?:[-*+]\s+)?```/gm)?.length ?? 0;
  if (count % 2 !== 0) fences.push(`${rel(file)} (${count})`);
}
tableProblems.length ? fail('tables', tableProblems.slice(0, 20).join('\n  ')) : pass('tables');
fences.length ? fail('fences', fences.join(', ')) : pass('fences');

// 3. stale wording
const staleHits = [];
for (const file of mdFiles) {
  if (STALE_SKIP_PATH.some((re) => re.test(rel(file)))) continue;
  const name = file.split(/[\\/]/).pop();
  const allow = STALE_ALLOW.filter((a) => a.file === name);
  readFileSync(file, 'utf8').split(/\r?\n/).forEach((line, i) => {
    for (const [label, re] of STALE) {
      if (!re.test(line)) continue;
      if (allow.some((a) => a.pattern.test(line))) continue;
      staleHits.push(`${rel(file)}:${i + 1} [${label}] ${line.trim().slice(0, 100)}`);
    }
  });
}
staleHits.length ? fail('stale wording', staleHits.slice(0, 20).join('\n  ')) : pass('stale wording');

// 4. required inputs + version triple
const VERSION_FILE = join(ROOT, 'VERSION');
const CHANGELOG_FILE = join(ROOT, 'CHANGELOG.md');
const INDEX_FILE = join(ROOT, '.um.agents/constraints/hardcode-index.md');
const ARCH_FILE = join(ROOT, 'ARCHITECTURE.md');
const missingInputs = [VERSION_FILE, CHANGELOG_FILE, INDEX_FILE, ARCH_FILE].filter((p) => !existsSync(p));
missingInputs.length
  ? fail('inputs', `missing: ${missingInputs.map(rel).join(', ')}`)
  : pass('inputs');
const version = (safeRead(VERSION_FILE) ?? '').trim();
const changelogTop = (safeRead(CHANGELOG_FILE) ?? '').match(/^## \[(\d+\.\d+\.\d+)\]/m)?.[1];
const indexVersion = (safeRead(INDEX_FILE) ?? '').match(/\|\s*技能库版本\s*\|\s*([\d.]+)\s*\|/)?.[1];
const badgeVersions = ['README.md', 'README.en.md']
  .map((f) => (safeRead(join(ROOT, f)) ?? '').match(/badge\/version-(\d+\.\d+\.\d+)/)?.[1])
  .filter(Boolean);
const versionSurfaces = [version, changelogTop, indexVersion, ...badgeVersions];
if (version && versionSurfaces.every((v) => v === version)) pass('version surfaces', `${version} (${versionSurfaces.length} surfaces)`);
else fail('version surfaces', `VERSION=${version} CHANGELOG=${changelogTop} index=${indexVersion} badges=${badgeVersions.join('/') || 'none'}`);

// 5. token ledger vs measured
const l0Total = L0.reduce((n, f) => n + chars(join(REFS, f)), 0);
const capChars = chars(join(REFS, 'capability-discovery.md'));
const l2Files = readdirSync(REFS).filter((f) => f.endsWith('.md') && !L0.includes(f));
const l2Sizes = l2Files.map((f) => chars(join(REFS, f)));
const l2Min = Math.min(...l2Sizes);
const l2Max = Math.max(...l2Sizes);
const l2Avg = Math.round(l2Sizes.reduce((a, b) => a + b, 0) / l2Sizes.length);
const skillChars = chars(join(SKILL, 'SKILL.md'));
const professionFiles = readdirSync(join(SKILL, 'professions')).filter((f) => f.endsWith('.md'));
const profSizes = professionFiles.map((f) => chars(join(SKILL, 'professions', f)));
const umcommitChars = UMCCOMMIT_SET.reduce((n, f) => n + chars(join(ROOT, f)), 0);

const arch = safeRead(ARCH_FILE) ?? '';
const ledger = (label) => {
  const line = arch.split(/\r?\n/).find((l) => l.startsWith('|') && l.includes(label));
  return line ? line.split('|')[2]?.trim() : undefined;
};
const num = (s) => Number(String(s).replace(/[^\d]/g, ''));
const ledgerProblems = [];
if (!arch) ledgerProblems.push('ARCHITECTURE.md missing or unreadable');
const checkLedger = (label, expected) => {
  const cell = ledger(label);
  if (!cell) return ledgerProblems.push(`${label}: row not found`);
  const got = num(cell);
  if (got !== expected) ledgerProblems.push(`${label}: ledger ${cell} != measured ${expected}`);
};
checkLedger('L0 基础约束', l0Total);
checkLedger('能力自探测', capChars);
checkLedger('典型 umcommit 全流程', umcommitChars);
const l2Cell = ledger('单个 L2 reference') ?? '';
const l2Nums = [...l2Cell.matchAll(/(\d[\d,]*)/g)].map((m) => num(m[1]));
if (l2Nums[0] !== l2Min || l2Nums[1] !== l2Max || l2Nums[2] !== l2Avg) {
  ledgerProblems.push(`单个 L2 reference: ledger ${l2Cell} != ${l2Min}–${l2Max}（平均 ${l2Avg}）`);
}
const skillCell = ledger('单个 SKILL.md') ?? '';
const skillNums = [...skillCell.matchAll(/(\d[\d,]*)/g)].map((m) => num(m[1]));
if (skillNums[0] !== Math.min(skillChars, ...profSizes) || skillNums[1] !== Math.max(skillChars, ...profSizes)) {
  ledgerProblems.push(`单个 SKILL.md: ledger ${skillCell} != ${Math.min(skillChars, ...profSizes)}–${Math.max(skillChars, ...profSizes)}`);
}
ledgerProblems.length ? fail('token ledger', ledgerProblems.join('\n  ')) : pass('token ledger');

// 6. tree invariants
const skillFiles = walk(SKILL).length;
const invariantProblems = [];
if (skillFiles !== 42) invariantProblems.push(`skills/um files=${skillFiles} (expect 42)`);
if (readdirSync(REFS).filter((f) => f.endsWith('.md')).length !== L0.length + l2Files.length) invariantProblems.push('references count mismatch');
if (L0.some((f) => !existsSync(join(REFS, f)))) invariantProblems.push('missing L0 file');
if (professionFiles.length !== 5) invariantProblems.push(`professions=${professionFiles.length} (expect 5)`);
invariantProblems.length ? fail('tree invariants', invariantProblems.join('\n  ')) : pass('tree invariants', `${skillFiles} files`);

// 7. deploy copy drift (optional)
const deploy = join(process.env.USERPROFILE ?? process.env.HOME ?? '', '.agents', 'skills', 'um');
if (existsSync(deploy)) {
  const drift = [];
  const norm = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
  const deployFiles = walk(deploy);
  for (const f of walk(SKILL)) {
    const r = relative(SKILL, f);
    const other = join(deploy, r);
    if (!existsSync(other)) drift.push(`missing in deploy: ${r}`);
    else if (norm(f) !== norm(other)) drift.push(`differs: ${r}`);
  }
  const srcSet = new Set(walk(SKILL).map((f) => relative(SKILL, f)));
  for (const f of deployFiles) { const r = relative(deploy, f); if (!srcSet.has(r)) drift.push(`extra in deploy: ${r}`); }
  drift.length ? fail('deploy copy', drift.slice(0, 10).join('\n  ')) : pass('deploy copy', `${deployFiles.length} files`);
} else pass('deploy copy', 'not installed, skipped');

// summary
const failed = results.filter((r) => !r.ok);
for (const r of results) {
  const mark = r.ok ? 'PASS' : 'FAIL';
  const detail = r.msg ? ` (${r.msg.split('\n')[0].slice(0, 160)})` : '';
  console.log(`[${mark}] ${r.name}${detail}`);
  if (!r.ok) console.log(r.msg.split('\n').map((l) => `       ${l}`).join('\n'));
}
console.log(`\ntoken chars: L0=${l0Total} capability=${capChars} L2=${l2Min}-${l2Max}/avg ${l2Avg} umcommit=${umcommitChars} total=${mdFiles.reduce((n, f) => n + chars(f), 0)}`);
console.log(failed.length ? `\n${failed.length} check(s) failed` : '\nall checks passed');
process.exit(failed.length ? 1 : 0);
