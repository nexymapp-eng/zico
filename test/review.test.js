/* Proof for issue #14: the spaced review schedule.
   Run with: node test/review.test.js */
'use strict';
var R = require('../review.js');
var passed = 0, failed = 0, lines = [];
function test(name, fn) {
  try { fn(); passed++; lines.push('ok   ' + name); }
  catch (e) { failed++; lines.push('FAIL ' + name + '\n       ' + (e && e.message ? e.message : e)); }
}
function eq(a, b, m) { var A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) throw new Error((m || 'not equal') + ': got ' + A + ' expected ' + B); }
function ok(v, m) { if (!v) throw new Error(m || 'expected truthy'); }

var T0 = new Date(2026, 11, 17, 10, 0, 0).getTime();   /* 17 Dec 2026, 10:00 local */

test('the four intervals are a day, three, seven and twenty one', function () {
  eq(R.INTERVALS, [1, 3, 7, 21]);
});
test('the six dimensions are the ones the lesson model uses', function () {
  eq(R.DIMS, ['listening', 'meaning', 'imitation', 'production', 'transfer', 'retention']);
});
test('finishing a lesson schedules tomorrow', function () {
  var rec = R.finish(R.blank('A1-U01-L01'), { now: T0, dims: { listening: 1, meaning: 1 } });
  eq(rec.next_review, R.addDays(T0, 1));
  eq(rec.reps, 1);
  eq(rec.dims.listening, 1);
  eq(rec.dims.production, 0);
});
test('finishing again walks 1 -> 3 -> 7 -> 21 and then stays at 21', function () {
  var rec = R.blank('x');
  var now = T0;
  var got = [];
  for (var i = 0; i < 5; i++) {
    rec = R.finish(rec, { now: now });
    got.push(Math.round((rec.next_review - R.dayStart(now)) / 86400000));
    now = rec.next_review;
  }
  eq(got, [1, 3, 7, 21, 21]);
});
test('due() lists only records whose date has arrived, oldest first', function () {
  var a = R.finish(R.blank('a'), { now: T0 - 3 * 86400000 });   /* due */
  var b = R.finish(R.blank('b'), { now: T0 - 1 * 86400000 });   /* due today */
  var c = R.finish(R.blank('c'), { now: T0 });                  /* tomorrow */
  var recs = { a: a, b: b, c: c };
  var d = R.due(recs, T0);
  eq(d.map(function (x) { return x.id; }), ['a', 'b']);
  ok(d[0].overdue_days >= 2, 'the older one is more overdue');
});
test('due() is empty when nothing has arrived', function () {
  var recs = { c: R.finish(R.blank('c'), { now: T0 }) };
  eq(R.due(recs, T0), []);
});
test('forgot sends the lesson back to the start of the schedule', function () {
  var rec = R.blank('x');
  rec = R.finish(rec, { now: T0 - 10 * 86400000 });
  rec = R.finish(rec, { now: T0 - 5 * 86400000 });
  var r = R.review(rec, 'forgot', { now: T0 });
  eq(r.record.reps, 0);
  eq(r.record.next_review, R.addDays(T0, 1));
  eq(r.steps, ['listen', 'chunks', 'shadow']);
});
test('understood but cannot say repeats the same interval', function () {
  var rec = R.finish(R.blank('x'), { now: T0 - 2 * 86400000 });
  var r = R.review(rec, 'understood', { now: T0 });
  eq(r.record.next_review, R.addDays(T0, 1));
  eq(r.steps, ['listen', 'chunks', 'shadow']);
});
test('can repeat but not produce goes to recording and variations', function () {
  var rec = R.finish(R.blank('x'), { now: T0 - 2 * 86400000 });
  eq(R.review(rec, 'repeat_only', { now: T0 }).steps, ['record', 'variations']);
});
test('can produce but not use goes to the new situation', function () {
  var rec = R.finish(R.blank('x'), { now: T0 - 2 * 86400000 });
  eq(R.review(rec, 'produce_only', { now: T0 }).steps, ['dialogue']);
});
test('an unknown outcome is refused', function () {
  var threw = false;
  try { R.review(R.blank('x'), 'whatever', { now: T0 }); } catch (e) { threw = true; }
  ok(threw, 'should throw');
});
test('the store round-trips through a fake localStorage', function () {
  var mem = {};
  var store = { getItem: function (k) { return mem[k] === undefined ? null : mem[k]; }, setItem: function (k, v) { mem[k] = v; } };
  var recs = { 'A1-U01-L01': R.finish(R.blank('A1-U01-L01'), { now: T0 }) };
  ok(R.save(recs, store));
  eq(R.load(store)['A1-U01-L01'].next_review, R.addDays(T0, 1));
});
test('a lesson finished today does not appear in the review list today', function () {
  var recs = { 'A1-U01-L01': R.finish(R.blank('A1-U01-L01'), { now: T0 }) };
  eq(R.due(recs, T0), []);
  eq(R.due(recs, T0 + 86400000).map(function (x) { return x.id; }), ['A1-U01-L01']);
});
test('history keeps the last thirty events', function () {
  var rec = R.blank('x');
  for (var i = 0; i < 40; i++) rec = R.finish(rec, { now: T0 + i * 86400000 });
  eq(rec.history.length, 30);
});

console.log(lines.join('\n'));
console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
