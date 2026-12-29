// إدخال الرد بالصوت: تحويل الكلام لنص لو المتصفح بيدعمه، وإلا تسجيل صوتي يتسمع.
const Voice = (function () {
  let sr = null, listening = false, rec = null, chunks = [], stream = null;
  let onText = function () {}, onState = function () {}, onMsg = function () {};

  function supported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }
  function recSupported() {
    return !!(navigator.mediaDevices && window.MediaRecorder);
  }

  function bind(h) { onText = h.text || onText; onState = h.state || onState; onMsg = h.msg || onMsg; }

  function setState(s) { listening = (s === 'rec'); onState(s); }

  function startSR() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    sr = new SR();
    sr.lang = 'ar-EG';
    sr.continuous = true;
    sr.interimResults = true;
    sr.maxAlternatives = 1;
    sr.onstart = function () { setState('rec'); };
    sr.onresult = function (e) {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) onText(r[0].transcript.trim() + ' ');
        else interim += r[0].transcript;
      }
      onMsg(interim ? 'بيسمع: ' + interim : '');
    };
    sr.onerror = function (e) {
      setState('idle');
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') onMsg('المتصفح مش مسموح له بالمايك. من إعدادات الموقع اسمح بالميكروفون وجرب تاني.');
      else if (e.error === 'no-speech') onMsg('مس معتش كلام. دوس المايك تاني واتكلم أقرب.');
      else if (e.error === 'network') onMsg('تحويل الكلام لنص محتاج نت. لو النت ضعيف اكتب ردك بالكتابة.');
      else onMsg('المايك وقف. جرب تاني أو اكتب ردك.');
    };
    sr.onend = function () { setState('idle'); };
    try { sr.start(); } catch (err) { setState('idle'); onMsg('المايك مشتغلش. جرب تاني.'); }
  }

  function startRec() {
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
      stream = s; chunks = [];
      rec = new MediaRecorder(s);
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
        setState('idle');
        onMsg({ audioUrl: URL.createObjectURL(blob) });
      };
      rec.start();
      setState('rec');
      onMsg('بيسجل صوتك… دوس المايك تاني عشان تقفل');
    }).catch(function () {
      setState('idle');
      onMsg('مش قادر أوصل للمايك. من إعدادات المتصفح اسمح بالميكروفون.');
    });
  }

  function start() {
    if (listening) return;
    if (supported()) startSR();
    else if (recSupported()) startRec();
    else onMsg('المتصفح ده مش بيدعم التسجيل. اكتب ردك بالكتابة.');
  }

  function stop() {
    if (sr) { try { sr.stop(); } catch (e) {} sr = null; }
    if (rec && rec.state !== 'inactive') { try { rec.stop(); } catch (e) {} }
    rec = null;
    setState('idle');
  }

  function toggle() { if (listening) stop(); else start(); }

  return { bind: bind, toggle: toggle, stop: stop, supported: supported, recSupported: recSupported, isOn: function () { return listening; } };
})();
