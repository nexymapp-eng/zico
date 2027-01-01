/* Stage 5: Missing and duplicate data fixes in docs/lessons.js,
   preserving exact zXList array lengths and nulling changed audio slots
   in both us & uk inside docs/snd-*.js (logged to docs/audio_todo.json).
   Does NOT modify b2u7l1 (proposal only in DRAFT_REVIEW.md) and does NOT
   modify l4[1] beyond a1u1, a1u2, and explicitly specified a2u5l1. */
'use strict';

const assert = require('assert');
const { loadLessons, saveLessons, zXList, invalidateAudioKeys } = require('./audio-utils');

const units = loadLessons();
const byId = new Map();
for (const u of units) {
  for (const l of (u.lessons || [])) {
    byId.set(l.id, { unitId: u.id, lesson: l });
  }
}

const audioChanges = [];

function get(id) {
  const entry = byId.get(id);
  assert(entry, `Missing lesson ${id}`);
  return entry;
}

function l4IndexInX(l, slotIdx) {
  const L = l.layers;
  const l2Len = (L.l2 || []).filter(f => f && f.t).length;
  const l3Len = (L.l3 || []).reduce((acc, w) => acc + (w.uses || []).filter(u => u && u.p).length, 0);
  return l2Len + l3Len + slotIdx;
}

/* ---------- 1. Add missing layers.l5 for b1u10l1..l5 ---------- */
const l5Additions = [
  ['b1u10l1', { sit: 'طيارتك اتلغت وانت في المطار واضطريت تحجز رحلة تانية. قول لصاحبك إيه اللي حصل.', hint: 'My flight ... so I ...' }],
  ['b1u10l2', { sit: 'انت قاعد مستني عند البوابة في المطار بقالك ساعتين ولسه الطيارة ما طلعتش. احكي لصاحبك.', hint: "I've been waiting ..." }],
  ['b1u10l3', { sit: 'شنطتك ما نزلتش على السير وعايز تسأل موظف المطار تبلّغ فين.', hint: 'Excuse me, where ...' }],
  ['b1u10l4', { sit: 'وصلت الأوتيل بالليل والريسيبشن بيقولك مفيش حجز باسمك. احكي اللي حصل.', hint: 'The hotel had no ...' }],
  ['b1u10l5', { sit: 'بعد ما رحلتك اتلغت، شركة الطيران حجزتلك على الرحلة اللي بعدها. طمّن صاحبك.', hint: 'Luckily, the airline ...' }]
];

for (const [id, l5] of l5Additions) {
  const { lesson: l } = get(id);
  assert(!l.layers.l5 || !l.layers.l5.sit, `${id} already has l5`);
  l.layers.l5 = l5;
}
console.log('Added layers.l5: 5/5 (b1u10l1..l5)');

/* ---------- 2. Fix 6 l2 items duplicating target sentence ---------- */
const l2Fixes = [
  ['b1u4l3', 2, 'It seems to me that people learn faster when they enjoy it.', { t: 'It seems to me that speaking every day helps a lot.', n: 'تطبيق التركيب على الممارسة اليومية' }],
  ['b1u4l4', 2, 'You have a point, but I still think practice matters more.', { t: 'You have a point, but I still think we should start early.', n: 'موافقة جزئية مع رأي مختلف في التوقيت' }],
  ['b1u4l5', 2, "I'd say it depends on how much time you have.", { t: "I'd say it depends on what you need most right now.", n: 'المعتمد عليه الأولوية مش الوقت' }],
  ['b1u5l4', 2, "Let's agree to disagree and move on.", { t: "Let's agree to disagree on this point for now.", n: 'تأجيل الخلاف في نقطة معينة' }],
  ['b1u6l4', 2, "It's not a big deal, but it's really annoying.", { t: "It's not a big deal, but it wastes a lot of time.", n: 'توضيح سبب الإزعاج إنه بيضيّع وقت' }],
  ['b1u10l4', 0, 'The hotel had no record of my booking.', { t: 'The airline had no record of my payment.', n: 'تطبيق التركيب مع شركة الطيران والدفع' }]
];

for (const [id, idx, expectedOld, next] of l2Fixes) {
  const { unitId, lesson: l } = get(id);
  const beforeX = zXList(l);
  assert.strictEqual(l.layers.l2[idx].t, expectedOld, `${id} l2[${idx}] mismatch`);
  assert.strictEqual(beforeX[idx], expectedOld, `${id} zXList[${idx}] mismatch`);
  l.layers.l2[idx] = next;
  assert.strictEqual(zXList(l).length, beforeX.length, `${id} zXList length changed`);
  audioChanges.push({ unitId, lessonId: id, kind: 'x', index: idx, text: next.t, reason: `Stage 5: replaced duplicate l2[${idx}] variation` });
}
console.log('Fixed l2 duplicates: 6/6');

