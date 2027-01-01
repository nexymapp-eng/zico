/* Stage 4: Language, pronunciation (pr), translation/reading, and wording fixes
   in docs/lessons.js, plus exact nulling in docs/snd-*.js (us & uk) and logging
   to docs/audio_todo.json whenever spoken English text changes. */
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

function mustReplace(obj, field, from, to, id) {
  const cur = obj[field];
  assert.strictEqual(typeof cur, 'string', `${id}.${field} must be string`);
  assert(cur.includes(from), `${id}.${field} missing expected substring: ${JSON.stringify(from)}\n  actual: ${JSON.stringify(cur)}`);
  obj[field] = cur.replace(from, to);
}

function get(id) {
  const entry = byId.get(id);
  assert(entry, `Missing lesson ${id}`);
  return entry;
}

function findXIdx(l, targetText, id) {
  const list = zXList(l);
  const idx = list.indexOf(targetText);
  assert(idx >= 0, `${id}: text not found in zXList: ${JSON.stringify(targetText)}`);
  assert.strictEqual(list.indexOf(targetText, idx + 1), -1, `${id}: ambiguous duplicate text in zXList: ${JSON.stringify(targetText)}`);
  return idx;
}

/* ---------- 1. Pronunciation (pr, Arabic only - no audio invalidation) ---------- */
mustReplace(get('a1u1l3').lesson, 'pr', 'والنغمة بتطلع في الآخر.', 'والنغمة بتنزل في الآخر (لأنه سؤال Wh).', 'a1u1l3');
mustReplace(get('a1u4l5').lesson, 'pr', 'النغمة بتطلع في الآخر.', 'النغمة بتنزل في الآخر (لأنه سؤال Wh).', 'a1u4l5');
mustReplace(get('a1u6l4').lesson, 'pr', 'النغمة بتطلع في الآخر.', 'النغمة بتنزل في الآخر (لأنه سؤال Wh).', 'a1u6l4');
mustReplace(get('a1u9l1').lesson, 'pr', 'النغمة بتطلع في الآخر.', 'النغمة بتنزل في الآخر (لأنه سؤال Wh).', 'a1u9l1');
mustReplace(
  get('b1u10l4').lesson,
  'pr',
  'record هنا فعل مش اسم، وبتتقال /rɪˈkɔːd/ والنبر على cord.',
  'record هنا اسم مش فعل، وبتتقال /ˈrekərd/ والنبر على المقطع الأول rec.',
  'b1u10l4'
);
mustReplace(
  get('b1u3l1').lesson,
  'pr',
  'heard فيها الحرف h صامت /hɜːd/',
  'heard فيها الحرف h منطوق /hɜːrd/',
  'b1u3l1'
);
mustReplace(
  get('b1u2l2').lesson,
  'pr',
  'وused to بتتقال /ˈjuːst tə/ بحرف s صوته زي z.',
  'وused to بتتقال /ˈjuːst tə/ بحرف s مهموس (زي س مش ز).',
  'b1u2l2'
);
mustReplace(get('a2u10l3').lesson, 'pr', 'went بتتقال كلمة واحدة. ', '', 'a2u10l3');
mustReplace(
  get('b2u1l1').lesson,
  'pr',
  'still بتتقال /stɪl/ بحرف t خفيف.',
  'still بتتقال /stɪl/ وحرف t بعد s بيتنطق من غير نفخة هوا.',
  'b2u1l1'
);
console.log('PR fixes applied: 9/9');

