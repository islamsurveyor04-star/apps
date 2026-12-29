/* منصة ماث لغات — قسم المعلّم + قسم الطلاب */
(function () {
  "use strict";
  var DATA = null, AUDIO = {}, app = document.getElementById("app");
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var progress = store.get("ml_progress", {});
  var exProgress = store.get("ml_ex", {});
  var AR = ["", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩", "١٠", "١١", "١٢", "١٣", "١٤", "١٥", "١٦", "١٧", "١٨", "١٩", "٢٠", "٢١", "٢٢", "٢٣", "٢٤", "٢٥", "٢٦", "٢٧", "٢٨", "٢٩", "٣٠", "٣١", "٣٢", "٣٣", "٣٤", "٣٥"];
  function an(n) { return AR[n] || String(n); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  /* keep runs of Arabic-Indic digits from being re-ordered by bidi */
  /* math runs must read left-to-right: Western digits inside an LTR span */
  function iso(s) {
    s = esc(s);
    /* keep a short English term in one piece inside Arabic text (max 4 words, 22 chars) */
    s = s.replace(/(?:\b[A-Za-z][A-Za-z'\u2019]{0,}\b[ ]){1,3}\b[A-Za-z][A-Za-z'\u2019]{0,}\b/g, function (m) {
      return m.length <= 22 ? '<span class="ltr" style="white-space:nowrap">' + m + "</span>" : m;
    });
    return s.replace(/[\u0660-\u06690-9]+(?:\s*[+\-\u00d7\u00f7=<>]\s*[\u0660-\u06690-9]+)+[.\u060c\u061f]?/g, function (m) {
      var w = m.replace(/[\u0660-\u0669]/g, function (d) { return String("\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(d)); });
      return '<span class="eq" dir="ltr">' + w + "</span>";
    }).replace(/\^\(([^)]*)\)/g, "<sup>$1</sup>").replace(/\^([A-Za-z0-9\u0660-\u0669]+)/g, "<sup>$1</sup>");
  }
  /* escape + superscripts, for left-to-right math content */
  function fmt(s) {
    return esc(s)
      .replace(/\^\(([^)]*)\)/g, "<sup>$1</sup>")
      .replace(/\^([A-Za-z0-9\u0660-\u0669]+)/g, "<sup>$1</sup>");
  }

  var IC_MIC = '<svg class="ic" viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><rect x="17" y="6" width="14" height="24" rx="7" fill="#1d4ed8"/><path d="M11 23a13 13 0 0 0 26 0" fill="none" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round"/><path d="M24 36v7M16 43h16" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round"/></svg>';
  var IC_BAG = '<svg class="ic" viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M5 10h13a5 5 0 0 1 5 5v25a5 5 0 0 0-5-5H5z" fill="#1d4ed8"/><path d="M43 10H30a5 5 0 0 0-5 5v25a5 5 0 0 1 5-5h13z" fill="#1d4ed8" opacity=".7"/></svg>';
  function grade(id) { return DATA.grades.filter(function (g) { return g.id === id; })[0]; }
  function shortName(id) {
    if (/^kg/.test(id)) return id.toUpperCase();
    if (/^prep/.test(id)) return "Prep" + id.slice(4);
    if (/^sec/.test(id)) return "Sec" + id.slice(3);
    return id.toUpperCase();
  }
  function shortGrade(id) {
    var m = /^prep(\d)$/.exec(id); if (m) return an(+m[1]) + " إعدادي";
    m = /^sec(\d)$/.exec(id); if (m) return an(+m[1]) + " ثانوي";
    if (/^kg/.test(id)) return id.toUpperCase();
    return id.toUpperCase();
  }
  function ready(g) { return g.status === "ready" && g.lessons.length > 0; }

  /* ---------- shared bits ---------- */
  function head(title, back) {
    return '<header class="top">' + (back ? '<button class="btn sm" data-go="' + back + '">‹ رجوع</button>' : "") +
      '<h1>' + esc(title) + '</h1><button class="btn sm" id="inst" hidden>تثبيت</button></header>';
  }
  function gradeList(mode) {
    var h = "";
    DATA.grades.forEach(function (g) {
      var done = ready(g);
      var href = "#/" + mode + "/" + g.id;
      h += '<a class="lc" href="' + (done ? href : "javascript:void(0)") + '"' + (done ? "" : ' style="opacity:.62"') + ">" +
        '<span class="num">' + esc(shortName(g.id)) + "</span>" +
        '<span class="tx"><b>' + esc(g.nameAr) + "</b><small>" +
        (done ? g.lessons.length + " درس" : "قريبًا — هيكل جاهز") + "</small></span>" +
        '<span class="st">' + (done ? "‹" : "") + "</span></a>";
    });
    return h;
  }
  function gradePage(mode, id) {
    var g = grade(id); if (!g) return home();
    var h = head(g.nameAr + " • " + (mode === "t" ? "المعلّم" : "الطلاب"), "#/" + mode);
    h += '<main><div class="card"><h2>' + esc(g.nameAr) + " <span class=\"muted small ltr\">" + esc(g.nameEn) + "</span></h2>" +
      '<p class="muted" style="margin:0">' + esc(g.summary) + "</p></div>";
    if (!ready(g)) {
      h += '<div class="card"><h3>المواضيع اللي هتتضاف</h3>' + g.topics.map(function (t) { return '<div class="topic">' + esc(t) + "</div>"; }).join("") + "</div>";
    } else {
      if (mode === "t") {
        h += '<div class="card"><h3>الصوت</h3><p class="small muted" style="margin-top:0">شرح كل درس بصوت المعلّم، تقدر تسمعه قبل الحصة أو تسمعه للطلاب.</p>' +
          '<button class="btn p wide" id="dl">نزّل كل صوت الدروس (أوفلاين)</button><p class="small muted" id="dls" style="margin:8px 0 0"></p></div>';
      }
      h += "<div>";
      g.lessons.forEach(function (l, i) {
        var p = progress[l.id];
        h += '<a class="lc" href="#/' + mode + "/" + g.id + "/" + i + '"><span class="num">' + an(i + 1) + "</span>" +
          '<span class="tx"><b>' + esc(l.titleAr) + "</b><small>" + esc(l.titleEn) + "</small></span>" +
          '<span class="st">' + (p && p.best >= 3 ? "✓" : "‹") + "</span></a>";
      });
      h += "</div>";
    }
    h += "</main>";
    return h;
  }

  /* ---------- teacher lesson ---------- */
  var audioEl = null, curLesson = null, rate = 1;
  function audioCard(l, title, hasAudio) {
    var h = '<div class="card"><h3>' + esc(title) + "</h3>";
    if (hasAudio) {
      h += '<div class="audio"><button class="play" id="pp" aria-label="تشغيل">▶</button>' +
        '<div style="flex:1;min-width:150px"><div class="bar"><i id="pb"></i></div><div class="small muted" id="tm" style="margin-top:6px">٠:٠٠</div></div></div>' +
        '<div class="spd" style="margin-top:12px">' +
        [0.75, 1, 1.25].map(function (s) { return '<button data-rate="' + s + '" aria-pressed="' + (s === 1) + '"><span dir="ltr">' + (s === 1 ? "1×" : s === 0.75 ? "0.75×" : "1.25×") + "</span></button>"; }).join("") +
        "</div>";
    } else {
      h += '<p class="small" style="margin:0 0 10px">التسجيل الصوتي لسه بيتجهّز. الشرح الكامل مكتوب تحت، وتقدر تسمعه بصوت الجهاز دلوقتي.</p>' +
        '<button class="btn wide" id="devvoice">اسمع بصوت الجهاز</button>';
    }
    return h + "</div>";
  }

  function teacherLesson(g, i) {
    var l = g.lessons[i];
    curLesson = l;
    var hasAudio = !!AUDIO[l.audio];
    var h = head("درس " + an(i + 1) + " • " + shortGrade(g.id), "#/t/" + g.id);
    h += '<main><div class="card"><span class="pill">شرح المعلّم</span>' + (l.unitAr ? '<p class="small muted" style="margin:0 0 6px">' + iso(l.unitAr) + "</p>" : "") + '<h2>' + esc(l.titleAr) + '</h2>' +
      '<p class="muted" style="margin:0"><span class="ltr">' + esc(l.titleEn) + "</span></p></div>";

    h += audioCard(l, "اسمع الشرح", hasAudio);

    h += '<div class="card"><h3>النص اللي بتشرح بيه</h3><p style="margin:0">' + iso(l.script) + "</p></div>";

    h += '<div class="card"><h3>خطة الحصة</h3><ul class="plan">' + l.plan.map(function (s) {
      return '<li><span class="t">' + iso(s.t) + '</span><span class="d"><b>' + esc(s.h) + "</b><span>" + iso(s.d) + "</span></span></li>";
    }).join("") + "</ul></div>";

    h += '<div class="card"><h3>أسئلة اختبار الطلاب</h3>' + l.quiz.map(function (q, qi) {
      return '<div class="qq"><div class="q">' + an(qi + 1) + ". " + mq(q.q) + '</div><div class="ans">' + mq(q.o[q.a]) + " — " + iso(q.why || "") + "</div></div>";
    }).join("") + "</div>";

    h += '<div class="card"><h3>محتوى الدرس بالإنجليزي</h3>' +
      '<p class="muted" style="margin-top:0"><span class="ltr">' + esc(l.idea) + "</span></p>" +
      '<ul class="ex">' + l.explanation.map(function (e) { return '<li class="en">' + iso(e) + "</li>"; }).join("") + "</ul>" +
      '<h3>الكلمات</h3><div class="words">' + l.words.map(function (w) { return '<div class="w"><span>' + esc(w.en) + "</span><i>" + esc(w.ar) + "</i></div>"; }).join("") + "</div>" +
      '<h3>الأمثلة</h3>' + l.examples.map(function (e) {
        return '<div class="qq en"><div class="q">' + iso(e.q) + "</div><ol class=\"steps\">" +
          e.steps.map(function (s) { return "<li>" + iso(s) + "</li>"; }).join("") + '</ol><div class="ans">' + iso(e.answer) + "</div></div>";
      }).join("") + "</div>";

    h += '<nav class="nav"><a class="btn p" href="#/s/' + g.id + "/" + i + '">افتح نسخة الطالب</a>' +
      (i + 1 < g.lessons.length ? '<a class="btn" href="#/t/' + g.id + "/" + (i + 1) + '">الدرس اللي بعده ‹</a>' : "") + "</nav></main>";
    return h;
  }

  function wireAudio(l) {
    if (!AUDIO[l.audio]) {
      var dv = document.getElementById("devvoice");
      if (dv) dv.onclick = function () { speakDevice(l.script, dv); };
      return;
    }
    if (!audioEl) { audioEl = new Audio(); audioEl.preload = "metadata"; }
    audioEl.src = l.audio; audioEl.playbackRate = rate;
    var pp = document.getElementById("pp"), pb = document.getElementById("pb"), tm = document.getElementById("tm");
    function fmt(s) { if (!isFinite(s)) return "٠:٠٠"; var m = Math.floor(s / 60), x = Math.floor(s % 60); return m + ":" + (x < 10 ? "0" : "") + x; }
    function paint() {
      if (audioEl.duration) { pb.style.width = (audioEl.currentTime / audioEl.duration * 100) + "%"; }
      tm.textContent = fmt(audioEl.currentTime) + " / " + fmt(audioEl.duration || 0);
      pp.textContent = audioEl.paused ? "▶" : "❚❚";
    }
    pp.onclick = function () { if (audioEl.paused) { audioEl.play(); } else { audioEl.pause(); } };
    audioEl.onplay = paint; audioEl.onpause = paint; audioEl.ontimeupdate = paint;
    audioEl.onloadedmetadata = paint; audioEl.ondurationchange = paint;
    audioEl.onended = function () { pp.textContent = "▶"; pb.style.width = "0%"; paint(); };
    audioEl.onerror = function () { tm.textContent = "الصوت مش متاح دلوقتي"; };
    Array.prototype.forEach.call(document.querySelectorAll("[data-rate]"), function (b) {
      b.onclick = function () {
        rate = parseFloat(b.dataset.rate); audioEl.playbackRate = rate;
        Array.prototype.forEach.call(document.querySelectorAll("[data-rate]"), function (x) { x.setAttribute("aria-pressed", x === b); });
      };
    });
    paint();
  }
  function speakDevice(text, btn) {
    if (!("speechSynthesis" in window)) { btn.textContent = "الجهاز مش بيدعم الصوت"; return; }
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); btn.textContent = "اسمع بصوت الجهاز"; return; }
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "ar-EG"; u.rate = 0.95;
    var v = (speechSynthesis.getVoices() || []).filter(function (x) { return /ar/i.test(x.lang); })[0];
    if (v) u.voice = v;
    u.onend = function () { btn.textContent = "اسمع بصوت الجهاز"; };
    btn.textContent = "إيقاف";
    speechSynthesis.speak(u);
  }

  /* ---------- student lesson ---------- */
  function studentLesson(g, i) {
    var l = g.lessons[i];
    var h = head("درس " + an(i + 1) + " • " + shortGrade(g.id), "#/s/" + g.id);
    h += '<main><div class="card"><span class="pill">درس الطالب</span>' + (l.unitAr ? '<p class="small muted" style="margin:0 0 6px">' + iso(l.unitAr) + "</p>" : "") + '<h2>' + esc(l.titleAr) + "</h2>" +
      '<p class="muted" style="margin:0"><span class="ltr">' + esc(l.titleEn) + "</span></p>" +
      '<div class="words" style="margin-top:10px"><div class="w"><span>' + esc(l.termEn) + "</span><i>" + esc(l.termAr) + "</i></div></div></div>";

    h += audioCard(l, "اسمع شرح الدرس", !!AUDIO[l.audio]);

    h += '<div class="card"><h3>فهمها بالعربي</h3><ul class="ex">' + l.ar.map(function (x) {
        if (typeof x === "string") return "<li>" + iso(x) + "</li>";
        if (!x || typeof x !== "object") return "<li>" + iso(x) + "</li>";
        var txt = x.t != null ? x.t : (x.text != null ? x.text : (x.ar != null ? x.ar : ""));
        var fs = x.f != null ? x.f : (x.formula != null ? x.formula : null);
        fs = fs == null ? [] : (Array.isArray(fs) ? fs : [fs]);
        return "<li>" + iso(txt) + fs.map(function (f) { return '<div class="formula">' + fmt(f) + "</div>"; }).join("") + "</li>";
      }).join("") + "</ul>" +
      '<h3>الشرح بالإنجليزي</h3><ul class="ex">' + l.explanation.map(function (e) { return '<li class="en">' + fmt(e) + "</li>"; }).join("") + "</ul></div>";

    h += '<div class="card"><h3>كلمات مهمة</h3><div class="words">' + l.words.map(function (w) { return '<div class="w"><span>' + esc(w.en) + "</span><i>" + esc(w.ar) + "</i></div>"; }).join("") + "</div></div>";

    h += '<div class="card"><h3>أمثلة محلولة</h3>' + l.examples.map(function (e) {
      return '<div class="qq en"><div class="q">' + fmt(e.q) + "</div><ol class=\"steps\">" +
        e.steps.map(function (s) { return "<li>" + fmt(s) + "</li>"; }).join("") + '</ol><div class="ans">' + fmt(e.answer) + "</div></div>";
    }).join("") + "</div>";

    var exp = exProgress[l.id] || { best: 0 };
    h += '<div class="card" id="ex"><h3>تمارين (' + an(l.exercises.length) + ')</h3>' +
      '<p class="small muted" style="margin-top:0">اكتب إجابتك واضغط تحقق. بنسجّل أفضل نتيجة ليك لوحدنا.</p>' +
      l.exercises.map(function (e, k) {
        var box = '<div class="qq en" data-e="' + k + '"><div class="q">' + an(k + 1) + ". " + iso(e.q) + "</div>" +
          (e.f ? '<div class="formula">' + fmt(e.f) + "</div>" : "");
        if (e.accept && e.accept.length) {
          box += '<div class="ex-row"><input class="ex-in" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="الإجابة" aria-label="الإجابة">' +
            '<button class="btn sm ex-go">تحقق</button></div><p class="ex-fb"></p>' +
            '<button class="btn sm show ex-reveal">شوف الحل</button><div class="ans hidden">' + iso(e.answer) + "</div>";
        } else {
          box += '<button class="btn sm show">أظهر الإجابة</button><div class="ans hidden">' + iso(e.answer) + "</div>";
        }
        return box + "</div>";
      }).join("") +
      '<p class="small muted" id="exbest" style="margin:10px 0 0">أفضل نتيجة في التمارين: ' +
      (exp.best ? an(exp.best) + " من " + an(l.exercises.length) : "لسه مفيش") + "</p></div>";

    var p = progress[l.id] || { best: 0 };
    h += '<div class="card" id="quiz"><h3>اختبار قصير (' + an(l.quiz.length) + ' أسئلة)</h3>' +
      '<p class="small muted" style="margin-top:0">اختار الإجابة الصح. هتعرف نتيجتك في الآخر.</p>' +
      l.quiz.map(function (q, qi) {
        return '<div class="qq" data-q="' + qi + '"><div class="q">' + an(qi + 1) + ". " + mq(q.q) + "</div>" +
          (q.f ? '<div class="formula">' + fmt(q.f) + "</div>" : "") +
          q.o.map(function (o, oi) { return '<button class="opt" data-o="' + oi + '">' + mq(o) + "</button>"; }).join("") +
          '<p class="why hidden"></p></div>';
      }).join("") +
      '<div id="qres" style="margin-top:14px"></div>' +
      '<p class="small muted" id="qbest" style="margin:10px 0 0">أفضل نتيجة ليك: ' + (p.best ? an(p.best) + " من " + an(l.quiz.length) : "لسه مفيش") + "</p></div>";

    h += '<nav class="nav"><a class="btn" href="#/t/' + g.id + "/" + i + '">نسخة المعلّم</a>' +
      (i + 1 < g.lessons.length ? '<a class="btn p" href="#/s/' + g.id + "/" + (i + 1) + '">الدرس اللي بعده ‹</a>' : "") + "</nav></main>";
    return h;
  }

  function mq(q) {
    var s = String(q);
    if (/[\u0600-\u06FF]/.test(s)) return iso(s);
    return '<span class="eq" dir="ltr">' + fmt(s) + "</span>";
  }
  /* answers typed by the student: normalize Arabic digits, spaces and math signs */
  function normAns(v) {
    return String(v == null ? "" : v)
      .replace(/[\u0660-\u0669]/g, function (d) { return String("\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(d)); })
      .replace(/[\u00d7\u2715*\u00b7]/g, "*").replace(/[\u00f7]/g, "/").replace(/[\u2212\u2013\u2014]/g, "-")
      .replace(/\s+/g, "").replace(/[=]/g, "").toLowerCase();
  }

  function wireExercises(l) {
    var boxes = document.querySelectorAll("#ex .qq[data-e]");
    if (!boxes.length) return;
    var state = {};
    l.exercises.forEach(function (e, k) { state[k] = { done: false, revealed: false, tries: 0 }; });
    function saveBest() {
      var solved = 0;
      Object.keys(state).forEach(function (k) { if (state[k].done) solved++; });
      var p = exProgress[l.id] || { best: 0 };
      if (solved > p.best) { p.best = solved; exProgress[l.id] = p; store.set("ml_ex", exProgress); }
      var el = document.getElementById("exbest");
      if (el) el.textContent = "أفضل نتيجة في التمارين: " + an(p.best) + " من " + an(l.exercises.length);
    }
    Array.prototype.forEach.call(boxes, function (box) {
      var k = +box.dataset.e, e = l.exercises[k];
      var input = box.querySelector(".ex-in"), go = box.querySelector(".ex-go"),
          fb = box.querySelector(".ex-fb"), reveal = box.querySelector(".ex-reveal");
      if (!input || !go) return;
      function check() {
        if (state[k].done) return;
        var v = normAns(input.value);
        if (!v) { fb.className = "ex-fb bad"; fb.textContent = "اكتب إجابتك الأول."; return; }
        var ok = (e.accept || []).some(function (a) { return normAns(a) === v; });
        if (ok) {
          state[k].done = true;
          input.classList.add("ok"); input.disabled = true;
          go.disabled = true; go.textContent = "صح";
          fb.className = "ex-fb ok"; fb.textContent = "صح ✓";
          saveBest();
        } else {
          state[k].tries++;
          input.classList.add("bad");
          fb.className = "ex-fb bad";
          fb.textContent = state[k].tries >= 2 ? "لسه مش صح. بص على الخطوات في «شوف الحل»، وجرب تاني." : "مش صح، جرّب تاني.";
        }
      }
      go.onclick = check;
      input.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); check(); } });
      input.addEventListener("input", function () { input.classList.remove("bad"); });
      if (reveal) reveal.addEventListener("click", function () {
        var a = reveal.nextElementSibling; a.classList.toggle("hidden");
        if (!a.classList.contains("hidden")) state[k].revealed = true;
        reveal.textContent = a.classList.contains("hidden") ? "شوف الحل" : "اخفِ الحل";
      });
    });
  }

  function wireQuiz(l) {
    wireExercises(l);
    var answered = {}, total = l.quiz.length;
    Array.prototype.forEach.call(document.querySelectorAll(".show"), function (b) {
      b.onclick = function () {
        var a = b.nextElementSibling; a.classList.toggle("hidden");
        b.textContent = a.classList.contains("hidden") ? "أظهر الإجابة" : "أخفِ الإجابة";
      };
    });
    Array.prototype.forEach.call(document.querySelectorAll("#quiz .qq[data-q]"), function (box) {
      var qi = +box.dataset.q, q = l.quiz[qi];
      Array.prototype.forEach.call(box.querySelectorAll(".opt"), function (btn) {
        btn.onclick = function () {
          if (answered[qi] != null) return;
          var oi = +btn.dataset.o;
          answered[qi] = oi;
          box.querySelectorAll(".opt").forEach(function (b) { b.classList.remove("sel"); });
          btn.classList.add("sel");
          var why = box.querySelector(".why");
          if (oi === q.a) { btn.classList.add("ok"); why.innerHTML = "صح ✅ " + iso(q.why || ""); }
          else {
            btn.classList.add("bad");
            box.querySelectorAll(".opt")[q.a].classList.add("ok");
            why.innerHTML = "الإجابة الصح: " + mq(q.o[q.a]) + ". " + iso(q.why || "");
          }          why.classList.remove("hidden");
          if (Object.keys(answered).length === total) finish();
        };
      });
    });
    function finish() {
      var score = 0;
      l.quiz.forEach(function (q, i) { if (answered[i] === q.a) score++; });
      var p = progress[l.id] || { best: 0 };
      p.best = Math.max(p.best, score);
      progress[l.id] = p; store.set("ml_progress", progress);
      var bl = document.getElementById("qbest");
      if (bl) bl.textContent = "أفضل نتيجة ليك: " + an(p.best) + " من " + an(total);
      var msg = score === total ? "ممتاز! كل الإجابات صح." : score >= total - 1 ? "قريب جدًا — راجع اللي غلط." : "راجع الدرس تاني وجرب الاختبار من جديد.";
      document.getElementById("qres").innerHTML = '<div class="card" style="margin:0;background:#f8faff"><div class="score"><span class="big">' +
        an(score) + " من " + an(total) + '</span><b>' + esc(msg) + '</b></div><button class="btn wide p" style="margin-top:12px" onclick="location.reload()">أعد الاختبار</button></div>';
      document.getElementById("qres").scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  /* ---------- home ---------- */
  function home() {
    var total = 0, done = 0;
    DATA.grades.forEach(function (g) { if (ready(g)) { total += g.lessons.length; done += g.lessons.filter(function (l) { return progress[l.id]; }).length; } });
    var h = head("موسوعة الماث لغات", null);
    h += '<main><div class="card hero"><h2>موسوعة الماث لغات</h2><p>قسم للمعلّم يشرح منه، وقسم للطالب يتعلّم ويمتحن.</p>' +
      '<div class="chip">' + an(total) + " درس جاهز • " + an(DATA.grades.length) + " صف</div></div>" +
      '<div class="grid two">' +
      '<a class="btn big" href="#/t">' + IC_MIC + '<span><b>قسم المعلّم</b><small>شرح كل درس بصوتك + خطة الحصة</small></span></a>' +
      '<a class="btn big" href="#/s">' + IC_BAG + '<span><b>قسم الطلاب</b><small>الدرس + التمارين + اختبار قصير</small></span></a>' +
      "</div>";
    h += '<div class="card" style="margin-top:14px"><h3>الصفوف الجاهزة</h3>';
    DATA.grades.forEach(function (g) { if (ready(g)) h += '<div class="topic">' + esc(g.nameAr) + " — " + an(g.lessons.length) + " درس</div> "; });
    h += '<p class="small muted" style="margin:10px 0 0">الباقي هيكل جاهز، وهيتحوّل لدروس بنفس الترتيب.</p></div>';
    h += '<footer>اتعمل ' + esc(DATA.build) + " • يشتغل أوفلاين بعد أول فتح</footer></main>";
    return h;
  }

  /* ---------- router ---------- */
  function render() {
    var p = (location.hash || "#/").replace(/^#\/?/, "").split("/").filter(Boolean);
    var html, after = null;
    if (!p.length) html = home();
    else if (p[0] === "t" || p[0] === "s") {
      if (!p[1]) {
        html = head(p[0] === "t" ? "قسم المعلّم" : "قسم الطلاب", "#/") +
          '<main><div class="card"><h2>' + (p[0] === "t" ? "قسم المعلّم" : "قسم الطلاب") + "</h2><p class=\"muted\" style=\"margin:0\">" +
          (p[0] === "t" ? "اختار الصف، وبعدها الدرس: تسمع الشرح وتشرح منه." : "اختار الصف والدرس: تشرح، تتمرن، وتعمل اختبار قصير.") + "</p></div>" +
          gradeList(p[0]) + "</main>";
      } else if (p[2] == null) html = gradePage(p[0], p[1]);
      else {
        var g = grade(p[1]), i = +p[2];
        if (!g || !g.lessons[i]) { location.hash = "#/" + p[0]; return; }
        html = p[0] === "t" ? teacherLesson(g, i) : studentLesson(g, i);
        after = p[0] === "t" ? function () { wireAudio(g.lessons[i]); } : function () { wireAudio(g.lessons[i]); wireQuiz(g.lessons[i]); };
      }
    } else html = home();
    app.innerHTML = html;
    wireCommon();
    if (after) after();
    scrollTo(0, 0);
  }
  function wireCommon() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-go]"), function (b) { b.onclick = function () { location.hash = b.dataset.go; }; });
    var dl = document.getElementById("dl");
    if (dl) dl.onclick = downloadAll;
    if (window.__dp) { var inst = document.getElementById("inst"); if (inst) { inst.hidden = false; inst.onclick = function () { window.__dp.prompt(); }; } }
  }

  /* ---------- offline audio pack ---------- */
  function downloadAll() {
    var btn = document.getElementById("dl"), st = document.getElementById("dls");
    var files = Object.keys(AUDIO);
    if (!files.length) { st.textContent = "التسجيلات لسه بتتجهّز — أول ما تنزل هتظهر هنا."; return; }
    btn.disabled = true;
    var done = 0;
    st.textContent = "بنزّل ٠ من " + an(files.length);
    function step() {
      if (done >= files.length) { btn.disabled = false; btn.textContent = "الصوت كله اتحفظ أوفلاين ✅"; st.textContent = ""; return; }
      var f = files[done];
      fetch(f, { cache: "force-cache" }).then(function () { done++; st.textContent = "بنزّل " + an(done) + " من " + an(files.length); step(); })
        .catch(function () { done++; st.textContent = "بنزّل " + an(done) + " من " + an(files.length); step(); });
    }
    step();
  }

  /* ---------- boot ---------- */
  Promise.all([
    fetch("data.json").then(function (r) { return r.json(); }),
    fetch("audio/index.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
  ]).then(function (res) {
    DATA = res[0];
    if (res[1] && res[1].files) res[1].files.forEach(function (f) { AUDIO[f] = 1; });
    render();
  }).catch(function () { app.innerHTML = '<main><div class="card"><h2>مش قادر أفتح البيانات</h2><p>اقفل الصفحة وافتحها تاني، أو اتأكد إن النت شغال أول مرة.</p></div></main>'; });

  addEventListener("hashchange", render);
  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); window.__dp = e; wireCommon(); });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
})();
