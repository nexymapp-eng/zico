/* Sentence lessons, steps 1 to 3 (issue #9).
   A lesson is opened with SentenceLesson.open('A1-U01-L01'). Nothing on the path links to it yet;
   the debug entry is ?sl=<lesson id> in the URL. */
(function () {
  'use strict';
  var SL = window.SentenceLessons;
  if (!SL) return;

  var state = { id: null, lesson: null, step: 1, heard: false, revealed: false };
  var STEPS_SHOWN = 10;              /* the whole ten-step flow is built */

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

  /* the middle of a variation that differs from the target, so step 8 can show the swap */
  function diffParts(target, variation) {
    var t = String(target || '').split(/\s+/), v = String(variation || '').split(/\s+/);
    var p = 0;
    while (p < t.length && p < v.length && t[p].toLowerCase() === v[p].toLowerCase()) p++;
    var s = 0;
    while (s < t.length - p && s < v.length - p &&
           t[t.length - 1 - s].toLowerCase() === v[v.length - 1 - s].toLowerCase()) s++;
    return { pre: v.slice(0, p).join(' '), mid: v.slice(p, v.length - s).join(' '), suf: v.slice(v.length - s).join(' ') };
  }

  /* how long the learner gets to repeat a line: a beat per word, plus a breath */
  function gapMs(text) { return SL.words(text).length * 550 + 700; }
  var ACCENT_KEY = 'zico.accent';
  function storedAccent() {
    try {
      var a = localStorage.getItem(ACCENT_KEY);
      if (a === 'en-US' || a === 'en-GB') return a;
    } catch (e) {}
    return null;
  }
  function accentOf(l) {
    /* once a lesson is open its accent never changes under the learner */
    return state.accent || storedAccent() || (l.reference_audio && l.reference_audio.accent) || 'en-US';
  }
  function voiceFor(accent) { return pickVoice(accent); }

  /* the browser fills its voice list asynchronously: until it does, "no voice" is unknown,
     not missing, so the settings screen must not warn before then */
  var voicesReady = false;
  try {
    if (window.speechSynthesis) {
      var _v0 = speechSynthesis.getVoices() || [];
      voicesReady = _v0.length > 0;
      speechSynthesis.addEventListener('voiceschanged', function () {
        voicesReady = true;
        try { if (typeof SCR !== 'undefined' && SCR.settings) SCR.settings(); } catch (e) {}
      });
    }
  } catch (e) {}
  function rateOf(l) { return (l.reference_audio && l.reference_audio.speed) || 1; }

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
      else { saveProgress(); close(); }   /* step 10 is the end of the lesson */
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
        if (state.dims) state.dims.listening = 1;
        if (state.revealed) unlock();
      });
      if (!audioOk) {
        el('slxAud').textContent = 'الصوت مش متاح في المتصفح ده. استخدم زر "وريني النص" وكمّل.';
        if (state.revealed) unlock();
      }
    };
    el('slxShow').onclick = function () {
      state.revealed = true;
      if (state.dims) state.dims.meaning = 1;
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

  function stepChunkAudio(l) {
    var body = el('slxBody');
    body.innerHTML =
      '<div class="slx-head"><span class="slx-n">4</span><b>صوت المقاطع</b></div>' +
      '<p class="slx-say">اسمع كل مقطع لوحده، وبعدين اسمع الجملة كاملة. لو سريع عليك، شغّل البطيء.</p>' +
      '<div class="slx-card">' +
        l.chunks.map(function (c, i) {
          return '<button class="slx-row" data-i="' + i + '">' +
            '<span class="slx-row-t" dir="ltr">' + esc(c.text) + '</span>' +
            '<span class="slx-row-a">' + esc(c.ar) + '</span>' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' +
          '</button>';
        }).join('') +
        '<div class="slx-center" style="margin-top:14px">' +
          '<button class="slx-play sm" id="slxFull" aria-label="شغّل الجملة كاملة"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>' +
          '<div class="slx-small">الجملة كاملة</div>' +
        '</div>' +
        '<label class="slx-toggle"><input type="checkbox" id="slxSlow"><span>إيقاع بطيء</span></label>' +
      '</div>';
    var next = el('slxNext');
    next.disabled = true;
    next.textContent = 'التالي';
    function rate() { return (el('slxSlow').checked ? 0.65 : 1) * rateOf(l); }
    function unlock() { next.disabled = false; }
    Array.prototype.forEach.call(body.querySelectorAll('.slx-row'), function (btn) {
      btn.onclick = function () {
        btn.classList.add('on');
        speak(l.chunks[+btn.dataset.i].text, accentOf(l), rate(), function () { btn.classList.remove('on'); });
      };
    });
    el('slxFull').onclick = function () {
      var b = el('slxFull');
      b.classList.add('live');
      speak(l.target_sentence, accentOf(l), rate(), function () { b.classList.remove('live'); unlock(); });
    };
  }

  function stepEcho(l) {
    var stages = (SL.buildSteps(l)[4] || {}).build_up || [];
    var body = el('slxBody');
    body.innerHTML =
      '<div class="slx-head"><span class="slx-n">5</span><b>التكرار بعد الصوت</b></div>' +
      '<p class="slx-say">هسمعك جزء، وبعدها بسيب لك وقت تكرره بصوت عالي. الجزء بيكبر في كل مرة.</p>' +
      '<div class="slx-card">' +
        stages.map(function (t, i) {
          return '<div class="slx-stage" data-i="' + i + '"><span class="slx-stage-n">' + (i + 1) + '</span>' +
            '<span class="slx-stage-t" dir="ltr">' + esc(t) + '</span></div>';
        }).join('') +
        '<div class="slx-now" id="slxNow">لسه مبدأتش</div>' +
        '<div class="slx-center" style="margin-top:12px">' +
          '<button class="slx-btn or" id="slxStart">ابدأ</button>' +
          '<button class="slx-btn ghost" id="slxStop" style="display:none">وقف</button>' +
        '</div>' +
      '</div>';
    var next = el('slxNext');
    next.disabled = true;
    next.textContent = 'التالي';
    var token = 0;
    function setNow(t) { var n = el('slxNow'); if (n) n.textContent = t; }
    function mark(i) {
      Array.prototype.forEach.call(body.querySelectorAll('.slx-stage'), function (s, k) {
        s.classList.toggle('on', k === i);
        s.classList.toggle('done', k < i);
      });
    }
    function stop() {
      token++;
      mark(-1);
      setNow('وقفت. تقدر تبدأ تاني.');
      el('slxStart').style.display = '';
      el('slxStop').style.display = 'none';
    }
    function run() {
      var mine = ++token;
      el('slxStart').style.display = 'none';
      el('slxStop').style.display = '';
      var i = 0;
      function step() {
        if (mine !== token) return;
        if (i >= stages.length) {
          setNow('خلصت المراحل. كررت كل واحدة؟');
          mark(stages.length);
          el('slxStop').style.display = 'none';
          el('slxStart').style.display = '';
          el('slxStart').textContent = 'أعد من الأول';
          if (state.dims) state.dims.imitation = 1;
          next.disabled = false;
          return;
        }
        mark(i);
        setNow('اسمع المرحلة ' + (i + 1));
        speak(stages[i], accentOf(l), rateOf(l), function () {
          if (mine !== token) return;
          var gap = gapMs(stages[i]), t0 = Date.now();
          setNow('دورك: كرر');
          var iv = setInterval(function () {
            if (mine !== token) { clearInterval(iv); return; }
            var left = gap - (Date.now() - t0);
            if (left <= 0) { clearInterval(iv); i++; step(); return; }
            setNow('دورك: كرر — ' + Math.ceil(left / 1000) + ' ث');
          }, 200);
        });
      }
      step();
    }
    el('slxStart').onclick = run;
    el('slxStop').onclick = stop;
  }

  function stepShadow(l) {
    var body = el('slxBody');
    body.innerHTML =
      '<div class="slx-head"><span class="slx-n">6</span><b>المحاكاة المتزامنة</b></div>' +
      '<p class="slx-say">هتشغّل الجملة وتتكلم معاها. الأول مع الصوت، وبعدين بعده بكلمة.</p>' +
      '<div class="slx-card">' +
        '<div class="slx-modes" role="group" aria-label="طريقة المحاكاة">' +
          '<button class="slx-mode on" data-m="together">مع الصوت</button>' +
          '<button class="slx-mode" data-m="behind">بعده بكلمة</button>' +
        '</div>' +
        '<div class="slx-count" id="slxCountdown"></div>' +
        '<div class="slx-shadow-text" id="slxShadowText" dir="ltr" hidden></div>' +
        '<div class="slx-now" id="slxNow2">اختار الطريقة وبعدين ابدأ.</div>' +
        '<div class="slx-center" style="margin-top:12px"><button class="slx-btn or" id="slxShadowGo">ابدأ</button></div>' +
      '</div>';
    var next = el('slxNext');
    next.disabled = true;
    next.textContent = 'التالي';
    var mode = 'together', token = 0;
    Array.prototype.forEach.call(body.querySelectorAll('.slx-mode'), function (b) {
      b.onclick = function () {
        mode = b.dataset.m;
        Array.prototype.forEach.call(body.querySelectorAll('.slx-mode'), function (x) { x.classList.toggle('on', x === b); });
      };
    });
    function setNow(t) { el('slxNow2').textContent = t; }
    el('slxShadowGo').onclick = function () {
      var mine = ++token;
      var cd = el('slxCountdown');
      var n = 3;
      el('slxShadowGo').disabled = true;
      el('slxShadowText').hidden = (mode !== 'behind');
      el('slxShadowText').textContent = l.target_sentence;
      cd.textContent = n;
      var iv = setInterval(function () {
        if (mine !== token) { clearInterval(iv); return; }
        n--;
        if (n > 0) { cd.textContent = n; return; }
        clearInterval(iv);
        cd.textContent = '';
        setNow(mode === 'together' ? 'اتكلم معاه دلوقتي' : 'استنى كلمة وامشي وراه');
        speak(l.target_sentence, accentOf(l), rateOf(l), function () {
          if (mine !== token) return;
          setNow('خلصت. تقدر تعيدها.');
          el('slxShadowGo').disabled = false;
          el('slxShadowGo').textContent = 'أعد';
          if (state.dims) state.dims.imitation = 1;
          next.disabled = false;
        });
      }, 800);
    };
  }

  function stepRecord(l) {
    var body = el('slxBody');
    body.innerHTML =
      '<div class="slx-head"><span class="slx-n">7</span><b>التسجيل والمقارنة</b></div>' +
      '<p class="slx-say">سجّل الجملة، وبعدين اسمع تسجيلك جانب الصوت المرجعي. إحنا بنقارن بالسمع، مش بنقيس نسبة.</p>' +
      '<div class="slx-card slx-center">' +
        '<div class="slx-en" dir="ltr">' + esc(l.target_sentence) + '</div>' +
        '<button class="slx-mic" id="slxMic" aria-label="سجّل">' +
          '<svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-2.1A7 7 0 0 0 19 12z"/></svg>' +
        '</button>' +
        '<div class="slx-small" id="slxRecState">دوس على المايك وسجّل الجملة.</div>' +
      '</div>' +
      '<div class="slx-card" id="slxCompare" hidden>' +
        '<b class="slx-small">قارن بنفسك</b>' +
        '<div class="slx-cmp">' +
          '<button class="slx-btn ghost" id="slxPlayMe">تسجيلي</button>' +
          '<button class="slx-btn ghost" id="slxPlayRef">الصوت المرجعي</button>' +
        '</div>' +
        '<div class="slx-small">اسمع الاتنين ورا بعض. التسجيل بيقعد على جهازك، مفيش حاجة بتترفع.</div>' +
      '</div>' +
      '<div class="slx-card" id="slxNoMic" hidden>' +
        '<div class="slx-small">مقدرناش نوصل للمايك. اسمع المرجع وقارن بنفسك، أو كمّل من غير تسجيل.</div>' +
        '<div class="slx-center" style="margin-top:10px"><button class="slx-btn ghost" id="slxSkipRec">كمّل من غير تسجيل</button></div>' +
      '</div>';
    var next = el('slxNext');
    next.disabled = true;
    next.textContent = 'التالي';
    var rec = { mr: null, stream: null, chunks: [], url: null, running: false };
    function state(t) { el('slxRecState').textContent = t; }
    function unlock() { next.disabled = false; }
    function noMic(msg) {
      el('slxNoMic').hidden = false;
      state(msg || 'مقدرناش نوصل للمايك.');
      el('slxSkipRec').onclick = function () { unlock(); state('كمّلت من غير تسجيل.'); };
      el('slxPlayRef').onclick = null;
    }
    el('slxPlayRef').onclick = function () { speak(l.target_sentence, accentOf(l), rateOf(l)); };
    el('slxPlayMe').onclick = function () { if (rec.url) { try { new Audio(rec.url).play(); } catch (e) {} } };
    el('slxMic').onclick = function () {
      if (!rec.running) {
        if (!navigator.mediaDevices || !window.MediaRecorder) { noMic('التسجيل مش متاح في المتصفح ده.'); return; }
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
          rec.stream = stream; rec.chunks = [];
          rec.mr = new MediaRecorder(stream);
          rec.mr.ondataavailable = function (e) { if (e.data && e.data.size) rec.chunks.push(e.data); };
          rec.mr.onstop = function () {
            try {
              var blob = new Blob(rec.chunks, { type: rec.chunks[0] ? rec.chunks[0].type : 'audio/webm' });
              if (rec.url) URL.revokeObjectURL(rec.url);
              rec.url = URL.createObjectURL(blob);
            } catch (e) {}
            (rec.stream.getTracks() || []).forEach(function (t) { t.stop(); });
            rec.stream = null; rec.running = false;
            el('slxMic').classList.remove('live');
            el('slxCompare').hidden = false;
            state('سجلت. اسمع تسجيلك وبعدين المرجع.');
            unlock();
          };
          rec.mr.start(); rec.running = true;
          el('slxMic').classList.add('live');
          state('بسجّل... دوس تاني لما تخلص.');
        }).catch(function () {
          noMic('المايك مرفوض أو مش متاح. من الإعدادات تقدر تسمح بالمايك، أو كمّل من غير تسجيل.');
        });
      } else {
        try { rec.mr.stop(); } catch (e) {}
      }
    };
  }

  function stepVariations(l) {
    var body = el('slxBody');
    var vars = l.variations || [];
    body.innerHTML =
      '<div class="slx-head"><span class="slx-n">8</span><b>التنويعات</b></div>' +
      '<p class="slx-say">نفس التركيب وحاجة واحدة بتتغير (' + esc(l.variation_slot) + '). دي مش جمل جديدة تحفظها، دي تدريب على النمط.</p>' +
      '<div class="slx-card">' +
        '<div class="slx-var-target" dir="ltr">' + esc(l.target_sentence) + '</div>' +
      '</div>' +
      vars.map(function (v, i) {
        var d = diffParts(l.target_sentence, v.text);
        return '<div class="slx-card slx-var">' +
          '<div class="slx-var-en" dir="ltr">' + esc(d.pre) + ' <b class="slx-swap">' + esc(d.mid) + '</b> ' + esc(d.suf) + '</div>' +
          '<div class="slx-small">' + esc(v.ar || '') + '</div>' +
          '<button class="slx-row" data-i="' + i + '" style="margin-top:10px">' +
            '<span class="slx-row-t">اسمعها</span>' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' +
          '</button>' +
        '</div>';
      }).join('') +
      '<div class="slx-center"><button class="slx-btn or" id="slxSaid">قلت التنويعات بصوت عالي</button></div>';
    var next = el('slxNext');
    next.disabled = true;
    next.textContent = 'التالي';
    Array.prototype.forEach.call(body.querySelectorAll('.slx-var .slx-row'), function (b) {
      b.onclick = function () {
        var v = vars[+b.dataset.i];
        b.classList.add('on');
        speak(v.text, accentOf(l), rateOf(l), function () { b.classList.remove('on'); });
      };
    });
    el('slxSaid').onclick = function () {
      next.disabled = false;
      el('slxSaid').disabled = true;
      el('slxSaid').textContent = 'تمام، كمّل';
    };
  }

  function stepDialogue(l) {
    var body = el('slxBody');
    var situation = (l.practice_dialogue || {}).situation_ar || '';
    var hasTeacher = !!window.ZICO_TEACHER_URL;
    body.innerHTML =
      '<div class="slx-head"><span class="slx-n">9</span><b>استخدامها في موقف</b></div>' +
      '<p class="slx-say">' + esc(situation) + '</p>' +
      '<div class="slx-card">' +
        '<b class="slx-small">ردّك بالإنجليزي</b>' +
        '<textarea class="slx-input" id="slxAnswer" rows="3" dir="ltr" placeholder="' + esc(l.target_sentence) + '"></textarea>' +
        (hasTeacher ? '<div class="slx-center" style="margin-top:10px"><button class="slx-btn ghost" id="slxAsk">ابعت للمدرّس</button></div><div id="slxReply"></div>' : '<div class="slx-note" id="slxSoon">الخطوة دي بتستخدم المدرّس الذكي، وجاية في بند لاحق. اكتب ردّك وكمّل.</div>') +
      '</div>';
    var next = el('slxNext');
    next.disabled = true;
    next.textContent = 'التالي';
    el('slxAnswer').oninput = function () {
      var has = el('slxAnswer').value.trim().length > 0;
      next.disabled = !has;
      if (has && state.dims) state.dims.transfer = 1;
    };
    if (hasTeacher) {
      var hist = [];
      el('slxAsk').onclick = function () {
        var text = el('slxAnswer').value.trim();
        if (!text) return;
        var box = el('slxReply');
        box.innerHTML = '<div class="slx-small">بيبعت للمدرّس...</div>';
        fetch(window.ZICO_TEACHER_URL, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ target: l.target_sentence, situation: situation, level: l.level || '', session: l.id, message: text, history: hist })
        }).then(function (r) {
          return r.json().then(function (j) { return { ok: r.ok, status: r.status, j: j }; });
        }).then(function (res) {
          var reply = (res.j && res.j.data && res.j.data.reply) || '';
          if (!res.ok || !reply) {
            box.innerHTML = '<div class="slx-note">' + esc((res.j && res.j.error) || 'المدرّس مش متاح دلوقتي.') + '</div>';
            return;
          }
          hist.push({ role: 'user', text: text }); hist.push({ role: 'teacher', text: reply });
          box.innerHTML = '<div class="slx-card"><div class="slx-small">المدرّس</div><div class="slx-ar" dir="auto">' + esc(reply) + '</div></div>';
          next.disabled = false;
          if (state.dims) state.dims.transfer = 1;
        }).catch(function () {
          box.innerHTML = '<div class="slx-note">مش قادر أوصل للمدرّس دلوقتي. تقدر تكمّل الدرس عادي.</div>';
        });
      };
    }
  }

  function stepRecall(l) {
    var body = el('slxBody');
    body.innerHTML =
      '<div class="slx-head"><span class="slx-n">10</span><b>الاستدعاء من الذاكرة</b></div>' +
      '<p class="slx-say">' + esc(l.recall_test) + '</p>' +
      '<div class="slx-card">' +
        '<textarea class="slx-input" id="slxRecall" rows="3" dir="ltr" placeholder="اكتب الجملة هنا"></textarea>' +
        '<div class="slx-center" style="margin-top:12px"><button class="slx-btn or" id="slxCheck">صحّح</button></div>' +
      '</div>' +
      '<div id="slxVerdict"></div>';
    var next = el('slxNext');
    next.disabled = true;
    next.textContent = 'خلصت الدرس';
    el('slxCheck').onclick = function () {
      var val = el('slxRecall').value;
      if (!val.trim()) return;
      var r = SL.checkRecall(l, val);
      var box = el('slxVerdict');
      var head = r.result === 'exact' ? 'زي الجملة بالظبط.'
        : r.result === 'close' ? 'قريب. كل المعنى موجود، في كلمة زيادة أو ترتيب مختلف شوية.'
        : 'ناقص حاجة.';
      var miss = r.missing_chunks.length
        ? '<div class="slx-miss"><b>المقاطع الناقصة:</b>' +
          r.missing_chunks.map(function (c) { return '<span class="slx-chip" dir="ltr">' + esc(c) + '</span>'; }).join(' ') + '</div>'
        : '';
      /* a word already named inside a missing chunk is not repeated as a loose word */
      var inChunks = {};
      r.missing_chunks.forEach(function (c) { SL.words(c).forEach(function (w) { inChunks[w] = 1; }); });
      var loose = r.missing_words.filter(function (w) { return !inChunks[w]; });
      var words = loose.length
        ? '<div class="slx-small">كلمات مش موجودة: <span dir="ltr">' + esc(loose.join(' ')) + '</span></div>'
        : '';
      var target = r.result === 'exact' ? '' :
        '<div class="slx-small">الجملة الأصلية: <span dir="ltr">' + esc(l.target_sentence) + '</span></div>';
      box.innerHTML = '<div class="slx-card"><b>' + head + '</b>' + miss + words + target + '</div>';
      state.recallResult = r.result;
      if (state.dims) {
        if (r.result === 'exact' || r.result === 'close') state.dims.production = 1;
        if (r.result === 'exact') state.dims.retention = 1;
      }
      next.disabled = false;
    };
  }

  function stepLater() {
    var body = el('slxBody');
    body.innerHTML =
      '<div class="slx-head"><span class="slx-n">…</span><b>الخطوات الجاية</b></div>' +
      '<p class="slx-say">الخطوات من 8 لـ 10 (التنويعات، الموقف، الاستدعاء) بتتضاف في البنود الجاية.</p>' +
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
    else if (step === 4) stepChunkAudio(l);
    else if (step === 5) stepEcho(l);
    else if (step === 6) stepShadow(l);
    else if (step === 7) stepRecord(l);
    else if (step === 8) stepVariations(l);
    else if (step === 9) stepDialogue(l);
    else if (step === 10) stepRecall(l);
    else stepLater();
  }

  /* ---- progress and spaced review (issue #14) ---- */
  function saveProgress() {
    if (!window.Review || !state.lesson) return;
    var recs = Review.load();
    var rec = Review.recordFor(recs, state.lesson.id);
    recs[state.lesson.id] = Review.finish(rec, { id: state.lesson.id, dims: state.dims || {} });
    Review.save(recs);
  }
  function reviewCard() {
    if (!window.Review) return '';
    var due = Review.due(Review.load());
    if (!due.length) return '';
    var rows = due.slice(0, 5).map(function (d) {
      var l = findLesson(d.id);
      var name = l ? l.target_sentence : d.id;
      return '<div class="row"><span dir="ltr" style="font-weight:700">' + esc(name) + '</span>' +
        '<button class="chip on" onclick="SentenceLesson.open(\'' + d.id + '\')">راجع</button></div>';
    }).join('');
    return '<div class="card" id="slxReview"><b>مراجعة اليوم</b> <span class="small">' + due.length + ' جملة مستنية</span>' + rows + '</div>';
  }
  /* the review list rides on the home tab. Watch the rendered screen rather than assume how
     the app dispatches tabs, so it survives whatever the tab code does. */
  function activeTab() {
    var b = document.querySelector('#tabs button.on');
    return b ? (b.textContent || '').trim() : '';
  }
  function injectReview() {
    try {
      if (activeTab().indexOf('الرئيسية') < 0) return;
      var app = document.getElementById('app');
      if (!app || document.getElementById('slxReview')) return;
      var card = reviewCard();
      if (!card) return;
      app.insertAdjacentHTML('afterbegin', card);
    } catch (e) {}
  }
  function hookHome() {
    try {
      if (typeof MutationObserver === 'undefined') return;
      var obs = new MutationObserver(function () { injectReview(); });
      obs.observe(document.body, { childList: true, subtree: true });
      setTimeout(injectReview, 600);
    } catch (e) {}
  }
  hookHome();

  /* ---- the lesson path is the sentence path now (issue #16) ----
     The word units are still in the app but they are hidden and unreachable: the learn tab
     shows the six sample sentence lessons in order, each unlocked by finishing the one before. */
  function sentencePathHTML() {
    var ls = allLessons();
    if (!ls.length) return '';
    var recs = (window.Review && Review.load()) || {};
    var rows = ls.map(function (l, i) {
      var done = !!(recs[l.id] && recs[l.id].reps);
      var prevDone = i === 0 || !!(recs[ls[i - 1].id] && recs[ls[i - 1].id].reps);
      var open = i === 0 || prevDone;
      var cls = done ? 'done' : (open ? '' : 'lock');
      var label = done ? 'خلصته' : (open ? 'ابدأ' : 'مقفول');
      return '<div class="lnode"><button class="lbtn ' + cls + '" ' +
        (open ? 'onclick="SentenceLesson.open(\'' + l.id + '\')"' : 'disabled') +
        ' aria-label="' + esc(l.target_sentence) + '">' + (done ? '✓' : (open ? (i + 1) : '🔒')) + '</button>' +
        '<div class="small mini" style="margin-top:4px" dir="ltr">' + esc(l.target_sentence) + '</div>' +
        '<div class="small mini">' + label + '</div></div>';
    }).join('');
    return '<h2 style="margin-top:18px">مسار الجمل</h2>' +
      '<div class="card"><div class="small">كل درس جملة واحدة تتعلّمها بالسمع والتكرار والاستخدام. الدرس بيفتح اللي بعده.</div></div>' +
      '<div id="slxPath">' + rows + '</div>';
  }
  function injectPath() {
    try {
      if (activeTab().indexOf('تعلّم') < 0) return;
      var app = document.getElementById('app');
      if (!app) return;
      if (document.getElementById('slxPath')) return;
      var html = sentencePathHTML();
      if (!html) return;
      /* the sentence path is the learn screen: everything the old learn tab rendered is hidden,
         so nothing from the word lessons can be opened from here */
      Array.prototype.forEach.call(app.children, function (n) {
        if (n.classList.contains('apphead') || n.id === 'slxPath') return;
        n.style.display = 'none';
      });
      var head = app.querySelector('.apphead');
      if (head) head.insertAdjacentHTML('afterend', html); else app.insertAdjacentHTML('afterbegin', html);
    } catch (e) {}
  }
  function hookLearn() {
    try {
      if (typeof MutationObserver === 'undefined') return;
      new MutationObserver(function () { injectPath(); }).observe(document.body, { childList: true, subtree: true });
      setTimeout(injectPath, 700);
    } catch (e) {}
  }
  hookLearn();
  window.SentencePath = { html: sentencePathHTML, inject: injectPath };
  window.SentenceReview = { card: reviewCard, save: saveProgress };

  function open(id) {
    var l = findLesson(id);
    if (!l) { console.warn('sentence lesson not found: ' + id); return false; }
    state.id = id; state.lesson = l;
    state.accent = storedAccent() || (l.reference_audio && l.reference_audio.accent) || 'en-US';
    state.dims = { listening: 0, meaning: 0, imitation: 0, production: 0, transfer: 0, retention: 0 };
    state.recallResult = null;
    shell();
    el('slx').classList.add('open');
    render(1);
    return true;
  }
  function close() {
    try { speechSynthesis.cancel(); } catch (e) {}
    try { if (window.__slxRec && window.__slxRec.mr && window.__slxRec.mr.state === 'recording') window.__slxRec.mr.stop(); } catch (e) {}
    var d = el('slx');
    if (d) d.classList.remove('open');
  }

  /* ---- accent setting (issue #13): stored on the device, applied from the next lesson ---- */
  function currentAccent() { return storedAccent() || 'en-US'; }
  function setAccent(a) {
    if (a !== 'en-US' && a !== 'en-GB') return currentAccent();
    try { localStorage.setItem(ACCENT_KEY, a); } catch (e) {}
    /* ST and SCR are top-level consts in the app bundle, so reach them by name, not off window */
    try { if (typeof ST !== 'undefined' && ST.settings) ST.settings.accent = (a === 'en-GB' ? 'UK' : 'US'); } catch (e) {}
    try { if (typeof SCR !== 'undefined' && SCR.settings) SCR.settings(); } catch (e) {}
    return a;
  }
  /* empty when the device has a voice for this accent, otherwise the note to show */
  function accentNote(a) {
    a = a || currentAccent();
    if (!voicesReady) return '';
    if (voiceFor(a)) return '';
    return a === 'en-GB'
      ? 'الجهاز ده مفيهوش صوت بريطاني، فهنستخدم أقرب صوت متاح. تقدر تجرب متصفح تاني.'
      : 'الجهاز ده مفيهوش صوت أمريكي، فهنستخدم أقرب صوت متاح. تقدر تجرب متصفح تاني.';
  }
  window.setLessonAccent = setAccent;
  window.lessonAccent = currentAccent;
  window.lessonAccentNote = accentNote;

  window.SentenceLesson = { open: open, close: close, lessons: allLessons, find: findLesson,
    accent: currentAccent, setAccent: setAccent, accentNote: accentNote, voiceAvailable: function (a) { return !!voiceFor(a || currentAccent()); } };
})();
