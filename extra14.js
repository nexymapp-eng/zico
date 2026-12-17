/* Sentence lessons, steps 1 to 3 (issue #9).
   A lesson is opened with SentenceLesson.open('A1-U01-L01'). Nothing on the path links to it yet;
   the debug entry is ?sl=<lesson id> in the URL. */
(function () {
  'use strict';
  var SL = window.SentenceLessons;
  if (!SL) return;

  var state = { id: null, lesson: null, step: 1, heard: false, revealed: false };
  var STEPS_SHOWN = 3;               /* this item builds steps 1-3; 4-10 arrive in later items */

  function sets() { return window.SENTENCE_SETS || {}; }
  function allLessons() {
    var out = [];
    Object.keys(sets()).forEach(function (lv) {
      var s = sets()[lv];
      (s.lessons || []).forEach(function (l) { out.push(l); });
    });
    return out;
  }
  function findLesson(id) {
    var hit = null;
    allLessons().forEach(function (l) { if (l.id === id) hit = l; });
    return hit;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function el(id) { return document.getElementById(id); }

  /* ---------- audio: browser speech for now, one accent, never mixed inside a lesson ---------- */
  function pickVoice(accent) {
    try {
      var vs = window.speechSynthesis.getVoices() || [];
      for (var i = 0; i < vs.length; i++) if (vs[i].lang === accent) return vs[i];
      var lang = accent.split('-')[0];
      for (var j = 0; j < vs.length; j++) if ((vs[j].lang || '').indexOf(lang) === 0) return vs[j];
    } catch (e) {}
    return null;
  }
  function speak(text, accent, rate, done) {
    var finished = false;
    function fin() { if (!finished) { finished = true; done && done(); } }
    try {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { fin(); return false; }
      var u = new SpeechSynthesisUtterance(String(text || ''));
      var v = pickVoice(accent);
      if (v) u.voice = v;
      u.lang = accent;
      u.rate = rate || 1;
      u.onend = fin;
      u.onerror = fin;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
      setTimeout(fin, 400 + String(text).length * 120);   /* guard when onend never fires */
      return true;
    } catch (e) { fin(); return false; }
  }

  /* ---------- shell ---------- */
  function shell() {
    var d = el('slx');
    if (d) return d;
    d = document.createElement('div');
    d.id = 'slx';
    d.className = 'slx';
    d.dir = 'rtl';
    d.innerHTML =
      '<div class="slx-top">' +
        '<button class="slx-x" id="slxClose" aria-label="إغلاق">×</button>' +
        '<div class="slx-dots" id="slxDots"></div>' +
        '<span class="slx-count" id="slxCount"></span>' +
      '</div>' +
      '<div class="slx-body" id="slxBody"></div>' +
      '<div class="slx-foot">' +
        '<button class="slx-btn ghost" id="slxBack">السابق</button>' +
        '<button class="slx-btn or" id="slxNext">التالي</button>' +
      '</div>';
    document.body.appendChild(d);
    el('slxClose').onclick = close;
    el('slxBack').onclick = function () { if (state.step > 1) render(state.step - 1); };
    el('slxNext').onclick = function () {
      if (el('slxNext').disabled) return;
      if (state.step < STEPS_SHOWN) render(state.step + 1);
      else render(STEPS_SHOWN + 1);   /* the "later steps" note */
    };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    return d;
  }

  function dots() {
    var box = el('slxDots');
    if (!box) return;
    var html = '';
    for (var i = 1; i <= SL.STEPS.length; i++) {
      html += '<i class="' + (i === state.step ? 'on' : (i < state.step ? 'done' : '')) + '"></i>';
    }
    box.innerHTML = html;
    el('slxCount').textContent = state.step <= SL.STEPS.length
      ? 'خطوة ' + state.step + ' من ' + SL.STEPS.length
      : 'خطوات لاحقة';
  }

  /* ---------- steps ---------- */
  function stepListen(l) {
    state.heard = false;
    state.revealed = false;
    var body = el('slxBody');
    body.innerHTML =
      '<div class="slx-head"><span class="slx-n">1</span><b>استماع أول</b></div>' +
      '<p class="slx-say">اسمع الجملة الأول من غير نص. ركّز في الإيقاع مش في الكلمات.</p>' +
      '<div class="slx-card slx-center">' +
        '<button class="slx-play" id="slxPlay" aria-label="شغّل الجملة">' +
          '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>' +
        '<div class="slx-small" id="slxAud"></div>' +
      '</div>' +
      '<div id="slxReveal" class="slx-card slx-hidden">' +
        '<div class="slx-en" dir="ltr">' + esc(l.target_sentence) + '</div>' +
        '<div class="slx-ar">' + esc(l.meaning_ar) + '</div>' +
        '<div class="slx-small">' + esc(l.context) + '</div>' +
      '</div>' +
      '<div class="slx-center" id="slxShowWrap"><button class="slx-btn ghost" id="slxShow">وريني النص والمعنى</button></div>';
    var next = el('slxNext');
    next.disabled = true;
    next.textContent = 'التالي';

    var audioOk = true;   /* is there a voice on this device at all */
    function unlock() { next.disabled = false; }
    el('slxPlay').onclick = function () {
      var b = el('slxPlay');
      b.classList.add('live');
      var accent = (l.reference_audio && l.reference_audio.accent) || 'en-US';
      var rate = (l.reference_audio && l.reference_audio.speed) || 1;
      audioOk = speak(l.target_sentence, accent, rate, function () {
        b.classList.remove('live');
        state.heard = true;
        if (state.revealed) unlock();
      });
      if (!audioOk) {
        el('slxAud').textContent = 'الصوت مش متاح في المتصفح ده. استخدم زر "وريني النص" وكمّل.';
        if (state.revealed) unlock();
      }
    };
    el('slxShow').onclick = function () {
      state.revealed = true;
      el('slxReveal').classList.remove('slx-hidden');
      el('slxShowWrap').style.display = 'none';
      /* hearing it is the gate. With no voice on the device the text is the way through. */
      if (state.heard || !audioOk) unlock();
    };
  }

  function stepChunks(l) {
    var body = el('slxBody');
    body.innerHTML =
      '<div class="slx-head"><span class="slx-n">2</span><b>تفكيك الجملة</b></div>' +
      '<p class="slx-say">الجملة بتتقسّم لمقاطع معنى، مش كلمة كلمة.</p>' +
      '<div class="slx-card">' +
        l.chunks.map(function (c) {
          return '<div class="slx-chunk"><div class="slx-chunk-top">' +
            '<span class="slx-en" dir="ltr">' + esc(c.text) + '</span>' +
            '<span class="slx-role">' + esc(c.role) + '</span></div>' +
            '<div class="slx-ar">' + esc(c.ar) + '</div></div>';
        }).join('') +
      '</div>';
    var next = el('slxNext');
    next.disabled = false;
    next.textContent = 'التالي';
  }

  function stepStructure(l) {
    var body = el('slxBody');
    body.innerHTML =
      '<div class="slx-head"><span class="slx-n">3</span><b>فهم التركيب</b></div>' +
      '<p class="slx-say">قبل ما تحفظ، شوف الجملة بتبني إيه.</p>' +
      '<div class="slx-card">' +
        '<div class="slx-en" dir="ltr">' + esc(l.target_sentence) + '</div>' +
        '<div class="slx-rule">' + esc(l.structure_note) + '</div>' +
      '</div>' +
      (l.pronunciation_notes && l.pronunciation_notes.length
        ? '<div class="slx-card"><b class="slx-small">ملاحظات نطق</b>' +
          l.pronunciation_notes.map(function (p) { return '<div class="slx-note">' + esc(p) + '</div>'; }).join('') +
          '</div>'
        : '');
    var next = el('slxNext');
    next.disabled = false;
    next.textContent = 'التالي';
  }

  function stepLater() {
    var body = el('slxBody');
    body.innerHTML =
      '<div class="slx-head"><span class="slx-n">…</span><b>الخطوات الجاية</b></div>' +
      '<p class="slx-say">الخطوات من 4 لـ 10 (صوت المقاطع، التكرار، المحاكاة، التسجيل، التنويعات، الموقف، الاستدعاء) بتتضاف في البنود الجاية.</p>' +
      '<div class="slx-card slx-center"><button class="slx-btn ghost" id="slxDone">قفل الدرس</button></div>';
    el('slxDone').onclick = close;
    var next = el('slxNext');
    next.disabled = true;
    next.textContent = 'التالي';
  }

  function render(step) {
    state.step = step;
    dots();
    var l = state.lesson;
    el('slxBody').scrollTop = 0;
    el('slxBack').disabled = step <= 1;
    if (step === 1) stepListen(l);
    else if (step === 2) stepChunks(l);
    else if (step === 3) stepStructure(l);
    else stepLater();
  }

  function open(id) {
    var l = findLesson(id);
    if (!l) { console.warn('sentence lesson not found: ' + id); return false; }
    state.id = id; state.lesson = l;
    shell();
    el('slx').classList.add('open');
    render(1);
    return true;
  }
  function close() {
    try { speechSynthesis.cancel(); } catch (e) {}
    var d = el('slx');
    if (d) d.classList.remove('open');
  }

  window.SentenceLesson = { open: open, close: close, lessons: allLessons, find: findLesson };
})();
