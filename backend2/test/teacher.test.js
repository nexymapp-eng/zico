/* Proof for issue #15: the teacher endpoint's caps, prompt and refusals, plus a scan that the
   key never reaches a client file. Run: node backend2/test/teacher.test.js */
'use strict';
var fs = require('fs'), path = require('path');
var T = require('../teacher.js');
var passed = 0, failed = 0, lines = [];
function test(name, fn) {
  try { fn(); passed++; lines.push('ok   ' + name); }
  catch (e) { failed++; lines.push('FAIL ' + name + '\n       ' + (e && e.message ? e.message : e)); }
}
function eq(a, b, m) { var A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) throw new Error((m || 'not equal') + ': got ' + A + ' expected ' + B); }
function ok(v, m) { if (!v) throw new Error(m || 'expected truthy'); }

var T0 = new Date(2026, 11, 17, 10, 0, 0).getTime();

test('no key means a 503 with an Arabic message, not a crash', function () {
  var r = T.keyMissing();
  eq(r.status, 503);
  eq(r.body.error, 'teacher_unavailable');
  ok(r.body.message.length > 10);
});
test('a fresh user is allowed', function () {
  eq(T.allow(T.blankUsage(), T0, 's1').ok, true);
});
test('the daily cap refuses the next turn and says why', function () {
  var u = T.blankUsage();
  /* a new session each turn, so the session cap is not what stops us */
  for (var i = 0; i < T.CAPS.day; i++) { ok(T.allow(u, T0, 's' + i).ok); u = T.consume(u, T0, 's' + i); }
  var r = T.allow(u, T0, 'fresh');
  eq(r.ok, false);
  eq(r.reason, 'day');
});
test('the session cap stops a long lesson before the daily cap', function () {
  var u = T.blankUsage();
  for (var i = 0; i < T.CAPS.session; i++) { ok(T.allow(u, T0, 'lesson-a').ok); u = T.consume(u, T0, 'lesson-a'); }
  var r = T.allow(u, T0, 'lesson-a');
  eq(r.ok, false);
  eq(r.reason, 'session');
  eq(T.allow(u, T0, 'lesson-b').ok, true, 'a different lesson starts with a fresh session');
});
test('a new day clears the daily count but not the week', function () {
  var u = T.blankUsage();
  for (var i = 0; i < T.CAPS.day; i++) u = T.consume(u, T0, 's1');
  eq(T.allow(u, T0 + 86400000, 's2').ok, true, 'next day is allowed again');
  eq(u.week.count, T.CAPS.day, 'the week still remembers');
});
test('the weekly cap holds across days inside one week', function () {
  /* Saturday 12 Dec 2026 is the start of that week in the app's calendar */
  var sat = new Date(2026, 11, 12, 9, 0, 0).getTime();
  var u = T.blankUsage(), t = sat;
  for (var d = 0; d < 5; d++) {
    for (var i = 0; i < T.CAPS.day; i++) u = T.consume(u, t, 's' + d + '-' + i);
    t += 86400000;
  }
  ok(u.week.count >= T.CAPS.week, 'the week is used up');
  var r = T.allow(u, t, 'fresh');
  eq(r.ok, false);
  eq(r.reason, 'week');
});
test('a limit answer is 429 with a reason and the caps', function () {
  var r = T.limitReached('day');
  eq(r.status, 429);
  eq(r.body.error, 'teacher_limit');
  ok(r.body.message.length > 10);
  eq(r.body.caps.day, T.CAPS.day);
});
test('the prompt carries the situation, the target sentence and the last turns', function () {
  var p = T.buildPrompt({ target: 'Could I have some water, please?', situation: 'في مطعم', level: 'A1',
    history: [{ role: 'user', text: 'Hello' }, { role: 'teacher', text: 'Welcome!' }], message: 'Water please' });
  ok(p.system.indexOf('Could I have some water, please?') >= 0, 'target sentence in the system prompt');
  ok(p.system.indexOf('في مطعم') >= 0, 'situation in the system prompt');
  ok(p.user.indexOf('Learner: Hello') >= 0 && p.user.indexOf('You: Welcome!') >= 0, 'history is carried');
  ok(p.user.indexOf('Water please') >= 0, 'the new message is carried');
  ok(/never a score, percentage or accent rating/i.test(p.system), 'pronunciation is guidance only');
  ok(/Fix only mistakes that make the meaning unclear/i.test(p.system), 'corrects only what breaks meaning');
});
test('the prompt does not leak anything that looks like a key', function () {
  var p = T.buildPrompt({ target: 'x', situation: 'y', message: 'z' });
  ok(!/AIza|api[_-]?key/i.test(p.system + p.user));
});
test('a malformed Gemini response reads as empty, not a throw', function () {
  eq(T.readReply(null), '');
  eq(T.readReply({}), '');
  eq(T.readReply({ candidates: [{ content: { parts: [{ text: 'hi' }, { text: ' there' }] } }] }), 'hi there');
});
test('no client file carries the server key name', function () {
  var root = path.join(__dirname, '..', '..');
  var files = fs.readdirSync(root).filter(function (f) { return /\.(js|html|css|json|webmanifest)$/.test(f); });
  files.forEach(function (f) {
    var body = fs.readFileSync(path.join(root, f), 'utf8');
    ok(body.indexOf('GEMINI_API_KEY') < 0, f + ' mentions GEMINI_API_KEY');
    ok(!/AIza[0-9A-Za-z_-]{20,}/.test(body), f + ' looks like it holds a key');
  });
});

console.log(lines.join('\n'));
console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
