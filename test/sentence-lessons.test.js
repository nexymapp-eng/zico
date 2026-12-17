/* Proof for issue #7: the lesson record, the validator, the ten steps and the recall check.
   Run with: node test/sentence-lessons.test.js   (exit code 0 = every case passed) */
'use strict';
var M = require('../sentence-lessons.js');

var passed = 0, failed = 0, lines = [];
function test(name, fn) {
  try { fn(); passed++; lines.push('ok   ' + name); }
  catch (e) { failed++; lines.push('FAIL ' + name + '\n       ' + (e && e.message ? e.message : e)); }
}
function eq(a, b, msg) {
  var A = JSON.stringify(a), B = JSON.stringify(b);
  if (A !== B) throw new Error((msg || 'not equal') + ': got ' + A + ' expected ' + B);
}
function ok(v, msg) { if (!v) throw new Error(msg || 'expected truthy'); }
function codes(res) { return res.errors.map(function (e) { return e.code; }); }
function has(res, code) { if (codes(res).indexOf(code) < 0) throw new Error('missing error ' + code + ', got ' + JSON.stringify(codes(res))); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }

/* one clean lesson, the shape issue #7 asks for */
function lesson(over) {
  var l = {
    id: 'A1-U01-L01',
    target_sentence: 'Could I have some water, please?',
    meaning_ar: 'ممكن أشرب شوية مية، لو سمحت؟',
    context: 'مطعم صغير، طالب مية من الجرسون.',
    chunks: [
      { text: 'Could I have', ar: 'ممكن آخد', role: 'طلب مهذّب' },
      { text: 'some water', ar: 'شوية مية', role: 'الحاجة المطلوبة' },
      { text: 'please', ar: 'لو سمحت', role: 'تأدّب' }
    ],
    structure_note: 'Could I have + الحاجة + please: طلب مهذّب.',
    reference_audio: { accent: 'en-US', speed: 1, file: null },
    pronunciation_notes: ['could I تطلع زي كلمة واحدة'],
    variation_slot: 'some water',
    variations: [
      { text: 'Could I have some tea, please?', ar: 'ممكن آخد شاي؟' },
      { text: 'Could I have some bread, please?', ar: 'ممكن آخد عيش؟' }
    ],
    practice_dialogue: { situation_ar: 'انت في مطعم وعايز حاجة تشرب.' },
    recall_test: 'اكتب الجملة اللي بتطلب بيها حاجة تشربها بلطف.',
    progress: { listening: 0, meaning: 0, imitation: 0, production: 0, transfer: 0, retention: 0 }
  };
  if (over) Object.keys(over).forEach(function (k) { l[k] = over[k]; });
  return l;
}