/* ---------- 2. Translation & Reading ---------- */
{
  const { lesson: l } = get('b1u12l2');
  mustReplace(l, 'tr', 'خيّرني بجد وحسّن إحساسي.', 'ده فرّق معايا جدًا وحسّن مزاجي.', 'b1u12l2');
  assert.strictEqual(l.layers.ts.direct.opts[0], 'خيّرني بجد وحسّن إحساسي.');
  l.layers.ts.direct.opts[0] = 'ده فرّق معايا جدًا وحسّن مزاجي.';
}
{
  const { unitId, lesson: l } = get('b2u7l6');
  mustReplace(l, 'passage', "She said I'll revise it before Friday.", "I said I'd revise it before Friday.", 'b2u7l6');
  mustReplace(l, 'tr', 'قالت إني هعدّلها قبل الجمعة.', 'قلت إني هعدّلها قبل الجمعة.', 'b2u7l6');
  audioChanges.push({ unitId, lessonId: 'b2u7l6', kind: 's', text: l.passage, reason: 'Stage 4: fixed reported speech in passage' });
}
{
  const { unitId, lesson: l } = get('b2u11l6');
  mustReplace(l, 'passage', "a man said I'll sort it out this afternoon.", "a man said he'd sort it out this afternoon.", 'b2u11l6');
  mustReplace(l, 'tr', 'وواحد قال إني هحلها بعد الضهر.', 'وواحد قال إنه هيحلها بعد الضهر.', 'b2u11l6');
  audioChanges.push({ unitId, lessonId: 'b2u11l6', kind: 's', text: l.passage, reason: 'Stage 4: fixed reported speech in passage' });
}
{
  const { unitId, lesson: l } = get('b2u8l6');
  mustReplace(
    l,
    'passage',
    "On the one hand it's fast; on the other hand it's slow in the morning.",
    "On the one hand it's fast at night; on the other hand it's slow in the morning.",
    'b2u8l6'
  );
  mustReplace(
    l,
    'tr',
    'من ناحية هي سريعة؛ من الناحية التانية هي بطيئة الصبح.',
    'من ناحية هي سريعة بالليل؛ من الناحية التانية هي بطيئة الصبح.',
    'b2u8l6'
  );
  mustReplace(l, 'tr', 'إن الحجة دي ليها وشين.', 'إن الموضوع ده ليه وجهتين نظر.', 'b2u8l6');
  assert.strictEqual(l.gloss[0].w, 'two sides to this argument');
  assert.strictEqual(l.gloss[0].ar, 'الحجة دي ليها وشين');
  l.gloss[0].ar = 'الموضوع ده ليه وجهتين نظر';
  audioChanges.push({ unitId, lessonId: 'b2u8l6', kind: 's', text: l.passage, reason: 'Stage 4: clarified contrast in passage' });
}
{
  const { unitId, lesson: l } = get('b2u2l6');
  mustReplace(
    l,
    'passage',
    'Now he is on foot every day, and he feels the difference in a week or two.',
    'Now he walks every day, and he felt the difference within a week or two.',
    'b2u2l6'
  );
  mustReplace(l, 'tr', 'فيه طريق قصير على الرجل:', 'فيه طريق قصير مشي:', 'b2u2l6');
  mustReplace(
    l,
    'tr',
    'دلوقتي هو على الرجل كل يوم، وحاسس بالفرق في أسبوع أو اتنين.',
    'دلوقتي بيمشي كل يوم، وحس بالفرق في خلال أسبوع أو اتنين.',
    'b2u2l6'
  );
  assert.strictEqual(l.gloss[3].w, 'on foot');
  assert.strictEqual(l.gloss[3].ar, 'على الرجل');
  l.gloss[3].ar = 'مشي';
  audioChanges.push({ unitId, lessonId: 'b2u2l6', kind: 's', text: l.passage, reason: 'Stage 4: fixed natural phrasing and tense in passage' });
}
{
  const { lesson: l } = get('b2u4l6');
  mustReplace(l, 'tr', 'كنت متضايق شوية قبل ما أدخل.', 'كنت متوتر شوية قبل ما أدخل.', 'b2u4l6');
  assert.strictEqual(l.gloss[0].w, 'a little afraid');
  assert.strictEqual(l.gloss[0].ar, 'متضايق شوية');
  l.gloss[0].ar = 'متوتر شوية';
}
{
  const { lesson: l } = get('b2u6l6');
  mustReplace(l, 'tr', 'كنت متضايق شوية في الأول', 'كنت متوتر شوية في الأول', 'b2u6l6');
}
{
  const { lesson: l } = get('b2u10l6');
  mustReplace(l, 'tr', 'إنا اللي دافع', 'أنا اللي دافع', 'b2u10l6');
  mustReplace(l, 'tr', 'وعملنا وقت حلو.', 'وقضّينا وقت حلو.', 'b2u10l6');
  mustReplace(l.qs[2], 'why', 'إنهم عملوا وقت حلو', 'إنهم قضّوا وقت حلو', 'b2u10l6.qs[2]');
}
{
  const { lesson: l } = get('b2u8l1');
  mustReplace(l, 'tr', 'الحجة دي ليها وشين.', 'الموضوع ده ليه وجهتين نظر.', 'b2u8l1');
  assert.strictEqual(l.layers.ts.direct.opts[0], 'الحجة دي ليها وشين.');
  l.layers.ts.direct.opts[0] = 'الموضوع ده ليه وجهتين نظر.';
  assert.strictEqual(l.ch[1][1], 'وشين / رأيين');
  l.ch[1][1] = 'وجهتين نظر';
  assert.strictEqual(l.ch[2][1], 'للحجة دي');
  l.ch[2][1] = 'للموضوع ده';
  mustReplace(l, 'mn', 'الوشين أو الرأيين', 'وجهتين النظر أو الرأيين', 'b2u8l1');
  mustReplace(l, 'st', 'الوشين بتوع الحاجة', 'وجهتين النظر في الموضوع', 'b2u8l1');
}
{
  const { lesson: l } = get('b1u1l6');
  mustReplace(l.qs[1], 'why', 'He said he was working abroad now.', 'He told her he was working abroad now.', 'b1u1l6.qs[1]');
}
{
  const { lesson: l } = get('b1u10l6');
  mustReplace(l.qs[0], 'why', 'the screen said my flight was cancelled', 'they said my flight was cancelled', 'b1u10l6.qs[0]');
}
{
  const { lesson: l } = get('b1u4l6');
  assert.strictEqual(l.gloss[1].w, 'he is not sure about that');
  l.gloss[1].w = 'is not sure about that';
  assert(l.passage.toLowerCase().includes(l.gloss[1].w.toLowerCase()));
}
{
  const { lesson: l } = get('b2u1l6');
  assert.strictEqual(l.gloss[0].w, 'very quiet');
  l.gloss[0] = { w: 'evening hours are quiet', ar: 'ساعات الليل هادية' };
  assert(l.passage.toLowerCase().includes(l.gloss[0].w.toLowerCase()));
}
{
  const { lesson: l } = get('b1u9l6');
  mustReplace(
    l.qs[2],
    'why',
    'النص مش بيقوله صريح، بس خلص آخر جزء ونام بدري، يعني بقى جاهز للامتحان.',
    'النص مش بيقولها صريح، بس خلصت آخر جزء ونامت بدري، يعني بقت جاهزة للامتحان.',
    'b1u9l6.qs[2]'
  );
}
console.log('Translation & reading fixes applied: 14/14');

