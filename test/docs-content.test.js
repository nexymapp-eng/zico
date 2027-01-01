/* Baseline and integrity checks for the Zico app under docs/.
   Pure Node.js (zero dependencies).
   Run with: node test/docs-content.test.js */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');
const LESSONS_PATH = path.join(DOCS, 'lessons.js');
const INDEX_PATH = path.join(DOCS, 'index.html');

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function zXList(l) {
  const L = (l && l.layers) || {};
  const o = [];
  (L.l2 || []).forEach(f => { if (f && f.t) o.push(f.t); });
  (L.l3 || []).forEach(w => (w.uses || []).forEach(u => { if (u && u.p) o.push(u.p); }));
  (L.l4 || []).forEach(s => { if (s && s.t) o.push(s.t); });
  if (L.ts && L.ts.transfer && L.ts.transfer.model) o.push(L.ts.transfer.model);
  if (l && l.rp && l.rp.en) o.push(l.rp.en);
  return o;
}

const lessonsRaw = fs.readFileSync(LESSONS_PATH, 'utf8');
const indexRaw = fs.readFileSync(INDEX_PATH, 'utf8');

const sandbox = { window: {} };
vm.runInNewContext(lessonsRaw, sandbox);
const units = sandbox.window.SENT_UNITS;
if (!Array.isArray(units)) {
  throw new Error('window.SENT_UNITS is not an array');
}

const allLessons = [];
for (const u of units) {
  for (const l of (u.lessons || [])) {
    allLessons.push({ unitId: u.id, lesson: l });
  }
}

const results = [];
function report(name, issues, note) {
  results.push({ name, issues, note });
  const status = issues.length === 0 ? 'PASS' : 'FAIL';
  console.log(`${status} ${name} (${issues.length} issue${issues.length === 1 ? '' : 's'})${note ? ' - ' + note : ''}`);
  for (const it of issues.slice(0, 12)) {
    console.log('     - ' + it);
  }
  if (issues.length > 12) {
    console.log(`     ... and ${issues.length - 12} more`);
  }
}

/* 1. fixed_options_order: inspect the 4 lesson/reading rendering sites in docs/index.html */
let totalQuestions = 0;
let aZeroCount = 0;
for (const { lesson: l } of allLessons) {
  const L = l.layers || {};
  if (l.kind === 'read' && Array.isArray(l.qs)) {
    for (const q of l.qs) {
      if (q && Array.isArray(q.opts)) { totalQuestions++; if (q.a === 0) aZeroCount++; }
    }
  }
  if (L.l3q && Array.isArray(L.l3q.opts)) { totalQuestions++; if (L.l3q.a === 0) aZeroCount++; }
  if (L.ts && L.ts.direct && Array.isArray(L.ts.direct.opts)) { totalQuestions++; if (L.ts.direct.a === 0) aZeroCount++; }
  if (L.ts && L.ts.vocab && Array.isArray(L.ts.vocab.opts)) { totalQuestions++; if (L.ts.vocab.a === 0) aZeroCount++; }
}

const fixedOrderIssues = [];
function sliceFn(src, marker) {
  const start = src.indexOf(marker);
  if (start < 0) return '';
  return src.slice(start, start + 6500);
}
const readQBlock = sliceFn(indexRaw, 'function zReadQuestions(el)');
const wordsBlock = sliceFn(indexRaw, 'function zStWords(el)');
const testBlock = sliceFn(indexRaw, 'function zStTest(el)');
const p1Start = testBlock.indexOf('const p1=');
const p2Start = testBlock.indexOf('const p2=');
const p3Start = testBlock.indexOf('const p3=');
const p1Block = p1Start >= 0 && p2Start > p1Start ? testBlock.slice(p1Start, p2Start) : '';
const p3Block = p3Start >= 0 ? testBlock.slice(p3Start) : '';

if (!readQBlock.includes('zShuffleOpts(') || readQBlock.includes('${q.opts.map(')) {
  if (!readQBlock.includes('zShuffleOpts(')) {
    fixedOrderIssues.push('zReadQuestions (#zrq) renders q.opts without zShuffleOpts()');
  }
}
if (!wordsBlock.includes('zShuffleOpts(') || wordsBlock.includes('${q.opts.map(')) {
  fixedOrderIssues.push('zStWords (#zwq) renders q.opts without zShuffleOpts()');
}
if (!p1Block.includes('zShuffleOpts(') || p1Block.includes('t.direct.opts.map(')) {
  fixedOrderIssues.push('zStTest p1 direct (#zt1o) renders t.direct.opts without zShuffleOpts()');
}
if (!p3Block.includes('zShuffleOpts(') || p3Block.includes('t.vocab.opts.map(')) {
  fixedOrderIssues.push('zStTest p3 vocab (#zt3o) renders t.vocab.opts without zShuffleOpts()');
}
report(
  'fixed_options_order',
  fixedOrderIssues,
  `data diagnostic: ${aZeroCount}/${totalQuestions} questions have a === 0`
);

