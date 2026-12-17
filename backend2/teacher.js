/* Gemini teacher for sentence lessons (issue #15).
   The key lives only in the server environment. This module holds the parts worth testing:
   the caps, the prompt, the reply handling, and the decision to answer 503 or 429.
   Node 18+, zero dependencies. */
'use strict';

var CAPS = { day: 40, week: 180, session: 12 };   /* teacher turns per user, and per lesson session */
var DAY = 86400000, WEEK = 7 * DAY;

function dayKey(t) { return new Date(t).toISOString().slice(0, 10); }
function weekKey(t) {
  var d = new Date(t), x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 1) % 7));      /* week starts Saturday, same as the app */
  return x.toISOString().slice(0, 10);
}

/* usage: {day:{key,count}, week:{key,count}, session:{key,count}} */
function blankUsage() { return { day: { key: '', count: 0 }, week: { key: '', count: 0 }, session: { key: '', count: 0 } }; }

function roll(usage, t) {
  var u = usage || blankUsage();
  var dk = dayKey(t), wk = weekKey(t);
  if (!u.day || u.day.key !== dk) u.day = { key: dk, count: 0 };
  if (!u.week || u.week.key !== wk) u.week = { key: wk, count: 0 };
  if (!u.session) u.session = { key: '', count: 0 };
  return u;
}

/* may this user take another turn? */
function allow(usage, t, sessionKey, caps) {
  caps = caps || CAPS;
  var u = roll(usage, t);
  if (sessionKey && u.session.key !== sessionKey) u.session = { key: sessionKey, count: 0 };
  if (u.day.count >= caps.day) return { ok: false, reason: 'day', limit: caps.day, usage: u };
  if (u.week.count >= caps.week) return { ok: false, reason: 'week', limit: caps.week, usage: u };
  if (sessionKey && u.session.count >= caps.session) return { ok: false, reason: 'session', limit: caps.session, usage: u };
  return { ok: true, usage: u };
}

/* count one turn after a successful call */
function consume(usage, t, sessionKey) {
  var u = roll(usage, t);
  u.day.count++; u.week.count++;
  if (sessionKey) u.session.count++;
  return u;
}

/* the server's answer when there is no key: the page falls back to the placeholder */
function keyMissing() {
  return { status: 503, body: { error: 'teacher_unavailable', message: 'المدرّس الذكي مش متفعّل على السيرفر. الخطوة دي هتشتغل لما المفتاح يتظبط.' } };
}
function limitReached(reason, caps) {
  var msg = reason === 'session'
    ? 'خلصت عدد ردود المدرّس في الدرس ده. كمّل الدرس وارجع له بعدين.'
    : 'وصلت حد ردود المدرّس النهاردة. هيرجع لك تاني بكرة.';
  return { status: 429, body: { error: 'teacher_limit', reason: reason, message: msg, caps: caps || CAPS } };
}

/* the instruction that keeps the lesson in charge: stay in the situation, keep the target
   sentence in play, react to what the learner said, and only fix what breaks the meaning */
function buildPrompt(opts) {
  opts = opts || {};
  var target = String(opts.target || '');
  var situation = String(opts.situation || '');
  var level = String(opts.level || 'A1');
  var lines = (opts.history || []).slice(-8).map(function (m) {
    return (m.role === 'user' ? 'Learner: ' : 'You: ') + String(m.text || '').slice(0, 300);
  }).join('\n');
  var system = [
    'You are Zico, a friendly English teacher inside a lesson app for Egyptian Arabic speakers.',
    'Level: ' + level + '. Situation: ' + situation,
    'The sentence the learner is practising: "' + target + '".',
    'Stay in the situation and reply as the person in it would.',
    'Keep the target sentence, or a small variation of it, in play so the learner can use it.',
    'Reply in English, at most two short sentences, then one short Arabic line in brackets if the learner needs the meaning.',
    'Fix only mistakes that make the meaning unclear, and fix them by using the correct form naturally in your reply.',
    'Collect small mistakes silently for the end-of-lesson summary instead of correcting everything.',
    'Pronunciation: you may give one short guidance line, never a score, percentage or accent rating.'
  ].join('\n');
  var user = (lines ? lines + '\n' : '') + 'Learner: ' + String(opts.message || '').slice(0, 500);
  return { system: system, user: user };
}

/* pull the text out of a Gemini response without trusting its shape */
function readReply(json) {
  try {
    var c = json && json.candidates && json.candidates[0];
    var parts = (c && c.content && c.content.parts) || [];
    var text = parts.map(function (p) { return p.text || ''; }).join('').trim();
    return text || '';
  } catch (e) { return ''; }
}

/* one call to Gemini. kept alone so tests never touch the network. */
async function callGemini(opts) {
  var key = opts.key, model = opts.model || 'gemini-2.0-flash';
  var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent';
  var body = {
    systemInstruction: { parts: [{ text: opts.system }] },
    contents: [{ role: 'user', parts: [{ text: opts.user }] }],
    generationConfig: { temperature: 0.7, maxOutputTokens: 220 }
  };
  var r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) });
  if (!r.ok) { var e = new Error('gemini ' + r.status); e.status = r.status; throw e; }
  return readReply(await r.json());
}

module.exports = { CAPS: CAPS, blankUsage: blankUsage, roll: roll, allow: allow, consume: consume,
  keyMissing: keyMissing, limitReached: limitReached, buildPrompt: buildPrompt, readReply: readReply, callGemini: callGemini };