/* ---------- 3. Fix a2u5l1 l4[1].t ---------- */
{
  const { unitId, lesson: l } = get('a2u5l1');
  const beforeX = zXList(l);
  const idx = l4IndexInX(l, 1);
  assert.strictEqual(l.layers.l4[1].sit, 'بتدور على شنطة لأختك.');
  assert.strictEqual(l.layers.l4[1].t, "I'm looking for a jacket for my brother.");
  assert.strictEqual(beforeX[idx], l.layers.l4[1].t);
  l.layers.l4[1].t = "I'm looking for a bag for my sister.";
  assert.strictEqual(zXList(l).length, beforeX.length);
  audioChanges.push({ unitId, lessonId: 'a2u5l1', kind: 'x', index: idx, text: l.layers.l4[1].t, reason: 'Stage 5: aligned a2u5l1 l4[1].t with situation' });
  console.log(`Fixed a2u5l1 l4[1].t (x[${idx}])`);
}

/* ---------- 4. Fix a1u1l1 ts.transfer.sit (model unchanged, no audio change) ---------- */
{
  const { lesson: l } = get('a1u1l1');
  assert.strictEqual(l.layers.ts.transfer.sit, 'وصلت البيت ومعاك صاحبك، وبتعرّفه على أهلك. ابدأ بنفسك.');
  l.layers.ts.transfer.sit = 'قابلت زميلة جديدة في الشغل لأول مرة. عرّف نفسك لها.';
  console.log('Fixed a1u1l1 ts.transfer.sit (no audio change)');
}

/* ---------- 5. Fix l4[1] for first two units ONLY (a1u1 & a1u2) ---------- */
const l4UnitFixes = [
  ['a1u1l1', { c: 'الشغل', sit: 'أول يوم في الشغل، وعايز تعرّف نفسك باسم عمر وسط الفريق.', t: "Hi, I'm Omar." }],
  ['a1u1l2', { c: 'الشغل', sit: 'أول يوم شغل، المدير عرّفك على زميلة اسمها سارة. رحّب بيها باسمها.', t: 'Nice to meet you, Sara.' }],
  ['a1u1l3', { c: 'الجيم', sit: 'شفت صاحبك عمر وانت داخل الجيم. اسأله عن حاله باسمه.', t: "How's it going, Omar?" }],
  ['a1u1l4', { c: 'الجامعة', sit: 'صاحبك سألك بعد المحاضرة عن حالك. رد بـ fine بدل good.', t: "I'm fine, thanks." }],
  ['a1u1l5', { c: 'الشغل', sit: 'آخر يوم الخميس، وهتشوف زميلك يوم الاتنين الجاي. ودّعه.', t: 'See you on Monday.' }],
  ['a1u2l1', { c: 'الجامعة', sit: 'في تعريف نفسك لمجموعة جديدة، قول إن عندك اتنين وعشرين سنة.', t: "I'm twenty-two years old." }],
  ['a1u2l2', { c: 'الكورس', sit: 'أول حصة في الكورس، قول إنك من القاهرة مش مصر عمومًا.', t: "I'm from Cairo." }],
  ['a1u2l3', { c: 'الكورس', sit: 'المدرّس طلب منك تقول إنك ساكن في القاهرة.', t: 'I live in Cairo.' }],
  ['a1u2l4', { c: 'الجامعة', sit: 'صاحبك سألك بتشتغل فين. قول إنك بتشتغل في بنك.', t: 'I work in a bank.' }],
  ['a1u2l5', { c: 'العيلة', sit: 'قريبك سألك بتدرس فين. قول إنك طالب في جامعة القاهرة.', t: "I'm a student at Cairo University." }]
];

for (const [id, next] of l4UnitFixes) {
  const { unitId, lesson: l } = get(id);
  const beforeX = zXList(l);
  const idx = l4IndexInX(l, 1);
  assert.strictEqual(l.layers.l4[1].t, l.layers.l4[0].t, `${id} l4[1] not identical to l4[0]`);
  assert.strictEqual(beforeX[idx], l.layers.l4[1].t, `${id} zXList[${idx}] mismatch`);
  l.layers.l4[1] = next;
  assert.strictEqual(zXList(l).length, beforeX.length, `${id} zXList length changed`);
  audioChanges.push({ unitId, lessonId: id, kind: 'x', index: idx, text: next.t, reason: 'Stage 5: varied l4[1] for first two units sample (a1u1-a1u2)' });
}
console.log('Fixed l4[1] for a1u1 & a1u2: 10/10');

saveLessons(units);
const recorded = invalidateAudioKeys(audioChanges);
console.log(`SUCCESS: docs/lessons.js saved; invalidated ${recorded.length} audio keys (us & uk) in docs/snd-*.js and logged to docs/audio_todo.json:`);
for (const r of recorded) {
  console.log(`  - ${r.lesson} ${r.key}: ${r.text}`);
}