/* 2. dlg_first_z_equals_target */
const dlgIssues = [];
for (const { lesson: l } of allLessons) {
  if (l.kind === 'read') continue;
  const firstZ = Array.isArray(l.dlg) ? l.dlg.find(x => Array.isArray(x) && x[0] === 'z') : null;
  if (firstZ && norm(firstZ[1]) === norm(l.s)) {
    dlgIssues.push(`${l.id}: "${firstZ[1]}"`);
  }
}
report('dlg_first_z_equals_target', dlgIssues);

/* 3. l2_matches_target */
const l2Issues = [];
for (const { lesson: l } of allLessons) {
  if (l.kind === 'read') continue;
  const l2 = (l.layers && l.layers.l2) || [];
  l2.forEach((item, i) => {
    if (item && norm(item.t) === norm(l.s)) {
      l2Issues.push(`${l.id} l2[${i}]: "${item.t}"`);
    }
  });
}
report('l2_matches_target', l2Issues);

/* 4. l4_identical_pair */
const l4Issues = [];
const l4ByLv = {};
for (const { lesson: l } of allLessons) {
  if (l.kind === 'read') continue;
  const l4 = (l.layers && l.layers.l4) || [];
  if (l4.length >= 2 && norm(l4[0].t) === norm(l4[1].t)) {
    l4Issues.push(`${l.id}: "${l4[0].t}"`);
    const lv = (l.lv || l.id.slice(0, 2)).toUpperCase();
    l4ByLv[lv] = (l4ByLv[lv] || 0) + 1;
  }
}
report('l4_identical_pair', l4Issues, JSON.stringify(l4ByLv));

/* 5. l5_missing */
const l5Issues = [];
for (const { lesson: l } of allLessons) {
  if (l.kind === 'read') continue;
  if (!l.layers || !l.layers.l5 || !l.layers.l5.sit) {
    l5Issues.push(l.id);
  }
}
report('l5_missing', l5Issues);

/* 6. duplicate_target_sentence */
const targetMap = new Map();
for (const { lesson: l } of allLessons) {
  if (l.kind === 'read') continue;
  const k = norm(l.s);
  if (!targetMap.has(k)) targetMap.set(k, []);
  targetMap.get(k).push(l.id);
}
const dupIssues = [];
for (const [k, ids] of targetMap.entries()) {
  if (ids.length > 1) dupIssues.push(`${ids.join(', ')}: "${k}"`);
}
report('duplicate_target_sentence', dupIssues);

/* 7. gloss_not_in_passage (case-insensitive) */
const glossIssues = [];
for (const { lesson: l } of allLessons) {
  if (l.kind !== 'read') continue;
  const pLow = String(l.passage || '').toLowerCase();
  for (const g of (l.gloss || [])) {
    if (!pLow.includes(String(g.w || '').toLowerCase())) {
      glossIssues.push(`${l.id}: "${g.w}"`);
    }
  }
}
report('gloss_not_in_passage', glossIssues);

/* 8. lessons_roundtrip */
const roundtripIssues = [];
const roundtrip = 'window.SENT_UNITS=' + JSON.stringify(units) + ';\n';
if (roundtrip !== lessonsRaw) {
  roundtripIssues.push('docs/lessons.js does not match "window.SENT_UNITS=" + JSON.stringify(units) + ";\\n" byte-for-byte');
}
report('lessons_roundtrip', roundtripIssues, `${Buffer.byteLength(lessonsRaw)} bytes`);

/* 9. audio_index_alignment */
const audioIssues = [];
const sndCache = new Map();
for (const u of units) {
  const sndPath = path.join(DOCS, `snd-${u.id}.js`);
  if (!fs.existsSync(sndPath)) {
    audioIssues.push(`missing file docs/snd-${u.id}.js`);
    continue;
  }
  const sb = { window: {} };
  vm.runInNewContext(fs.readFileSync(sndPath, 'utf8'), sb);
  sndCache.set(u.id, sb.window.SND || {});
}

let checkedAudioLessons = 0;
for (const { unitId, lesson: l } of allLessons) {
  const snd = sndCache.get(unitId);
  if (!snd) continue;
  checkedAudioLessons++;
  for (const acc of ['us', 'uk']) {
    const entry = snd[acc] && snd[acc][l.id];
    if (!entry) {
      audioIssues.push(`${l.id} (${acc}): missing audio entry in snd-${unitId}.js`);
      continue;
    }
    if (l.kind === 'read') continue;
    const chLen = (l.ch || []).length;
    const xLen = zXList(l).length;
    const cArr = Array.isArray(entry.c) ? entry.c : [];
    const xArr = Array.isArray(entry.x) ? entry.x : [];
    if (cArr.length !== chLen) {
      audioIssues.push(`${l.id} (${acc}): c.length=${cArr.length} !== ch.length=${chLen}`);
    }
    if (xArr.length !== xLen) {
      audioIssues.push(`${l.id} (${acc}): x.length=${xArr.length} !== zXList.length=${xLen}`);
    }
  }
}
report('audio_index_alignment', audioIssues, `${checkedAudioLessons}/${allLessons.length} lessons across ${units.length} units`);

const failedChecks = results.filter(r => r.issues.length > 0).length;
console.log(`\nSummary: ${results.length - failedChecks}/${results.length} checks passed, ${failedChecks} failed.`);
process.exit(failedChecks > 0 ? 1 : 0);
