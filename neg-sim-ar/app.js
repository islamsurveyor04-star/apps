// محاكي التفاوض — تشغيل الجلسة والتقييم
const $ = function (s) { return document.querySelector(s); };
const player = $('#player');
player.preload = 'none';

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const state = {
  mode: 'run', idx: 0, answers: [], speed: 1, token: 0, askedAt: 0,
  lastRec: null, deferred: null, stage: 'home'
};
const TOTAL = DATA.objections.length;
const AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
function ar(n) { return String(n).split('').map(function (d) { return AR[+d] || d; }).join(''); }
function esc(s) { return (s || '').replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function show(name) {
  state.stage = name;
  ['home', 'session', 'summary'].forEach(function (id) { $('#' + id).hidden = (id !== name); });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function play(code) {
  return new Promise(function (res) {
    let done = false;
    const fin = function () { if (done) return; done = true; player.removeEventListener('ended', fin); player.removeEventListener('error', fin); res(); };
    try {
      player.pause();
      player.src = 'audio/' + code + '.mp3';
      player.playbackRate = state.speed;
      player.addEventListener('ended', fin);
      player.addEventListener('error', fin);
      const p = player.play();
      if (p && p.catch) p.catch(function () { setTimeout(fin, 500); });
    } catch (e) { fin(); }
  });
}
function stopAudio() { try { player.pause(); player.currentTime = 0; } catch (e) {} }

/* ===== الرئيسية ===== */
function renderHome() {
  const g = $('#objGrid');
  g.innerHTML = DATA.objections.map(function (o, i) {
    return '<button class="objcard" data-i="' + i + '">' +
      '<span class="code">' + o.code + ' · اعتراض ' + ar(i + 1) + '</span>' +
      '<b>' + esc(o.title) + '</b>' +
      '<span class="who">صوت ' + o.voice + '</span>' +
      '<span class="play">▶ ابدأ</span></button>';
  }).join('');
  Array.prototype.forEach.call(g.querySelectorAll('.objcard'), function (b) {
    b.addEventListener('click', function () { startSingle(+b.getAttribute('data-i')); });
  });
}

/* ===== شريط الجلسة ===== */
function updateBar() {
  $('#counter').textContent = 'اعتراض ' + ar(state.idx + 1) + ' من ' + ar(TOTAL);
  const done = state.answers.filter(Boolean).length;
  $('#progFill').style.width = Math.round(done / TOTAL * 100) + '%';
  $('#jumpInput').max = TOTAL;
  $('#speedBtn').textContent = '×' + (state.speed === 0.75 ? '٠٫٧٥' : state.speed === 1 ? '١' : state.speed === 1.25 ? '١٫٢٥' : state.speed === 1.5 ? '١٫٥' : '٢');
}

/* ===== فقاعات ===== */
function bubble(kind, who, sub, text, showText, speaking) {
  const av = kind === 'customer' ? '🧑' : '🧑‍💼';
  return '<div class="bubble ' + kind + '">' +
    '<div class="who-row"><span class="avatar">' + av + '</span><div><b>' + who + '</b><small>' + sub + '</small></div></div>' +
    (speaking ? '<span class="speaking" id="spk"><span class="dot"></span>بيتكلم…</span>' : '') +
    (showText ? '<p>' + esc(text) + '</p>'
      : '<button class="texttoggle" id="showText">أظهر نص الاعتراض</button><div class="quote" id="q" hidden>' + esc(text) + '</div>') +
    '</div>';
}
function wireTextToggle() {
  const b = $('#showText');
  if (b) b.addEventListener('click', function () { const q = $('#q'); q.hidden = !q.hidden; b.textContent = q.hidden ? 'أظهر نص الاعتراض' : 'اخفي النص'; });
}

/* ===== الجلسة ===== */
function startRun() {
  state.token++; state.mode = 'run'; state.idx = 0;
  state.answers = new Array(TOTAL).fill(null);
  state.lastRec = null;
  show('session'); updateBar();
  setStage(bubble('seller', 'البائع النموذجي', 'جملة الافتتاح · ' + DATA.opening.code, DATA.opening.text, true, true));
  const t = state.token;
  play('S00').then(function () {
    if (t !== state.token) return;
    return sleep(500);
  }).then(function () { if (t === state.token) askObjection(); });
}

function startSingle(i) {
  state.token++; state.mode = 'single'; state.idx = i;
  state.answers = new Array(TOTAL).fill(null);
  state.lastRec = null;
  show('session'); updateBar();
  askObjection();
}

function setStage(html) { $('#stage').innerHTML = html; }

function askObjection() {
  const t = state.token;
  const o = DATA.objections[state.idx];
  updateBar();
  setStage(bubble('customer', 'العميل', 'اعتراض ' + ar(state.idx + 1) + ' من ' + ar(TOTAL) + ' · صوت ' + o.voice + ' · ' + o.code, o.customer, false, true));
  wireTextToggle();
  play(o.code).then(function () {
    if (t !== state.token) return;
    const spk = $('#spk'); if (spk) spk.remove();
    renderAnswerBox(o);
  });
}

function renderAnswerBox(o) {
  const box = document.createElement('div');
  box.className = 'bubble answerbox';
  box.innerHTML =
    '<div class="lbl">دورك: رد على العميل</div>' +
    '<div class="sub">اكتب ردك أو دوس المايك واتكلم. جملتين تلاتة كفاية.</div>' +
    '<textarea id="ans" placeholder="اكتب اللي هتقوله للعميل…"></textarea>' +
    '<div class="microw"><button id="micBtn" class="mic" aria-label="اتكلم">🎤</button>' +
    '<div class="micinfo"><b id="micTitle">رد بالصوت</b><span id="micSub">دوس واتكلم، والكلام هيتحول لنص</span></div></div>' +
    '<div class="livebox" id="live"></div>' +
    '<button class="bigbtn primary" id="submitBtn" style="margin-top:10px">شوف الرد النموذجي والتقييم</button>';
  $('#stage').appendChild(box);
  state.askedAt = Date.now();
  $('#submitBtn').addEventListener('click', submitAnswer);
  const micBtn = $('#micBtn');
  Voice.bind({
    text: function (t) { const a = $('#ans'); a.value = (a.value + ' ' + t).replace(/\s+/g, ' ').trim(); },
    state: function (s) {
      micBtn.classList.toggle('rec', s === 'rec');
      $('#micTitle').textContent = s === 'rec' ? 'بيسمع… دوس تاني عشان تقفل' : 'رد بالصوت';
    },
    msg: function (m) {
      const live = $('#live');
      if (typeof m === 'string') { live.textContent = m; return; }
      if (m && m.audioUrl) {
        state.lastRec = m.audioUrl;
        live.innerHTML = '<b>تسجيلك:</b> <audio controls src="' + m.audioUrl + '" style="width:100%;margin-top:6px"></audio>';
      }
    }
  });
  micBtn.addEventListener('click', function () { Voice.toggle(); });
  if (!Voice.supported() && !Voice.recSupported()) $('#micSub').textContent = 'المتصفح ده مش بيدعم الصوت — اكتب ردك';
  else if (!Voice.supported()) $('#micSub').textContent = 'هيسجل صوتك وتسمعه، لكن اكتب اللي قلته عشان يتقيّم';
}

function submitAnswer() {
  Voice.stop();
  const o = DATA.objections[state.idx];
  const text = ($('#ans').value || '').trim();
  const secs = Math.max(1, Math.round((Date.now() - state.askedAt) / 1000));
  const ev = evaluate(text, o);
  state.answers[state.idx] = { code: o.code, title: o.title, pct: ev.pct, score: ev.score, words: ev.words, secs: secs, text: text, rating: ev.rating };
  updateBar();
  renderModel(o, ev, text, secs);
  play(o.sCode).then(function () { const spk = $('#spk'); if (spk) spk.remove(); });
}

function ring(pct, color) {
  const r = 44, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
  return '<div class="ring"><svg width="104" height="104" viewBox="0 0 104 104">' +
    '<circle cx="52" cy="52" r="' + r + '" fill="none" stroke="#e6edf4" stroke-width="10"></circle>' +
    '<circle cx="52" cy="52" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"></circle>' +
    '</svg><div class="val" style="color:' + color + '">' + pct + '%</div></div>';
}

function renderModel(o, ev, text, secs) {
  const isLast = (state.mode === 'run' && state.idx === TOTAL - 1);
  const nextLabel = state.mode === 'single' ? 'شوف الملخص' : (isLast ? 'الإغلاق والملخص' : 'الاعتراض اللي بعده');
  const coveredList = ev.covered.length ? ev.covered.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') : '<li>مفيش نقاط واضحة في ردك</li>';
  const missedList = ev.missed.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
  const warnList = ev.hits.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
  const notes = ev.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('');
  const rec = state.lastRec ? '<div class="cbox" style="margin-top:8px"><b>تسجيلك الصوتي</b><audio controls src="' + state.lastRec + '" style="width:100%"></audio></div>' : '';

  setStage(
    bubble('seller', 'البائع النموذجي', 'الرد على ' + o.code + ' · ' + o.sCode, o.model, true, true) +
    '<div class="bubble">' +
      '<div class="scorecard">' + ring(ev.pct, ev.rating.color) +
        '<div><p class="rating" style="color:' + ev.rating.color + '">' + ev.rating.label + '</p>' +
        '<p class="ratingsub">' + ev.covered.length + ' من ' + o.keys.length + ' نقاط · ' + ev.words + ' كلمة · ' + ar(secs) + ' ثانية</p></div>' +
      '</div>' +
      '<div class="points">' +
        '<div class="pgroup ok"><h4>✅ جبته</h4><ul>' + coveredList + '</ul></div>' +
        (ev.missed.length ? '<div class="pgroup miss"><h4>⬜ ناقص</h4><ul>' + missedList + '</ul></div>' : '') +
        (ev.hits.length ? '<div class="pgroup warn"><h4>⚠️ خد بالك</h4><ul>' + warnList + '</ul></div>' : '') +
      '</div>' +
      '<div class="compare">' +
        '<div class="cbox mine"><b>ردك</b><p>' + (esc(text) || '—') + '</p></div>' +
        '<div class="cbox model"><b>الرد النموذجي</b><p>' + esc(o.model) + '</p></div>' +
      '</div>' + rec +
      '<div class="pgroup" style="margin-top:12px;background:#f7f9fb"><h4>📝 ملاحظة</h4><ul>' + notes + '</ul></div>' +
      '<div class="actions">' +
        '<button class="bigbtn primary" id="nextBtn">' + nextLabel + '</button>' +
        '<div class="row"><button class="bigbtn ghost" id="replayModel">🔊 اسمع الرد النموذجي تاني</button></div>' +
        '<button class="linkbtn" id="retryBtn">جرّب الاعتراض ده تاني</button>' +
      '</div>' +
    '</div>'
  );
  $('#nextBtn').addEventListener('click', nextStep);
  $('#replayModel').addEventListener('click', function () { play(o.sCode); });
  $('#retryBtn').addEventListener('click', function () {
    state.answers[state.idx] = null; state.lastRec = null; updateBar(); askObjection();
  });
}

function nextStep() {
  if (state.mode === 'single') { showSummary(); return; }
  if (state.idx < TOTAL - 1) { state.idx++; askObjection(); return; }
  closing();
}

function closing() {
  const t = state.token;
  setStage(bubble('seller', 'البائع النموذجي', 'جملة الإغلاق · ' + DATA.closing.code, DATA.closing.text, true, true));
  play('S07').then(function () {
    if (t !== state.token) return;
    return sleep(400);
  }).then(function () { if (t === state.token) showSummary(); });
}

/* ===== الملخص ===== */
function showSummary() {
  stopAudio(); show('summary');
  const done = state.answers.map(function (a, i) { return { a: a, i: i }; }).filter(function (x) { return x.a; });
  const avg = done.length ? Math.round(done.reduce(function (s, x) { return s + x.a.pct; }, 0) / done.length) : 0;
  const rating = ratingFor(avg / 100);
  const totalSecs = done.reduce(function (s, x) { return s + x.a.secs; }, 0);
  let best = 0;
  try { best = +(localStorage.getItem('negSimBest') || 0); } catch (e) {}
  if (avg > best) { best = avg; try { localStorage.setItem('negSimBest', String(avg)); } catch (e) {} }

  const rows = done.map(function (x) {
    const col = x.a.rating.color;
    return '<div class="srow"><div class="nm"><b>' + esc(x.a.title) + '</b><small>' + x.a.code + ' · ' + x.a.words + ' كلمة · ' + ar(x.a.secs) + ' ث</small></div>' +
      '<div class="bar"><i style="width:' + x.a.pct + '%;background:' + col + '"></i></div>' +
      '<div class="pc" style="color:' + col + '">' + x.a.pct + '%</div></div>';
  }).join('');

  const weakest = done.slice().sort(function (a, b) { return a.a.pct - b.a.pct; })[0];
  const advice = weakest && weakest.a.pct < 85
    ? 'أضعف اعتراض عندك: «' + esc(weakest.a.title) + '». جرّبه لوحده تاني، واسمع الرد النموذجي قبل ما ترد.'
    : 'كل الاعتراضات فوق ٨٥٪. جرّب المحاكاة كاملة تاني من غير ما تسمع النص، وخليك على سرعة أعلى.';

  $('#summaryBody').innerHTML =
    '<div class="card3d bigscore">' +
      '<div class="n" style="color:' + rating.color + '"><span dir="ltr">' + avg + '%</span></div>' +
      '<div class="t">متوسط تقييمك في ' + ar(done.length) + ' اعتراض</div>' +
      '<div class="lab" style="color:' + rating.color + '">' + rating.label + '</div>' +
      '<div class="t" style="margin-top:6px">إجمالي وقت الرد ' + ar(totalSecs) + ' ثانية · أفضل نتيجة <span dir="ltr">' + best + '%</span></div>' +
    '</div>' +
    '<div class="card3d"><h3 style="margin:0 0 10px;font-size:18px">اعتراض ورا اعتراض</h3><div class="srows">' + (rows || '<p style="color:#51637a;margin:0">مفيش اعتراضات اتقيّمت.</p>') + '</div>' +
      '<div class="pgroup" style="margin-top:14px;background:#f7f9fb"><h4>💡 الخطوة الجاية</h4><ul><li>' + advice + '</li></ul></div>' +
    '</div>' +
    '<div class="actions"><button class="bigbtn primary" id="againBtn">أعد المحاكاة كاملة</button>' +
    '<div class="row"><button class="bigbtn ghost" id="homeBtn2">رجوع للرئيسية</button></div></div>';

  $('#againBtn').addEventListener('click', startRun);
  $('#homeBtn2').addEventListener('click', goHome);
}

function goHome() {
  state.token++; Voice.stop(); stopAudio();
  state.answers = []; state.idx = 0; state.lastRec = null;
  show('home');
}

/* ===== أحداث عامة ===== */
function init() {
  renderHome();
  $('#startRun').addEventListener('click', startRun);
  $('#homeBtn').addEventListener('click', goHome);
  $('#quitBtn').addEventListener('click', goHome);
  $('#speedBtn').addEventListener('click', function () {
    const i = SPEEDS.indexOf(state.speed);
    state.speed = SPEEDS[(i + 1) % SPEEDS.length];
    player.playbackRate = state.speed;
    updateBar();
  });
  $('#jumpBtn').addEventListener('click', function () {
    const n = parseInt($('#jumpInput').value, 10);
    if (!n || n < 1 || n > TOTAL) { $('#jumpInput').focus(); return; }
    state.token++; state.idx = n - 1; state.lastRec = null;
    if (state.mode !== 'run') state.mode = 'run';
    askObjection();
  });
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); state.deferred = e; $('#installBtn').hidden = false;
  });
  $('#installBtn').addEventListener('click', function () {
    if (!state.deferred) return;
    state.deferred.prompt();
    state.deferred = null; $('#installBtn').hidden = true;
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { Voice.stop(); }
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  updateBar();
}
document.addEventListener('DOMContentLoaded', init);