/* ---------- 3. Wording fixes (all lesson fields + exact audio invalidation) ---------- */
{
  const { unitId, lesson: l } = get('a2u5l3');
  const beforeX = zXList(l);
  assert.strictEqual(beforeX.length, 11, 'Expected a2u5l3 zXList length 11');
  assert.strictEqual(l.s, "I'd like to change this shirt because it's too small.");
  assert.strictEqual(l.ch[0][0], "I'd like to change");

  l.s = "I'd like to exchange this shirt because it's too small.";
  audioChanges.push({ unitId, lessonId: 'a2u5l3', kind: 's', text: l.s, reason: 'Stage 4: change -> exchange' });

  l.ch[0][0] = "I'd like to exchange";
  audioChanges.push({ unitId, lessonId: 'a2u5l3', kind: 'c', index: 0, text: l.ch[0][0], reason: 'Stage 4: change -> exchange' });

  mustReplace(l, 'mn', 'change هنا', 'exchange هنا', 'a2u5l3');
  l.pr = "النبر على exchange (المقطع الثاني change) و small. because بتتقال خفيفة.";
  l.pt.f = "I'd like to exchange this shirt";
  l.pt.ex = l.pt.ex.map(ex => {
    assert(ex.includes('to change '), `unexpected pt.ex: ${ex}`);
    return ex.replace('to change ', 'to exchange ');
  });
  l.rc.hint = "I'd like to exchange ...";
  l.rc.ans = "I'd like to exchange this shirt because it's too small.";

  const xUpdates = [
    [0, () => { assert.strictEqual(l.layers.l2[0].t, "I'd like to change this jacket because it's too big."); l.layers.l2[0].t = "I'd like to exchange this jacket because it's too big."; return l.layers.l2[0].t; }],
    [1, () => { assert.strictEqual(l.layers.l2[1].t, "I'd like to change this shirt because it's damaged."); l.layers.l2[1].t = "I'd like to exchange this shirt because it's damaged."; return l.layers.l2[1].t; }],
    [2, () => { assert.strictEqual(l.layers.l2[2].t, "I'd like to change this shirt."); l.layers.l2[2].t = "I'd like to exchange this shirt."; return l.layers.l2[2].t; }],
    [4, () => { assert.strictEqual(l.layers.l3[0].w, 'change'); assert.strictEqual(l.layers.l3[0].uses[0].p, "I'd like to change this shirt."); l.layers.l3[0].w = 'exchange'; l.layers.l3[0].uses[0].p = "I'd like to exchange this shirt."; return l.layers.l3[0].uses[0].p; }],
    [5, () => { assert.strictEqual(l.layers.l3[0].uses[1].p, 'I change my mind.'); l.layers.l3[0].uses[1] = { p: 'Can I exchange this?', ar: 'ممكن أبدّل دي؟' }; return l.layers.l3[0].uses[1].p; }],
    [8, () => { assert.strictEqual(l.layers.l4[0].t, "I'd like to change this shirt because it's too small."); l.layers.l4[0].t = "I'd like to exchange this shirt because it's too small."; return l.layers.l4[0].t; }],
    [9, () => { assert.strictEqual(l.layers.l4[1].t, "I'd like to change this shirt because it's too small."); l.layers.l4[1].t = "I'd like to exchange this jacket because it's too big."; return l.layers.l4[1].t; }],
    [10, () => { assert.strictEqual(l.layers.ts.transfer.model, "I'd like to change this jacket because it's too big."); l.layers.ts.transfer.model = "I'd like to exchange this jacket because it's too big."; l.layers.ts.transfer.struct = "I'd like to exchange + حاجة + because + it's too + صفة"; return l.layers.ts.transfer.model; }]
  ];

  // Verify zXList slot mapping BEFORE mutating
  assert.strictEqual(beforeX[0], l.layers.l2[0].t);
  assert.strictEqual(beforeX[1], l.layers.l2[1].t);
  assert.strictEqual(beforeX[2], l.layers.l2[2].t);
  assert.strictEqual(beforeX[4], l.layers.l3[0].uses[0].p);
  assert.strictEqual(beforeX[5], l.layers.l3[0].uses[1].p);
  assert.strictEqual(beforeX[8], l.layers.l4[0].t);
  assert.strictEqual(beforeX[9], l.layers.l4[1].t);
  assert.strictEqual(beforeX[10], l.layers.ts.transfer.model);

  for (const [idx, fn] of xUpdates) {
    const newText = fn();
    audioChanges.push({ unitId, lessonId: 'a2u5l3', kind: 'x', index: idx, text: newText, reason: 'Stage 4: change -> exchange' });
  }
  l.layers.l3q.q = "I'd like to exchange this shirt ___ it's too small.";
  l.layers.l5.hint = "I'd like to exchange ...";
  assert.strictEqual(zXList(l).length, beforeX.length, 'a2u5l3 zXList length changed!');
}

