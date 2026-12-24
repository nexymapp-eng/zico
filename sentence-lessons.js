/* Zico sentence lessons: the lesson record, the validator, the fixed 10 steps and the recall check.
   Plain JS, no dependencies. Loaded by the app with a script tag and by test/sentence-lessons.test.js.
   The lesson record follows docs/LEARNING_METHOD.md (v1 reference) as summarised in issue #7. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SentenceLessons = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* the ten steps of one lesson, fixed order, the method never adds or removes one */
  var STEPS = [
    { n: 1,  key: 'listen',      ar: 'استماع أول' },
    { n: 2,  key: 'chunks',      ar: 'تفكيك الجملة' },
    { n: 3,  key: 'structure',   ar: 'التركيب' },
    { n: 4,  key: 'chunk_audio', ar: 'صوت المقاطع' },
    { n: 5,  key: 'echo',        ar: 'التكرار بعد الصوت' },
    { n: 6,  key: 'shadowing',   ar: 'المحاكاة المتزامنة' },
    { n: 7,  key: 'record',      ar: 'التسجيل والمقارنة' },
    { n: 8,  key: 'variations',  ar: 'التنويعات' },
    { n: 9,  key: 'dialogue',    ar: 'استخدامها في موقف' },
    { n: 10, key: 'recall',      ar: 'الاستدعاء من الذاكرة' }
  ];

  /* the six mastery dimensions stored per lesson (issue #14) */
  var PROGRESS_KEYS = ['listening', 'meaning', 'imitation', 'production', 'transfer', 'retention'];
  var ACCENTS = ['en-US', 'en-GB'];
  var LEVELS = ['A1', 'A2', 'B1', 'B2'];
  var ID_RE = /^A[12]-U\d{2}-L\d{2}$/;

  function norm(s) {
    return String(s == null ? '' : s)
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[^a-z0-9']+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function words(s) { var n = norm(s); return n ? n.split(' ') : []; }
  function isStr(v) { return typeof v === 'string' && v.trim() !== ''; }
  function err(code, field, message) { return { code: code, field: field, message: message }; }

  /* every chunk, in order, rebuilt into one sentence */
  function joinChunks(chunks) {
    return (chunks || []).map(function (c) { return String(c && c.text || '').trim(); })
      .filter(Boolean).join(' ');
  }

  /* are the words of `needle` said inside `hay`, in that order? Words may sit between them,
     so "some cold water" still says the chunk "some water". Order is what counts. */
  function hasRun(hay, needle) {
    if (!needle.length) return true;
    var j = 0;
    for (var i = 0; i < hay.length && j < needle.length; i++) if (hay[i] === needle[j]) j++;
    return j === needle.length;
  }

  function validateLesson(lesson) {
    var errors = [];
    if (!lesson || typeof lesson !== 'object') return { ok: false, errors: [err('E_SHAPE', '', 'lesson is not an object')] };

    /* identity and text fields */
    if (!isStr(lesson.id)) errors.push(err('E_ID', 'id', 'id is required'));
    else if (!ID_RE.test(lesson.id)) errors.push(err('E_ID', 'id', 'id must look like A1-U01-L01'));
    if (!isStr(lesson.target_sentence)) errors.push(err('E_TARGET', 'target_sentence', 'target_sentence is required'));
    if (!isStr(lesson.meaning_ar)) errors.push(err('E_MEANING', 'meaning_ar', 'meaning_ar is required'));
    if (!isStr(lesson.context)) errors.push(err('E_CONTEXT', 'context', 'context is required'));
    if (!isStr(lesson.structure_note)) errors.push(err('E_STRUCTURE', 'structure_note', 'structure_note is required'));

    /* chunks: shape, then the rule that they rebuild the sentence */
    var chunks = lesson.chunks;
    if (!Array.isArray(chunks) || !chunks.length) {
      errors.push(err('E_CHUNKS', 'chunks', 'chunks must be a non-empty array'));
    } else {
      chunks.forEach(function (c, i) {
        if (!c || typeof c !== 'object') { errors.push(err('E_CHUNK_SHAPE', 'chunks[' + i + ']', 'chunk must be an object')); return; }
        if (!isStr(c.text)) errors.push(err('E_CHUNK_TEXT', 'chunks[' + i + '].text', 'chunk text is required'));
        if (!isStr(c.ar)) errors.push(err('E_CHUNK_AR', 'chunks[' + i + '].ar', 'chunk Arabic is required'));
        if (!isStr(c.role)) errors.push(err('E_CHUNK_ROLE', 'chunks[' + i + '].role', 'chunk role is required'));
      });
      if (isStr(lesson.target_sentence)) {
        var rebuilt = norm(joinChunks(chunks));
        if (rebuilt !== norm(lesson.target_sentence)) {
          errors.push(err('E_CHUNK_JOIN', 'chunks', 'chunks do not rebuild the target sentence: "' + joinChunks(chunks) + '" vs "' + lesson.target_sentence + '"'));
        }
      }
    }

    /* variations show the pattern, they are never the target again */
    if (lesson.variations != null) {
      if (!Array.isArray(lesson.variations)) errors.push(err('E_VARIATIONS', 'variations', 'variations must be an array'));
      else {
        lesson.variations.forEach(function (v, i) {
          if (!v || !isStr(v.text)) { errors.push(err('E_VARIATION_SHAPE', 'variations[' + i + ']', 'variation text is required')); return; }
          if (isStr(lesson.target_sentence) && norm(v.text) === norm(lesson.target_sentence)) {
            errors.push(err('E_VARIATION_TARGET', 'variations[' + i + ']', 'a variation repeats the target sentence'));
          }
        });
      }
    }

    /* the recall prompt must not hand over the answer */
    if (!isStr(lesson.recall_test)) errors.push(err('E_RECALL', 'recall_test', 'recall_test is required'));
    else if (isStr(lesson.target_sentence)) {
      var rn = norm(lesson.recall_test), tn = norm(lesson.target_sentence);
      if (tn && rn.indexOf(tn) >= 0) errors.push(err('E_RECALL_ANSWER', 'recall_test', 'recall_test contains the target sentence'));
      (chunks || []).forEach(function (c, i) {
        if (c && isStr(c.text)) {
          var cn = norm(c.text);
          if (cn.split(' ').length >= 2 && cn && rn.indexOf(cn) >= 0) {
            errors.push(err('E_RECALL_ANSWER', 'recall_test', 'recall_test contains chunk ' + (i + 1) + ' ("' + c.text + '")'));
          }
        }
      });
    }

    /* reference audio */
    var ra = lesson.reference_audio;
    if (!ra || typeof ra !== 'object') errors.push(err('E_AUDIO', 'reference_audio', 'reference_audio is required'));
    else {
      if (ACCENTS.indexOf(ra.accent) < 0) errors.push(err('E_ACCENT', 'reference_audio.accent', 'accent must be en-US or en-GB'));
      if (typeof ra.speed !== 'number' || !(ra.speed > 0) || ra.speed > 1.5) errors.push(err('E_SPEED', 'reference_audio.speed', 'speed must be a number above 0 and at most 1.5'));
      if (!(ra.file === null || typeof ra.file === 'string')) errors.push(err('E_AUDIO_FILE', 'reference_audio.file', 'file must be null or a string'));
    }

    /* pronunciation notes are guidance, never a score */
    if (lesson.pronunciation_notes != null && !Array.isArray(lesson.pronunciation_notes)) {
      errors.push(err('E_PRON', 'pronunciation_notes', 'pronunciation_notes must be an array'));
    }

    /* variation slot names what gets swapped in step 8 */
    if (!isStr(lesson.variation_slot)) errors.push(err('E_SLOT', 'variation_slot', 'variation_slot is required'));

    /* the practice dialogue is the situation of step 9 */
    var pd = lesson.practice_dialogue;
    if (!pd || typeof pd !== 'object' || !isStr(pd.situation_ar)) {
      errors.push(err('E_DIALOGUE', 'practice_dialogue', 'practice_dialogue.situation_ar is required'));
    }

    /* progress holds exactly the six dimensions */
    if (lesson.progress != null) {
      if (typeof lesson.progress !== 'object') errors.push(err('E_PROGRESS', 'progress', 'progress must be an object'));
      else {
        var keys = Object.keys(lesson.progress);
        PROGRESS_KEYS.forEach(function (k) { if (keys.indexOf(k) < 0) errors.push(err('E_PROGRESS_KEY', 'progress.' + k, 'missing progress key ' + k)); });
        keys.forEach(function (k) { if (PROGRESS_KEYS.indexOf(k) < 0) errors.push(err('E_PROGRESS_EXTRA', 'progress.' + k, 'unknown progress key ' + k)); });
      }
    }

    return { ok: errors.length === 0, errors: errors };
  }

  function validateSet(set) {
    var errors = [];
    if (!set || typeof set !== 'object') return { ok: false, errors: [err('E_SET_SHAPE', '', 'set is not an object')] };
    if (LEVELS.indexOf(set.level) < 0) errors.push(err('E_SET_LEVEL', 'level', 'level must be one of A1, A2, B1, B2'));
    if (!isStr(set.review_status)) errors.push(err('E_SET_REVIEW', 'review_status', 'review_status is required'));
    if (!Array.isArray(set.lessons) || !set.lessons.length) {
      errors.push(err('E_SET_LESSONS', 'lessons', 'lessons must be a non-empty array'));
      return { ok: false, errors: errors };
    }
    var seenIds = {}, seenTargets = {};
    set.lessons.forEach(function (l, i) {
      var r = validateLesson(l);
      r.errors.forEach(function (e) {
        errors.push(err(e.code, 'lessons[' + i + '].' + e.field, e.message));
      });
      if (l && isStr(l.id)) {
        if (seenIds[l.id]) errors.push(err('E_DUP_ID', 'lessons[' + i + '].id', 'duplicate id ' + l.id));
        seenIds[l.id] = true;
      }
      if (l && isStr(l.target_sentence)) {
        var t = norm(l.target_sentence);
        if (seenTargets[t]) errors.push(err('E_DUP_TARGET', 'lessons[' + i + '].target_sentence', 'target sentence already used in this set'));
        seenTargets[t] = true;
      }
    });
    return { ok: errors.length === 0, errors: errors };
  }

  /* the ten steps of one lesson, in order, each carrying what its screen needs */
  function buildSteps(lesson) {
    if (!lesson || !Array.isArray(lesson.chunks) || !lesson.chunks.length) return [];
    var full = lesson.target_sentence;
    var buildUp = [];
    for (var i = 0; i < lesson.chunks.length; i++) {
      buildUp.push(i === lesson.chunks.length - 1 ? full : joinChunks(lesson.chunks.slice(0, i + 1)));
    }
    return STEPS.map(function (s) {
      var step = { n: s.n, key: s.key, title_ar: s.ar };
      if (s.key === 'listen') { step.sentence = full; step.audio = lesson.reference_audio || null; }
      if (s.key === 'chunks') step.chunks = lesson.chunks.map(function (c) { return { text: c.text, ar: c.ar, role: c.role }; });
      if (s.key === 'structure') step.note = lesson.structure_note || '';
      if (s.key === 'chunk_audio') { step.chunks = lesson.chunks.map(function (c) { return c.text; }); step.sentence = full; }
      if (s.key === 'echo') step.build_up = buildUp;
      if (s.key === 'shadowing') { step.sentence = full; step.modes = ['together', 'behind']; }
      if (s.key === 'record') { step.sentence = full; step.compare_with = full; }
      if (s.key === 'variations') { step.slot = lesson.variation_slot || ''; step.variations = (lesson.variations || []).map(function (v) { return v.text; }); }
      if (s.key === 'dialogue') step.situation_ar = (lesson.practice_dialogue || {}).situation_ar || '';
      if (s.key === 'recall') step.prompt = lesson.recall_test || '';
      return step;
    });
  }

  /* exact / close / different, plus the chunk names that are missing. Never a percentage. */
  function checkRecall(lesson, input) {
    var target = lesson && lesson.target_sentence || '';
    var chunks = (lesson && lesson.chunks) || [];
    var t = words(target), u = words(input);
    var out = { result: 'different', missing_chunks: [], missing_words: [], extra_words: [] };

    if (norm(input) === norm(target)) { out.result = 'exact'; return out; }

    /* a chunk counts as said when its words appear in the answer in that order */
    chunks.forEach(function (c) {
      var cw = words(c.text);
      if (cw.length && !hasRun(u, cw)) out.missing_chunks.push(c.text);
    });
    /* words of the target the answer never said, in target order */
    var used = {};
    u.forEach(function (w) { used[w] = (used[w] || 0) + 1; });
    t.forEach(function (w) { if (used[w]) used[w]--; else out.missing_words.push(w); });
    Object.keys(used).forEach(function (w) { for (var k = 0; k < used[w]; k++) out.extra_words.push(w); });

    out.result = out.missing_chunks.length ? 'different' : 'close';
    return out;
  }

  return {
    STEPS: STEPS,
    PROGRESS_KEYS: PROGRESS_KEYS,
    ACCENTS: ACCENTS,
    LEVELS: LEVELS,
    norm: norm,
    words: words,
    joinChunks: joinChunks,
    validateLesson: validateLesson,
    validateSet: validateSet,
    buildSteps: buildSteps,
    checkRecall: checkRecall
  };
});
