/* Spaced review for sentence lessons (issue #14).
   One record per lesson id, six mastery dimensions, and a next review date.
   Pure functions plus a thin localStorage store, so the schedule can be tested with a fake clock. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Review = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* days between reviews. change these four numbers and the whole schedule follows. */
  var INTERVALS = [1, 3, 7, 21];
  var DIMS = ['listening', 'meaning', 'imitation', 'production', 'transfer', 'retention'];
  var DAY = 24 * 60 * 60 * 1000;
  var KEY = 'zico.review';

  function dayStart(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function addDays(t, n) { return dayStart(t) + n * DAY; }
  function emptyDims() { var d = {}; DIMS.forEach(function (k) { d[k] = 0; }); return d; }

  function blank(id) {
    return { id: id, dims: emptyDims(), reps: 0, last: null, next_review: null, history: [] };
  }

  /* finishing a lesson moves the next review out by the next interval */
  function finish(rec, opts) {
    opts = opts || {};
    var now = opts.now || Date.now();
    rec = rec || blank(opts.id);
    rec.reps = (rec.reps || 0) + 1;
    rec.last = now;
    var dims = opts.dims || {};
    DIMS.forEach(function (k) { if (dims[k]) rec.dims[k] = 1; });
    var step = Math.min(rec.reps - 1, INTERVALS.length - 1);
    rec.next_review = addDays(now, INTERVALS[step]);
    rec.history = (rec.history || []).concat([{ at: now, kind: 'finish', interval: INTERVALS[step] }]).slice(-30);
    return rec;
  }

  /* what the learner reports after a review, and what it costs them */
  var OUTCOMES = {
    forgot:      { label: 'نسيت',            steps: ['listen', 'chunks', 'shadow'], back: true },
    understood:  { label: 'فهمت بس مش عارف أقول', steps: ['listen', 'chunks', 'shadow'], back: false },
    repeat_only: { label: 'أقدر أكرر بس مش أنتج', steps: ['record', 'variations'], back: false },
    produce_only:{ label: 'أنتج بس مش أستخدم',  steps: ['dialogue'], back: false }
  };

  function review(rec, outcome, opts) {
    opts = opts || {};
    var now = opts.now || Date.now();
    var o = OUTCOMES[outcome];
    if (!o) throw new Error('unknown review outcome: ' + outcome);
    rec = rec || blank(opts.id);
    if (o.back) {
      rec.reps = 0;
      rec.next_review = addDays(now, INTERVALS[0]);
    } else {
      var step = Math.max(0, Math.min((rec.reps || 1) - 1, INTERVALS.length - 1));
      rec.next_review = addDays(now, INTERVALS[step]);
    }
    rec.last = now;
    rec.history = (rec.history || []).concat([{ at: now, kind: 'review', outcome: outcome }]).slice(-30);
    return { record: rec, steps: o.steps.slice(), label: o.label };
  }

  /* due = next_review on or before today */
  function due(records, now) {
    now = now || Date.now();
    var today = dayStart(now);
    return Object.keys(records || {}).map(function (id) { return records[id]; })
      .filter(function (r) { return r && r.next_review != null && dayStart(r.next_review) <= today; })
      .map(function (r) { return { id: r.id, next_review: r.next_review, overdue_days: Math.round((today - dayStart(r.next_review)) / DAY) }; })
      .sort(function (a, b) { return a.next_review - b.next_review; });
  }

  function load(store) {
    store = store || (typeof localStorage !== 'undefined' ? localStorage : null);
    try { return JSON.parse((store && store.getItem(KEY)) || '{}') || {}; } catch (e) { return {}; }
  }
  function save(records, store) {
    store = store || (typeof localStorage !== 'undefined' ? localStorage : null);
    try { store.setItem(KEY, JSON.stringify(records || {})); return true; } catch (e) { return false; }
  }
  function recordFor(records, id) { return (records && records[id]) || blank(id); }

  return {
    INTERVALS: INTERVALS, DIMS: DIMS, OUTCOMES: OUTCOMES, KEY: KEY,
    blank: blank, finish: finish, review: review, due: due,
    load: load, save: save, recordFor: recordFor, addDays: addDays, dayStart: dayStart
  };
});