{
  const { unitId, lesson: l } = get('a1u2l1');
  mustReplace(
    l,
    'st',
    "لو سنة واحدة بس: I'm one year old من غير s.",
    "ومع أي رقم بنحط الرقم قبل years old، زي: I'm thirty years old.",
    'a1u2l1'
  );
  const oldT = "I'm one year old.";
  assert.strictEqual(l.layers.l2[3].t, oldT);
  const idx = findXIdx(l, oldT, 'a1u2l1');
  assert.strictEqual(idx, 3);
  l.layers.l2[3] = { t: "I'm thirty years old.", n: 'رقم تاني: ثلاثين سنة' };
  audioChanges.push({ unitId, lessonId: 'a1u2l1', kind: 'x', index: idx, text: l.layers.l2[3].t, reason: 'Stage 4: I\'m one year old -> I\'m thirty years old' });
}

{
  const { unitId, lesson: l } = get('a1u7l5');
  assert.strictEqual(l.pt.s, 'الصفة (late / early)');
  l.pt.s = 'الصفة (late / a bit late)';

  const beforeX = zXList(l);
  assert.strictEqual(l.layers.l2[2].t, "Sorry, I'm early.");
  assert.strictEqual(beforeX[2], "Sorry, I'm early.");
  const transferIdx = beforeX.length - 1;
  assert.strictEqual(beforeX[transferIdx], l.layers.ts.transfer.model);
  assert.strictEqual(l.layers.ts.transfer.model, "Sorry, I'm early.");

  l.layers.l2[2] = { t: "Sorry, I'm a bit late.", n: 'a bit لتخفيف التأخير' };
  l.layers.ts.transfer = { sit: 'وصلت الشغل متأخر شوية. اعتذر بلطف.', model: "Sorry, I'm a bit late.", struct: "Sorry + I'm + صفة" };

  audioChanges.push({ unitId, lessonId: 'a1u7l5', kind: 'x', index: 2, text: l.layers.l2[2].t, reason: "Stage 4: Sorry, I'm early -> Sorry, I'm a bit late" });
  audioChanges.push({ unitId, lessonId: 'a1u7l5', kind: 'x', index: transferIdx, text: l.layers.ts.transfer.model, reason: "Stage 4: Sorry, I'm early -> Sorry, I'm a bit late" });
}

