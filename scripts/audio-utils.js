/* Shared Node.js helpers for safely updating docs/lessons.js,
   invalidating corresponding keys in docs/snd-*.js without changing
   array lengths or order, and recording items in docs/audio_todo.json. */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');
const LESSONS_PATH = path.join(DOCS, 'lessons.js');
const TODO_PATH = path.join(DOCS, 'audio_todo.json');
const SND_PREFIX = 'window.SND=window.SND||{};Object.assign(window.SND,';
const SND_SUFFIX = ');';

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

function loadLessons() {
  const raw = fs.readFileSync(LESSONS_PATH, 'utf8');
  const sb = { window: {} };
  vm.runInNewContext(raw, sb);
  if (!Array.isArray(sb.window.SENT_UNITS)) {
    throw new Error('window.SENT_UNITS is not an array');
  }
  return sb.window.SENT_UNITS;
}

function saveLessons(units) {
  const out = 'window.SENT_UNITS=' + JSON.stringify(units) + ';\n';
  const check = { window: {} };
  vm.runInNewContext(out, check);
  if (!Array.isArray(check.window.SENT_UNITS) || check.window.SENT_UNITS.length !== units.length) {
    throw new Error('Lessons serialization verification failed');
  }
  fs.writeFileSync(LESSONS_PATH, out, 'utf8');
}

function loadAudioTodo() {
  if (!fs.existsSync(TODO_PATH)) return [];
  return JSON.parse(fs.readFileSync(TODO_PATH, 'utf8'));
}

function saveAudioTodo(items) {
  fs.writeFileSync(TODO_PATH, JSON.stringify(items, null, 2) + '\n', 'utf8');
}

function parseSndFile(unitId) {
  const sndPath = path.join(DOCS, `snd-${unitId}.js`);
  const raw = fs.readFileSync(sndPath, 'utf8');
  const trimmed = raw.trimEnd();
  if (!trimmed.startsWith(SND_PREFIX) || !trimmed.endsWith(SND_SUFFIX)) {
    throw new Error(`Unexpected wrapper in docs/snd-${unitId}.js`);
  }
  const trailing = raw.slice(trimmed.length);
  const jsonText = trimmed.slice(SND_PREFIX.length, -SND_SUFFIX.length);
  const data = JSON.parse(jsonText);
  return { sndPath, data, trailing };
}

function invalidateAudioKeys(changes) {
  if (!Array.isArray(changes) || changes.length === 0) return [];
  const byUnit = new Map();
  for (const ch of changes) {
    if (!byUnit.has(ch.unitId)) byUnit.set(ch.unitId, []);
    byUnit.get(ch.unitId).push(ch);
  }

  const todo = loadAudioTodo();
  const recorded = [];

  for (const [unitId, unitChanges] of byUnit.entries()) {
    const { sndPath, data, trailing } = parseSndFile(unitId);
    const origLengths = {};
    for (const acc of ['us', 'uk']) {
      if (!data[acc]) throw new Error(`Missing accent "${acc}" in snd-${unitId}.js`);
      origLengths[acc] = {};
      for (const lid of Object.keys(data[acc])) {
        const e = data[acc][lid];
        origLengths[acc][lid] = {
          c: Array.isArray(e.c) ? e.c.length : undefined,
          x: Array.isArray(e.x) ? e.x.length : undefined
        };
      }
    }

    for (const ch of unitChanges) {
      const { lessonId, kind, index, text, reason } = ch;
      let keyLabel;
      for (const acc of ['us', 'uk']) {
        const entry = data[acc][lessonId];
        if (!entry) throw new Error(`Missing lesson ${lessonId} (${acc}) in snd-${unitId}.js`);
        if (kind === 's') {
          entry.s = null;
          keyLabel = 's';
        } else if (kind === 'c') {
          if (!Array.isArray(entry.c) || index < 0 || index >= entry.c.length) {
            throw new Error(`Invalid c[${index}] for ${lessonId} (${acc}) in snd-${unitId}.js`);
          }
          entry.c[index] = null;
          keyLabel = `c[${index}]`;
        } else if (kind === 'x') {
          if (!Array.isArray(entry.x) || index < 0 || index >= entry.x.length) {
            throw new Error(`Invalid x[${index}] for ${lessonId} (${acc}) in snd-${unitId}.js`);
          }
          entry.x[index] = null;
          keyLabel = `x[${index}]`;
        } else {
          throw new Error(`Unknown audio kind: ${kind}`);
        }
      }

      const item = {
        lesson: lessonId,
        key: keyLabel,
        text,
        accents: ['us', 'uk'],
        reason
      };
      const existingIdx = todo.findIndex(t => t.lesson === lessonId && t.key === keyLabel);
      if (existingIdx >= 0) todo[existingIdx] = item;
      else todo.push(item);
      recorded.push(item);
    }

    const out = SND_PREFIX + JSON.stringify(data) + SND_SUFFIX + trailing;
    const sb = { window: {} };
    vm.runInNewContext(out, sb);
    for (const acc of ['us', 'uk']) {
      for (const lid of Object.keys(origLengths[acc])) {
        const e = sb.window.SND[acc][lid];
        const orig = origLengths[acc][lid];
        const cLen = Array.isArray(e.c) ? e.c.length : undefined;
        const xLen = Array.isArray(e.x) ? e.x.length : undefined;
        if (cLen !== orig.c || xLen !== orig.x) {
          throw new Error(`Array length changed for ${lid} (${acc}) in snd-${unitId}.js`);
        }
      }
    }
    fs.writeFileSync(sndPath, out, 'utf8');
  }

  saveAudioTodo(todo);
  return recorded;
}

module.exports = {
  ROOT,
  DOCS,
  LESSONS_PATH,
  TODO_PATH,
  zXList,
  loadLessons,
  saveLessons,
  loadAudioTodo,
  saveAudioTodo,
  invalidateAudioKeys
};