/* ---------- the model is usable ---------- */
test('a clean lesson validates', function () {
  var r = M.validateLesson(lesson());
  eq(r.errors, [], 'unexpected errors');
  ok(r.ok);
});
test('the ten steps are fixed and in order', function () {
  eq(M.STEPS.map(function (s) { return s.n; }), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  eq(M.STEPS.map(function (s) { return s.key; }),
    ['listen', 'chunks', 'structure', 'chunk_audio', 'echo', 'shadowing', 'record', 'variations', 'dialogue', 'recall']);
});
test('the six progress dimensions are the ones issue #14 stores', function () {
  eq(M.PROGRESS_KEYS, ['listening', 'meaning', 'imitation', 'production', 'transfer', 'retention']);
});

/* ---------- rules that must reject ---------- */
test('E_ID: a malformed lesson id is rejected', function () {
  has(M.validateLesson(lesson({ id: 'a1u1l1' })), 'E_ID');
});
test('E_TARGET: no target sentence is rejected', function () {
  has(M.validateLesson(lesson({ target_sentence: '' })), 'E_TARGET');
});
test('E_MEANING: no Arabic meaning is rejected', function () {
  has(M.validateLesson(lesson({ meaning_ar: '  ' })), 'E_MEANING');
});
test('E_CONTEXT: no context is rejected', function () {
  has(M.validateLesson(lesson({ context: '' })), 'E_CONTEXT');
});
test('E_STRUCTURE: no structure note is rejected', function () {
  has(M.validateLesson(lesson({ structure_note: '' })), 'E_STRUCTURE');
});
test('E_CHUNKS: an empty chunk list is rejected', function () {
  has(M.validateLesson(lesson({ chunks: [] })), 'E_CHUNKS');
});
test('E_CHUNK_TEXT / E_CHUNK_AR / E_CHUNK_ROLE: a half-filled chunk is rejected', function () {
  var l = lesson();
  l.chunks[1] = { text: 'some water' };
  var r = M.validateLesson(l);
  has(r, 'E_CHUNK_AR'); has(r, 'E_CHUNK_ROLE');
});
test('E_CHUNK_JOIN: chunks that do not rebuild the sentence are rejected', function () {
  var l = lesson();
  l.chunks[2] = { text: 'thanks', ar: 'شكراً', role: 'تأدّب' };
  has(M.validateLesson(l), 'E_CHUNK_JOIN');
});
test('E_CHUNK_JOIN tolerates punctuation and case only', function () {
  var l = lesson();
  l.target_sentence = 'could i have some water please';
  eq(M.validateLesson(l).errors, []);
});
test('E_VARIATION_TARGET: a variation that repeats the target is rejected', function () {
  var l = lesson();
  l.variations.push({ text: 'Could I have some water, please?', ar: 'نفس الجملة' });
  has(M.validateLesson(l), 'E_VARIATION_TARGET');
});
test('E_VARIATION_SHAPE: a variation without text is rejected', function () {
  var l = lesson();
  l.variations.push({ ar: 'من غير إنجليزي' });
  has(M.validateLesson(l), 'E_VARIATION_SHAPE');
});
test('E_RECALL_ANSWER: a recall prompt holding the target is rejected', function () {
  has(M.validateLesson(lesson({ recall_test: 'اكتب: Could I have some water, please?' })), 'E_RECALL_ANSWER');
});
test('E_RECALL_ANSWER: a recall prompt holding a chunk is rejected', function () {
  has(M.validateLesson(lesson({ recall_test: 'كمّل: some water ...' })), 'E_RECALL_ANSWER');
});
test('E_ACCENT: an accent that is not en-US or en-GB is rejected', function () {
  var l = lesson(); l.reference_audio = { accent: 'en-AU', speed: 1, file: null };
  has(M.validateLesson(l), 'E_ACCENT');
});
test('E_SPEED: a silly speed is rejected', function () {
  var l = lesson(); l.reference_audio = { accent: 'en-US', speed: 4, file: null };
  has(M.validateLesson(l), 'E_SPEED');
});
test('E_AUDIO_FILE: a non-null, non-string file is rejected', function () {
  var l = lesson(); l.reference_audio = { accent: 'en-US', speed: 1, file: 42 };
  has(M.validateLesson(l), 'E_AUDIO_FILE');
});
test('E_SLOT: no variation slot is rejected', function () {
  has(M.validateLesson(lesson({ variation_slot: '' })), 'E_SLOT');
});
test('E_DIALOGUE: no practice situation is rejected', function () {
  has(M.validateLesson(lesson({ practice_dialogue: {} })), 'E_DIALOGUE');
});
test('E_PROGRESS_KEY: a missing progress dimension is rejected', function () {
  var p = { listening: 0, meaning: 0, imitation: 0, production: 0, transfer: 0 };
  has(M.validateLesson(lesson({ progress: p })), 'E_PROGRESS_KEY');
});
test('E_PROGRESS_EXTRA: an unknown progress dimension is rejected', function () {
  var p = { listening: 0, meaning: 0, imitation: 0, production: 0, transfer: 0, retention: 0, score: 90 };
  has(M.validateLesson(lesson({ progress: p })), 'E_PROGRESS_EXTRA');
});

/* ---------- sets ---------- */
function set(over) {
  var s = { level: 'A1', review_status: 'draft: needs teacher review', lessons: [lesson()] };
  if (over) Object.keys(over).forEach(function (k) { s[k] = over[k]; });
  return s;
}
test('a clean set validates', function () {
  eq(M.validateSet(set()).errors, []);
});
test('E_SET_LEVEL: an unknown level is rejected', function () {
  has(M.validateSet(set({ level: 'C1' })), 'E_SET_LEVEL');
});
test('E_SET_REVIEW: a set with no review status is rejected', function () {
  has(M.validateSet(set({ review_status: '' })), 'E_SET_REVIEW');
});
test('E_SET_LESSONS: an empty set is rejected', function () {
  has(M.validateSet(set({ lessons: [] })), 'E_SET_LESSONS');
});
test('E_DUP_TARGET: the same target twice in one set is rejected', function () {
  var s = set();
  var second = lesson({ id: 'A1-U01-L02' });
  s.lessons.push(second);
  has(M.validateSet(s), 'E_DUP_TARGET');
});
test('E_DUP_ID: the same id twice in one set is rejected', function () {
  var s = set();
  var second = lesson({ target_sentence: 'I would like a coffee, please.', chunks: [
    { text: 'I would like', ar: 'أنا عايز', role: 'طلب' },
    { text: 'a coffee', ar: 'قهوة', role: 'الحاجة' },
    { text: 'please', ar: 'لو سمحت', role: 'تأدّب' }
  ] });
  s.lessons.push(second);
  var r = M.validateSet(s);
  has(r, 'E_DUP_ID');
});
test('a bad lesson inside a set is reported with its index', function () {
  var s = set();
  s.lessons.push(lesson({ id: 'nope', target_sentence: 'Something else entirely.' }));
  var r = M.validateSet(s);
  ok(r.errors.some(function (e) { return /^lessons\[1\]/.test(e.field); }), 'field should name lessons[1]');
});

/* ---------- the ten steps carry what their screens need ---------- */
test('buildSteps returns ten steps for a three-chunk lesson', function () {
  var steps = M.buildSteps(lesson());
  eq(steps.length, 10);
  eq(steps.map(function (s) { return s.key; }),
    ['listen', 'chunks', 'structure', 'chunk_audio', 'echo', 'shadowing', 'record', 'variations', 'dialogue', 'recall']);
});
test('step 1 hides nothing but the text it must not show yet', function () {
  var s = M.buildSteps(lesson())[0];
  eq(s.sentence, 'Could I have some water, please?');
  eq(s.audio.accent, 'en-US');
});
test('step 5 builds up chunk by chunk', function () {
  var s = M.buildSteps(lesson())[4];
  eq(s.build_up, ['Could I have', 'Could I have some water', 'Could I have some water, please?']);
});
test('step 8 carries the slot and the variations', function () {
  var s = M.buildSteps(lesson())[7];
  eq(s.slot, 'some water');
  eq(s.variations.length, 2);
});
test('step 9 carries the situation in Arabic', function () {
  var s = M.buildSteps(lesson())[8];
  eq(s.situation_ar, 'انت في مطعم وعايز حاجة تشرب.');
});
test('buildSteps refuses a lesson with no chunks', function () {
  eq(M.buildSteps({}), []);
});

/* ---------- recall ---------- */
test('checkRecall: the same sentence in another case and punctuation is exact', function () {
  var r = M.checkRecall(lesson(), 'could i have some water please');
  eq(r.result, 'exact');
  eq(r.missing_chunks, []);
});
test('checkRecall: the right words plus an extra word is close', function () {
  var r = M.checkRecall(lesson(), 'Could I have some cold water, please?');
  eq(r.result, 'close');
  eq(r.missing_chunks, []);
  eq(r.extra_words, ['cold']);
});
test('checkRecall: half the sentence is different and names the missing chunk', function () {
  var r = M.checkRecall(lesson(), 'Could I have');
  eq(r.result, 'different');
  eq(r.missing_chunks, ['some water', 'please']);
  eq(r.missing_words, ['some', 'water', 'please']);
});
test('checkRecall never returns a percentage or a score', function () {
  var r = M.checkRecall(lesson(), 'Could I have some water');
  var keys = Object.keys(r).sort();
  eq(keys, ['extra_words', 'missing_chunks', 'missing_words', 'result']);
  ok(['exact', 'close', 'different'].indexOf(r.result) >= 0);
});

/* ---------- the sample content passes the same validator ---------- */
var fs = require('fs'), path = require('path');
['a1', 'a2'].forEach(function (f) {
  var file = path.join(__dirname, '..', 'lessons', 'sentences', f + '.json');
  if (!fs.existsSync(file)) return;
  test('sample set ' + f + '.json validates', function () {
    var set = JSON.parse(fs.readFileSync(file, 'utf8'));
    var r = M.validateSet(set);
    eq(r.errors, [], 'errors in ' + f + '.json');
    eq(set.review_status.indexOf('needs teacher review') >= 0, true, 'review_status must ask for teacher review');
  });
  test('sample set ' + f + '.json keeps every audio file empty for now', function () {
    var set = JSON.parse(fs.readFileSync(file, 'utf8'));
    set.lessons.forEach(function (l) { eq(l.reference_audio.file, null, l.id + ' should have no audio file yet'); });
  });
});

/* ---------- report ---------- */
console.log(lines.join('\n'));
console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