{
  const { unitId, lesson: l } = get('b1u12l4');
  const oldT = 'She seemed quite tired about the news.';
  assert.strictEqual(l.layers.l2[2].t, oldT);
  const idx = findXIdx(l, oldT, 'b1u12l4');
  assert.strictEqual(idx, 2);
  l.layers.l2[2] = { t: 'She seemed quite worried about the news.', n: 'worried بدل upset' };
  audioChanges.push({ unitId, lessonId: 'b1u12l4', kind: 'x', index: idx, text: l.layers.l2[2].t, reason: 'Stage 4: tired about -> worried about' });
}

{
  const { unitId, lesson: l } = get('b1u3l3');
  assert.strictEqual(l.pt.ex[1], 'By the time we arrived, the food had gone.');
  l.pt.ex[1] = 'By the time we arrived, the food was all gone.';
  const oldT = 'By the time we arrived, the food had gone.';
  assert.strictEqual(l.layers.l2[1].t, oldT);
  const idx = findXIdx(l, oldT, 'b1u3l3');
  assert.strictEqual(idx, 1);
  l.layers.l2[1].t = 'By the time we arrived, the food was all gone.';
  audioChanges.push({ unitId, lessonId: 'b1u3l3', kind: 'x', index: idx, text: l.layers.l2[1].t, reason: 'Stage 4: the food had gone -> the food was all gone' });
}

console.log('Wording fixes applied: 5/5');

saveLessons(units);
const recorded = invalidateAudioKeys(audioChanges);
console.log(`SUCCESS: docs/lessons.js saved; invalidated ${recorded.length} audio keys (us & uk) in docs/snd-*.js and logged to docs/audio_todo.json:`);
for (const r of recorded) {
  console.log(`  - ${r.lesson} ${r.key}: ${r.text}`);
}
